import {test,expect,devices} from '@playwright/test';
import {PrismaClient} from '@prisma/client';
import {hashPassword} from '../../src/features/server/organizer';
import {createParticipant,issueSession,createDraft,saveDraft,finalize} from '../../src/features/server/persistence';
import {loadAnonymousPlanning} from '../../src/features/server/anonymous-planning';
import {runRetention} from '../../src/features/server/privacy-operations';
import {retentionDeadline} from '../../src/features/server/event-lifecycle';
import {questions} from '../../src/features/story/dream';
import {initialAvatar} from '../../src/features/avatar/config';
import {captureVisual} from './artifacts';
test.skip(process.env.EN66_RELEASE_GATE_E2E!=='1','Dedicated one-time synthetic lifecycle fixtures required');
test('notice, voluntary registration, immutable Bangkok policy, withdrawal and retained analytics',async({page,browser,baseURL},info)=>{
 test.setTimeout(90000);
 const mobile=info.project.name.includes('mobile');const url=process.env[mobile?'EN66_RELEASE_MOBILE_DATABASE_URL':'EN66_RELEASE_DESKTOP_DATABASE_URL']!;
 const u=new URL(url);expect(u.hostname).toBe('127.0.0.1');expect(u.port).toBe('55489');expect(u.pathname).toMatch(/^\/en66_master_ops_m192gateweb[dm][0-9]*$/);
 const db=new PrismaClient({datasources:{db:{url}}});const contexts=[];
 try{
  expect(await db.participant.count()).toBe(0);
  const username='synthetic-release-admin',password='synthetic-release-passphrase';await db.organizer.create({data:{username,passwordHash:await hashPassword(password),role:'admin'}});
  await page.goto('/organizer');await page.getByLabel('บัญชีผู้จัดงาน').fill(username);await page.getByLabel('รหัสผ่าน',{exact:true}).fill(password);await page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();
  await page.getByLabel('เวลาเปิดสำรวจเดิม (ไทย)',{exact:true}).fill('2026-12-01T10:00');await page.getByRole('button',{name:'บันทึกสถานะและกำหนดลบ',exact:true}).click();await expect(page.getByRole('status')).toContainText('บันทึกสถานะ');
  const opening=(await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}})).surveyOpenedAt;expect(opening).toEqual(new Date('2026-12-01T03:00Z'));await expect(page.getByLabel('เวลาเปิดสำรวจเดิม (ไทย)',{exact:true})).toBeDisabled();
  const answers=Object.fromEntries(questions.filter(q=>q.id!=='artist_premium'&&q.id!=='suggestions').map(q=>[q.id,q.type==='text'?(q.optional?[]:['synthetic category']):[q.options![0]]]));
  for(let i=0;i<10;i++){const p=await createParticipant(db,{name:'synthetic fixture',major:'Soft-En',luckyDraw:false,digits:''});const s=await issueSession(db,p.id,new Date(Date.now()+3600000));const r=await createDraft(db,s.token,initialAvatar);await saveDraft(db,s.token,r.id,0,{answers,story:{events:[]},avatar:initialAvatar});await finalize(db,s.token,r.id,1,'web-fixture-'+i);}
  const before=await loadAnonymousPlanning(db);
  const first=await browser.newContext({...devices[mobile?'Pixel 5':'Desktop Chrome'],baseURL});contexts.push(first);const player=await first.newPage();
  await player.goto('/start');await expect(player.locator('[data-privacy-ack] input')).not.toBeChecked();await expect(player.getByLabel(/สนใจร่วม Lucky Draw/)).not.toBeChecked();
  await player.locator('[data-full-privacy-notice] summary').click();await expect(player.locator('[data-full-privacy-notice]')).toContainText('กัลยาณี แสงนารี');await expect(player.locator('[data-full-privacy-notice]')).toContainText('kanlayanee.snree@gmail.com');await expect(player.locator('[data-full-privacy-notice]')).toContainText('หกเดือนปฏิทิน');await player.locator('[data-full-privacy-notice] summary').click();
  await player.getByLabel(/ชื่อหรือชื่อเล่น/).fill('synthetic guest');await player.getByLabel(/สาขาวิศวกรรม/).selectOption('Soft-En');await player.getByLabel(/สนใจร่วม Lucky Draw/).check();await player.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill('0042');await expect(player.getByRole('button',{name:'ไปแต่งตัวกัน'})).toBeDisabled();await player.locator('[data-privacy-ack] input').check();
  await captureVisual(player,{path:'registration-notice-summary.png'});await player.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();await player.getByRole('button',{name:'ข้ามบทสนทนา'}).click();await player.getByRole('button',{name:'รับ Guest Pass'}).click();await expect(player.locator('.guest-pass')).toContainText('synthetic guest');
  await player.reload();const recovery=await player.evaluate(async()=>await (await fetch('/api/player/session')).json());expect(recovery.registered).toBe(true);expect(recovery.participant).not.toHaveProperty('name');expect(JSON.stringify(recovery)).not.toContain('0042');
  await page.getByRole('combobox',{name:/^สถานะงาน/}).selectOption('postponed_indefinitely');await page.getByRole('button',{name:'บันทึกสถานะและกำหนดลบ',exact:true}).click();await expect(page.getByRole('status')).toContainText('บันทึกสถานะ');
  const cap=(await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}})).deletionDeadlineAt;expect(cap).toEqual(new Date('2027-06-01T03:00Z'));
  const second=await browser.newContext({...devices[mobile?'Pixel 5':'Desktop Chrome'],baseURL});contexts.push(second);const ordinary=await second.newPage();await ordinary.goto('/start');await expect(ordinary.getByRole('button',{name:'ไปแต่งตัวกัน'})).toBeDisabled();
  const paused=await ordinary.evaluate(async()=>{const r=await fetch('/api/player/session');return {cookie:r.headers.get('set-cookie'),body:await r.json()};});expect(paused.body.collectionOpen).toBe(false);expect((await second.cookies()).some(c=>c.name==='__Host-en66_session')).toBe(false);
  await page.getByRole('combobox',{name:/^สถานะงาน/}).selectOption('active');await page.getByRole('button',{name:'บันทึกสถานะและกำหนดลบ',exact:true}).click();await expect(page.getByRole('status')).toContainText('บันทึกสถานะ');expect((await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}})).deletionDeadlineAt).toEqual(cap);
  const registrations:Record<string,unknown>[]=[];ordinary.on('request',r=>{if(r.url().endsWith('/api/player/registration'))registrations.push(r.postDataJSON());});await ordinary.reload();await ordinary.locator('[data-privacy-ack] input').check();await ordinary.getByLabel(/ชื่อหรือชื่อเล่น/).fill('ordinary client-only nickname');await ordinary.getByLabel(/สาขาวิศวกรรม/).selectOption('Soft-En');await ordinary.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();await expect(ordinary.getByRole('button',{name:'ข้ามบทสนทนา'})).toBeVisible();expect(registrations[0]).not.toHaveProperty('name');expect(registrations[0].digits).toBe('');
  await page.getByRole('combobox',{name:/^สถานะงาน/}).selectOption('cancelled');await page.getByLabel('เวลาประกาศยกเลิกจริง (ไทย)',{exact:true}).fill('2026-12-10T10:00');await page.getByRole('button',{name:'บันทึกสถานะและกำหนดลบ',exact:true}).click();await expect(page.getByRole('status')).toContainText('บันทึกสถานะ');
  const policy=await db.eventPolicy.findUniqueOrThrow({where:{id:'en66'}}),limit=retentionDeadline(policy)!;expect(limit.deadline).toEqual(new Date('2027-01-09T03:00Z'));expect(policy.actualEndsAt).toBeNull();expect(policy.surveyOpenedAt).toEqual(opening);
  await captureVisual(page,{path:'organizer-cancellation-deadline.png'});
  await player.goto('/privacy');await player.getByRole('button',{name:'ยกเลิก Lucky Draw และลบข้อมูลรางวัล'}).click();await expect(player.getByRole('status')).toContainText('ยกเลิก Lucky Draw และลบชื่อ');expect(await db.drawEntry.count()).toBe(0);expect(await loadAnonymousPlanning(db)).toEqual(before);
  expect(await ordinary.evaluate(async()=>(await fetch('/api/player/runs',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status)).toBe(409);
  expect((await runRetention(db,{execute:true,now:limit.deadline,confirmDatabase:u.pathname.slice(1)})).status).toBe('executed');expect(await db.participant.count()).toBe(0);expect(await loadAnonymousPlanning(db)).toEqual(before);
  await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();await expect(page.getByText('สถิตินิรนามคงที่หลังลบข้อมูลรายคน')).toBeVisible();const csv=await page.evaluate(async()=>{const r=await fetch('/api/organizer/export?kind=aggregate');return {status:r.status,text:await r.text()};});expect(csv.status).toBe(200);expect(csv.text).not.toContain('0042');expect(csv.text).not.toContain('ordinary client-only nickname');expect(csv.text).toContain('"majors"');await captureVisual(page,{path:'retained-planning-analytics.png'});
  expect(await player.evaluate(async()=>(await fetch('/api/player/session')).status)).toBe(410);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }finally{for(const context of contexts)await context.close();await db.$disconnect();}
});
