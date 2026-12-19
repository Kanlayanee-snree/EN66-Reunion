import {it,expect} from 'vitest';
import {buildAnonymousPlanning,loadCategoryReview} from './anonymous-planning';
import type {Prisma} from '@prisma/client';
import {questions} from '../story/dream';
const row=(overrides:Record<string,string[]>={})=>({major:'Soft-En',persona:'foodie',answers:{...Object.fromEntries(questions.map(q=>[q.id,q.options?[q.options[0]]:[]])),...overrides}});
it('retains all26 planning marginals and valid major/persona denominators without identifiers or timestamps',()=>{
 const s=buildAnonymousPlanning(Array.from({length:10},()=>row()));expect(s.questions).toHaveLength(27);
 expect(s.questions.find(q=>q.id==='food')).toMatchObject({status:'ok',answered:10,items:[expect.objectContaining({count:10,percentage:100})]});
 expect(s.majors.items[0]).toMatchObject({value:'Soft-En',count:10});expect(s.personas.items[0]).toMatchObject({value:'foodie',count:10});
 for(const key of ['participantId','tokenHash','createdAt','submittedAt','updatedAt','"answers":'])expect(JSON.stringify(s)).not.toContain(key);
});
it('suppresses whole tables including complementary cells and all denominators',()=>{
 const a=questions.find(q=>q.id==='food')!.options!;
 const s=buildAnonymousPlanning([...Array.from({length:9},()=>row({food:[a[0]]})),row({food:[a[1]]})]);
 expect(s.questions.find(q=>q.id==='food')).toMatchObject({status:'suppressed',answered:null,eligible:null,items:[]});
 expect(buildAnonymousPlanning([row()]).majors.status).toBe('suppressed');
 expect(buildAnonymousPlanning([...Array.from({length:9},()=>row({food:[a[0],a[1]]})),row({food:[a[0]]})]).questions.find(q=>q.id==='food')!.status).toBe('suppressed');
});
it('requires custom-label review, removes originals, and deduplicates ranked aliases',()=>{
 const rows=Array.from({length:10},()=>row({theme:['private-name-0042'],artists:['Alias A','Alias B']}));
 expect(JSON.stringify(buildAnonymousPlanning(rows))).not.toContain('private-name-0042');
 const s=buildAnonymousPlanning(rows,[{questionId:'theme',original:'private-name-0042',label:'ธีมที่ทีมตรวจแล้ว'},{questionId:'artists',original:'Alias A',label:'Reviewed Artist'},{questionId:'artists',original:'Alias B',label:'Reviewed Artist'}]);
 expect(s.questions.find(q=>q.id==='theme')!.items[0].value).toBe('ธีมที่ทีมตรวจแล้ว');
 expect(s.questions.find(q=>q.id==='artists')!.items[0]).toMatchObject({count:10,rankCounts:[10,0,0],weightedScore:30});
 expect(JSON.stringify(s)).not.toContain('Alias A');expect(buildAnonymousPlanning(rows)).toEqual(buildAnonymousPlanning(rows));
});
it('does not preserve unrecognized major/persona strings',()=>{
 const s=buildAnonymousPlanning(Array.from({length:10},()=>({...row(),major:'secret name',persona:'student0042'})));
 expect(JSON.stringify(s)).not.toContain('secret name');expect(JSON.stringify(s)).not.toContain('student0042');
});
it('keeps the bounded review queue moving past completed batches without respondent links',async()=>{
 const reviews=Array.from({length:201},(_,i)=>({id:String(i),questionId:'theme',original:'reviewed-'+i,label:'safe category',approved:true}));
 const db={answerReview:{findMany:async()=>reviews},acceptedResponse:{findMany:async()=>[{playthrough:{state:{answers:{theme:['reviewed-200',...Array.from({length:201},(_,i)=>'pending-'+i)]}}}}]}};
 const queue=await loadCategoryReview(db as unknown as Prisma.TransactionClient);
 expect(queue.pending).toHaveLength(200);expect(queue.truncated).toBe(true);expect(queue.pending.some(i=>i.original==='reviewed-200')).toBe(false);
 for(const item of queue.pending)expect(Object.keys(item).sort()).toEqual(['original','questionId']);
});
it('keeps incomparable party scoring versions out of one retained distribution',()=>{
 const rows=Array.from({length:10},(_,i)=>({...row(),scoringVersion:i<5?'v2.3':'v2.4'}));
 expect(buildAnonymousPlanning(rows).personas).toMatchObject({status:'suppressed',items:[],answered:null});
});
