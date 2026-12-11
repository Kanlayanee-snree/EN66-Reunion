import {it,expect} from 'vitest';
import {sixCalendarMonthsBangkok,retentionDeadline,validatePolicyChange,collectionStopped} from './event-lifecycle';
it('adds six Bangkok calendar months with month-end clamping and original wall-clock preservation',()=>{
 for(const [opening,expected] of [
  ['2026-08-30T17:15:30.123Z','2027-02-27T17:15:30.123Z'],
  ['2023-08-30T17:00:00.000Z','2024-02-28T17:00:00.000Z'],
  ['2026-01-30T17:00:00.000Z','2026-07-30T17:00:00.000Z'],
  ['2026-08-31T18:00:00.000Z','2027-02-28T18:00:00.000Z'],
 ])expect(sixCalendarMonthsBangkok(new Date(opening)).toISOString()).toBe(expected);
});
it('takes the earliest applicable deadline and never extends an already pinned limit',()=>{
 const p={surveyOpenedAt:new Date('2026-01-01T00:00:00Z'),actualEndsAt:new Date('2026-03-01T00:00:00Z'),cancellationAnnouncedAt:new Date('2026-03-10T00:00:00Z'),postponedIndefinitely:true};
 expect(retentionDeadline(p)).toMatchObject({basis:'cancellation',deadline:new Date('2026-04-09T00:00:00Z')});
 expect(retentionDeadline({...p,deletionDeadlineAt:new Date('2026-02-01T00:00:00Z')})!.deadline.toISOString()).toBe('2026-02-01T00:00:00.000Z');
 expect(retentionDeadline({})).toBeNull();
});
it('preserves actual opening/end/cancellation facts, sticky postponement and rejects invented future facts',()=>{
 const opening=new Date('2026-01-01T00:00:00Z'),now=new Date('2027-01-01T00:00:00Z');
 expect(()=>validatePolicyChange({surveyOpenedAt:opening},{surveyOpenedAt:new Date('2026-02-01T00:00:00Z')},now)).toThrow();
 expect(()=>validatePolicyChange({postponedIndefinitely:true},{postponedIndefinitely:false},now)).toThrow();
 expect(()=>validatePolicyChange({},{lifecycle:'postponed_indefinitely'},now)).toThrow();
 expect(()=>validatePolicyChange({},{cancellationAnnouncedAt:new Date('2028-01-01T00:00:00Z')},now)).toThrow();
 expect(validatePolicyChange({surveyOpenedAt:opening},{lifecycle:'postponed_indefinitely'},now)).toMatchObject({surveyOpenedAt:opening,postponedIndefinitely:true});
});
it('separates immediate collection stop from the maximum personal-data access/deletion deadline',()=>{
 const cancellationAnnouncedAt=new Date('2026-04-01T00:00:00Z');
 expect(collectionStopped({cancellationAnnouncedAt},new Date('2026-04-02T00:00:00Z'))).toBe(true);
 const d=retentionDeadline({cancellationAnnouncedAt})!.deadline;
 expect(d.toISOString()).toBe('2026-05-01T00:00:00.000Z');
 expect(collectionStopped({actualEndsAt:cancellationAnnouncedAt},new Date(cancellationAnnouncedAt.getTime()+90*86400000-1))).toBe(false);
 expect(collectionStopped({actualEndsAt:cancellationAnnouncedAt},new Date(cancellationAnnouncedAt.getTime()+90*86400000))).toBe(true);
});
