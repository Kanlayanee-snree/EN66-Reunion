import {it,expect} from 'vitest';
import { summarizeAnswers } from './organizer-analytics';
it('keeps missing, skipped, ineligible and ranked nominations distinct',()=>{
 const result=summarizeAnswers([{artists:['A','B'],artist_premium:['ไม่จ่ายเพิ่ม'],food:['อาหารไทย']},{artists:[],food:[]}]);
 expect(result.find(q=>q.id==='food')).toMatchObject({answered:1,skipped:1,missing:0});
 expect(result.find(q=>q.id==='artist_premium')).toMatchObject({eligible:1,notApplicable:1});
 expect(result.find(q=>q.id==='artists')?.items.find(i=>i.value==='A')).toMatchObject({count:1,rankCounts:[1,0,0],weightedScore:3});
});
