import { expect, test } from '@playwright/test';

test('the revised catalog completes without optional skips or scene interstitials', async ({page})=>{
 test.setTimeout(180000);
 const started=Date.now();
 const noArtist=process.env.E2E_NO_ARTIST==='1';
 await page.goto('/start');
 await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill('ตัวอย่าง');
 await page.getByLabel(/สาขาวิศวกรรม/).selectOption('วิศวกรรมคอมพิวเตอร์');
 await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();
 await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();
 await page.getByRole('button',{name:'รับ Guest Pass'}).click();
 await page.getByRole('button',{name:'ต่อไป →',exact:true}).click();
 await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();
 await page.getByLabel('ความเร็วเรื่องราว').selectOption('2');
 await expect(page.getByLabel('ความเร็วเรื่องราว')).toHaveValue('2');
 const seen:string[]=[];
 for(let scene=0;scene<10;scene++) {
  await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({timeout:20000});
  const intro=page.getByRole('button',{name:'ต่อไป →',exact:true});
  if(scene===0 && await intro.isVisible()) {
    await expect(page.locator('.dream-screen')).toHaveAttribute('data-presentation-mode','narrative');
    const barGeometry=await page.locator('.narrative-control-bar').evaluate(bar=>{
      const br=bar.getBoundingClientRect();
      const pauseBtn=bar.querySelector('.playback-icon-btn')!.getBoundingClientRect();
      const nextBtn=bar.querySelector('.narrative-next-btn')!.getBoundingClientRect();
      return {
        barCenter: br.left + br.width / 2,
        pauseCenter: pauseBtn.left + pauseBtn.width / 2,
        nextWidthRatio: nextBtn.width / br.width,
        sameRow: Math.abs(pauseBtn.top + pauseBtn.height / 2 - (nextBtn.top + nextBtn.height / 2)) < 4,
      };
    });
    expect(Math.abs(barGeometry.pauseCenter - barGeometry.barCenter)).toBeLessThanOrEqual(2);
    expect(barGeometry.nextWidthRatio).toBeLessThan(0.45);
    expect(barGeometry.sameRow).toBe(true);
    const pause=page.getByRole('button',{name:'หยุดชั่วคราว'});
    await pause.click();
    await page.waitForTimeout(2500);
    await expect(page.locator('.dream-screen.dream-scene-0[data-presentation-mode="narrative"]')).toBeVisible();
    await page.getByRole('button',{name:'เล่นต่อ'}).click();
  }
  if(await intro.isVisible()) await intro.click();
  for(let guard=0;guard<30;guard++) {
   if(!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
   if(await page.locator('[data-encounter-story="true"]').isVisible()) {
    if(scene===1) {
     await expect(page.getByRole('button',{name:'ข้ามเรื่องนี้'})).toHaveCount(0);
     const opt=page.locator('[data-encounter-story="true"] .dream-options button').first();
     await opt.click();
     await expect(opt).toHaveAttribute('aria-pressed','true');
     await expect(page.locator('[data-encounter-story="true"]')).toBeVisible();
     await page.getByRole('button',{name:'ยืนยัน →'}).click();
     continue;
    }
    const skip=page.getByRole('button',{name:'ข้ามเรื่องนี้'});
    if(await skip.isVisible()) {await skip.click();continue;}
   }
   const skip=page.getByRole('button',{name:'ข้ามเรื่องนี้'});
   if(await skip.isVisible()) {await skip.click();continue;}
   const card=page.locator('.dream-card[data-question-id]');
   const id=await card.count() ? await card.getAttribute('data-question-id') : null;
   if(id) {
    seen.push(id);
    await expect(page.locator('.dream-screen')).toHaveAttribute('data-presentation-mode','question');
    await expect(page.getByRole('button',{name:'ต่อไป →',exact:true})).toHaveCount(0);
    await expect(page.getByRole('button',{name:'หยุดชั่วคราว'})).toHaveCount(0);
    await expect(page.locator('[data-reaction-overlay="true"]')).toHaveCount(0);
    if(id==='theme') await card.locator('textarea').fill('คืนดาว');
    else if(id==='dress') await card.locator('.interaction-dress button').first().click();
    else if(id==='artists' && !noArtist) await card.locator('textarea').fill('ศิลปินตัวอย่าง A');
    else if(id==='artists') { /* empty optional nomination is confirmed explicitly */ }
    else if(id==='food') await card.locator('.food-menu button').first().click();
    else await card.locator('.dream-options button').first().click();
    await page.getByRole('button',{name:'ยืนยัน →'}).click();
    await expect(page.locator('.dream-card [role=alert]')).toHaveCount(0);
    const skipsReaction = id === 'budget_comfort' || id === 'budget_max' || id === 'extras' || id === 'attendance' || (id === 'priorities' && !noArtist);
    if(!skipsReaction) {
      await expect(page.locator('.dream-screen')).toHaveAttribute('data-presentation-mode','reaction');
      await expect(page.locator('[data-reaction-overlay="true"]')).toBeVisible();
      await expect(page.getByRole('button',{name:'ต่อไป →',exact:true})).toHaveCount(0);
      await expect(page.getByRole('button',{name:'หยุดชั่วคราว'})).toHaveCount(0);
      await expect(page.locator('.dream-screen')).not.toHaveAttribute('data-presentation-mode','reaction',{timeout:10000});
    }
    continue;
   }
   await expect(page.getByText('พร้อมไปฉากต่อไปแล้ว')).toHaveCount(0);
   await expect(page.getByRole('button',{name:'ข้ามคำถามเพิ่มเติม'})).toHaveCount(0);
   await page.waitForTimeout(300);
  }
 }
 await expect(page.getByText('จบเรื่องราวฉบับทดลอง')).toBeVisible({timeout:20000});
 expect(new Set(seen).size).toBe(noArtist?24:25);
 if(noArtist) expect(seen).not.toContain('artist_premium'); else expect(seen).toContain('artist_premium');
 expect(seen).not.toContain('diet');expect(seen).not.toContain('facilities');expect(seen).not.toContain('atmosphere');
 await page.getByRole('button',{name:'แก้ไขความเห็นเกี่ยวกับงาน'}).click();
 await page.getByLabel('เลือกคำถาม').selectOption('suggestions');
 await page.getByLabel('มีไอเดียหรืออยากฝากอะไรถึงทีมจัดงานไหม? (ไม่บังคับ)').fill('ตัวอย่างข้อเสนอ');
 await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
 await expect(page.getByRole('status')).toContainText('บันทึกคำตอบนี้');
 console.log(`catalog journey ${noArtist?'no-artist':'artist'}: ${seen.length} confirmations, ${((Date.now()-started)/1000).toFixed(1)}s scripted including 4.5s pause and test overhead`);
});
