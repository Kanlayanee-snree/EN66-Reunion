import { captureVisual } from "./artifacts";
import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
const screenshotPrefix = process.env.E2E_SCREENSHOT_PREFIX ?? "resume";

for (const entry of ["skip", "normal", "autoplay"] as const) test(`${entry} opening to complete a local dream reunion`, async ({ page }, info) => {
  test.skip(entry === "autoplay" && !process.env.E2E_AUTOPLAY, "Set E2E_AUTOPLAY=1 to exercise the full timed opening.");
  test.setTimeout(240000);
  const narrow = Boolean(process.env.E2E_NARROW && info.project.name.startsWith("mobile-"));
  if (narrow) await page.setViewportSize({width:320,height:720});
  if (process.env.E2E_MOBILE_VIEWPORT && info.project.name.startsWith("mobile-")) {
    const [width,height]=process.env.E2E_MOBILE_VIEWPORT.split("x").map(Number);
    await page.setViewportSize({width,height});
  }
  const essentialOnly=process.env.E2E_ESSENTIAL_ONLY === "1";
  if (entry === "autoplay") page.setDefaultTimeout(90000);
  const writes:string[]=[];
  const externalRequests:string[]=[];
  const expectedOrigin=new URL(String(info.project.use.baseURL)).origin;
  page.on("request", request=>{ if(!["GET","HEAD"].includes(request.method())) writes.push(request.method()); if(new URL(request.url()).origin !== expectedOrigin) externalRequests.push(new URL(request.url()).origin); });
  await page.addInitScript(() => {
    // This memory-mode branch test asserts seed-66 encounters. Keep crypto for
    // everything else; production persistence tests use authoritative server seeds.
    const randomValues=crypto.getRandomValues.bind(crypto);
    Object.defineProperty(crypto,'getRandomValues',{value:(array:Uint32Array)=>{if(array instanceof Uint32Array&&array.length===1){array[0]=66;return array;}return randomValues(array);}});
    const original=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(text:string,x:number,y:number,maxWidth?:number) {
      const state=window as Window & {__en66CanvasText?:string[]};
      (state.__en66CanvasText ??= []).push(String(text));
      if (maxWidth === undefined) original.call(this,text,x,y); else original.call(this,text,x,y,maxWidth);
    };
  });
  const started=Date.now(); let clicks=0; let encountersOffered=0; let photoOutfit:string|null=null;
  async function click(locator:ReturnType<typeof page.locator>) { await locator.click(); clicks++; }
  await page.goto("/");
  if (entry === "skip") await click(page.getByRole("link", { name:/ข้ามบทนำ/ }));
  else if (entry === "normal") {
    await click(page.getByRole("link", { name:/เปิดซองคำเชิญ/ }));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:/ส่ง Final_Project/}));
    await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"นอนต่อ เดี๋ยวก็หลับเอง"}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:/เปิดแจ้งเตือน/}));
    await click(page.getByRole("button", {name:"ข้ามแชต"}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"เปิดไฟล์แนบคำเชิญ"}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"ได้เลย อยากลองออกแบบ"}));
    await click(page.getByRole("button", {name:"ข้ามฉาก",exact:true}));
    await click(page.getByRole("button", {name:"ข้ามบทสนทนา"}));
    await click(page.getByRole("button", {name:"เปิด EN66 Guest Registration"}));
  } else {
    await click(page.getByRole("link", { name:/เปิดซองคำเชิญ/ }));
    await page.getByLabel("ความเร็วการเล่น").selectOption("2");
    await click(page.getByRole("button", {name:/ส่ง Final_Project/}));
    await click(page.getByRole("button", {name:"นอนต่อ เดี๋ยวก็หลับเอง"}));
    await click(page.getByRole("button", {name:/เปิดแจ้งเตือน/}));
    await click(page.getByRole("button", {name:"เปิดไฟล์แนบคำเชิญ"}));
    await click(page.getByRole("button", {name:"ได้เลย อยากลองออกแบบ"}));
    await expect(page.getByText("ก่อนอื่นลงทะเบียนก่อนนะ")).toBeVisible();
    await page.getByLabel("ความเร็วการเล่น").selectOption("2");
    await click(page.getByRole("button", {name:"เปิด EN66 Guest Registration"}));
  }
  await expect(page.getByRole("heading",{name:"ทำความรู้จักกันหน่อย"})).toBeVisible();
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill(narrow ? "SyntheticNicknameWithoutSpacesForLayout" : "ตัวอย่าง");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("checkbox").check();
  await page.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill("0012");
  await click(page.getByRole("button",{name:"ไปแต่งตัวกัน"}));
  if (entry !== "autoplay") await click(page.getByRole("button",{name:"ข้ามบทสนทนา"}));
  await click(page.getByRole("button",{name:"รับ Guest Pass"}));
  await click(page.getByRole("button",{name:"ต่อไป →"}));
  if (entry !== "autoplay") await click(page.getByRole("button",{name:"ข้ามบทสนทนา"}));
  await page.getByLabel("ความเร็วเรื่องราว").selectOption("2");
  for(let scene=0;scene<10;scene++) {
    await expect(page.locator(".dream-progress-pill")).toHaveText(`${scene+1} / 10`);
    const topAnchor = scene === 8 ? ".farewell-gallery h2, .dream-kicker" : ".dream-kicker, [data-speech-bubble='true']";
    await expect.poll(()=>page.locator(topAnchor).first().evaluate(element=>{const rect=element.getBoundingClientRect();return rect.top >= 0 && rect.top < window.innerHeight;})).toBe(true);
    if (narrow) expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    if (scene === 0 || scene === 9) {
      const background=await page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage);
      expect(background).toContain("/images/opening/room.webp");
    }
    if (scene === 3) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-food-floor-v1.webp");
    if (scene === 4) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-exploration-floor-v1.webp");
    if (scene === 2) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("entrance-v2.webp");
    if (scene === 2 && entry === "skip") {
      await expect(page.locator('.scene-stage [data-layer="atmosphere"]')).toHaveCount(1);
      await expect(page.locator('.scene-stage [data-layer="foreground"]')).toHaveCount(1);
      const grounding=await page.locator(".scene-actor").evaluate(element=>{const bear=element.querySelector(".avatar-render")!.getBoundingClientRect();const shadow=element.querySelector(".scene-ground")!.getBoundingClientRect();return (bear.bottom-(shadow.top+shadow.height/2))/bear.height;});
      expect(grounding).toBeGreaterThanOrEqual(.03);
      expect(grounding).toBeLessThan(.12);
    }
    if ([2, 5, 8].includes(scene)) expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>window.innerWidth));
    if (scene === 5) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-stage-floor-v1.webp");
    if (scene === 6) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-activity-floor-v1.webp");
    if (scene === 7) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("treasurer-v2.webp");
    if (scene === 8) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("farewell-v1.webp");
    if (scene === 8 && entry === "skip") {
      const originalViewport=page.viewportSize()!;
      if (info.project.name === "desktop-chrome") await page.setViewportSize({width:1000,height:550});
      const copy=page.getByRole("region",{name:"บทบรรยายฉาก"});
      const pause=page.getByRole("button",{name:"หยุดชั่วคราว"});
      await pause.scrollIntoViewIfNeeded();
      expect(await copy.evaluate(element=>element.scrollTop)).toBe(0);
      const bounds=await pause.evaluate(element=>{const r=element.getBoundingClientRect();const hit=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-1,r.top+r.height/2));return {top:r.top,bottom:r.bottom,height:innerHeight,buttonHeight:r.height,hit:hit === element || element.contains(hit)};});
      expect(bounds.top).toBeGreaterThanOrEqual(0);
      expect(bounds.bottom).toBeLessThanOrEqual(bounds.height);
      expect((Math.min(bounds.bottom,bounds.height)-bounds.top)/bounds.buttonHeight).toBeGreaterThan(.99);
      expect(bounds.hit).toBe(true);
      if (info.project.name.startsWith("mobile-")) {
        await pause.tap();
        await expect(page.getByRole("button",{name:"เล่นต่อ"})).toBeVisible();
        await page.getByRole("button",{name:"เล่นต่อ"}).tap();
      }
      await pause.focus(); await page.keyboard.press("Enter");
      await expect(page.getByRole("button",{name:"เล่นต่อ"})).toBeFocused();
      await page.waitForTimeout(500);
      await expect(page.locator(".dream-progress-pill")).toHaveText("9 / 10");
      await captureVisual(page, {path:`screenshots/${screenshotPrefix}-farewell-controls-${info.project.name}.png`});
      await page.keyboard.press("Enter");
      await expect(pause).toBeVisible();
      if (info.project.name === "desktop-chrome") await page.setViewportSize(originalViewport);
    }
    if (scene === 4 && info.project.name === "desktop-chrome") {
      const placement=await page.locator(".dream-character .avatar-render").evaluate(element=>({bottom:element.getBoundingClientRect().bottom,height:window.innerHeight}));
      expect(placement.bottom).toBeGreaterThan(placement.height * .7);
    }
    const collectMontageBeats = async () => {
      const stage = page.locator(".cinematic-spatial-stage");
      const total = Number(await stage.getAttribute("data-beat-count") ?? "1");
      const texts: string[] = [];
      for (let i = 0; i < total; i++) {
        texts.push(await page.locator(".cinematic-beat-group").innerText());
        if (i + 1 < total) await page.locator(".cinematic-beat-frame").last().click();
      }
      return texts.join("\n");
    };
    if (scene === 8) {
      const montage = await collectMontageBeats();
      expect(montage).toMatch(/คุณนึกถึงช่วงเวลาที่แวะ Photobooth/);
      expect(montage).toMatch(entry === "normal" && info.project.name.startsWith("mobile-") ? /โน้ตยิ้มให้จากมุมฟังเพลง/ : /พิมยิ้มให้คุณจากข้างกล้อง/);
      if (essentialOnly) expect(montage).not.toMatch(/คุณนึกถึงสิ่งที่อยากรักษาไว้ในงาน: อาหาร/);
      else expect(montage).toMatch(/คุณนึกถึงสิ่งที่อยากรักษาไว้ในงาน: อาหาร/);
      if (entry === "normal" && info.project.name.startsWith("mobile-")) expect(montage).toMatch(/ภารกิจที่ทำกับเพื่อนเก่าในคืนนี้/);
      else expect(montage).not.toMatch(/ภารกิจที่ทำกับเพื่อนเก่าในคืนนี้/);
      if (info.project.name.startsWith("mobile-")) {
        expect(montage).toMatch(/เพื่อน B โบกมือลาจากมุมขนม/);
        expect(montage).toContain("นักสำรวจบุฟเฟต์");
      }
      if (info.project.name === "desktop-chrome") {
        if (entry === "normal") {
          expect(montage).not.toMatch(/ยิ้มตอบคุณจากอีกฝั่งของห้อง/);
          expect(montage).not.toContain("บทสนทนาที่ไม่คาดคิด");
        } else {
          expect(montage).toMatch(/ยิ้มตอบคุณจากอีกฝั่งของห้อง/);
          expect(montage).toContain("บทสนทนาที่ไม่คาดคิด");
        }
      }
    }
    if (scene === 5) {
      const montage = await collectMontageBeats();
      expect(montage).toMatch(entry === "normal" && info.project.name.startsWith("mobile-") ? /โน้ต เพื่อนรักเสียงเพลง ชี้ที่นั่งเงียบ/ : /พิม เพื่อนช่างภาพ ยิ้มให้จากข้างเวที/);
      if (info.project.name === "desktop-chrome") {
        if (entry === "normal") expect(montage).not.toMatch(/คนที่เคยแอบชอบในจินตนาการที่คุณนึกถึง/);
        else expect(montage).toMatch(/คนที่เคยแอบชอบในจินตนาการที่คุณนึกถึง/);
      }
      if (info.project.name.startsWith("mobile-")) expect(montage).toMatch(/เพื่อน B ยื่นขนมชิ้นเล็กมาให้/);
    }
    await expect(page.getByText("0012")).toHaveCount(0);
    if (scene === 0) await expect(page.locator(".dream-character-meta small")).toHaveText("ก่อนวันงาน · วางแผน");
    if (scene === 5) await expect(page.locator(".dream-character-meta small")).toHaveText("20:00 · เวทีคอนเสิร์ต");
    if (scene === 9) { await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).toContainText("ตัวอย่าง"); await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).toContainText("คืนดาวของคุณ"); await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).not.toContainText("0012"); const posterLayout=await page.locator(".dream-poster").evaluate(element=>{const bear=element.querySelector(".avatar-render")!.getBoundingClientRect();const text=element.querySelector("figcaption")!.getBoundingClientRect();return {bearRight:bear.right,textLeft:text.left};}); expect(posterLayout.bearRight).toBeLessThanOrEqual(posterLayout.textLeft); }
    if (scene === 3 && info.project.name === "desktop-chrome") {
      const actor=await page.locator(".scene-actor").boundingBox();
      const caption=await page.locator(".scene-caption").boundingBox();
      expect(actor && caption && actor.width > 0 && caption.width > 0).toBeTruthy();
    }
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-scene${scene+1}-${info.project.name}.png`,fullPage:true});
    await click(page.getByRole("button",{name:"ต่อไป →"}));
    if (scene === 6 && await page.getByRole("heading",{name:/เรื่องต่อกับ/}).isVisible()) {
      await page.getByRole("button",{name:entry === "normal" && info.project.name.startsWith("mobile-") ? "อยู่เป็นเพื่อนกันเงียบ ๆ" : "ข้ามเรื่องนี้"}).click();
    }
    if(await page.locator('[data-encounter-story="true"]').isVisible()) {
      encountersOffered++;
      if (scene === 3 && info.project.name.startsWith("mobile-")) await expect(page.getByText(/เพื่อน B พบขนมหน้าตาคล้ายชิ้นงานโปรเจกต์/)).toBeVisible();
      if (scene === 4 && info.project.name === "desktop-chrome") await expect(page.getByText(entry === "normal" ? /เกมต่อสะพานกระดาษกำลังเริ่ม/ : /คุณพบมุมพักที่ได้ยินเสียงเพลงแผ่ว/)).toBeVisible();
      const options=page.locator(".dream-options button");
      if (scene === 1) {
        await expect(page.getByRole("button",{name:"ข้ามเรื่องนี้"})).toHaveCount(0);
        await click(options.first());
        await expect(options.first()).toHaveAttribute("aria-pressed","true");
        await click(page.getByRole("button",{name:"ยืนยัน →"}));
        await expect(page.locator(".dream-card[data-question-id] h2")).toBeVisible();
      } else await click(scene===2 ? options.nth(info.project.name === "desktop-chrome" ? 2 : 4) : options.first());
      if (scene === 2 && info.project.name.startsWith("mobile-")) {
        await expect(page.locator(".dream-card[data-question-id]")).toBeVisible();
        await expect(page.locator(".reaction-floating-overlay")).toHaveCount(0);
      }
    }
    if(await page.getByText("คุณเห็นเพื่อนที่นึกถึงแล้ว จะทักทายอย่างไร?").isVisible()) {
      if (entry === "normal" && info.project.name === "desktop-chrome") await click(page.getByRole("button",{name:"ข้ามเรื่องนี้"}));
      else await click(page.getByRole("button", {name:"ยิ้มให้จากตรงนี้"}));
    }
    if (scene === 6 && await page.getByRole("heading",{name:/เรื่องต่อกับ/}).isVisible()) await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).click();
    for(let guard=0;guard<10;guard++) {
      if(!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      if(await page.getByRole("button",{name:"ต่อไป →"}).isVisible()) break;
      const card = page.locator(".dream-card[data-question-id]");
      if(!(await card.count())) break;
      const textarea=page.locator(".dream-card textarea");
      const currentQuestion=await page.locator(".dream-card").getAttribute("data-question-id");
      const prompt = currentQuestion === "energy"
        ? await page.locator(".energy-simple-title").innerText()
        : await page.locator(".dream-card h2").innerText();
      if (currentQuestion !== "venue" && currentQuestion !== "transport" && currentQuestion !== "energy") await expect(page.locator('[data-speech-bubble="true"]')).toBeVisible();
      if(await textarea.isVisible()) {
        if(currentQuestion==="theme") {
          await expect(page.getByRole("heading",{name:"เพื่อน ๆ คุณสนใจสิ่งนี้"})).toBeVisible();
          await expect(page.getByText(/ข้อมูลตัวอย่างเพื่อ/)).toBeVisible();
          await page.getByRole("button",{name:"คืนดาว",exact:true}).click();
          await expect(textarea).toHaveValue("คืนดาว");
          await expect(page.locator(".dream-card .theme-preview")).toHaveCount(0);
          await expect(page.locator(".scene-stage .theme-stage-marquee")).toContainText("คืนดาว");
          await expect(page.locator('.theme-stage-overlay[data-theme-visual="starry"]')).toHaveCount(1);
          await page.getByRole("button",{name:"ไม่เจาะจง",exact:true}).click();
          await expect(textarea).toHaveValue("ไม่เจาะจง");
          await expect(page.locator('.theme-stage-overlay[data-theme-visual="none"]')).toHaveCount(1);
          await textarea.fill("คืนดาวของคุณ");
          await expect(page.locator(".scene-stage .theme-stage-marquee")).toContainText("คืนดาวของคุณ");
          await expect(page.locator('.theme-stage-overlay[data-theme-visual="custom"]')).toHaveCount(1);
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-theme-${info.project.name}.png`,fullPage:true});
        } else if(currentQuestion==="dress") {
          await page.getByRole("button",{name:/Gala · ชุดทางการ/}).click();
          await expect(textarea).toHaveValue("กาลา");
        } else if(scene===5 && info.project.name==="desktop-chrome") {
          await page.getByRole("button",{name:"ศิลปินตัวอย่าง A"}).click();
          await expect(textarea).toHaveValue("ศิลปินตัวอย่าง A");
          await textarea.fill("ศิลปินสมมติ A, ศิลปินสมมติ B");
          await page.getByRole("button",{name:"เลื่อน ศิลปินสมมติ B ขึ้น"}).click();
          await expect(textarea).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
          await expect(page.getByRole("region",{name:"เวทีศิลปินที่อยากชวนมา"})).toBeVisible();
          await expect(page.locator(".artist-order")).toHaveCSS("list-style-type","decimal");
          await page.getByRole("button",{name:"นำ ศิลปินสมมติ A ออกจากรายการ"}).click();
          await expect(textarea).toHaveValue("ศิลปินสมมติ B");
          await textarea.fill("ศิลปินสมมติ B, ศิลปินสมมติ A");
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-artist-${info.project.name}.png`,fullPage:true});
          await textarea.fill("Artist A, artist a");
          await page.getByRole("button",{name:"ยืนยัน →"}).click();
          await expect(page.locator(".dream-card [role=alert]")).toContainText("แต่ละชื่อต้องไม่ซ้ำกัน");
          await textarea.fill("ศิลปินสมมติ B, ศิลปินสมมติ A");
        } else if(scene===5) {
          await expect(page.getByText("คุณยังไม่เสนอศิลปิน ข้ามข้อนี้ได้")).toBeVisible();
        }
      }
      else { await click(page.locator(".dream-options button").first()); await expect(page.locator(".dream-options button").first()).toHaveAttribute("aria-pressed", "true"); }
      const id = await page.locator(".dream-card").getAttribute("data-question-id");
      if (id === "venue") {
        await expect(page.getByText("เลือกบรรยากาศสถานที่ที่อยากให้เป็นจุดนัดพบคืนนี้",{exact:false})).toBeVisible();
        await expect(page.locator(".venue-environment[role=img]")).toHaveAttribute("aria-label","ห้องจัดเลี้ยงบรรยากาศอบอุ่น มีพื้นที่โต๊ะและเวที");
        await page.getByRole("button",{name:"ร้านอาหารเหมาทั้งร้าน",exact:true}).click();
        await expect(page.locator(".venue-environment[role=img]")).toHaveAttribute("aria-label","ร้านอาหารเหมาทั้งร้าน มีโต๊ะให้นั่งคุยกันสบาย ๆ");
        await page.getByRole("button",{name:"ห้องจัดเลี้ยงโรงแรม",exact:true}).click();
      }
      if (id === "period") {
        await expect(page.locator('.dream-layout[data-scene-layout="centered"]')).toBeVisible();
        await expect(page.locator(".planning-registered-scene")).toHaveCount(0);
        await expect(page.locator('.dream-card .interaction-period button')).toHaveCount(3);
        await expect(page.locator('.dream-card [data-speech-bubble="true"]')).toHaveCount(0);
        await expect(page.locator('.scene-stage [data-layer="narrative"] [data-speech-bubble="true"]')).toBeVisible();
        await captureVisual(page, { path: `screenshots/${screenshotPrefix}-${entry}-scene1-period-${info.project.name}.png`, fullPage: true });
      }
      if (id === "area") {
        await expect(page.locator(".scene-stage .area-highlight-map")).toBeVisible();
        await expect(page.locator(".scene-stage .area-highlight-map button")).toHaveCount(0);
        await expect(page.locator(".dream-card .interaction-area button").first()).toBeVisible();
        await expect(page.getByText(/เลือกโซนเดินทางที่สะดวก/)).toBeVisible();
      }
      if (id === "food") {
        await expect(page.locator('.scene-stage [data-food-plate-stage="true"]')).toBeVisible();
        await expect(page.locator('.dream-card .food-menu button')).toHaveCount(4);
        await expect(page.locator('.dream-card .character-speech')).toHaveCount(0);
        // 1 item already selected by default click above
        await expect(page.locator('.scene-stage [data-food-plate-stage="true"]')).toHaveAttribute("data-food-count", "1");
        await page.waitForTimeout(320);
        const w1 = await page.locator(".food-plate-adaptive .food-sprite-on-plate").first().evaluate((el) => el.getBoundingClientRect().width);
        await captureVisual(page, { path: `screenshots/${screenshotPrefix}-${entry}-food-1-${info.project.name}.png`, fullPage: true });
        await page.locator(".dream-card .food-menu button").nth(1).click();
        await page.locator(".dream-card .food-menu button").nth(2).click();
        await expect(page.locator('.scene-stage [data-food-plate-stage="true"]')).toHaveAttribute("data-food-count", "3");
        await page.waitForTimeout(320);
        await captureVisual(page, { path: `screenshots/${screenshotPrefix}-${entry}-food-3-${info.project.name}.png`, fullPage: true });
        await page.locator(".dream-card .food-menu button").nth(3).click();
        await expect(page.locator('.scene-stage [data-food-plate-stage="true"]')).toHaveAttribute("data-food-count", "4");
        await page.waitForTimeout(320);
        const w4 = await page.locator(".food-plate-adaptive .food-sprite-on-plate").first().evaluate((el) => el.getBoundingClientRect().width);
        expect(w1).toBeGreaterThan(w4);
        await captureVisual(page, { path: `screenshots/${screenshotPrefix}-${entry}-food-4-${info.project.name}.png`, fullPage: true });
        // Restore to 1 item for downstream assertions
        for (const idx of [3, 2, 1]) await page.locator(".dream-card .food-menu button").nth(idx).click();
        await expect(page.locator('.scene-stage [data-food-plate-stage="true"]')).toHaveAttribute("data-food-count", "1");
      }
      if (id === "dress") {
        await expect(page.locator(".interaction-dress button .dress-code-preview")).toHaveCount(5);
        await expect(page.getByRole("button",{name:/Gala · ชุดทางการ/})).toHaveAttribute("aria-pressed","true");
        for (const option of await page.locator(".interaction-dress button").all()) {
          await option.click();
          await expect(option).toHaveAttribute("aria-pressed","true");
        }
        const gala=page.getByRole("button",{name:/Gala · ชุดทางการ/});
        await gala.focus();
        await page.keyboard.press("Space");
        await expect(gala).toHaveAttribute("aria-pressed","true");
      }
      if (id === "transport") {
        await expect(page.getByText(/เลือกวิธีเดินทางที่คุณสะดวกที่สุด/)).toBeVisible();
        await expect(page.locator(".scene-stage .travel-environment")).toHaveAttribute("data-travel-kind","public");
        await page.getByRole("button",{name:"รถส่วนตัว",exact:true}).click();
        await expect(page.locator(".scene-stage .travel-environment")).toHaveAttribute("data-travel-kind","private");
        await page.getByRole("button",{name:"รถสาธารณะ",exact:true}).click();
        await expect(page.locator('[data-registered-stage="shuttle"]')).toBeVisible();
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-shuttle-${info.project.name}.png`,fullPage:true});
      }
      if (id === "drinks") {
        await expect(page.getByText("เลือกเครื่องดื่มที่อยากให้มีในงาน",{exact:true})).toBeVisible();
        await expect(page.locator('.scene-stage .beverage-counter')).toBeVisible();
        await expect(page.locator('.dream-card .beverage-counter')).toHaveCount(0);
        await expect(page.locator('.beverage-counter')).toHaveAttribute("data-drink-kind","water");
      }
      if (id === "genres" || id === "performance") await expect(page.getByText("เวทีคอนเสิร์ตคืนนี้",{exact:true})).toBeVisible();
      if (id === "genres") {
        await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-stage-floor-v1.webp");
        await expect(page.getByLabel("เวทีคอนเสิร์ต",{exact:true})).toBeVisible();
        await expect(page.locator(".dream-concert")).toHaveCSS("background-size",/cover/);
        if (info.project.name === "desktop-chrome") expect(await page.locator(".dream-card").evaluate(element=>element.getBoundingClientRect().top + window.scrollY)).toBeGreaterThan(300);
        await page.emulateMedia({reducedMotion:"reduce"});
        await expect(page.locator(".concert-beams")).toHaveCSS("animation-name","none");
        await page.emulateMedia({reducedMotion:"no-preference"});
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-concert-${info.project.name}.png`,fullPage:true});
        await page.getByRole("button",{name:"ร็อก",exact:true}).click();
        await page.getByRole("button",{name:"อินดี้",exact:true}).click();
        await page.getByRole("button",{name:"ไม่เจาะจง",exact:true}).click();
        await expect(page.getByRole("button",{name:"ป๊อป",exact:true})).toHaveAttribute("aria-pressed","false");
        await page.getByRole("button",{name:"ป๊อป",exact:true}).click();
        await expect(page.getByRole("button",{name:"ไม่เจาะจง",exact:true})).toHaveAttribute("aria-pressed","false");
      }
      if (id === "budget_comfort" || id === "budget_max") await expect(page.getByText(/เลือกช่วงราคาที่รู้สึกสบายใจ/)).toBeVisible();
      if (id === "budget_comfort") { await expect(page.locator(".budget-receipt")).toBeVisible(); await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-treasurer-${info.project.name}.png`,fullPage:true}); }
      if (id === "budget_comfort") await page.locator(".dream-options button").nth(2).click();
      if (id === "budget_max") {
        await expect(page.getByText(/งบสูงสุดที่คุณเลือกต่ำกว่าช่วงที่คุณสบายใจ/)).toBeVisible();
        await page.getByRole("button",{name:"ยืนยัน →"}).click();
        await expect(page.locator(".dream-card [role=alert]")).toBeVisible();
        await page.locator(".dream-options button").nth(2).click();
      }
      if (id === "priorities") {
        await expect(page.getByText("สิ่งที่คุณปกป้องไว้ 1 จาก 3")).toBeVisible();
        await page.getByRole("button",{name:"นำ อาหาร ออกจากสิ่งที่ปกป้อง"}).click();
        await expect(page.getByText("สิ่งที่คุณปกป้องไว้ 0 จาก 3")).toBeVisible();
        await expect(page.getByRole("button",{name:"ยืนยัน →"})).toBeDisabled();
        await page.getByRole("button",{name:"อาหาร",exact:true}).click();
        await expect(page.getByRole("button",{name:"นำ อาหาร ออกจากสิ่งที่ปกป้อง"})).toBeVisible();
      }
      if (id === "days") {
        await expect(page.locator('.scene-stage [data-layer="world-objects"] .calendar-summary-visual')).toBeVisible();
        await expect(page.locator('.dream-card .calendar-summary-visual')).toHaveCount(0);
        await expect(page.locator('.dream-card .character-speech')).toHaveCount(0);
        await expect(page.getByText(/เลือกวันที่สะดวกมาร่วมงาน/)).toBeVisible();
        const dayButtons=page.locator(".dream-card .interaction-days button");
        for (const button of await dayButtons.all()) {
          const box=await button.boundingBox();
          expect(box && box.width >= 44 && box.height >= 44).toBeTruthy();
          expect(await button.evaluate(element=>element.scrollWidth <= element.clientWidth)).toBe(true);
        }
        await dayButtons.nth(1).click();
        await expect(dayButtons.nth(1)).toHaveAttribute("aria-pressed","true");
        await dayButtons.nth(1).click();
      }
      if (id === "zones") {
        await expect(page.locator(".exploration-floorplan img")).toBeVisible();
        const photoHotspot=page.getByRole("button", {name:"สำรวจ Photobooth"});
        if (info.project.name === "desktop-chrome") {
          const center=async()=>photoHotspot.evaluate(element=>{const r=element.getBoundingClientRect(), map=element.parentElement!.getBoundingClientRect();return {x:r.x+r.width/2-map.x,y:r.y+r.height/2-map.y};});
          const initial=await center();
          const expectStable=async()=>{const current=await center();expect(Math.abs(current.x-initial.x)).toBeLessThan(0.5);expect(Math.abs(current.y-initial.y)).toBeLessThan(0.5);};
          await photoHotspot.hover(); await page.waitForTimeout(200); await expectStable();
          await page.emulateMedia({reducedMotion:"reduce"}); await expectStable();
          await photoHotspot.focus(); await page.keyboard.press("Enter");
          await page.emulateMedia({reducedMotion:"no-preference"});
        }
        else await photoHotspot.click();
        await expect.poll(()=>page.locator(".zone-experience").evaluate(element=>{const top=element.getBoundingClientRect().top;return top >= 0 && top < window.innerHeight*.6;})).toBe(true);
        await expect(page.getByRole("img",{name:"ภาพสถานที่สมมติ Photobooth"})).toBeVisible();
        await expect(page.locator('.zone-stage-npc')).toHaveCount(0);
        await expect(page.locator('.scene-stage .exploration-floorplan')).toHaveCount(0);
        await expect(page.locator('.dream-card .zone-experience')).toHaveCount(0);
        await expect.poll(()=>page.locator(".zone-stage-frame").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("photobooth-backdrop-clean.webp");
        await expect(page.locator(".zone-stage-frame > img")).toHaveCount(2);
        await expect(page.locator(".zone-stage-frame > img[alt=\"ภาพสถานที่สมมติ Photobooth\"]")).toHaveCount(0);
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-arrival.png`,fullPage:true});
        await expect(page.getByText(/พิมถือป้ายพร็อพกลับด้าน/)).toBeVisible();
        if (!(entry === "normal" && info.project.name.startsWith("mobile-"))) {
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-setup.png`,fullPage:true});
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-choice.png`,fullPage:true});
          await page.getByRole("button",{name:"ถ่ายภาพกับเพื่อน",exact:true}).click();
          await expect(page.getByText(/เดี๋ยวเรานับหนึ่งถึงสาม/)).toBeVisible();
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-capture.png`,fullPage:true});
          await page.getByRole("button",{name:"เลือกใหม่"}).click();
          await page.getByRole("button",{name:"ชมภาพก่อน",exact:true}).click();
          await expect(page.getByText(/ลองดูภาพตัวอย่างก่อนได้/)).toBeVisible();
          await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
          await expect(page.locator('.zone-experience')).toHaveAttribute('data-zone-beat','resolution');
          await expect(page.getByText("ยังไม่ได้ถ่ายภาพ")).toBeVisible();
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-resolution.png`,fullPage:true});
        }
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-exploration-${info.project.name}.png`,fullPage:true});
        await page.getByRole("button", {name:"กลับไปดูแผนที่"}).click();
        await expect.poll(()=>page.locator(".exploration-hub").evaluate(element=>{const top=element.getBoundingClientRect().top;return top >= 0 && top < window.innerHeight*.6;})).toBe(true);
        if (entry === "skip") {
          await page.getByRole("button",{name:"สำรวจ Photobooth (เยี่ยมชมแล้ว)"}).click();
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"ถ่ายภาพกับเพื่อน",exact:true}).click();
          await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
          await expect(page.locator('[data-photo-strip="personalized"]')).toBeVisible();
          photoOutfit=await page.locator('.zone-photo-bear').getAttribute('data-prepared-outfit');
          await expect.poll(()=>page.locator('.zone-photo-strip-frame').evaluate(element=>getComputedStyle(element).backgroundImage)).toContain('photobooth-backdrop-clean.webp');
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-booth-${info.project.name}-photo-result.png`,fullPage:true});
          await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
          await page.getByRole("button",{name:"สำรวจ Photobooth (เยี่ยมชมแล้ว)"}).click();
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"ชมภาพก่อน",exact:true}).click();
          await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
          await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
        }
        await expect(page.locator(".dream-options button").first()).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByRole("button",{name:"Karaoke",exact:true})).toHaveAttribute("aria-pressed","false");
        await page.getByRole("button",{name:"สำรวจ Karaoke"}).click();
        await expect(page.getByRole("img",{name:"ภาพสถานที่สมมติ Karaoke"})).toBeVisible();
        if (entry === "normal" && info.project.name.startsWith("mobile-")) {
          await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"นั่งฟังเพลง",exact:true}).click(); await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
        }
        if (entry === "skip") {
          await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
          await page.getByRole("button",{name:"ร้องเพลงกับเพื่อน",exact:true}).click();
          const singer=page.locator('[data-prepared-pose="sing"] image').first();
          const first=await singer.getAttribute("href");
          await expect.poll(()=>singer.getAttribute("href")).not.toBe(first);
          await page.getByRole("button",{name:"หยุดภาพเคลื่อนไหว"}).click();
          const pausedFrame=await singer.getAttribute("href"); await page.waitForTimeout(700);
          expect(await singer.getAttribute("href")).toBe(pausedFrame);
          await page.getByRole("button",{name:"เล่นภาพเคลื่อนไหวต่อ"}).click();
          await expect.poll(()=>singer.getAttribute("href")).not.toBe(pausedFrame);
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-sing-${info.project.name}.png`,fullPage:true});
        }
        await expect.poll(()=>page.locator(".zone-stage-frame").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("zone-karaoke.webp");
        await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
        await expect(page.getByRole("button",{name:"Karaoke",exact:true})).toHaveAttribute("aria-pressed","false");
        if (entry === "skip") for (const [zone,file] of [["Game Zone","game"],["Chill Zone","chill"],["Food Zone","food"],["Dance Floor","dance"]]) {
          await page.getByRole("button",{name:`สำรวจ ${zone}`}).click();
          await expect(page.getByRole("img",{name:`ภาพสถานที่สมมติ ${zone}`})).toBeVisible();
          await expect.poll(()=>page.locator(".zone-stage-frame").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain(`zone-${file}.png`);
          if(zone === "Chill Zone") {
            const stage=page.locator('[data-registered-stage="chill"]');
            const friend=stage.locator('image[aria-label="เมฆในมุมนั่งพัก"]');
            const bounds=await stage.boundingBox(), friendBounds=await friend.boundingBox();
            expect(bounds && friendBounds).toBeTruthy();
            expect(friendBounds!.x).toBeGreaterThanOrEqual(bounds!.x);
            expect(friendBounds!.x+friendBounds!.width).toBeLessThanOrEqual(bounds!.x+bounds!.width);
          }
          await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-zone-${file}-${info.project.name}.png`,fullPage:true});
          if(zone === "Dance Floor") {
            await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
            await page.getByRole("button",{name:"เต้นกับเพื่อน",exact:true}).click();
            const dancer=page.locator('[data-prepared-pose="dance"] image').first();
            const first=await dancer.getAttribute("href"); await expect.poll(()=>dancer.getAttribute("href")).not.toBe(first);
            await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-dance-action-${info.project.name}.png`,fullPage:true});
          }

          if (zone === "Game Zone" || zone === "Chill Zone" || zone === "Food Zone") {
            const choices = zone === "Game Zone" ? ["ช่วยต่อสะพาน", "เชียร์ทีม"] : zone === "Chill Zone" ? ["นั่งพักเงียบ ๆ", "คุยเบา ๆ กับเพื่อน"] : ["แบ่งขนมกับเพื่อน", "ดูเมนูก่อน"];
            await page.getByRole("button",{name:"ต่อไป →"}).click();
            await page.getByRole("button",{name:"ต่อไป →"}).click();
            await page.getByRole("button",{name:choices[0],exact:true}).click();
            await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-zone-${file}-action-${info.project.name}.png`,fullPage:true});
            await page.getByRole("button",{name:"เลือกใหม่"}).click();
            await page.getByRole("button",{name:choices[1],exact:true}).click();
            await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
            await expect(page.locator(".zone-experience")).toHaveAttribute("data-zone-beat","resolution");
            await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-zone-${file}-resolution-${info.project.name}.png`,fullPage:true});
          }
          await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
          await expect(page.getByRole("button",{name:zone,exact:true})).toHaveAttribute("aria-pressed","false");
        }
      }
      if (id === "food") {
        await expect(page.locator(".scene-stage .food-builder")).toBeVisible();
        await expect(page.locator(".dream-card .food-builder")).toHaveCount(0);
        await expect(page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"})).toBeVisible();
        await page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"}).click();
        await expect(page.getByText("คุณยังไม่ได้เลือกอาหาร")).toBeVisible();
        await page.locator(".food-menu button").first().click();
        await expect(page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"})).toBeVisible();
        for (const button of (await page.locator(".food-menu button").all()).slice(1)) await button.click();
        await expect(page.locator(".food-sprite-on-plate")).toHaveCount(4);
        await page.locator(".food-sprite-on-plate img").evaluateAll(async images=>{await Promise.all(images.map(image=>(image as HTMLImageElement).decode()));});
        await page.locator(".food-sprite-on-plate").evaluateAll(async elements=>{await Promise.all(elements.flatMap(element=>element.getAnimations().map(animation=>animation.finished)));});
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-food-full-${info.project.name}.png`,fullPage:true});
        for (const food of ["อาหารไทย","อาหารนานาชาติ","ของหวาน","อาหารว่าง"]) {
          await page.getByRole("button",{name:`นำ ${food} ออกจากจาน`}).click();
          await expect(page.getByRole("button",{name:`นำ ${food} ออกจากจาน`})).toHaveCount(0);
          await page.locator(".food-menu").getByRole("button",{name:food,exact:true}).click();
        }
        await page.emulateMedia({reducedMotion:"reduce"});
        await expect(page.locator(".food-sprite-on-plate").first()).toHaveCSS("animation-name","none");
        await page.emulateMedia({reducedMotion:"no-preference"});
        for (const button of (await page.locator(".food-menu button").all()).slice(1)) await button.click();
        await expect(page.locator(".food-sprite-on-plate")).toHaveCount(1);
      }

      if (id === "energy") {
        await page.getByRole("button", {name:"เกมข้ามสาขา",exact:true}).click();
        await page.getByRole("button", {name:"คาราโอเกะ",exact:true}).click();
        await expect(page.locator(".golden-ticket-list button")).toHaveCount(0);
        await expect(page.getByLabel("ตั๋วว่าง 0 ใบ")).toBeVisible();
        await expect(page.getByRole("button", {name:"เต้น",exact:true})).toBeDisabled();
        await expect(page.getByRole("button", {name:"ภาพหมู่",exact:true})).toBeEnabled();
        await page.getByRole("button", {name:"ภาพหมู่",exact:true}).click();
        await expect(page.getByLabel("ตั๋วว่าง 1 ใบ")).toBeVisible();
        await expect(page.getByRole("button", {name:"ภาพหมู่",exact:true})).toHaveAttribute("aria-pressed","false");
        await expect(page.getByRole("button", {name:"เต้น",exact:true})).toBeEnabled();
        await page.getByRole("button", {name:"เต้น",exact:true}).click();
        await expect(page.getByLabel("ตั๋วว่าง 0 ใบ")).toBeVisible();
        await expect(page.locator(".golden-ticket-card.allocated").filter({hasText:"เต้น"})).toBeVisible();
        await page.getByRole("button", {name:"นั่งพัก",exact:true}).click();
        await expect(page.getByText(/เลือกพักผ่อน · ไม่ต้องเลือกกิจกรรม/)).toBeVisible();
        await expect(page.getByRole("button", {name:"นั่งพัก",exact:true})).toHaveAttribute("aria-pressed","true");
        if (!(info.project.name.startsWith("mobile-") && entry === "normal")) {
          await page.getByRole("button", {name:"เกมข้ามสาขา",exact:true}).click();
          await expect(page.getByRole("button", {name:"นั่งพัก",exact:true})).toHaveAttribute("aria-pressed","false");
        }
      }
      if (id && ["days","venue","area","transport","dress","food","drinks","zones","energy","priorities"].includes(id)) {
        const button=page.getByRole("button",{name:"ยืนยัน →"});
        const widths=await button.evaluate(element=>{ const parent=element.parentElement!; const style=getComputedStyle(parent); return {button:element.getBoundingClientRect().width,content:parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)}; });
        expect(Math.abs(widths.button-widths.content)).toBeLessThan(2);
        await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-interaction-${id}-${info.project.name}.png`,fullPage:true});
      }

      await click(page.getByRole("button",{name:"ยืนยัน →"}));
      await expect(page.locator(".dream-card [role=alert]"), `scene ${scene+1}: ${prompt}`).toHaveCount(0);
      const skipsReaction = id === "budget_comfort" || id === "budget_max" || id === "extras" || id === "attendance" || (id === "priorities" && info.project.name === "desktop-chrome");
      if (!skipsReaction) {
        await expect(page.locator(".dream-screen")).toHaveAttribute("data-presentation-mode","reaction");
        await expect(page.locator('[data-reaction-overlay="true"]')).toBeVisible();
        await expect(page.getByRole("button",{name:"ต่อไป →",exact:true})).toHaveCount(0);
        await expect(page.getByRole("button",{name:"หยุดชั่วคราว"})).toHaveCount(0);
        await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode","reaction",{timeout:10000});
      }
      if (id === "energy") await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","partner");
      if (id === "period") {
        await page.getByRole("button",{name:"แก้ไขคำตอบก่อนหน้า"}).click();
        await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","period");
        await expect(page.locator(".dream-options button").first()).toHaveAttribute("aria-pressed","true");
        await page.getByRole("button",{name:"ยืนยัน →"}).click();
        await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode","reaction",{timeout:10000});
      }
    }
    if (entry === "skip" && info.project.name.startsWith("mobile-") && scene === 0) {
      await expect(page.locator(".dream-progress-pill")).toHaveText("2 / 10",{timeout:10000});
      await page.getByRole("button",{name:"แก้ไขคำตอบก่อนหน้า"}).click();
      await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","days");
      await page.waitForTimeout(2000);
      await expect(page.locator(".dream-progress-pill")).toHaveText("1 / 10");
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
      await expect(page.locator(".dream-progress-pill")).toHaveText("2 / 10",{timeout:10000});
      await page.getByRole("button",{name:"หยุดชั่วคราว"}).click({timeout:5000});
      await page.waitForTimeout(2000);
      await expect(page.locator(".dream-screen[data-presentation-mode='narrative']")).toBeVisible();
      await page.getByRole("button",{name:"เล่นต่อ"}).click();
    } else if (scene < 9) {
      await expect(page.locator(".dream-progress-pill")).toHaveText(`${scene+2} / 10`,{timeout:10000});
    }
  }
  expect(encountersOffered).toBe(4);
  await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible();
  if (essentialOnly) return;
  if (entry === "skip") {
    const artBounds=await page.locator(".persona-art").evaluate(element=>{const mascot=element.querySelector(".persona-portrait")!.getBoundingClientRect();const bear=element.querySelector(".persona-avatar")!.getBoundingClientRect();return {overlap:mascot.left < bear.right && mascot.right > bear.left && mascot.top < bear.bottom && mascot.bottom > bear.top};});
    expect(artBounds.overlap).toBe(false);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>window.innerWidth));
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-personality-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"ดูโปสเตอร์ของคุณ"}).click();
    await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).toContainText("คืนดาวของคุณ");
    await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).not.toContainText("0012");
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-poster-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"ดูตัวอย่างสำหรับแชร์"}).click();
    const share=page.getByLabel("ตัวอย่างสำหรับแชร์");
    await expect(share).toBeVisible();
    for (const privateValue of ["คืนดาวของคุณ", "0012", "วิศวกรรมคอมพิวเตอร์"]) await expect(share).not.toContainText(privateValue);
    await expect(share.getByText("ตัวอย่าง",{exact:true})).toHaveCount(0);
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-share-${info.project.name}.png`,fullPage:true});
    for (const [label,kind] of [["ดาวน์โหลด Personality Card","personality"],["ดาวน์โหลด Dream Party Poster","poster"]] as const) {
      await page.evaluate(()=>{(window as Window & {__en66CanvasText?:string[]}).__en66CanvasText=[];});
      const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:label}).click()]);
      const painted=await page.evaluate(()=>(window as Window & {__en66CanvasText?:string[]}).__en66CanvasText ?? []);
      expect(painted.length).toBeGreaterThan(0);
      for(const secret of ["0012","คืนดาวของคุณ","วิศวกรรมคอมพิวเตอร์","ตัวอย่าง"]) expect(painted.join(" ")).not.toContain(secret);
      expect(download.suggestedFilename()).toBe(`en66-${kind}.png`);
      const path=info.outputPath(`export-${kind}.png`);
      await download.saveAs(path);
      const image=await readFile(path);
      expect(image.subarray(0,8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(image.readUInt32BE(16)).toBe(1080);expect(image.readUInt32BE(20)).toBe(1350);
      for(const value of ["0012","คืนดาวของคุณ","วิศวกรรมคอมพิวเตอร์"]) expect(image.includes(Buffer.from(value))).toBe(false);
    }
    if (entry === "skip") {
      await page.getByRole("button",{name:/9:16 สตอรี่/}).click();
      for (const [label,kind] of [["ดาวน์โหลด Personality Card","personality"],["ดาวน์โหลด Dream Party Poster","poster"]] as const) {
        await page.evaluate(()=>{(window as Window & {__en66CanvasText?:string[]}).__en66CanvasText=[];});
        const [download]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:label}).click()]);
        const painted=await page.evaluate(()=>(window as Window & {__en66CanvasText?:string[]}).__en66CanvasText ?? []);
        expect(painted.length).toBeGreaterThan(0);
        for(const secret of ["0012","คืนดาวของคุณ","วิศวกรรมคอมพิวเตอร์","ตัวอย่าง"]) expect(painted.join(" ")).not.toContain(secret);
        expect(download.suggestedFilename()).toBe(`en66-${kind}-story.png`);
        const file=info.outputPath(`export-${kind}-story.png`); await download.saveAs(file);
        const image=await readFile(file);
        expect(image.subarray(0,8).toString("hex")).toBe("89504e470d0a1a0a");
        expect(image.readUInt32BE(16)).toBe(1080); expect(image.readUInt32BE(20)).toBe(1920);
      }
    }
    await page.getByRole("button",{name:"กลับไปโปสเตอร์"}).click();
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    for(const title of ["ชวนเพื่อนทำภารกิจ","เรื่องบังเอิญในงาน"]) {
      await page.getByRole("button",{name:new RegExp(title)}).click();
      const firstPrompt=await page.locator(".optional-activity h2").innerText();
      await page.locator(".optional-activity .dream-options button").first().click();
      await expect(page.getByRole("status")).toContainText("เก็บช่วงเวลานี้แล้ว");
      await captureVisual(page, {path:`screenshots/${screenshotPrefix}-activity-${title === "ชวนเพื่อนทำภารกิจ" ? "connection" : "encounter"}-${info.project.name}.png`,fullPage:true});
      await page.getByRole("button",{name:"เจอเรื่องใหม่"}).click();
      await expect(page.locator(".optional-activity h2")).not.toHaveText(firstPrompt);
      await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    }
    await page.getByRole("button",{name:"Memory Book"}).click();
    if(entry === "skip") { await expect(page.getByLabel("ภาพถ่ายในเซสชัน").locator(".zone-photo-bear")).toHaveAttribute("data-prepared-outfit",photoOutfit!); }
    await expect(page.getByLabel("คอลเลกชันบุคลิก")).toContainText("1 / 12");
    await expect(page.getByLabel("คอลเลกชันบุคลิก").getByRole("img")).toHaveCount(12);
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-personas-${info.project.name}.png`,fullPage:true});
    await expect(page.getByLabel("ความสำเร็จกิจกรรมสมมติ")).toContainText("ช่วงเวลาร่วมกับเพื่อนสมมติ");
    await expect(page.getByLabel("ความสำเร็จกิจกรรมสมมติ")).toContainText("เรื่องบังเอิญในงาน");
    await expect(page.getByLabel("ความสำเร็จกิจกรรมสมมติ")).toContainText("พิม · ถ่ายภาพกับเพื่อน");
    await expect(page.getByLabel("Night Recap")).toBeVisible();
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-recap-${info.project.name}.png`,fullPage:true});
    await expect(page.getByText(/คืนที่ 1/)).toBeVisible();
    await expect(page.getByText(/พิม \(พบกันแบบสบาย ๆ\)/)).toBeVisible();
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"สำรวจงานอย่างอิสระ"}).click();
    await expect(page.locator(".zone-preferences")).toHaveCount(0);
    await page.getByRole("button",{name:"สำรวจ Karaoke"}).click();
    await expect(page.getByRole("img",{name:"ภาพสถานที่สมมติ Karaoke"})).toBeVisible();
    await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
    await page.getByRole("button",{name:"นั่งฟังเพลง",exact:true}).click(); await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-free-roam-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"Memory Book"}).click();
    await expect(page.getByText(/นั่งฟังเพลง/)).toBeVisible();
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-memory-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"ปรับอวตาร"}).click();
    await page.getByRole("button",{name:"ชุดสุดสวย",exact:true}).click();
    await page.getByRole("button",{name:"ครีม",exact:true}).click();
    await page.getByRole("button",{name:"มงกุฎ",exact:true}).click();
    await expect(page.getByRole("button",{name:"ชุดสุดสวย",exact:true})).toHaveAttribute("aria-pressed","true");
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"ดูโปสเตอร์ของคุณ"}).click();
    await page.getByRole("button",{name:"ดูตัวอย่างสำหรับแชร์"}).click();
    const [changedDownload]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:"ดาวน์โหลด Dream Party Poster"}).click()]);
    const changedPath=info.outputPath("export-custom.png");
    await changedDownload.saveAs(changedPath);
    expect(await readFile(changedPath)).not.toEqual(await readFile(info.outputPath("export-poster.png")));
    await page.getByRole("button",{name:"กลับไปโปสเตอร์"}).click();
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await expect(page.getByRole("navigation",{name:"เมนูหลังจบเรื่อง"})).toBeVisible();
    if(entry === "skip") { await page.getByRole("button",{name:"Memory Book"}).click(); await expect(page.getByLabel("ภาพถ่ายในเซสชัน").locator(".zone-photo-bear")).toHaveAttribute("data-prepared-outfit",photoOutfit!); await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click(); }
    await expect(page.locator(".hub-menu-card")).toHaveCount(8);
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-hub-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"แก้ไขความเห็นเกี่ยวกับงาน"}).click();
    await page.getByLabel("เลือกคำถาม").selectOption("transport");
    await page.getByRole("button",{name:"รถสาธารณะ",exact:true}).click();
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("บันทึกคำตอบนี้");
    await page.getByLabel("เลือกคำถาม").selectOption("artists");
    const artistInput=page.getByLabel("ศิลปินในฝันสูงสุด 3 ชื่อ คั่นด้วยเครื่องหมายจุลภาค (ไม่บังคับ)");
    await artistInput.fill("Artist A, artist a");
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("ตรวจสอบคำตอบ");
    await artistInput.fill("ศิลปินสมมติ A, ศิลปินสมมติ B");
    await page.getByRole("button",{name:"เลื่อน ศิลปินสมมติ B ขึ้น"}).click();
    await expect(artistInput).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("บันทึกคำตอบนี้");
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}-${entry}-preferences-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
  }
  await click(page.getByRole("button", {name:/เล่นเรื่องนี้ใหม่/}));
  await expect(page.locator(".dream-progress-pill")).toHaveText("1 / 10");
  if (entry === "skip") for (let replayScene=0;replayScene<10;replayScene++) {
    await expect(page.locator(".dream-progress-pill")).toHaveText(`${replayScene+1} / 10`);
    if (replayScene === 6) {
      const stage = page.locator(".cinematic-spatial-stage");
      const total = Number(await stage.getAttribute("data-beat-count") ?? "1");
      const texts: string[] = [];
      for (let i = 0; i < total; i++) {
        texts.push(await page.locator(".cinematic-beat-group").innerText());
        if (i + 1 < total) await page.locator(".cinematic-beat-frame").last().click();
      }
      const montage = texts.join("\n");
      expect(montage).toMatch(/ข้าวแบ่งขนมที่เหลือให้ทีม/);
      expect(montage).toMatch(/ข้าวเก็บจานขนมไว้หลังแบ่งกันฟังท่อนฮุก/);
    }
    if (replayScene === 8) {
      await expect(page.locator('.farewell-gallery [data-memory-kind="photo"]')).toHaveCount(0);
      const stage = page.locator(".cinematic-spatial-stage");
      const total = Number(await stage.getAttribute("data-beat-count") ?? "1");
      const texts: string[] = [];
      for (let i = 0; i < total; i++) {
        texts.push(await page.locator(".cinematic-beat-group").innerText());
        if (i + 1 < total) await page.locator(".cinematic-beat-frame").last().click();
      }
      const montage = texts.join("\n");
      expect(montage).toContain(info.project.name === "desktop-chrome" ? "บทสนทนาที่ไม่คาดคิด" : "เพื่อนร่วมเรื่อง");
      expect(montage).toMatch(/ข้าวนึกถึงช่วงเวลาที่ได้ร่วมกัน/);
    }
    await page.getByRole("button",{name:"ต่อไป →"}).click();
    if (replayScene === 1 && await page.locator('[data-encounter-story="true"]').isVisible()) {
      await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
    }
    if (replayScene === 6) {
      await expect(page.getByText(/เรื่องต่อกับ ข้าว/)).toBeVisible();
      await page.getByRole("button",{name:"โน้ต",exact:true}).click();
      await expect(page.getByText(/เรื่องต่อกับ โน้ต/)).toBeVisible();
      await page.getByRole("button",{name:"ข้าว",exact:true}).click();
      await page.getByRole("button",{name:info.project.name === "desktop-chrome" ? "ลองทำความรู้จักแบบพิเศษ" : "ชวนคุยกันแบบเพื่อน"}).click();
      await expect(page.getByText(info.project.name === "desktop-chrome" ? /ข้าวชวนคุณช่วยจัดมุมดาว/ : /ข้าวชวนคุณช่วยกันต่อชิ้นงาน/)).toBeVisible();
      await expect(page.getByText(/หลังจากที่พบกันข้างเวที/)).toBeVisible();
    }
    if (await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).isVisible()) {
      if (replayScene === 5 || replayScene === 6) await page.locator(".dream-options button").first().click();
      else await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).click();
    }
    if (replayScene === 6) {
      await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","energy");
      await expect(page.locator(".golden-ticket-list button")).toHaveCount(0);
      await expect(page.locator(".golden-ticket-card.allocated")).toHaveCount(0);
      await expect(page.getByLabel("ตั๋วว่าง 3 ใบ")).toBeVisible();
      await page.getByRole("button",{name:"ภาพหมู่",exact:true}).click();
      await expect(page.locator(".golden-ticket-card.allocated").filter({hasText:"ภาพหมู่"})).toBeVisible();
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
      await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode","reaction",{timeout:10000});
    }
    await expect(page.locator(".dream-card[data-question-id]")).toHaveCount(0);
    if (replayScene === 4) {
      await expect(page.getByLabel("สำรวจแผนที่งานสมมติ")).toBeVisible();
      await expect(page.locator(".zone-preferences")).toHaveCount(0);
      await page.getByRole("button",{name:"สำรวจ Food Zone"}).click();
      await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
      await page.getByRole("button",{name:"แบ่งขนมกับเพื่อน",exact:true}).click(); await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
      await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
      await page.getByRole("button",{name:"สำรวจ Karaoke"}).click();
      await page.getByRole("button",{name:"ต่อไป →"}).click(); await page.getByRole("button",{name:"ต่อไป →"}).click();
      await page.getByRole("button",{name:"นั่งฟังเพลง",exact:true}).click(); await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
      await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
      await page.getByRole("button",{name:"สำรวจเสร็จแล้ว"}).click();
    }
    if (replayScene < 9) await expect(page.locator(".dream-progress-pill")).toHaveText(`${replayScene+2} / 10`,{timeout:10000});
  }
  if (entry === "skip") {
    await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({timeout:15000});
    await page.getByRole("button",{name:"Memory Book"}).click();
    const storedPhotos=page.getByLabel("ภาพถ่ายในเซสชัน").locator('.zone-photo-bear');
    await expect(storedPhotos).toHaveCount(1);
    await expect(storedPhotos.first()).toHaveAttribute('data-prepared-outfit',photoOutfit!);
    await expect(page.getByLabel("ความสำเร็จกิจกรรมสมมติ")).toContainText("ช่วงเวลาจากกิจกรรม 2 ครั้ง");
    await expect(page.getByText(info.project.name === "desktop-chrome" ? /คืนที่ 2 · บทสนทนาที่ไม่คาดคิด/ : /คืนที่ 2 · เพื่อนร่วมเรื่อง/)).toBeVisible();
    await expect(page.getByText(/ข้าว \(ทำกิจกรรมด้วยกัน\)/)).toBeVisible();
    await expect(page.getByText(/ภารกิจในเรื่อง: ข้าวนึกถึงช่วงเวลาที่ได้ร่วมกัน/)).toBeVisible();
    await expect(page.locator("p").filter({hasText:/^เรื่องของเพื่อน: ข้าว/})).toBeVisible();
    await expect(page.getByText(info.project.name === "desktop-chrome" ? /ความสัมพันธ์สมมติ: ข้าว · ค่อย ๆ ทำความรู้จักเป็นพิเศษ/ : /ความสัมพันธ์สมมติ: ข้าว · เพื่อนร่วมเรื่อง/)).toBeVisible();
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"สำรวจงานอย่างอิสระ"}).click();
    await expect(page.getByRole("button",{name:"สำรวจ Karaoke (เยี่ยมชมแล้ว)"})).toBeVisible({timeout:3000});
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:"แก้ไขความเห็นเกี่ยวกับงาน"}).click();
    await page.getByLabel("เลือกคำถาม").selectOption("transport");
    await expect(page.getByRole("button",{name:"รถสาธารณะ",exact:true})).toHaveAttribute("aria-pressed","true");
    await page.getByLabel("เลือกคำถาม").selectOption("zones");
    await expect(page.getByRole("button",{name:"Photobooth",exact:true})).toHaveAttribute("aria-pressed","true");
    await expect(page.getByRole("button",{name:"Karaoke",exact:true})).toHaveAttribute("aria-pressed","false");
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
    await page.getByRole("button",{name:/เล่นเรื่องนี้ใหม่/}).click();
    for(let secondScene=0;secondScene<10;secondScene++) {
      await expect(page.locator(".dream-progress-pill")).toHaveText(`${secondScene+1} / 10`);
      if(secondScene===8) {
        const photos=page.locator('.farewell-gallery [data-memory-kind="photo"]');
        await expect(photos).toHaveCount(1);
        await expect(photos.locator('[data-prepared-outfit]')).toHaveAttribute('data-prepared-outfit','glam');
      }
      await page.getByRole("button",{name:"ต่อไป →"}).click();
      if(secondScene===1 && await page.locator('[data-encounter-story="true"]').isVisible()) {
        await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
        await page.getByRole("button",{name:"ยืนยัน →"}).click();
      }
      while(await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).isVisible()) await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).click();
      if(secondScene===4) {
        await page.getByRole("button",{name:"สำรวจ Photobooth"}).click();
        await page.getByRole("button",{name:"ต่อไป →"}).click();
        await page.getByRole("button",{name:"ต่อไป →"}).click();
        await page.getByRole("button",{name:"ถ่ายภาพกับเพื่อน",exact:true}).click();
        await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
        await expect(page.locator('.zone-photo-bear')).toHaveAttribute('data-prepared-outfit','glam');
        await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
        await page.getByRole("button",{name:"สำรวจ Photobooth (เยี่ยมชมแล้ว)"}).click();
        await page.getByRole("button",{name:"ต่อไป →"}).click();
        await page.getByRole("button",{name:"ต่อไป →"}).click();
        await page.getByRole("button",{name:"ถ่ายภาพกับเพื่อน",exact:true}).click();
        await page.getByRole("button",{name:"เก็บช่วงเวลานี้"}).click();
        await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
        await page.getByRole("button",{name:"สำรวจเสร็จแล้ว"}).click();
      }
      if(secondScene===6) {
        await page.getByRole("button",{name:"ภาพหมู่",exact:true}).click();
        await page.getByRole("button",{name:"ยืนยัน →"}).click();
        await expect(page.locator(".dream-screen")).not.toHaveAttribute("data-presentation-mode","reaction",{timeout:10000});
      }
      if(secondScene<9) await expect(page.locator(".dream-progress-pill")).toHaveText(`${secondScene+2} / 10`,{timeout:10000});
    }
    await expect(page.getByText("จบเรื่องราวฉบับทดลอง")).toBeVisible({timeout:15000});
    await page.getByRole("button",{name:"Memory Book"}).click();
    const bothPhotos=page.getByLabel("ภาพถ่ายในเซสชัน").locator('.zone-photo-bear');
    await expect(bothPhotos).toHaveCount(2);
    await expect(bothPhotos.first()).toHaveAttribute('data-prepared-outfit',photoOutfit!);
    await expect(bothPhotos.last()).toHaveAttribute('data-prepared-outfit','glam');
  }
  expect(writes).toEqual([]);
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length}))).toEqual({local:0,session:0});
  console.log(`${entry} ${info.project.name}: ${clicks} clicks, ${((Date.now()-started)/1000).toFixed(1)} s scripted`);
});

test('all optional encounters can be skipped without hiding Energy Tickets', async ({page})=>{
  test.setTimeout(180000);
  await page.goto('/start');
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill('ตัวอย่าง');
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption('วิศวกรรมคอมพิวเตอร์');
  await page.getByRole('button',{name:'ไปแต่งตัวกัน'}).click();
  await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();
  await page.getByRole('button',{name:'รับ Guest Pass'}).click();
  await page.getByRole('button',{name:'ต่อไป →'}).click();
  await page.getByRole('button',{name:'ข้ามบทสนทนา'}).click();
  await page.getByLabel('ความเร็วเรื่องราว').selectOption('2');
  const shown:string[]=[];
  for(let scene=0;scene<10;scene++) {
    await expect(page.locator('.dream-progress-pill')).toHaveText(`${scene+1} / 10`,{timeout:15000});
    const introNext = page.getByRole('button',{name:'ต่อไป →'});
    if (await introNext.isVisible()) await introNext.click();
    if (scene === 1 && await page.locator('[data-encounter-story="true"]').isVisible()) {
      await page.locator('[data-encounter-story="true"] .dream-options button').first().click();
      await page.getByRole('button',{name:'ยืนยัน →'}).click();
    }
    while(await page.getByRole('button',{name:'ข้ามเรื่องนี้'}).isVisible()) await page.getByRole('button',{name:'ข้ามเรื่องนี้'}).click();
    for(let guard=0;guard<10;guard++) {
      if(!(await page.locator(`.dream-screen.dream-scene-${scene}`).count())) break;
      const card=page.locator('.dream-card[data-question-id]');
      if(!await card.count()) break;
      const id=await card.getAttribute('data-question-id');
      shown.push(id!);
      await expect(page.getByRole('button',{name:'ข้ามคำถามเพิ่มเติม'})).toHaveCount(0);
      if(id==='artists') { /* confirm an empty optional nomination */ }
      else if(id==='theme') await card.locator('textarea').fill('คืนดาว');
      else if(id==='food') await card.locator('.food-menu button').first().click();
      else await card.locator('.dream-options button').first().click();
      await page.getByRole('button',{name:'ยืนยัน →'}).click();
      await expect(card.locator('[role="alert"]')).toHaveCount(0);
      await expect(page.locator('.dream-screen')).not.toHaveAttribute('data-presentation-mode','reaction',{timeout:10000});
    }
  }
  expect(shown).toContain('energy');
  expect(shown).not.toContain('artist_premium');
  await expect(page.getByText('จบเรื่องราวฉบับทดลอง')).toBeVisible({timeout:15000});
  await page.getByRole('button',{name:'แก้ไขความเห็นเกี่ยวกับงาน'}).click();
  await page.getByLabel('เลือกคำถาม').selectOption('energy');
  await expect(page.getByRole('button',{name:'ภาพหมู่',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByLabel('เลือกคำถาม').selectOption('artist_premium');
  await expect(page.getByText('คุณต้องเสนอชื่อศิลปินก่อน จึงจะตอบข้อนี้ได้')).toBeVisible();
  await page.getByLabel('เลือกคำถาม').selectOption('artists');
  const artists=page.getByLabel('ศิลปินในฝันสูงสุด 3 ชื่อ คั่นด้วยเครื่องหมายจุลภาค (ไม่บังคับ)');
  await artists.fill('ศิลปินสมมติ A');
  await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
  await page.getByLabel('เลือกคำถาม').selectOption('artist_premium');
  await page.getByRole('button',{name:'ไม่เกิน 300 บาท',exact:true}).click();
  await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
  await page.getByLabel('เลือกคำถาม').selectOption('artists');
  await artists.fill('ศิลปินสมมติ B');
  await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
  await page.getByLabel('เลือกคำถาม').selectOption('artist_premium');
  await expect(page.getByRole('button',{name:'ไม่เกิน 300 บาท',exact:true})).toHaveAttribute('aria-pressed','false');
  await page.getByLabel('เลือกคำถาม').selectOption('suggestions');
  await page.getByLabel('มีไอเดียหรืออยากฝากอะไรถึงทีมจัดงานไหม? (ไม่บังคับ)').fill('ตัวอย่างข้อเสนอ');
  await page.getByRole('button',{name:'บันทึกคำตอบนี้'}).click();
  await expect(page.getByRole('status')).toContainText('บันทึกคำตอบนี้');
});
