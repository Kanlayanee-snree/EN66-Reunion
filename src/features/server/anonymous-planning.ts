import type {Prisma} from '@prisma/client';
import {questions} from '../story/dream';
import {personas} from '../story/persona-catalog';
import {provisionalMajors} from '../registration/registration';
import {catalogVersion} from '../contracts/catalog';
import {summarizeAnswers} from './organizer-analytics';

export type PlanningRow={answers:Record<string,string[]>;major:string;persona:string|null;scoringVersion?:string|null};
export type ReviewedCategory={questionId:string;original:string;label:string};
export type AnonymousTable={id:string;prompt:string;status:'ok'|'suppressed';eligible:number|null;answered:number|null;missing:number|null;skipped:number|null;notApplicable:number|null;ranking:string|null;items:{value:string;count:number;percentage:number;rankCounts:number[];weightedScore:number}[]};
export type AnonymousPlanning={version:'m192-v1';catalogVersion:string;threshold:5;questions:AnonymousTable[];majors:AnonymousTable;personas:AnonymousTable};
const unsafe=(n:number,total:number)=>n>0&&(n<5||(total-n>0&&total-n<5));
/** Marginals only, no filters, cross-tabs, row combinations, identifiers or temporal buckets.
 * Whole-table suppression also hides denominators: no primary/complementary residuals.
 * Custom categories require an explicit human privacy review; sample labels are not approval.
 */
export function buildAnonymousPlanning(rows:readonly PlanningRow[],reviews:readonly ReviewedCategory[]=[],options?:{minThreshold?:number}):AnonymousPlanning{
 const minThreshold=options?.minThreshold??5;
 const labels=new Map(reviews.map(r=>[r.questionId+'\0'+r.original,r.label]));
 const unknown=new Set<string>();
 const normalized=rows.map(row=>Object.fromEntries(questions.map(q=>{
  const values=row.answers[q.id];if(!values)return [q.id,undefined];
  const mapped=[...new Set(values.map(v=>{
   if(q.options?.includes(v))return v;
   const reviewed=labels.get(q.id+'\0'+v);if(reviewed)return reviewed;
   unknown.add(q.id);return ''; // never retain an unreviewed original
  }).filter(Boolean))];
  return [q.id,q.id==='artists'&&values.length&&!mapped.length?['__unreviewed__']:mapped];
 })) as Record<string,string[]>);
 const suppress=(t:AnonymousTable):AnonymousTable=>({...t,status:'suppressed',eligible:null,answered:null,missing:null,skipped:null,notApplicable:null,items:[]});
 const protect=(t:AnonymousTable,total:number,unreviewed=false)=>{
  if(minThreshold<=1)return t;
  const n=t.answered??0;
  if(total<minThreshold||unreviewed||[t.eligible!,n,t.missing!,t.skipped!,t.notApplicable!].some(v=>unsafe(v,total))||t.items.some(i=>unsafe(i.count,n)||(t.ranking&&i.rankCounts.some(v=>unsafe(v,i.count)))))return suppress(t);
  return t;
 };
 const summaries=summarizeAnswers(normalized);
 const tables=summaries.map(t=>protect({id:t.id,prompt:t.prompt,status:'ok',eligible:t.eligible,answered:t.answered,missing:t.missing,skipped:t.skipped,notApplicable:t.notApplicable,ranking:t.ranking,items:t.items},rows.length,unknown.has(t.id)));
 const mixedScoring=new Set(rows.map(row=>row.scoringVersion)).size>1;
 const distribution=(id:string,prompt:string,values:(string|null)[],allowed:Set<string>)=>{
  const counts=new Map<string,number>();let invalid=id==='personas' && mixedScoring;
  for(const v of values){if(!v||!allowed.has(v)){invalid=true;continue;}counts.set(v,(counts.get(v)??0)+1);}
  return protect({id,prompt,status:'ok',eligible:rows.length,answered:rows.length,missing:0,skipped:0,notApplicable:0,ranking:null,items:[...counts].map(([value,count])=>({value,count,percentage:rows.length?100*count/rows.length:0,rankCounts:[],weightedScore:0})).sort((a,b)=>b.count-a.count||a.value.localeCompare(b.value,'th'))},rows.length,invalid);
 };
 return {version:'m192-v1',catalogVersion,threshold:5,questions:tables,majors:distribution('majors','สาขาวิศวกรรม',rows.map(r=>r.major),new Set(provisionalMajors)),personas:distribution('personas','บุคลิกจากเกม',rows.map(r=>r.persona??'unclassified'),new Set([...personas.map(p=>p.id),'unclassified']))};
}
export async function loadAnonymousPlanning(db:Prisma.TransactionClient,options?:{minThreshold?:number}):Promise<AnonymousPlanning>{
 const snapshot=await db.anonymousSnapshot.findUnique({where:{id:'en66'}});
 if(snapshot)return snapshot.payload as unknown as AnonymousPlanning;
 const accepted=await db.acceptedResponse.findMany({select:{participant:{select:{major:true}},playthrough:{select:{state:true,score:true,scoringVersion:true}}}});
 const reviews=await db.answerReview.findMany({where:{approved:true},select:{questionId:true,original:true,label:true}});
 return buildAnonymousPlanning(accepted.map(a=>{
  let score: {selectedPersonaId?:string}|null=null;
  try{score=typeof a.playthrough.score==='string'?JSON.parse(a.playthrough.score):a.playthrough.score as typeof score;}catch{/* Invalid historical scores never become arbitrary retained labels. */}
  return {scoringVersion:a.playthrough.scoringVersion,major:a.participant.major,answers:(a.playthrough.state as {answers:Record<string,string[]>}).answers,persona:score?.selectedPersonaId??null};
 }),reviews,options);
}
/** Restricted review queue: unique categories only, never respondent associations or counts. */
export async function loadCategoryReview(db:Prisma.TransactionClient){
 const allReviews=await db.answerReview.findMany({select:{id:true,questionId:true,original:true,label:true,approved:true},orderBy:{questionId:'asc'}});
 const items=allReviews.slice(0,200);
 const reviewed=new Set(allReviews.map(i=>i.questionId+'\0'+i.original));
 const rows=await db.acceptedResponse.findMany({select:{playthrough:{select:{state:true}}}});
 const pending=new Map<string,{questionId:string;original:string}>();let truncated=false;
 const counts:Record<string,number>={};
 for(const row of rows){
  const answers=(row.playthrough.state as {answers:Record<string,string[]>}).answers;
  for(const q of questions.filter(q=>q.type==='text')){
   for(const original of new Set(answers[q.id]??[])){
    const key=q.id+'\0'+original;
    counts[key]=(counts[key]??0)+1;
    if(reviewed.has(key)||pending.has(key))continue;
    if(pending.size>=200){truncated=true;continue;}pending.set(key,{questionId:q.id,original});
   }
  }
 }
 return {items,pending:[...pending.values()].sort((a,b)=>a.questionId.localeCompare(b.questionId)||a.original.localeCompare(b.original,'th')),truncated,counts};
}
