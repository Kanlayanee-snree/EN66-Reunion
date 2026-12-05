import {test,expect} from '@playwright/test';
test('music zones retain choices and return without forced motion',async({page},info)=>{
 await page.goto('/zone-preview');
 for(const [zone,actions,modes] of [['Karaoke',['ร้องเพลงกับเพื่อน','นั่งฟังเพลง'],['sing','listen']],['Dance Floor',['เต้นกับเพื่อน','ฟังเพลงอยู่ข้าง ๆ'],['dance','listen']]] as const){
  await page.getByRole('button',{name:`สำรวจ ${zone}`,exact:true}).click();
  const scene=page.locator('.zone-experience');
  await scene.screenshot({path:`screenshots/${process.env.E2E_SCREENSHOT_PREFIX ?? "m9d2"}-${info.project.name}-${zone.replaceAll(' ','-')}-arrival.png`});
  await page.getByRole('button',{name:'เข้าไปดู'}).click();await page.getByRole('button',{name:'เลือกว่าจะทำอะไร'}).click();
  await page.getByRole('button',{name:actions[0],exact:true}).click();await expect(scene).toHaveAttribute('data-activity-mode',modes[0]);
  await scene.screenshot({path:`screenshots/${process.env.E2E_SCREENSHOT_PREFIX ?? "m9d2"}-${info.project.name}-${zone.replaceAll(' ','-')}-active.png`});
  await page.getByRole('button',{name:'เลือกใหม่'}).click();await page.getByRole('button',{name:actions[1],exact:true}).click();await expect(scene).toHaveAttribute('data-activity-mode',modes[1]);
  if(zone==='Dance Floor') await page.getByRole('button',{name:'อยู่ตรงนี้สักครู่'}).click();
  await page.getByRole('button',{name:'เก็บช่วงเวลานี้'}).click();await expect(scene).toHaveAttribute('data-zone-beat','resolution');
  await scene.screenshot({path:`screenshots/${process.env.E2E_SCREENSHOT_PREFIX ?? "m9d2"}-${info.project.name}-${zone.replaceAll(' ','-')}-resolution.png`});
  await page.getByRole('button',{name:'กลับไปดูแผนที่'}).click();
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'สำรวจ Dance Floor (เยี่ยมชมแล้ว)'}).click();
 await page.getByRole('button',{name:'เข้าไปดู'}).click();await page.getByRole('button',{name:'เลือกว่าจะทำอะไร'}).click();await page.getByRole('button',{name:'เต้นกับเพื่อน',exact:true}).click();
 await expect(page.locator('.activity-light')).toHaveCSS('animation-name','none');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
