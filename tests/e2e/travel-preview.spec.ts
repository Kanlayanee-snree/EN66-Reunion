import {expect,test} from "@playwright/test";
test("travel and venue preview preserves choices and switches the environment",async({page},info)=>{
 await page.goto('/travel-preview');
 for(const [name,kind] of [["รถสาธารณะ","public"],["รถส่วนตัว","private"],["ไปกับเพื่อน","friends"],["ยังไม่แน่ใจ","undecided"]]){
  await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.travel-environment')).toHaveAttribute('data-travel-kind',kind);
  if(kind === 'friends') {
   await expect(page.locator('.travel-environment')).toHaveAttribute('data-arrival-view','friends');
   await expect(page.locator('.travel-route-marker')).toHaveCount(0);
   await expect(page.locator('.dream-screen')).toHaveCSS('background-image',/friends-carpool-arrival-m9a/);
   await page.screenshot({path:`screenshots/m9a-${info.project.name}-friends-arrival.png`,fullPage:true});
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole('button',{name:'รถสาธารณะ',exact:true}).click();
 await page.screenshot({path:`screenshots/m3-${info.project.name}-travel.png`,fullPage:true});
 await page.getByRole('button',{name:'ยืนยัน →'}).click();
 for(const [name,file] of [["ห้องจัดเลี้ยงโรงแรม","venue-hotel-v1.png"],["ร้านอาหารเหมาทั้งร้าน","venue-restaurant-v1.png"],["สถานที่แสดงดนตรี","venue-music-v1.png"],["พื้นที่จัดงานกลางแจ้ง","venue-outdoor-v1.png"]]){
  await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.venue-environment')).toHaveAttribute('data-venue-image',new RegExp(file));
  await expect(page.locator('.dream-card .venue-environment')).toHaveCount(0);
 }
 await page.getByRole('button',{name:'ยังไม่แน่ใจ',exact:true}).click();await expect(page.locator('.venue-environment')).toHaveAttribute('data-venue-image','none');
 await page.getByRole('button',{name:'ห้องจัดเลี้ยงโรงแรม',exact:true}).click();
 const scene=page.locator('.venue-environment');
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a){a.pause();a.currentTime=0;}});
 await page.screenshot({path:`screenshots/m3-${info.project.name}-transition-before.png`,fullPage:true});
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a)a.currentTime=225;});
 await page.screenshot({path:`screenshots/m3-${info.project.name}-transition-during.png`,fullPage:true});
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a)a.finish();});
 await page.screenshot({path:`screenshots/m3-${info.project.name}-transition-after.png`,fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.venue-environment')).toHaveCSS('animation-name','none');
 await page.screenshot({path:`screenshots/m3-${info.project.name}-venue.png`,fullPage:true});
 await page.getByRole('button',{name:'ยืนยัน →'}).click();await expect(page.getByRole('status')).toContainText('ยืนยันตัวอย่างแล้ว');await expect(page.locator('.venue-environment')).toHaveAttribute('data-arrival','true');
});
