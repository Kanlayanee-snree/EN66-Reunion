import { catalogVersion } from '../../../../features/contracts/catalog';
import {assertConfiguredDatabase} from '../../../../features/server/database-target';
import {collectionClosed,personalAccessClosed} from '../../../../features/server/privacy-operations';
import { randomUUID } from 'node:crypto';
import { allowRequest } from '../../../../features/server/organizer';
import { serverEnvironment } from '../../../../features/server/environment';
import { isDemoServer } from '../../../../features/server/demo-mode';
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { issueCredential, hashCredential } from "../../../../features/server/credentials";
import { LOCAL_NOTICE_VERSION, issueRegistrationBootstrap, registerLocal } from "../../../../features/server/local-registration";
import { validateWriteRequest } from "../../../../features/server/http-boundary";
import {
  createDraft,
  finalize,
  getDraft,
  resolveSession,
  saveDraft,
  updateAcceptedPreferences,
} from "../../../../features/server/persistence";
import { readPublishedPopularity } from "../../../../features/server/popularity";
import { z } from "zod";
import type { AvatarConfig } from "../../../../features/avatar/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieName = process.env.NODE_ENV === "production" ? "__Host-en66_session" : "en66_local_session";
const maxBodyBytes = 32768;
const globalDb = globalThis as typeof globalThis & { en66LocalDb?: PrismaClient };
async function rateAllowed(key:string,limit=120) {
 const settings=config();if(!settings)return false;
 return allowRequest(db(settings.dbUrl),'player:'+key,limit);
}

async function readSmallJson(req: NextRequest): Promise<unknown> {
  if (!req.body) throw new Error("missing body");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBodyBytes) {
      await reader.cancel();
      throw new Error("too large");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function config() { const cfg=serverEnvironment(process.env);return cfg ? {...cfg,dbUrl:cfg.url}:null; }

function db(url: string) {
  return (globalDb.en66LocalDb ??= new PrismaClient({ datasources: { db: { url } } }));
}

function json(value: unknown, status = 200) {
  const requestId=randomUUID();
  if(status>=500)console.warn(JSON.stringify({event:"player_api_failure",status,requestId}));
  return NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Request-Id":requestId },
  });
}

function credential(req: NextRequest) {
  return req.cookies.get(cookieName)?.value ?? "";
}

function parseAcceptedPayload(accepted: {
  revision: number;
  playthrough: { id: string; seed:number; score: unknown; state: unknown; avatar: unknown };
}) {
  if (typeof accepted.playthrough.score !== "string") return null;
  const rawState = accepted.playthrough.state as { answers?: Record<string, string[]>;story?:{events:unknown[]};photos?:AvatarConfig[] } | null;
  return {
    runId: accepted.playthrough.id,
    revision: accepted.revision,
    answers: rawState?.answers ?? {},
    story: rawState?.story ?? {events:[]},
    seed: accepted.playthrough.seed,
    photos: rawState?.photos ?? [],
    avatar: accepted.playthrough.avatar,
    scoring: JSON.parse(accepted.playthrough.score),
  };
}

export async function GET(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if(isDemoServer(process.env))return new NextResponse('Not found',{status:404});
  const settings = config();
  if(!settings && process.env.EN66_LOCAL_PERSISTENCE!=="1" && !process.env.EN66_ENVIRONMENT && (await context.params).path.join('/')==='session')return json({mode:'memory-only'});
  if (!settings || req.headers.get("host") !== new URL(settings.origin).host) {
    return json({ error: "unavailable" }, 503);
  }
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return json({ error: "forbidden" }, 403);
  }
  try{await assertConfiguredDatabase(db(settings.dbUrl),settings);}catch{return json({error:'unavailable'},503);}

  const { path } = await context.params;

  // Privacy-safe public popularity statistics over accepted responses only
  if (path.join("/") === "popularity") {
    const kind = req.nextUrl.searchParams.get("kind") ?? "themes";
    const questionId = req.nextUrl.searchParams.get("questionId") ?? "";
    try {
      const query =
        kind === "themes"
          ? ({ kind: "themes" } as const)
          : kind === "artists"
            ? ({ kind: "artists" } as const)
            : kind === "question" && questionId
              ? ({ kind: "question", questionId } as const)
              : null;
      if (!query) return json({ error: "invalid_request" }, 400);
      const data = await readPublishedPopularity(db(settings.dbUrl), query);
      return json(data, 200);
    } catch {
      return json({ error: "invalid_request" }, 400);
    }
  }

  if (path.join("/") !== "session") {
    try { if (await personalAccessClosed(db(settings.dbUrl))) return json({ error: "event_closed" }, 410); } catch { return json({ error: "unavailable" }, 503); }
  }

  if (path[0] === "runs" && path.length === 2) {
    const token = credential(req);
    const participantId = await resolveSession(db(settings.dbUrl), token);
    if (!participantId) return json({ error: "unauthorized" }, 401);
    try {
      return json(await getDraft(db(settings.dbUrl), token, path[1]));
    } catch {
      return json({ error: "not_found" }, 404);
    }
  }

  if (path.join("/") === "result") {
    try {
      const participantId = await resolveSession(db(settings.dbUrl), credential(req));
      if (!participantId) return json({ error: "unauthorized" }, 401);
      const result = await db(settings.dbUrl).acceptedResponse.findUnique({
        where: { participantId },
        select: {
          revision: true,
          playthrough: { select: { id: true, seed:true, score: true, state: true, avatar: true } },
        },
      });
      const parsed = result ? parseAcceptedPayload(result) : null;
      return parsed ? json(parsed) : json({ error: "not_found" }, 404);
    } catch {
      return json({ error: "unavailable" }, 503);
    }
  }

  if (path.join("/") !== "session") return json({ error: "not_found" }, 404);

  let token = credential(req);
  let valid = false;
  try {
    hashCredential(token);
    valid = true;
  } catch {
    /* issue only an opaque bootstrap credential */
  }
  if (!valid) token = issueCredential().token;

  let participant: { major: string; luckyDraw: boolean } | null = null;
  let drawAvailable=true;
  let collectionOpen=true;
  let activeRun: { id: string; revision: number; seed: number; avatar: unknown; state: unknown } | null = null;
  let acceptedResult: (ReturnType<typeof parseAcceptedPayload> & { completedRuns: number }) | null = null;
  let history: NonNullable<ReturnType<typeof parseAcceptedPayload>>[] = [];
  let historyTruncated=false;
  let sessionStatus: "active" | "anonymous" | "expired_or_revoked" = "anonymous";

  try {
    const prisma = db(settings.dbUrl);
    const [closedAccess, closedCollection, drawClosureRow, session] = await Promise.all([
      personalAccessClosed(prisma),
      collectionClosed(prisma, settings.mode === "production"),
      prisma.drawClosure.findUnique({ where: { id: "en66" }, select: { id: true } }),
      valid
        ? prisma.browserSession.findUnique({
            where: { tokenHash: hashCredential(token) },
            select: {
              expiresAt: true,
              revokedAt: true,
              participant: {
                select: {
                  id: true,
                  major: true,
                  draw: { select: { participantId: true } },
                },
              },
            },
          })
        : Promise.resolve(null),
    ]);
    if (closedAccess) return json({ error: "event_closed" }, 410);
    collectionOpen = !closedCollection;
    drawAvailable = collectionOpen && !drawClosureRow;
    if (session && !session.revokedAt && session.expiresAt > new Date()) {
      sessionStatus = "active";
      participant = {
        major: session.participant.major,
        luckyDraw: Boolean(session.participant.draw),
      };
      const [draftRun, accepted, completedRuns, storyRuns] = await Promise.all([
        prisma.playthrough.findFirst({
          where: { participantId: session.participant.id, questionnaireVersionId: catalogVersion, status: "draft" },
          orderBy: { createdAt: "desc" },
          select: { id: true, revision: true, seed: true, avatar: true, state: true },
        }),
        prisma.acceptedResponse.findUnique({
          where: { participantId: session.participant.id },
          select: {
            revision: true,
            playthrough: { select: { id: true, seed:true, score: true, state: true, avatar: true } },
          },
        }),
        prisma.playthrough.count({
          where: { participantId: session.participant.id, status: "completed", kind:"story" },
        }),
        prisma.playthrough.findMany({where:{participantId:session.participant.id,status:"completed",kind:"story"},orderBy:{createdAt:"desc"},take:51,select:{id:true,seed:true,score:true,state:true,avatar:true}}),
      ]);
      activeRun = draftRun;
      if (activeRun) {
        const state = activeRun.state as { isReplay?: boolean; baseAcceptedRunId?: string } | null;
        if (!state || (state.isReplay ? state.baseAcceptedRunId !== accepted?.playthrough.id : Boolean(accepted))) activeRun = null;
      }
      historyTruncated=storyRuns.length>50;
      history=storyRuns.slice(0,50).reverse().map(run=>parseAcceptedPayload({revision:0,playthrough:run})).filter((run):run is NonNullable<typeof run>=>run!==null);
      const parsed = accepted ? parseAcceptedPayload(accepted) : null;
      if (parsed) {
        acceptedResult = { ...parsed, completedRuns };
      }
    } else if (session) {
      sessionStatus = "expired_or_revoked";
      token = issueCredential().token;
      valid = false;
    }
    if(sessionStatus!=="active"&&collectionOpen){
      const bootstrap=valid ? await prisma.browserBootstrap.findUnique({where:{tokenHash:hashCredential(token)}}) : null;
      if(!bootstrap || bootstrap.expiresAt<=new Date()){
        if(!await allowRequest(prisma,'bootstrap-global',3000))return json({error:'rate_limited'},429);
        token=(await issueRegistrationBootstrap(prisma)).token;valid=false;
      }
    }
  } catch {
    console.warn("EN66 local API database unavailable");
    return json({ error: "unavailable" }, 503);
  }

  const response = json({
    registered: Boolean(participant),
    sessionStatus,
    participant,
    drawAvailable,
    collectionOpen,
    activeRun,
    acceptedResult,
    history,
    historyTruncated,
    noticeVersion: 'noticeVersion' in settings ? settings.noticeVersion : LOCAL_NOTICE_VERSION,
    noticeText: 'noticeText' in settings ? settings.noticeText : null,
    mode: settings.mode==='production' ? 'owner-approved-production' : 'synthetic-local-only',
  });
  if (!valid&&collectionOpen) {
    response.cookies.set(cookieName, token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 86400,
    });
  }
  return response;
}

export async function POST(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if(isDemoServer(process.env))return new NextResponse('Not found',{status:404});
  const settings = config();
  if (!settings || req.headers.get("host") !== new URL(settings.origin).host) {
    return json({ error: "unavailable" }, 503);
  }
  if (!validateWriteRequest(req, settings.origin)) {
    return json({ error: "forbidden" }, 403);
  }
  const { path } = await context.params;
  const routeKey = path.join("/");
  const length = req.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > maxBodyBytes)) {
    return json({ error: "invalid_request" }, 413);
  }
  const token = credential(req);
  let tokenHash: string;
  try {
    tokenHash = hashCredential(token);
  } catch {
    return json({ error: "session_required" }, 401);
  }
  const prismaForGuards = db(settings.dbUrl);
  let closedAccess: boolean;
  let closedCollection: boolean;
  let allowed: boolean;
  try {
    await assertConfiguredDatabase(prismaForGuards, settings);
    [closedAccess, closedCollection, allowed] = await Promise.all([
      personalAccessClosed(prismaForGuards),
      routeKey !== "draw/withdraw" ? collectionClosed(prismaForGuards, settings.mode === "production") : Promise.resolve(false),
      rateAllowed(`${routeKey === "registration" ? "registration" : "write"}:${tokenHash}`, routeKey === "registration" ? 10 : 120),
    ]);
  } catch {
    return json({ error: "unavailable" }, 503);
  }
  if (closedAccess) return json({ error: "event_closed" }, 410);
  if (closedCollection) return json({ error: "collection_closed" }, 409);
  if (!allowed) return json({ error: "rate_limited" }, 429);
  let body: unknown;
  try {
    body = await readSmallJson(req);
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  try {
    const prisma = db(settings.dbUrl);
    if (path.join("/") === "registration") {
      if(body&&typeof body==='object'&&'luckyDraw' in body&&body.luckyDraw===true&&await prisma.drawClosure.findUnique({where:{id:'en66'},select:{id:true}}))return json({error:'draw_closed'},409);
      await registerLocal(prisma, token, body, "noticeVersion" in settings ? settings.noticeVersion : LOCAL_NOTICE_VERSION);
      return json({ registered: true }, 200);
    }
    const participantId = await resolveSession(prisma, token);
    if (!participantId) return json({ error: "unauthorized" }, 401);
    if(path.join('/')==='draw/withdraw'){
      z.strictObject({}).parse(body);
      const {withdrawLuckyDraw}=await import('../../../../features/server/draw-registry');
      return json(await withdrawLuckyDraw(prisma,token));
    }
    if(path.join('/')==='draw/opt-in'){
      const {provisionalMajors}=await import('../../../../features/registration/registration');
      const value=z.strictObject({
        name:z.string().trim().min(1).max(80),
        major:z.enum(provisionalMajors),
        digits:z.string().regex(/^\d{4}$/),
      }).parse(body);
      const {optInLuckyDraw}=await import('../../../../features/server/draw-registry');
      const outcome=await optInLuckyDraw(prisma,token,value);
      if(!outcome.ok)return json({error:outcome.reason},409);
      return json({registered:true});
    }

    if (path.join("/") === "runs") {
      const value = z.strictObject({ avatar: z.unknown(), replay: z.boolean().optional() }).parse(body);
      // A retry or concurrent tab resumes the one unfinished run, including replay drafts.
      const run = await createDraft(prisma, token, value.avatar as AvatarConfig, true);
      return json({
        id: run.id,
        revision: run.revision,
        seed: run.seed,
        avatar: run.avatar,
        state: run.state,
      });
    }

    if (path[0] === "runs" && path.length === 3 && path[2] === "finalize") {
      const value = z.strictObject({ revision: z.number().int().nonnegative() }).parse(body);
      const key = req.headers.get("idempotency-key") ?? "";
      const finalized = await finalize(prisma, token, path[1], value.revision, key, true);
      const completed = await prisma.playthrough.findFirst({
        where: { id: finalized.runId, participantId },
        select: { score: true },
      });
      const scoring =
        completed && typeof completed.score === "string"
          ? JSON.parse(completed.score)
          : null;
      return json({
        ...finalized,
        scoring,
      });
    }

    return json({ error: "not_found" }, 404);
  } catch (error) {
    if(path.join('/')==='registration'&&body&&typeof body==='object'&&'luckyDraw' in body&&body.luckyDraw===true){
      try{if(await db(settings.dbUrl).drawClosure.findUnique({where:{id:'en66'},select:{id:true}}))return json({error:'draw_closed'},409);}catch{/* Keep the generic error if connectivity failed. */}
    }
    if (error instanceof Error && error.message === "Duplicate draw entry") {
      return json({ error: "duplicate_draw_entry" }, 409);
    }
    if (error instanceof Error && /conflict/i.test(error.message)) {
      return json({ error: "conflict" }, 409);
    }
    return json({ error: "invalid_or_unavailable" }, 422);
  }
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if(isDemoServer(process.env))return new NextResponse('Not found',{status:404});
  const settings = config();
  if (!settings || req.headers.get("host") !== new URL(settings.origin).host) {
    return json({ error: "unavailable" }, 503);
  }
  if (!validateWriteRequest(req, settings.origin)) {
    return json({ error: "forbidden" }, 403);
  }
  try{await assertConfiguredDatabase(db(settings.dbUrl),settings);}catch{return json({error:'unavailable'},503);}
  const { path } = await context.params;
  const length = req.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > maxBodyBytes)) {
    return json({ error: "invalid_request" }, 413);
  }
  const token = credential(req);
  try {
    hashCredential(token);
  } catch {
    return json({ error: "session_required" }, 401);
  }
  if (!await rateAllowed(hashCredential(token))) {
    return json({ error: "rate_limited" }, 429);
  }

  let rawBody: unknown;
  try {
    rawBody = await readSmallJson(req);
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  try {
    const prisma = db(settings.dbUrl);
    if (!(await resolveSession(prisma, token))) {
      return json({ error: "unauthorized" }, 401);
    }

    if (path[0] === "runs" && path.length === 2) {
      const body = z
        .strictObject({
          revision: z.number().int().nonnegative(),
          answers: z.unknown(),
          story: z.unknown(),
          avatar: z.unknown(),
          photos: z.array(z.unknown()).optional(),
          fictionalEnergy: z.array(z.string()).optional(),
          checkpoint: z.unknown().optional(),
        })
        .parse(rawBody);
      const revision = await saveDraft(prisma, token, path[1], body.revision, {
        answers: body.answers,
        story: body.story,
        avatar: body.avatar,
        ...(body.photos === undefined ? {} : { photos: body.photos }),
        ...(body.fictionalEnergy === undefined ? {} : { fictionalEnergy: body.fictionalEnergy }),
        ...(body.checkpoint === undefined ? {} : { checkpoint: body.checkpoint }),
      });
      return json({ revision });
    }

    if (path.join("/") === "response") {
      const body = z
        .strictObject({
          revision: z.number().int().positive(),
          answers: z.record(z.string(), z.array(z.string())),
        })
        .parse(rawBody);
      const key = req.headers.get("idempotency-key") ?? "";
      const updated = await updateAcceptedPreferences(prisma, token, body.revision, body.answers, key);
      return json(updated);
    }

    return json({ error: "not_found" }, 404);
  } catch (error) {
    if (error instanceof Error && error.message === "Duplicate draw entry") {
      return json({ error: "duplicate_draw_entry" }, 409);
    }
    if (error instanceof Error && /conflict/i.test(error.message)) {
      return json({ error: "conflict" }, 409);
    }
    return json({ error: "invalid_or_unavailable" }, 422);
  }
}
