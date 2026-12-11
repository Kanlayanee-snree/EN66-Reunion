import {it,expect} from 'vitest';
import {retentionDue,anonymousTotals} from './privacy-operations';
it('requires the real event end and waits exactly 90 UTC days',()=>{
 expect(retentionDue(null,new Date())).toBe(false);
 const end=new Date('2026-12-01T15:00:00Z');
 expect(retentionDue(end,new Date(end.getTime()+90*86400000-1))).toBe(false);
 expect(retentionDue(end,new Date(end.getTime()+90*86400000))).toBe(true);
});
it('retains only coarse unlinked totals without labels or private contents',()=>{
 expect(anonymousTotals(17,12)).toEqual({participantsAtLeast:10,acceptedAtLeast:10,bucketSize:10});
 expect(JSON.stringify(anonymousTotals(4,3))).toBe('{"participantsAtLeast":0,"acceptedAtLeast":0,"bucketSize":10}');
});

it('requires a separately authorized operator and exact target before non-test deletion',async()=>{
 const {retentionExecutionAuthorized}=await import('./privacy-operations');
 const identity={name:'en66_production_fixture',port:5432,address:'192.0.2.1',username:'en66_operator_fixture'};
 expect(retentionExecutionAuthorized(identity,'en66_production_fixture')).toBe(false);
 const authorization={databaseName:'en66_production_fixture',operatorUser:'en66_operator_fixture',approvalReference:'synthetic-operator-approval-fixture',acknowledgement:'DELETE_EN66_PERSONAL_DATA_AFTER_90_DAYS' as const};
 expect(retentionExecutionAuthorized(identity,'en66_production_fixture',authorization)).toBe(true);
 expect(retentionExecutionAuthorized({...identity,username:'en66_app_fixture'},'en66_production_fixture',authorization)).toBe(false);
 expect(retentionExecutionAuthorized(identity,'wrong-target',authorization)).toBe(false);
});
