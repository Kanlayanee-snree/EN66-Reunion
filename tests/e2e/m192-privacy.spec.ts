import {test,expect} from '@playwright/test';
import {PrismaClient} from '@prisma/client';
import {createHash} from 'node:crypto';
import {captureVisual} from './artifacts';
test.skip(process.env.EN66_API_TEST!=='1','Isolated synthetic production server required');
test('ordinary display name stays client-only; Guest Pass and refresh still work',async({page,context})=>{
 const payloads:Record<string,unknown>[]=[];
 page.on('request',r=>{if(r.url().endsWith('/api/player/registration'))payloads.push(r.postDataJSON());});
 await page.goto('/start');await page.locator('[data-privacy-ack] input').check();
 const name='ชื่อในเกมเท่านั้น';await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill(name);await page.getByLabel(/สาขาวิศวกรรม/).selectOption('Soft-En');
 await expect(page.getByLabel(/เลขท้ายรหัสนักศึกษา/)).toHaveCount(0);
 await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();await page.getByRole('button',{name:'รับ Guest Pass'}).click();
 await expect(page.locator('.guest-pass')).toContainText(name);expect(payloads).toHaveLength(1);expect(payloads[0]).not.toHaveProperty('name');expect(payloads[0].digits).toBe('');
 const url=process.env.EN66_M162_TEST_DATABASE_URL!;const u=new URL(url);expect(u.hostname).toBe('127.0.0.1');expect(u.port).toBe('55489');expect(u.pathname).toBe('/en66_m192_test');
 const db=new PrismaClient({datasources:{db:{url}}});try{
  const token=(await context.cookies()).find(c=>c.name==='__Host-en66_session')!.value;
  const session=await db.browserSession.findUniqueOrThrow({where:{tokenHash:createHash('sha256').update(token).digest('hex')},include:{participant:{include:{draw:true}}}});
  expect(session.participant).not.toHaveProperty('name');expect(session.participant.draw).toBeNull();
 }finally{await db.$disconnect();}
 await captureVisual(page,{path:'ordinary-guest-pass.png'});
 await page.reload();await page.getByRole('button',{name:'รับ Guest Pass'}).click();await expect(page.locator('.guest-pass')).toContainText('คุณ');await expect(page.locator('.guest-pass')).not.toContainText(name);
 const recovered=await page.evaluate(async()=>await (await fetch('/api/player/session')).json());expect(recovered.registered).toBe(true);expect(recovered.participant).not.toHaveProperty('name');
});
test('voluntary draw withdrawal is usable and leaves the registered game session intact',async({page})=>{
 await page.goto('/start');await page.locator('[data-privacy-ack] input').check();await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill('ทดสอบถอนรางวัล');await page.getByLabel(/สาขาวิศวกรรม/).selectOption('Soft-En');await page.getByLabel(/สนใจร่วม Lucky Draw/).check();await page.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill('0042');await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();await expect(page.getByRole('button',{name:'ข้ามบทสนทนา'})).toBeVisible();
 await page.goto('/privacy');await page.getByRole('button',{name:'ยกเลิก Lucky Draw และลบข้อมูลรางวัล'}).click();await expect(page.getByRole('status')).toContainText('ยกเลิก Lucky Draw และลบชื่อ');await expect(page.getByRole('button',{name:'ยกเลิก Lucky Draw และลบข้อมูลรางวัล'})).toHaveCount(0);
 const session=await page.evaluate(async()=>await (await fetch('/api/player/session')).json());expect(session.registered).toBe(true);expect(session.participant.luckyDraw).toBe(false);expect(JSON.stringify(session)).not.toContain('0042');
 expect(await page.evaluate(async()=>(await fetch('/api/player/draw/withdraw',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status)).toBe(200);
 await captureVisual(page,{path:'draw-withdrawn.png'});await page.getByRole('link',{name:'กลับเข้าเกม'}).click();await expect(page.getByRole('button',{name:'รับ Guest Pass'})).toBeVisible();
});
