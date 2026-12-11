import {test,expect} from '@playwright/test';
import {PrismaClient} from '@prisma/client';
import {hashPassword} from '../../src/features/server/organizer';
import {captureVisual} from './artifacts';
test.skip(process.env.EN66_API_TEST!=='1','Dedicated M19.2 synthetic final closure check');
test.skip(process.env.EN66_M192_CLOSE_DRAW!=='1','Explicit one-time closure check; run last on a disposable synthetic fixture');
test('verified prize completion deletes only draw identities and keeps registration playable',async({page})=>{
 const url=process.env.EN66_M162_TEST_DATABASE_URL!;const u=new URL(url);expect(u.hostname).toBe('127.0.0.1');expect(u.port).toBe('55489');expect(u.pathname).toBe('/en66_m192_test');
 const db=new PrismaClient({datasources:{db:{url}}});
 try{
  const accepted=await db.acceptedResponse.count(),username='m192-final-'+crypto.randomUUID(),password='synthetic-closure-passphrase';
  await db.organizer.create({data:{username,role:'draw_admin',passwordHash:await hashPassword(password)}});
  const alreadyClosed=Boolean(await db.drawClosure.findUnique({where:{id:'en66'}}));
  await page.goto('/organizer');await page.getByLabel('บัญชีผู้จัดงาน').fill(username);await page.getByLabel('รหัสผ่าน',{exact:true}).fill(password);await page.getByRole('button',{name:'เข้าสู่ระบบ',exact:true}).click();await page.getByRole('button',{name:'แสดงข้อมูล',exact:true}).click();
  if(!alreadyClosed){
   await page.getByLabel('คุณยืนยันว่าแจกของรางวัลและตรวจผู้รับครบแล้ว').check();await page.getByRole('button',{name:'ตรวจล่วงหน้าก่อนลบ'}).click();await expect(page.getByRole('status')).toContainText('ตรวจล่วงหน้า');expect(await db.drawClosure.count()).toBe(0);
   await page.getByRole('button',{name:'ยืนยันลบทะเบียนรางวัล'}).click();await expect(page.getByRole('status')).toContainText('ลบข้อมูลรางวัลแล้ว');
  }else await expect(page.getByText('ทะเบียนรางวัลปิดแล้วหรือครบกำหนดเก็บ ข้อมูลไม่เปิดให้เข้าถึง')).toBeVisible();
  expect(await db.drawEntry.count()).toBe(0);expect(await db.acceptedResponse.count()).toBe(accepted);
  expect(await page.evaluate(async()=>(await (await fetch('/api/organizer/draw-completion',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({confirm:'prizes-distributed-and-recipients-verified',execute:true})})).json()).status)).toBe('already_closed');
  await page.goto('/start');await expect(page.getByLabel(/สนใจร่วม Lucky Draw/)).toBeDisabled();await expect(page.getByText(/ทะเบียนรางวัลปิดแล้ว คุณยังเล่น/)).toBeVisible();
  await page.locator('[data-privacy-ack] input').check();await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill('เล่นต่อโดยไม่ร่วมรางวัล');await page.getByLabel(/สาขาวิศวกรรม/).selectOption('Soft-En');await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();await page.getByRole('button',{name:'รับ Guest Pass'}).click();await expect(page.locator('.guest-pass')).toContainText('เล่นต่อโดยไม่ร่วมรางวัล');
  await captureVisual(page,{path:'registration-after-prize-closure.png'});
 }finally{await db.$disconnect();}
});
