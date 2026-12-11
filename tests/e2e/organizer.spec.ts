import {test,expect} from '@playwright/test';
import {PrismaClient} from '@prisma/client';
import {hashPassword} from '../../src/features/server/organizer';
import {questions} from '../../src/features/story/dream';
import {captureVisual} from './artifacts';
test.skip(process.env.EN66_API_TEST!=='1','Requires isolated synthetic player and organizer DB');
const origin=process.env.EN66_API_TEST_ORIGIN??'http://127.0.0.1:3195';
test('organizer browser auth, analytics, private exports, review and role isolation',async({page,context})=>{
 const url=process.env.EN66_M162_TEST_DATABASE_URL!;const parsed=new URL(url);expect(parsed.hostname).toBe('127.0.0.1');expect(parsed.port).toBe('55489');expect(['/en66_m162_test','/en66_m192_test']).toContain(parsed.pathname);
 const db=new PrismaClient({datasources:{db:{url}}});const username='synthetic-'+crypto.randomUUID();const password='synthetic-organizer-test-only';
 try{
  await db.organizer.create({data:{username,passwordHash:await hashPassword(password),role:'analyst'}});
  await page.goto(origin+'/organizer');
  expect((await page.request.get(origin+'/api/organizer/overview')).status()).toBe(401);
  await page.getByLabel('บัญชีผู้จัดงาน').fill(username);await page.getByLabel('รหัสผ่าน',{exact:true}).fill(password);await page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();
  await expect(page.getByRole('heading',{name:'EN66 · จัดงานด้วยข้อมูลจริง'})).toBeVisible();
  const cookie=(await context.cookies()).find(c=>c.name==='__Host-en66_organizer');expect(cookie).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict'});
  expect(await page.evaluate(()=>document.cookie)).not.toContain('__Host-en66_organizer');
  await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();await expect(page.getByRole('heading',{name:questions[0].prompt,exact:true})).toBeVisible();
  await captureVisual(page,{path:'organizer-overview.png',fullPage:true});
  const csv=await page.evaluate(async()=>{const response=await fetch('/api/organizer/export?kind=aggregate');return {status:response.status,text:await response.text()};});expect(csv.status).toBe(200);const text=csv.text;expect(text).not.toContain('tokenHash');expect(text).not.toContain('student');
  expect(await page.evaluate(async()=>(await fetch('/api/organizer/draw-export')).status)).toBe(401);
  expect((await page.request.post(origin+'/api/organizer/review',{headers:{origin:'https://attacker.invalid'},data:{}})).status()).toBe(403);
  await page.getByRole('button',{name:'ตรวจหมวดคำตอบ',exact:true}).click();await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();await page.getByRole('button',{name:'เลือกหมวดนี้เพื่อตรวจ',exact:true}).first().click();await expect(page.getByLabel('คำตอบต้นฉบับ',{exact:true})).not.toHaveValue('');
  await page.getByLabel('คำตอบต้นฉบับ',{exact:true}).fill('synthetic-'+username);await page.getByLabel('ชื่อกลุ่มที่ตรวจแล้ว',{exact:true}).fill('<img src=x onerror=alert(1)>');await page.getByRole('button',{name:'บันทึกการตรวจ',exact:true}).click();await expect(page.getByRole('status')).toContainText('บันทึกการตรวจแล้ว');
  await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();await expect(page.locator('main')).toContainText('<img src=x onerror=alert(1)>');expect(await page.locator('main img').count()).toBe(0);
  await expect(page.getByRole('button',{name:'ผู้ตอบแบบสำรวจ',exact:true})).toHaveCount(0);
  expect(await page.evaluate(async()=>(await fetch('/api/organizer/participants')).status)).not.toBe(200);
  expect(await page.evaluate(async()=>(await fetch('/api/organizer/export?kind=accepted')).status)).toBe(400);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole('button',{name:'ออกจากระบบ',exact:true}).click();await expect(page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true})).toBeVisible();expect(await page.evaluate(async()=>(await fetch('/api/organizer/overview')).status)).toBe(401);
 const drawUsername='synthetic-'+crypto.randomUUID();await db.organizer.create({data:{username:drawUsername,passwordHash:await hashPassword(password),role:'draw_admin'}});
  await page.getByLabel('บัญชีผู้จัดงาน').fill(drawUsername);await page.getByLabel('รหัสผ่าน',{exact:true}).fill(password);await page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();
  await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();await expect(page.getByRole('columnheader',{name:'เลขท้าย',exact:true})).toBeVisible();
  const drawExport=await page.evaluate(async()=>{const response=await fetch('/api/organizer/draw-export');return {status:response.status,body:await response.text(),cache:response.headers.get('cache-control')};});expect(drawExport.status).toBe(200);expect(drawExport.body).toContain('"0042"');expect(drawExport.body).not.toContain("'0042");expect(drawExport.cache).toBe('no-store');
  expect(await page.evaluate(async()=>(await fetch('/api/organizer/overview')).status)).toBe(401);
  await captureVisual(page,{path:'organizer-draw.png',fullPage:true});
 }finally{await db.$disconnect();}
});
