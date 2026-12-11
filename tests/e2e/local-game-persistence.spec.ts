import { expect, test } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { personas } from '../../src/features/story/persona-catalog';

test.skip(process.env.EN66_API_TEST !== '1', 'Isolated synthetic database only');

test('the revised catalog completes without optional skips or scene interstitials', async ({page,browserName})=>{
 test.setTimeout(180000);
 const started=Date.now();
 const network={completedRequests:0,responseBytes:0,requestBytes:0,writes:0,wireResponseBytes:0,cachedRequests:0};
 const cdp=browserName==='chromium'?await page.context().newCDPSession(page):null;
 if(cdp){await cdp.send('Network.enable');cdp.on('Network.loadingFinished',event=>{network.wireResponseBytes+=event.encodedDataLength;});cdp.on('Network.requestServedFromCache',()=>{network.cachedRequests++;});}
 const measurements:Promise<void>[]=[];
 page.on('requestfinished',request=>{measurements.push(request.sizes().then(size=>{network.completedRequests++;network.responseBytes+=size.responseBodySize+size.responseHeadersSize;network.requestBytes+=size.requestBodySize+size.requestHeadersSize;if(!['GET','HEAD'].includes(request.method()))network.writes++;}).catch(()=>{}));});
 const noArtist=process.env.E2E_NO_ARTIST==='1';
 const injectNetworkFault=process.env.E2E_CACHE_PROFILE!=='1';
 let interrupted=false;
 if(injectNetworkFault)await page.route('**/api/player/runs/*/finalize',async route=>{
  if(!interrupted){interrupted=true;await route.fetch();await route.abort('failed');}
  else await route.continue();
 });
 await page.goto('/start');
 await expect(page.locator('[data-privacy-ack] input')).toBeVisible();
 await page.locator('[data-privacy-ack] input').check();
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
      // Observe the same short reaction concurrently; sequential browser round trips
      // can straddle its legitimate automatic completion on a busy verification host.
      await Promise.all([
       expect(page.locator('.dream-screen')).toHaveAttribute('data-presentation-mode','reaction'),
       expect(page.locator('[data-reaction-overlay="true"]')).toBeVisible(),
       expect(page.getByRole('button',{name:'ต่อไป →',exact:true})).toHaveCount(0),
       expect(page.getByRole('button',{name:'หยุดชั่วคราว'})).toHaveCount(0),
      ]);
      await expect(page.locator('.dream-screen')).not.toHaveAttribute('data-presentation-mode','reaction',{timeout:10000});
    }
    if(id==='period') { await expect(page.locator('[data-save-status=\"saved\"]')).toBeVisible({timeout:10000}); await page.reload(); await expect(page.locator('.dream-screen.dream-scene-0')).toBeVisible({timeout:15000}); await page.getByLabel('ความเร็วเรื่องราว').selectOption('2'); }
    continue;
   }
   await expect(page.getByText('พร้อมไปฉากต่อไปแล้ว')).toHaveCount(0);
   await expect(page.getByRole('button',{name:'ข้ามคำถามเพิ่มเติม'})).toHaveCount(0);
   await page.waitForTimeout(300);
  }
 }
 if(injectNetworkFault){await expect(page.getByText('ส่งคำตอบไม่สำเร็จ')).toBeVisible({timeout:20000});await page.getByRole('button',{name:'ลองส่งคำตอบอีกครั้ง →'}).click();}
 else await expect(page.getByText('ส่งคำตอบไม่สำเร็จ')).toHaveCount(0);
 await expect(page.getByText('จบเรื่องราวฉบับทดลอง')).toBeVisible({timeout:20000});
 expect(new Set(seen).size).toBe(noArtist?24:25);
 if(noArtist) expect(seen).not.toContain('artist_premium'); else expect(seen).toContain('artist_premium');
 expect(seen).not.toContain('diet');expect(seen).not.toContain('facilities');expect(seen).not.toContain('atmosphere');
 const cookie=(await page.context().cookies()).find(c=>c.name==='__Host-en66_session'); expect(cookie?.httpOnly).toBe(true);
 const dbUrl=process.env.EN66_M162_TEST_DATABASE_URL!; const parsed=new URL(dbUrl); expect(parsed.hostname).toBe('127.0.0.1'); expect(parsed.port).toBe('55489'); expect(['/en66_m162_test','/en66_m192_test']).toContain(parsed.pathname);
 const db=new PrismaClient({datasources:{db:{url:dbUrl}}}); try { const row=await db.browserSession.findUniqueOrThrow({where:{tokenHash:createHash('sha256').update(cookie!.value).digest('hex')},include:{participant:{include:{accepted:{include:{playthrough:true}}}}}}); expect(row.participant.accepted?.playthrough.status).toBe('completed'); const result=await page.evaluate(async()=>await (await fetch('/api/player/result')).json()); expect(result.scoring.selectedPersonaId).toBe(JSON.parse(row.participant.accepted!.playthrough.score as string).selectedPersonaId); const name=personas.find(item=>item.id===result.scoring.selectedPersonaId)?.name; if(name) await expect(page.locator('.persona-result-card')).toContainText(name); } finally {await db.$disconnect();}
 await page.getByRole('button',{name:'แก้ไขความเห็นเกี่ยวกับงาน'}).click();
 await page.getByLabel('เลือกคำถาม').selectOption('suggestions');
 await page.getByLabel('มีไอเดียหรืออยากฝากอะไรถึงทีมจัดงานไหม? (ไม่บังคับ)').fill('ตัวอย่างข้อเสนอ');
 await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
 await expect(page.locator('.preference-editor [role="status"]')).toContainText('บันทึกคำตอบนี้แล้ว');
 const afterEdit=await page.evaluate(async()=>await (await fetch('/api/player/result')).json());
 expect(afterEdit.answers.suggestions).toEqual(['ตัวอย่างข้อเสนอ']);
 await page.getByRole('button',{name:'กลับไปหน้าจบเรื่อง'}).click();
 await page.getByRole('button',{name:/เล่นเรื่องนี้ใหม่/}).click();
 await expect(page.locator('.dream-screen.dream-scene-0')).toBeVisible();
 await page.getByRole('button',{name:'ต่อไป →',exact:true}).click();
 await expect(page.locator('.dream-screen.dream-scene-1')).toBeVisible({timeout:15000});
 await page.getByRole('button',{name:'หยุดชั่วคราว'}).click();
 await expect(page.locator('[data-save-status="saved"]')).toBeVisible({timeout:15000});
 await page.reload();
 await expect(page.locator('.dream-screen.dream-scene-1')).toBeVisible({timeout:15000});
 const afterUnfinishedReplay=await page.evaluate(async()=>await (await fetch('/api/player/result')).json());
 expect(afterUnfinishedReplay.runId).toBe(afterEdit.runId);
 for(let replayScene=1;replayScene<10;replayScene++) {
  await expect(page.locator(`.dream-screen.dream-scene-${replayScene}`)).toBeVisible({timeout:20000});
  const next=page.getByRole('button',{name:'ต่อไป →',exact:true});
  if(await next.isVisible()) await next.click();
  for(let guard=0;guard<45;guard++) {
   if(!(await page.locator(`.dream-screen.dream-scene-${replayScene}`).count()) || await page.getByText('จบเรื่องราวฉบับทดลอง').isVisible())break;
   const encounter=page.locator('[data-encounter-story="true"]');
   if(await encounter.isVisible()){
    const skip=page.getByRole('button',{name:'ข้ามเรื่องนี้'});
    if(await skip.isVisible())await skip.click();
    else {await encounter.locator('.dream-options button').first().click();await page.getByRole('button',{name:'ยืนยัน →'}).click();}
    continue;
   }
   const skip=page.getByRole('button',{name:'ข้ามเรื่องนี้'});if(await skip.isVisible()){await skip.click();continue;}
   const explore=page.getByRole('button',{name:'สำรวจเสร็จแล้ว'});if(await explore.isVisible()){
    if(replayScene===4){await page.getByRole('button',{name:'สำรวจ Photobooth',exact:true}).click();await page.getByRole('button',{name:'ต่อไป →',exact:true}).click();await page.getByRole('button',{name:'ต่อไป →',exact:true}).click();await page.getByRole('button',{name:'ถ่ายภาพกับเพื่อน',exact:true}).click();await page.getByRole('button',{name:'เก็บช่วงเวลานี้'}).click();await page.getByRole('button',{name:'กลับไปดูแผนที่'}).click();}
    await explore.click();continue;
   }
   const energy=page.locator('.dream-card[data-question-id="energy"]');
   if(await energy.isVisible()){await energy.getByRole('button',{name:'เต้น',exact:true}).click();await page.getByRole('button',{name:'ยืนยัน →'}).click();continue;}
   await page.waitForTimeout(250);
  }
 }
 await expect(page.getByText('จบเรื่องราวฉบับทดลอง')).toBeVisible({timeout:20000});
 const replayResult=await page.evaluate(async()=>await (await fetch('/api/player/result')).json());
 expect(replayResult.runId).not.toBe(afterEdit.runId);
 expect(replayResult.answers.energy).toEqual(afterEdit.answers.energy);
 const replayDb=new PrismaClient({datasources:{db:{url:dbUrl}}});
 try {const session=await replayDb.browserSession.findUniqueOrThrow({where:{tokenHash:createHash('sha256').update(cookie!.value).digest('hex')},include:{participant:{include:{accepted:{include:{playthrough:true}}}}}});
  expect(await replayDb.acceptedResponse.count({where:{participantId:session.participant.id}})).toBe(1);
  expect((session.participant.accepted!.playthrough.scoreInput as {state:{planning:{energy:string[]}}}).state.planning.energy).toEqual(['เต้น']);
 } finally {await replayDb.$disconnect();}
 await page.reload();
 await expect(page.getByText('จบเรื่องราวฉบับทดลอง')).toBeVisible({timeout:15000});
 await page.getByRole('button',{name:'Memory Book'}).click();
 await expect(page.getByText(/คืนที่ 1 ·/)).toBeVisible();
 await expect(page.getByText(/คืนที่ 2 ·/)).toBeVisible();
 await expect(page.getByText(/คืนที่ 3 ·/)).toHaveCount(0);
 await expect(page.getByLabel('ภาพถ่ายในเซสชัน').locator('.zone-photo-bear')).toHaveCount(1);
 await Promise.all(measurements);console.log(JSON.stringify({sample:'whole-scripted-first-play-and-replay',cacheMode:injectNetworkFault?'routing-disables-http-cache':'normal-http-cache',...network,wireResponseBytes:cdp?network.wireResponseBytes:null}));
 console.log(`catalog journey ${noArtist?'no-artist':'artist'}: ${seen.length} confirmations, ${((Date.now()-started)/1000).toFixed(1)}s scripted including 4.5s pause and test overhead`);
});

test('restores an opted-in registration without returning the student suffix',async({page})=>{
 await page.goto('/start');
 await page.locator('[data-privacy-ack] input').check();
 await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill('ตัวอย่าง');
 await page.getByLabel(/สาขาวิศวกรรม/).selectOption('วิศวกรรมคอมพิวเตอร์');
 await page.getByLabel(/สนใจร่วม Lucky Draw/).check();
 await page.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill('0042');
 await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();
 await expect(page.getByRole('button',{name:'ข้ามบทสนทนา'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('button',{name:'รับ Guest Pass'})).toBeVisible();
 const session=await page.evaluate(async()=>await (await fetch('/api/player/session')).json());
 expect(session.registered).toBe(true);expect(JSON.stringify(session)).not.toContain('0042');
 await page.getByRole('button',{name:'รับ Guest Pass'}).click();
 await page.getByRole('button',{name:'ต่อไป →',exact:true}).click();
 await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();
 await expect(page.locator('.dream-screen')).toBeVisible({timeout:15000});
});
