import {test,expect} from '@playwright/test';
test('concert and ticket preview preserves choices and animates reversible allocation',async({page},info)=>{
 await page.goto('/concert-preview');
 for(const name of ['ป๊อป','ร็อก','อินดี้','ฮิปฮอป','ลูกทุ่ง','อิเล็กทรอนิกส์','ไม่เจาะจง']){
  const button=page.getByRole('button',{name,exact:true});await button.click();
  await expect(page.locator('.concert-environment')).toHaveAttribute('data-genre',name);
  await button.click();
 }
 await page.screenshot({path:`screenshots/m7-ticket-${info.project.name}-concert.png`,fullPage:true});
 await page.getByRole('button',{name:'การแสดง',exact:true}).click();
 for(const name of ['ศิลปินที่มีชื่อเสียง','วงคัฟเวอร์','ดีเจ','การแสดงนักศึกษา','ไม่มีคอนเสิร์ต','ไม่แน่ใจ']){
  await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.concert-environment')).toHaveAttribute('data-performance',name);
 }
 await page.getByRole('button',{name:'ศิลปิน',exact:true}).click();
 const artistInput=page.getByRole('textbox',{name:'รายชื่อศิลปินสมมติ'});
 await artistInput.pressSequentially('A, B');
 await expect(artistInput).toHaveValue('A, B');
 await expect(page.locator('.concert-screen [data-artist-rank]')).toHaveCount(2);
 await page.getByRole('button',{name:'ตั๋วพลังงาน',exact:true}).click();
 await page.screenshot({path:`screenshots/m7-ticket-${info.project.name}-empty.png`,fullPage:true});
 await page.getByRole('button',{name:'ภาพหมู่',exact:false}).click();
 await expect(page.getByLabel('ตั๋วว่าง 2 ใบ')).toBeVisible();
 const flight=page.locator('[data-ticket-flight]');await expect(flight).toBeVisible();
 await flight.evaluate(element=>element.getAnimations().forEach(a=>{a.pause();a.currentTime=0}));
 await expect(page.getByRole('button',{name:'นำตั๋วออกจาก ภาพหมู่'})).toHaveAttribute('data-in-flight','true');
 await expect(page.locator('[data-station="ภาพหมู่"] [data-ticket-marker]')).toHaveCount(0);
 await page.keyboard.press('Tab');
 await page.getByRole('button',{name:'นำตั๋วออกจาก ภาพหมู่'}).focus();
 expect(await page.getByRole('button',{name:'นำตั๋วออกจาก ภาพหมู่'}).evaluate(el=>getComputedStyle(el).opacity)).toBe('1');
 await page.screenshot({path:`screenshots/m7-ticket-${info.project.name}-ticket-before.png`,fullPage:true});
 await flight.evaluate(element=>element.getAnimations().forEach(a=>{a.currentTime=300}));
 await page.screenshot({path:`screenshots/m7-ticket-${info.project.name}-ticket-during.png`,fullPage:true});
 await flight.evaluate(element=>element.getAnimations().forEach(a=>a.finish()));
 await page.screenshot({path:`screenshots/m7-ticket-${info.project.name}-ticket-after.png`,fullPage:true});
 await page.getByRole('button',{name:'นำตั๋วออกจาก ภาพหมู่'}).click();await expect(page.getByLabel('ตั๋วว่าง 3 ใบ')).toBeVisible();
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'เกมข้ามสาขา',exact:false}).click();await expect(page.locator('[data-ticket-flight]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
