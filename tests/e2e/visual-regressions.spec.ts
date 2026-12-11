import { captureVisual } from "./artifacts";
import { expect, test } from "@playwright/test";

const prefix=process.env.E2E_SCREENSHOT_PREFIX ?? "visual-regressions";

test("homepage retains checkpoint typography",async({page},info)=>{
  await page.goto("/");
  const title=page.locator(".logo-th");
  const metrics=await title.evaluate(element=>{
    const actual=getComputedStyle(element).fontFamily;
    const old=(element as HTMLElement).style.fontFamily;
    (element as HTMLElement).style.fontFamily='"Noto Sans Thai", Tahoma, sans-serif';
    const baseline=getComputedStyle(element).fontFamily;
    (element as HTMLElement).style.fontFamily=old;
    return {actual,baseline};
  });
  await captureVisual(page, {path:`screenshots/${prefix}-typography-${info.project.name}.png`});
  expect(metrics.actual).toBe(metrics.baseline);
});

test("map hotspot retains its center on hover and reduced motion",async({page},info)=>{
  await page.goto("/start");
  await page.evaluate(()=>{
    const fixture=document.createElement("div");fixture.className="dream-screen";fixture.innerHTML='<section class="dream-card"><div class="exploration-floorplan" style="width:250px;height:180px"><button class="zone-hotspot zone-hotspot-0" aria-label="ทดสอบโซน">1</button></div></section>';
    document.body.replaceChildren(fixture);
    fixture.querySelector("button")!.addEventListener("click",()=>fixture.setAttribute("data-activated","yes"));
  });
  const hotspot=page.getByRole("button",{name:"ทดสอบโซน"});
  const center=async()=>hotspot.evaluate(element=>{const box=element.getBoundingClientRect();return {x:box.x+box.width/2,y:box.y+box.height/2};});
  const before=await center();
  await hotspot.hover();await page.waitForTimeout(200);
  await captureVisual(page, {path:`screenshots/${prefix}-hotspot-${info.project.name}.png`});
  expect(await center()).toEqual(before);
  await page.emulateMedia({reducedMotion:"reduce"});
  expect(await center()).toEqual(before);
  await hotspot.focus();await page.keyboard.press("Enter");
  await expect(page.locator(".dream-screen")).toHaveAttribute("data-activated","yes");
});

test("long scene keeps playback controls reachable without clipping narration",async({page},info)=>{
  if(info.project.name === "desktop-chrome") await page.setViewportSize({width:1000,height:550});
  await page.goto("/start");
  await page.evaluate(()=>{
    const root=document.createElement("main");root.className="dream-screen";
    const text='<p>เพื่อนชวนคุณเก็บความทรงจำของคืนนี้และพูดคุยกันก่อนกลับบ้าน</p>'.repeat(18);
    root.innerHTML=`<div class="dream-layout dream-layout-staged dream-layout-intro"><aside class="dream-character scene-stage" data-composition="farewell"><div class="scene-caption"><section class="dream-card scene-narration"><div class="scene-copy">${text}</div><div class="dream-playback"><button>หยุดชั่วคราว</button><button>เริ่มฉาก →</button></div></section></div></aside></div>`;
    document.body.replaceChildren(root);
  });
  const controls=page.locator(".scene-narration .dream-playback");
  const copy=page.locator(".scene-narration .scene-copy");
  expect(await copy.evaluate(element=>element.scrollHeight <= element.clientHeight+1)).toBe(true);
  await controls.scrollIntoViewIfNeeded();
  await captureVisual(page, {path:`screenshots/${prefix}-farewell-${info.project.name}.png`});
  const visible=await controls.evaluate(element=>{const box=element.getBoundingClientRect();return box.top>=0 && box.bottom<=innerHeight+1;});
  expect(visible).toBe(true);
  const hit=await page.getByRole("button",{name:"หยุดชั่วคราว"}).evaluate(element=>{const box=element.getBoundingClientRect();const target=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);return target===element || element.contains(target);});
  expect(hit).toBe(true);
  await page.getByRole("button",{name:"หยุดชั่วคราว"}).focus();
  await expect(page.getByRole("button",{name:"หยุดชั่วคราว"})).toBeFocused();
});

test("bear and NPC stand side by side on the floor plane with crisp narration",async({page},info)=>{
  await page.goto("/start");
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill("ทดสอบ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button",{name:"ไปแต่งตัวกัน"}).click();
  await page.getByRole("button",{name:"ข้ามบทสนทนา"}).click();
  await page.getByRole("button",{name:"รับ Guest Pass"}).click();
  await page.getByRole("button",{name:"ต่อไป →"}).click();
  await page.getByRole("button",{name:"ข้ามบทสนทนา"}).click();
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");
  for (let scene=0;scene<2;scene++) {
    await expect(page.locator(`.dream-screen.dream-scene-${scene}`)).toBeVisible({timeout:15000});
    const nextBtn = page.getByRole("button",{name:"ต่อไป →"});
    if (await nextBtn.isVisible()) await nextBtn.click();
    if (scene === 1 && await page.locator('[data-encounter-story="true"]').isVisible()) {
      await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
    }
    for (let guard=0;guard<8;guard++) {
      if (!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      const card = page.locator(".dream-card[data-question-id]");
      if (!(await card.count())) break;
      const firstOption = card.locator(".dream-options button").first();
      if (await firstOption.isVisible()) await firstOption.click();
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
      await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode","reaction",{timeout:10000});
    }
  }
  await expect(page.locator('.scene-stage[data-composition="entrance"]')).toBeVisible({timeout:15000});
  const sentenceFilter=await page.locator(".narration-sentence").first().evaluate(el=>getComputedStyle(el).filter);
  expect(sentenceFilter).toBe("none");
  const castGeometry=await page.locator(".scene-cast").evaluate(cast=>{
    const bear=cast.querySelector(".scene-actor")!.getBoundingClientRect();
    const npc=cast.querySelector(".scene-npc")!.getBoundingClientRect();
    return {verticalDiff:Math.abs(bear.bottom-npc.bottom),horizontalGap:npc.left-bear.right};
  });
  expect(castGeometry.verticalDiff).toBeLessThan(60);
  if (info.project.name==="desktop-chrome") expect(castGeometry.horizontalGap).toBeGreaterThanOrEqual(0);
});
