import { questions } from '../story/dream';
export function summarizeAnswers(rows:readonly Record<string,string[]>[]) {
 return questions.map(q=>{
  let eligible=0,answered=0,skipped=0,missing=0;
  const counts=new Map<string,{value:string;count:number;rankCounts:number[];weightedScore:number}>();
  for(const row of rows){
   if(q.conditional==='artist' && !row.artists?.length)continue;
   if(q.retired && row[q.id]===undefined)continue;
   if(q.id==='table_challenge' && row[q.id]===undefined && (row.partner!==undefined || row.extras!==undefined || row.priorities!==undefined))continue;
   eligible++;const values=row[q.id];if(!values){missing++;continue;}if(!values.length){skipped++;continue;}answered++;
   const uniqueValues=Array.from(new Set(values));
   for(const [rank,value] of uniqueValues.entries()){
    const item=counts.get(value)??{value,count:0,rankCounts:[0,0,0],weightedScore:0};item.count++;
    if(q.id==='artists' && rank<3){item.rankCounts[rank]++;item.weightedScore+=3-rank;}counts.set(value,item);
   }
  }
  return {id:q.id,prompt:q.prompt,type:q.type,retired:Boolean(q.retired),eligible,answered,skipped,missing,notApplicable:rows.length-eligible,denominator:'answered respondents',ranking:q.id==='artists'?'provisional 3/2/1; raw counts retained':null,items:[...counts.values()].map(item=>({...item,percentage:answered?100*item.count/answered:0})).sort((a,b)=>(q.id==='artists'?b.weightedScore-a.weightedScore:b.count-a.count)||a.value.localeCompare(b.value,'th'))};
 });
}
