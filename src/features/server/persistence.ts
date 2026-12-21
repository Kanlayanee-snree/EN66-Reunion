/** Server-only persistence primitives. Run operations resolve ownership from an opaque credential. */
import { createHash, randomInt } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { registrationValid, type Registration } from "../registration/registration";
import { accessoryOptions, expressionOptions, furOptions, outfitOptions, type AvatarConfig } from "../avatar/config";
import { catalogVersion, retiredUnchanged, validateAnswers } from "../contracts/catalog";
import { validateStory } from "../contracts/story";
import { activeStoryRelationship, questions } from "../story/dream";
import { evaluatePersonalityV27 } from "../story/persona-scoring-v2";
import { hashCredential, issueCredential } from "./credentials";

const avatarSchema=z.strictObject({fur:z.string(),outfit:z.string(),expression:z.string(),accessory:z.string()}).superRefine((v,c)=>{
 for(const [key,opts] of [["fur",furOptions],["outfit",outfitOptions],["expression",expressionOptions],["accessory",accessoryOptions]] as const)
  if(!opts.some(o=>o.id===v[key])) c.addIssue({code:"custom",message:"Unknown avatar option",path:[key]});
});
const registrationSchema=z.strictObject({name:z.string().max(160),major:z.string().max(100),luckyDraw:z.boolean(),digits:z.string().max(4)});
const checkpointSchema=z.strictObject({scene:z.number().int().min(0).max(9),encounterDone:z.boolean(),relationshipDone:z.boolean(),replayExplorationDone:z.boolean(),replayEnergyDone:z.boolean()});
const draftSchema=z.strictObject({answers:z.record(z.string(),z.array(z.string())),story:z.unknown(),avatar:avatarSchema,photos:z.array(avatarSchema).max(400).optional(),fictionalEnergy:z.array(z.string()).optional(),checkpoint:checkpointSchema.optional()});
const storedStateSchema=z.strictObject({answers:z.unknown(),story:z.unknown(),isReplay:z.boolean().optional(),baseAcceptedRunId:z.string().uuid().optional(),photos:z.array(avatarSchema).max(400).optional(),fictionalEnergy:z.array(z.string()).optional(),checkpoint:checkpointSchema.optional()});
const finalResultSchema=z.strictObject({runId:z.string().uuid(),scoringVersion:z.enum(["v2.0","v2.1","v2.2","v2.3","v2.4","v2.5","v2.6","v2.7"]),selectedPersonaId:z.string().nullable(),acceptedRevision:z.number().int().positive().optional()});
const hash=(v:string)=>createHash("sha256").update(v).digest("hex");
const catalogHash=hash(JSON.stringify(questions));
// Fingerprint of the currently reviewed source; archive the complete release for long-term reproducibility.
export const scorerSourceHash="cfa87e674b363e8ccd7a43f105416fc5b0a238e4188a404a3233c759f043ff9b";
const json=(v:unknown)=>v as Prisma.InputJsonValue;

export async function createParticipant(db:PrismaClient,registration:Registration) {
 registration=registrationSchema.parse(registration);
 if(!registrationValid(registration) || (!registration.luckyDraw && registration.digits!=="")) throw new Error("Invalid registration");
 return db.participant.create({data:{major:registration.major,...(registration.luckyDraw?{draw:{create:{name:registration.name.trim(),major:registration.major,digits:registration.digits}}}:{})},select:{id:true}});
}
export async function issueSession(db:PrismaClient,participantId:string,expiresAt:Date) {
 if(!Number.isFinite(expiresAt.getTime()) || expiresAt<=new Date()) throw new Error("Invalid expiry");
 const credential=issueCredential();
 await db.browserSession.create({data:{participantId,tokenHash:credential.hash,expiresAt}});
 return {token:credential.token};
}
export async function resolveSession(db:Prisma.TransactionClient,token:string):Promise<string|null> {
 let tokenHash:string; try {tokenHash=hashCredential(token);} catch {return null;}
 const s=await db.browserSession.findUnique({where:{tokenHash},select:{participantId:true,expiresAt:true,revokedAt:true}});
 return s && !s.revokedAt && s.expiresAt>new Date() ? s.participantId : null;
}
export async function revokeSession(db:PrismaClient,token:string) {
 let tokenHash:string;try{tokenHash=hashCredential(token);}catch{return;}
 await db.browserSession.updateMany({where:{tokenHash,revokedAt:null},data:{revokedAt:new Date()}});
}
async function requireOwner(db:PrismaClient,token:string):Promise<string> {
 const participantId=await resolveSession(db,token);
 if(!participantId)throw new Error("Unavailable");
 return participantId;
}
export async function createDraft(db:PrismaClient,token:string,avatar:AvatarConfig,reuseExisting=false) {
 const participantId=await requireOwner(db,token);
 const parsed=avatarSchema.parse(avatar);
 return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT id FROM "Participant" WHERE id = ${participantId}::uuid FOR UPDATE`;
  const accepted=await tx.acceptedResponse.findUnique({where:{participantId},include:{playthrough:{select:{state:true}}}});
  if(reuseExisting){const draft=await tx.playthrough.findFirst({where:{participantId,questionnaireVersionId:catalogVersion,status:"draft"},orderBy:{createdAt:"desc"}});if(draft){const state=storedStateSchema.parse(draft.state);if(state.isReplay ? Boolean(accepted && state.baseAcceptedRunId===accepted.playthroughId) : !accepted)return draft;}}
  const previous=await tx.playthrough.findFirst({where:{participantId},orderBy:{createdAt:"desc"},select:{seed:true}});
  let seed=randomInt(1,2147483647);while(seed===previous?.seed)seed=randomInt(1,2147483647);
  const version=await tx.questionnaireVersion.upsert({where:{id:catalogVersion},create:{id:catalogVersion,contentHash:catalogHash},update:{}});
  if(version.contentHash!==catalogHash) throw new Error("Catalog version changed");
  const prior=accepted ? storedStateSchema.parse(accepted.playthrough.state) : null;
  const priorAnswers=validateAnswers(prior?.answers??{},"draft");
  if(!priorAnswers.success)throw new Error("Accepted answers incompatible with catalog");
  return tx.playthrough.create({data:{participantId,questionnaireVersionId:catalogVersion,seed,kind:"story",avatar:json(parsed),state:json({answers:priorAnswers.state.planning,story:{events:[]},isReplay:Boolean(accepted),...(accepted?{baseAcceptedRunId:accepted.playthroughId}:{})})}});
 });
}
export async function getDraft(db:PrismaClient,token:string,runId:string) {
 const participantId=await requireOwner(db,token);
 const run=await db.playthrough.findFirst({where:{id:runId,participantId,questionnaireVersionId:catalogVersion,status:"draft"},select:{id:true,revision:true,seed:true,avatar:true,state:true}});
 if(!run)throw new Error("Unavailable");
 return run;
}
export async function saveDraft(db:PrismaClient,token:string,runId:string,revision:number,input:unknown) {
 const participantId=await requireOwner(db,token);
 const draft=draftSchema.parse(input);
 const valid=validateAnswers(draft.answers,"draft");if(!valid.success)throw new Error(valid.reason);
 return db.$transaction(async tx=>{
  await tx.$queryRaw`SELECT id FROM "Participant" WHERE id = ${participantId}::uuid FOR UPDATE`;
  const run=await tx.playthrough.findFirst({where:{id:runId,participantId,revision,questionnaireVersionId:catalogVersion,status:"draft"},select:{seed:true,state:true}});
  if(!run)throw new Error("Draft conflict or unavailable");
  const prior=storedStateSchema.parse(run.state);
  if(!prior.isReplay && !retiredUnchanged(valid.state.planning,{}))throw new Error("Retired answer");
  if(prior.isReplay){
   const accepted=await tx.acceptedResponse.findUnique({where:{participantId},include:{playthrough:{select:{state:true}}}});
   if(!accepted || accepted.playthroughId!==prior.baseAcceptedRunId)throw new Error("Accepted response conflict");
   const base=validateAnswers(storedStateSchema.parse(accepted.playthrough.state).answers,"draft");
   if(!base.success || JSON.stringify(base.state.planning)!==JSON.stringify(valid.state.planning))throw new Error("Replay preferences conflict");
  }
  if(draft.fictionalEnergy!==undefined && (!prior.isReplay || !validateAnswers({energy:draft.fictionalEnergy},"draft").success))throw new Error("Invalid replay activity");
  validateStory(draft.story,run.seed);
  const updated=await tx.playthrough.updateMany({where:{id:runId,participantId,revision,questionnaireVersionId:catalogVersion,status:"draft"},data:{revision:{increment:1},avatar:json(draft.avatar),state:json({answers:valid.state.planning,story:draft.story,isReplay:Boolean(prior.isReplay),...(prior.baseAcceptedRunId?{baseAcceptedRunId:prior.baseAcceptedRunId}:{}),...((draft.photos??prior.photos)?{photos:draft.photos??prior.photos}:{}),...((draft.fictionalEnergy??prior.fictionalEnergy)?{fictionalEnergy:draft.fictionalEnergy??prior.fictionalEnergy}:{}),...((draft.checkpoint??prior.checkpoint)?{checkpoint:draft.checkpoint??prior.checkpoint}:{})})}});
  if(updated.count!==1)throw new Error("Draft conflict or unavailable");
  return revision+1;
 });
}
export async function finalize(db:PrismaClient,token:string,runId:string,revision:number,key:string,requireCheckpoint=false) {
 const participantId=await requireOwner(db,token);
 if(!/^[A-Za-z0-9_-]{8,128}$/.test(key) || !Number.isSafeInteger(revision) || revision<0)throw new Error("Invalid operation");
 const requestHash=hash(JSON.stringify({participantId,runId,revision}));
 return db.$transaction(async tx=>{
  const locked=await tx.$queryRaw<Array<{id:string}>>`SELECT id FROM "Participant" WHERE id = ${participantId}::uuid FOR UPDATE`;
  if(!locked.length)throw new Error("Unavailable");
  const [run, prior, version] = await Promise.all([
   tx.playthrough.findFirst({where:{id:runId,participantId}}),
   tx.finalizationOperation.findUnique({where:{playthroughId_key:{playthroughId:runId,key}}}),
   tx.questionnaireVersion.findUniqueOrThrow({where:{id:catalogVersion}}),
  ]);
  if(!run)throw new Error("Unavailable");
  if(prior){if(prior.requestHash!==requestHash)throw new Error("Idempotency conflict");return finalResultSchema.parse(prior.result);}
  if(run.status!=="draft" || run.revision!==revision || run.questionnaireVersionId!==catalogVersion)throw new Error("Draft conflict");
  if(version.contentHash!==catalogHash)throw new Error("Catalog version changed");
  const raw=storedStateSchema.parse(run.state);
  if(requireCheckpoint && (raw.checkpoint?.scene!==9 || (raw.isReplay && (!raw.checkpoint.replayEnergyDone || !raw.fictionalEnergy?.length))))throw new Error("Incomplete playthrough");
  if(raw.isReplay){
   const accepted=await tx.acceptedResponse.findUnique({where:{participantId},select:{playthroughId:true}});
   if(!accepted || accepted.playthroughId!==raw.baseAcceptedRunId)throw new Error("Accepted response conflict");
  }
  const answers=validateAnswers(raw.answers,raw.isReplay?"accepted":"final");if(!answers.success)throw new Error(answers.reason);
  const state={...answers.state,story:validateStory(raw.story,run.seed)};
  const scoreKeys=new Set(["table_challenge","closing","energy"]);
  const scoreState={...state,planning:{...Object.fromEntries(Object.entries(state.planning).filter(([key])=>scoreKeys.has(key))),...(raw.isReplay && raw.fictionalEnergy?{energy:raw.fictionalEnergy}:{})}};
  const score=evaluatePersonalityV27(scoreState,activeStoryRelationship(scoreState)?.kind??null,run.seed);
  // Preserve exact IEEE-754 serialization: PostgreSQL JSONB numeric conversion can alter a last bit.
  const [, accepted] = await Promise.all([
   tx.playthrough.update({where:{id:runId},data:{status:"completed",submittedAt:new Date(),score:json(JSON.stringify(score)),scoreInput:json({state:scoreState,seed:run.seed,questionnaireVersion:catalogVersion,catalogHash,scorerSourceHash}),scoringVersion:score.scoringVersion}}),
   tx.acceptedResponse.upsert({where:{participantId},create:{participantId,playthroughId:runId},update:{playthroughId:runId,revision:{increment:1}}}),
  ]);
  const result={runId,scoringVersion:score.scoringVersion,selectedPersonaId:score.selectedPersonaId,acceptedRevision:accepted.revision};
  await tx.finalizationOperation.create({data:{playthroughId:runId,key,requestHash,result:json(result)}});
  return result;
 });
}

/**
 * Postgame preference & suggestion update: validates complete answers, creates a new immutable
 * completed playthrough preserving the prior run's immutable score/snapshot, and atomically
 * advances AcceptedResponse with revision CAS.
 */
export async function updateAcceptedPreferences(
  db: PrismaClient,
  token: string,
  expectedRevision: number,
  answersInput: unknown,
  key: string,
) {
  const participantId = await requireOwner(db, token);
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(key) || !Number.isSafeInteger(expectedRevision) || expectedRevision < 1) {
    throw new Error("Invalid operation");
  }
  const valid = validateAnswers(answersInput, "accepted");
  if (!valid.success) throw new Error(valid.reason);
  const requestHash = hash(JSON.stringify({ participantId, expectedRevision, answers: valid.state.planning }));
  const operationKey = `pref_${key}`;

  return db.$transaction(async (tx) => {
    const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT id FROM "Participant" WHERE id = ${participantId}::uuid FOR UPDATE`;
    if (!locked.length) throw new Error("Unavailable");

    const accepted = await tx.acceptedResponse.findUnique({
      where: { participantId },
      include: { playthrough: true },
    });
    if (!accepted) throw new Error("Unavailable");

    const prior = await tx.finalizationOperation.findFirst({
      where: { key: operationKey, playthrough: { participantId } },
    });
    if (prior) {
      if (prior.requestHash !== requestHash) throw new Error("Idempotency conflict");
      return z.strictObject({ runId: z.string().uuid(), revision: z.number().int().positive(), answers: z.record(z.string(), z.array(z.string())) }).parse(prior.result);
    }

    if (accepted.revision !== expectedRevision) throw new Error("Response conflict");

    const prevState = storedStateSchema.parse(accepted.playthrough.state);
    const previous = validateAnswers(prevState.answers,"draft");
    if (!previous.success || !retiredUnchanged(valid.state.planning,previous.state.planning)) throw new Error("Retired answer");
    if (previous.state.planning.table_challenge && !valid.state.planning.table_challenge) throw new Error("Missing role");
    // Preserve the original score snapshot. Only a newly selected M22 activity
    // requires attributing the edited survey to the expanded catalog.
    let questionnaireVersionId = accepted.playthrough.questionnaireVersionId;
    if (accepted.playthrough.questionnaireVersionId !== catalogVersion && valid.state.planning.energy?.includes("ชิมอาหาร"))
    {
      const version=await tx.questionnaireVersion.upsert({where:{id:catalogVersion},create:{id:catalogVersion,contentHash:catalogHash},update:{}});
      if(version.contentHash!==catalogHash)throw new Error("Catalog version changed");
      questionnaireVersionId=catalogVersion;
    }
    const nextRun = await tx.playthrough.create({
      data: {
        participantId,
        questionnaireVersionId,
        seed: accepted.playthrough.seed,
        status: "completed",
        kind: "preference_edit",
        revision: accepted.playthrough.revision,
        avatar: json(accepted.playthrough.avatar),
        state: json({ ...prevState, answers: valid.state.planning }),
        score: accepted.playthrough.score === null ? Prisma.JsonNull : json(accepted.playthrough.score),
        scoreInput: accepted.playthrough.scoreInput === null ? Prisma.JsonNull : json(accepted.playthrough.scoreInput),
        scoringVersion: accepted.playthrough.scoringVersion,
        submittedAt: new Date(),
      },
      select: { id: true },
    });

    const nextRevision = accepted.revision + 1;
    await tx.acceptedResponse.update({
      where: { participantId },
      data: { playthroughId: nextRun.id, revision: nextRevision },
    });

    const result = { runId: nextRun.id, revision: nextRevision, answers: valid.state.planning };
    await tx.finalizationOperation.create({
      data: { playthroughId: nextRun.id, key: operationKey, requestHash, result: json(result) },
    });
    return result;
  });
}
