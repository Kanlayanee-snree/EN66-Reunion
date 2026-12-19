import type { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { catalogVersion } from "../contracts/catalog";
import { questions } from "../story/dream";

/** Minimum accepted responses required before showing public popularity statistics. */
export const MIN_PUBLIC_RESPONDENTS = 5;
/** Small-group cell suppression threshold to avoid disclosing rare or individually identifying choices. */
export const MIN_PUBLIC_CELL_COUNT = 5;

/** Questions that are private/sensitive and must never be returned by public popularity endpoints. */
const FORBIDDEN_PUBLIC_QUESTIONS = new Set<string>([
  "suggestions",
  "budget_comfort",
  "budget_max",
  "artist_premium",
  "extras",
  "attendance",
  "conditions",
]);

export type PublicPopularityItem = {
  value: string;
  respondentCount: number;
  percentage: number;
};

export type PublicPopularityResponse = {
  source: "respondents";
  status: "ok" | "insufficient_data";
  kind: "themes" | "artists" | "question";
  questionId: string;
  catalogVersion: string;
  respondentTotal: number | null;
  minRespondents: number;
  eligibleCount: number | null;
  answeredCount: number | null;
  skippedCount: number | null;
  missingCount: number | null;
  notApplicableCount: number | null;
  suppressedCount: number | null;
  items: PublicPopularityItem[];
  generatedAt: string;
};

type AcceptedAnswerRow = {
  answers: Record<string, string[]>;
  story?: unknown;
};

export type PopularityQuery =
  | { kind: "themes" }
  | { kind: "artists" }
  | { kind: "question"; questionId: string };

const stateSchema = z.object({
  answers: z.record(z.string(), z.array(z.string())).optional(),
});

/** Aggregates accepted responses only. Cross-time publication privacy needs a separate policy. */
export function aggregateAcceptedResponses(
  rows: readonly AcceptedAnswerRow[],
  query: PopularityQuery,
  approvedLabels:Partial<Record<string,ReadonlySet<string>>>={},
): PublicPopularityResponse {
  const questionId =
    query.kind === "themes"
      ? "theme"
      : query.kind === "artists"
        ? "artists"
        : query.questionId;

  if (FORBIDDEN_PUBLIC_QUESTIONS.has(questionId)) {
    throw new Error("Question is not eligible for public aggregate display");
  }

  const question = questions.find((item) => item.id === questionId);
  if (!question) {
    throw new Error("Unknown question");
  }

  const respondentTotal = rows.length;
  const generatedAt = new Date().toISOString();
  const suppressed = ():PublicPopularityResponse => ({
    source:"respondents",status:"insufficient_data",kind:query.kind,questionId,catalogVersion,
    respondentTotal:null,minRespondents:MIN_PUBLIC_RESPONDENTS,eligibleCount:null,answeredCount:null,
    skippedCount:null,missingCount:null,notApplicableCount:null,suppressedCount:null,items:[],generatedAt,
  });

  if (respondentTotal < MIN_PUBLIC_RESPONDENTS) {
    return suppressed();
  }

  let eligibleCount = 0;
  let answeredCount = 0;
  let skippedCount = 0;
  let missingCount = 0;
  let notApplicableCount = 0;

  const counts = new Map<string, number>();
  let unapprovedCustomCount = 0;

  for (const row of rows) {
    const answers = row.answers ?? {};
    const isRetiredInapplicable = Boolean(question.retired && answers[questionId] === undefined);
    const isLegacyInapplicable = Boolean(
      questionId === "table_challenge" &&
        answers[questionId] === undefined &&
        (answers.partner !== undefined || answers.extras !== undefined || answers.priorities !== undefined),
    );
    const isEligible =
      !isRetiredInapplicable &&
      !isLegacyInapplicable &&
      (question.conditional === "artist"
        ? Array.isArray(answers.artists) && answers.artists.length > 0
        : true);

    if (!isEligible) {
      notApplicableCount += 1;
      continue;
    }
    eligibleCount += 1;

    const rawValues = answers[questionId];
    if(!Array.isArray(rawValues)){missingCount++;continue;}
    const cleanValues = Array.isArray(rawValues)
      ? Array.from(new Set(rawValues.map((v) => v.trim()).filter(Boolean)))
      : [];

    if (cleanValues.length === 0) {
      skippedCount += 1;
      continue;
    }

    answeredCount += 1;

    for (const val of cleanValues) {
      if (questionId === "theme") {
        if (approvedLabels.theme?.has(val)) {
          counts.set(val, (counts.get(val) ?? 0) + 1);
        } else {
          unapprovedCustomCount += 1;
        }
      } else if (questionId === "artists") {
        if (approvedLabels.artists?.has(val)) {
          counts.set(val, (counts.get(val) ?? 0) + 1);
        } else {
          unapprovedCustomCount += 1;
        }
      } else if (question.options?.includes(val)||approvedLabels[questionId]?.has(val)) {
        counts.set(val, (counts.get(val) ?? 0) + 1);
      } else {
        unapprovedCustomCount += 1;
      }
    }
  }

  // Suppress the entire table, including its denominators, when subtraction or
  // an omitted category could reveal a small cell or an unreviewed free text.
  if(answeredCount<MIN_PUBLIC_RESPONDENTS || unapprovedCustomCount>0 ||
    [skippedCount,missingCount,notApplicableCount].some(n=>n>0 && n<MIN_PUBLIC_CELL_COUNT) || [...counts.values()].some(n=>n>0&&(n<MIN_PUBLIC_CELL_COUNT||(answeredCount-n>0&&answeredCount-n<MIN_PUBLIC_CELL_COUNT))))return suppressed();
  let suppressedCount = 0;
  const visibleItems: PublicPopularityItem[] = [];

  for (const [value, respondentCount] of counts.entries()) {
    if (respondentCount < MIN_PUBLIC_CELL_COUNT) {
      suppressedCount += respondentCount;
      continue;
    }
    const percentage =
      answeredCount > 0 ? Math.round((respondentCount / answeredCount) * 100) : 0;
    visibleItems.push({ value, respondentCount, percentage });
  }

  visibleItems.sort(
    (a, b) => b.respondentCount - a.respondentCount || a.value.localeCompare(b.value, "th"),
  );

  return {
    source: "respondents",
    status: answeredCount >= MIN_PUBLIC_RESPONDENTS || visibleItems.length > 0 ? "ok" : "insufficient_data",
    kind: query.kind,
    questionId,
    catalogVersion,
    respondentTotal,
    minRespondents: MIN_PUBLIC_RESPONDENTS,
    eligibleCount,
    answeredCount,
    skippedCount,
    missingCount,
    notApplicableCount,
    suppressedCount,
    items: visibleItems,
    generatedAt,
  };
}

/** Query ONLY accepted survey responses (at most one per participant) and return privacy-safe public aggregates. */
export async function queryPublicPopularity(
  db: PrismaClient,
  query: PopularityQuery,
): Promise<PublicPopularityResponse> {
  const accepted = await db.acceptedResponse.findMany({
    where: {
      playthrough: {
        status: "completed",
        questionnaireVersionId: catalogVersion,
      },
    },
    select: {
      playthrough: {
        select: {
          state: true,
        },
      },
    },
  });

  const rows: AcceptedAnswerRow[] = accepted.map((entry) => {
    const parsed = stateSchema.safeParse(entry.playthrough.state);
    return { answers: parsed.success && parsed.data.answers ? parsed.data.answers : {} };
  });

  return aggregateAcceptedResponses(rows, query);
}

/** Public HTTP reads use a single frozen publication, never a live dataset or user filters. */
export async function readPublishedPopularity(db:PrismaClient,query:PopularityQuery):Promise<PublicPopularityResponse>{
 const empty=aggregateAcceptedResponses([],query); // validates allowed question before lookup
 const publication=await db.publicPublication.findUnique({where:{id:'en66-public-v1'}});
 if(!publication)return empty;
 const payload=publication.payload as {policy?:string;questions?:Record<string,PublicPopularityResponse>};
 // Older sample-label publications were not reviewed under the current policy.
 // Keep their original record intact, but never silently reactivate its contents.
 if(payload.policy!=='m19.2')return empty;
 return payload.questions?.[empty.questionId]??empty;
}
/** Exactly one publication per event. No refresh/replace endpoint: prevents longitudinal differencing. */
export async function publishPopularity(db:PrismaClient,actorId:string){
 return db.$transaction(async tx=>{
  await tx.$executeRaw`LOCK TABLE "AcceptedResponse" IN SHARE MODE`;
  if(await tx.retentionExecution.findUnique({where:{id:'en66'}}))throw new Error('Event closed');
  if(await tx.publicPublication.findUnique({where:{id:'en66-public-v1'}}))throw new Error('Already published');
  const accepted=await tx.acceptedResponse.findMany({where:{playthrough:{status:'completed',questionnaireVersionId:catalogVersion}},select:{playthrough:{select:{state:true}}}});
  const reviews=await tx.answerReview.findMany({where:{approved:true,questionId:{in:['theme','artists','dress']}}});
  const approvedLabels:Partial<Record<string,Set<string>>>={};
  const labels=new Map(reviews.map(review=>[review.questionId+'\0'+review.original,review.label]));
  for(const review of reviews)(approvedLabels[review.questionId]??=new Set()).add(review.label);
  const rows=accepted.map(entry=>{const original=stateSchema.parse(entry.playthrough.state).answers??{};return {answers:Object.fromEntries(Object.entries(original).map(([id,values])=>[id,[...new Set(values.map(value=>labels.get(id+'\0'+value)??value))]]))};});
  const payload:Record<string,PublicPopularityResponse>={};
  for(const q of questions){if(!q.retired && !FORBIDDEN_PUBLIC_QUESTIONS.has(q.id))payload[q.id]=aggregateAcceptedResponses(rows,{kind:q.id==='theme'?'themes':q.id==='artists'?'artists':'question',questionId:q.id} as PopularityQuery,approvedLabels);}
  const publication=await tx.publicPublication.create({data:{id:'en66-public-v1',payload:JSON.parse(JSON.stringify({policy:'m19.2',questions:payload}))}});
  await tx.organizerAudit.create({data:{actorId,action:'publish_frozen_popularity'}});return {createdAt:publication.createdAt};
 },{isolationLevel:'Serializable'});
}
