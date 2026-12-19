import { captureVisual } from "./artifacts";
import {expect,test} from "@playwright/test";
test("travel and venue preview preserves choices and switches the environment",async({page},info)=>{
 await page.goto('/travel-preview');
 for(const [name,kind] of [["รถสาธารณะ","public"],["รถส่วนตัว","private"],["ไปกับเพื่อน","friends"]]){
  await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.travel-environment')).toHaveAttribute('data-travel-kind',kind);
  if(kind === 'friends') {
   await expect(page.locator('.travel-environment')).toHaveAttribute('data-arrival-view','friends');
   await expect(page.locator('.travel-route-marker')).toHaveCount(0);
   await expect(page.locator('.travel-environment')).toHaveCSS('background-image',/friends-carpool-arrival-m9a/);
   await captureVisual(page, {path:`screenshots/m9a-${info.project.name}-friends-arrival.png`,fullPage:true});
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.getByRole('button',{name:'รถสาธารณะ',exact:true}).click();
 await captureVisual(page, {path:`screenshots/m3-${info.project.name}-travel.webp`,fullPage:true});
 await page.getByRole('button',{name:'ยืนยัน →'}).click();
 for(const [name,file] of [["ห้องจัดเลี้ยงโรงแรม","venue-hotel-v1.webp"],["ร้านอาหารเหมาทั้งร้าน","venue-restaurant-v1.webp"],["สถานที่แสดงดนตรี","venue-music-v1.webp"],["พื้นที่จัดงานกลางแจ้ง","venue-outdoor-v1.webp"]]){
  await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('.venue-environment')).toHaveAttribute('data-venue-image',new RegExp(file));
  await expect(page.locator('.dream-card .venue-environment')).toHaveCount(0);
 }
 await expect(page.getByRole('button',{name:'ยังไม่แน่ใจ',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'ห้องจัดเลี้ยงโรงแรม',exact:true}).click();
 const scene=page.locator('.venue-environment');
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a){a.pause();a.currentTime=0;}});
 await captureVisual(page, {path:`screenshots/m3-${info.project.name}-transition-before.png`,fullPage:true});
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a)a.currentTime=225;});
 await captureVisual(page, {path:`screenshots/m3-${info.project.name}-transition-during.png`,fullPage:true});
 await scene.evaluate(element=>{const a=element.getAnimations()[0];if(a)a.finish();});
 await captureVisual(page, {path:`screenshots/m3-${info.project.name}-transition-after.png`,fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.venue-environment')).toHaveCSS('animation-name','none');
 await captureVisual(page, {path:`screenshots/m3-${info.project.name}-venue.png`,fullPage:true});
 await page.getByRole('button',{name:'ยืนยัน →'}).click();await expect(page.getByRole('status')).toContainText('ยืนยันตัวอย่างแล้ว');await expect(page.locator('.venue-environment')).toHaveAttribute('data-arrival','true');
});
