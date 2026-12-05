import {expect,test} from "@playwright/test";
test("six zones reach separate resolutions without saving preferences",async({page},info)=>{
  await page.goto("/zone-preview");
  const cases=[["Photobooth","ถ่ายภาพกับเพื่อน"],["Karaoke","นั่งฟังเพลง"],["Game Zone","ช่วยต่อสะพาน"],["Chill Zone","นั่งพักเงียบ ๆ"],["Food Zone","แบ่งขนมกับเพื่อน"],["Dance Floor","เต้นกับเพื่อน"]] as const;
  for(const [zone,action] of cases){
    await page.getByRole('button',{name:`สำรวจ ${zone}`,exact:true}).click();
    const encounter=page.locator('.zone-experience');await expect(encounter).toHaveAttribute('data-zone-beat','arrival');
    await page.getByRole('button',{name:'เข้าไปดู'}).click();await expect(encounter).toHaveAttribute('data-zone-beat','setup');
    await page.getByRole('button',{name:'เลือกว่าจะทำอะไร'}).click();await expect(encounter).toHaveAttribute('data-zone-beat','choice');
    await page.getByRole('button',{name:action,exact:true}).click();await expect(encounter).toHaveAttribute('data-zone-beat','consequence');
    if(zone === 'Food Zone') {
      await expect(encounter.locator('.zone-stage-frame')).toHaveAttribute('data-scene-environment','Food Zone');
      await expect(encounter.locator('.zone-cast-npc')).toHaveAttribute('src', /khao\/share_dessert\.png/);
    } else await expect(encounter.locator('.zone-visual')).toBeVisible();
    if(zone==='Dance Floor') { await expect(page.getByRole('button',{name:'เก็บช่วงเวลานี้'})).toBeDisabled(); await page.getByRole('button',{name:'อยู่ตรงนี้สักครู่'}).click(); }
    await page.getByRole('button',{name:'เก็บช่วงเวลานี้'}).click();await expect(encounter).toHaveAttribute('data-zone-beat','resolution');
    if(zone==='Photobooth') { await expect(page.locator('.zone-photo-unavailable')).toBeVisible(); await expect(page.locator('.zone-camera figure img')).toHaveCount(0); }
    await page.screenshot({path:`screenshots/zone-preview-${info.project.name}-${zone.replaceAll(' ','-')}.png`,fullPage:true});
    await page.getByRole('button',{name:'กลับไปดูแผนที่'}).click();
    await expect(page.getByRole('button',{name:`สำรวจ ${zone} (เยี่ยมชมแล้ว)`})).toBeVisible();
  }
  expect(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length}))).toEqual({local:0,session:0});
});
