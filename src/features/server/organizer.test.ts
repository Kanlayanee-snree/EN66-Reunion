import { describe,it,expect } from 'vitest';
import { hashPassword, verifyPassword, organizerCan, safeCsv } from './organizer';
describe('organizer security',()=>{
 it('uses salted password hashes and rejects malformed or incorrect passwords',async()=>{
  const hash=await hashPassword('synthetic-passphrase-only');
  expect(hash).not.toContain('synthetic-passphrase');
  expect(await verifyPassword('synthetic-passphrase-only',hash)).toBe(true);
  expect(await verifyPassword('incorrect',hash)).toBe(false);
  expect(await verifyPassword('anything','invalid')).toBe(false);
  expect(await hashPassword('synthetic-passphrase-only')).not.toBe(hash);
 });
 it('separates draw access from normal analysis',()=>{
  expect(organizerCan('analyst','draw')).toBe(false);
  expect(organizerCan('analyst','analytics')).toBe(true);
  expect(organizerCan('draw_admin','draw')).toBe(true);
  expect(organizerCan('draw_admin','participants')).toBe(false);
  expect(organizerCan('unknown','analytics')).toBe(false);
 });
 it('escapes Thai CSV and neutralizes formula prefixes including leading whitespace',()=>{
  const csv=safeCsv([['ชื่อ','เลขท้าย'],['=CMD()','0042'],[' \t+SUM(1,2)','ไทย"ทดสอบ']]);
  expect(csv).toContain('"\'=CMD()"');expect(csv).toContain('"0042"');
  expect(csv).toContain('"\' \t+SUM(1,2)"');expect(csv).toContain('ไทย""ทดสอบ');
 });
});
it('requires separate explicit production bootstrap authorization and an operator credential',async()=>{
 const {productionBootstrapAuthorized}=await import('./organizer');
 const target={url:new URL('postgresql://en66_bootstrap_fixture:synthetic@db.example.invalid/en66_production_fixture?sslmode=require&sslaccept=strict'),confirmation:'en66_production_fixture',operator:'en66_bootstrap_fixture',approvalReference:'synthetic-unit-approval',explicitFlag:true};
 expect(productionBootstrapAuthorized(target)).toBe(true);
 expect(productionBootstrapAuthorized({...target,explicitFlag:false})).toBe(false);
 expect(productionBootstrapAuthorized({...target,confirmation:'wrong'})).toBe(false);
 expect(productionBootstrapAuthorized({...target,operator:'en66_app_fixture'})).toBe(false);
});
