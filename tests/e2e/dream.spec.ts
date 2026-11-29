import { expect, test } from "@playwright/test";
const screenshotPrefix = process.env.E2E_SCREENSHOT_PREFIX ?? "resume";

for (const entry of ["skip", "normal", "autoplay"] as const) test(`${entry} opening to complete a local dream reunion`, async ({ page }, info) => {
  test.skip(entry === "autoplay" && !process.env.E2E_AUTOPLAY, "Set E2E_AUTOPLAY=1 to exercise the full timed opening.");
  test.setTimeout(entry === "autoplay" ? 240000 : 120000);
  const narrow = Boolean(process.env.E2E_NARROW && info.project.name === "mobile-chrome");
  if (narrow) await page.setViewportSize({width:320,height:720});
  if (entry === "autoplay") page.setDefaultTimeout(90000);
  const writes:string[]=[];
  const externalRequests:string[]=[];
  page.on("request", request=>{ if(!["GET","HEAD"].includes(request.method())) writes.push(request.method()); if(new URL(request.url()).origin !== "http://127.0.0.1:3191") externalRequests.push(new URL(request.url()).origin); });
  const started=Date.now(); let clicks=0;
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
  await click(page.getByRole("button",{name:"ไปต่อ"}));
  if (entry !== "autoplay") await click(page.getByRole("button",{name:"ข้ามบทสนทนา"}));
  for(let scene=0;scene<10;scene++) {
    await expect(page.locator(".dream-kicker")).toContainText(`ฉากที่ ${scene+1}`);
    await expect.poll(()=>page.locator(".dream-kicker").evaluate(element=>{const rect=element.getBoundingClientRect();return rect.top >= 0 && rect.top < window.innerHeight;})).toBe(true);
    if (narrow) expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    if (scene === 0 || scene === 9) {
      const background=await page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage);
      expect(background).toContain("/images/opening/room.png");
    }
    if (scene === 3) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-food-floor-v1.png");
    if (scene === 4) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-exploration-floor-v1.png");
    if (scene === 2) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("entrance-v2.png");
    if (scene === 5) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-stage-floor-v1.png");
    if (scene === 6) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("scene-activity-floor-v1.png");
    if (scene === 7) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("treasurer-v1.png");
    if (scene === 8) await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("farewell-v1.png");
    if (scene === 4 && info.project.name === "desktop-chrome") {
      const placement=await page.locator(".dream-character .avatar-render").evaluate(element=>({bottom:element.getBoundingClientRect().bottom,height:window.innerHeight}));
      expect(placement.bottom).toBeGreaterThan(placement.height * .7);
    }
    if (scene === 8) await expect(page.getByText(/คุณนึกถึงช่วงเวลาที่แวะ Photobooth/)).toBeVisible();
    if (scene === 8) await expect(page.getByText(/คุณนึกถึงสิ่งที่อยากรักษาไว้ในงาน: อาหาร/)).toHaveCount(0);
    if (scene === 8) await expect(page.getByText(/ภารกิจที่ทำกับเพื่อนเก่าในงานสมมติ/)).toHaveCount(0);
    if (scene === 5 && info.project.name === "desktop-chrome") await expect(page.getByText(/คนที่เคยแอบชอบในจินตนาการที่คุณนึกถึง/)).toBeVisible();
    if (scene === 5 && info.project.name === "mobile-chrome") await expect(page.getByText(/เพื่อน B ยื่นขนมชิ้นเล็กมาให้/)).toBeVisible();
    if (scene === 8 && info.project.name === "mobile-chrome") await expect(page.getByText(/แบ่งขนมชิ้นสุดท้าย/)).toBeVisible();
    if (scene === 8 && info.project.name === "desktop-chrome") await expect(page.getByText(/ยิ้มตอบคุณจากอีกฝั่งของห้อง/)).toBeVisible();
    await expect(page.getByText("0012")).toHaveCount(0);
    if (scene === 0) await expect(page.locator(".dream-character-meta small")).toHaveText("ก่อนวันงาน · วางแผน");
    if (scene === 5) await expect(page.locator(".dream-character-meta small")).toHaveText("20:00 · งานจำลอง");
    if (scene === 9) { await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).toContainText("ตัวอย่าง"); await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).toContainText("คืนดาวของคุณ"); await expect(page.getByLabel("โปสเตอร์งานในจินตนาการ")).not.toContainText("0012"); const posterLayout=await page.locator(".dream-poster").evaluate(element=>{const bear=element.querySelector(".avatar-render")!.getBoundingClientRect();const text=element.querySelector("figcaption")!.getBoundingClientRect();return {bearRight:bear.right,textLeft:text.left};}); expect(posterLayout.bearRight).toBeLessThanOrEqual(posterLayout.textLeft); }
    await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-scene${scene+1}-${info.project.name}.png`,fullPage:true});
    await click(page.getByRole("button",{name:"เริ่มฉาก →"}));
    if(await page.getByText("เรื่องเล็ก ๆ ระหว่างทาง").isVisible()) {
      if (scene === 3 && info.project.name === "mobile-chrome") await expect(page.getByText(/เพื่อน B พบขนมหน้าตาคล้ายชิ้นงานโปรเจกต์/)).toBeVisible();
      if (scene === 4 && info.project.name === "desktop-chrome") await expect(page.getByText(/คุณพบมุมพักที่ได้ยินเสียงเพลงแผ่ว/)).toBeVisible();
      const options=page.locator(".dream-options button");
      if (scene === 1 && entry === "skip") {
        await click(page.getByRole("button",{name:"ข้ามเรื่องนี้"}));
        await expect(page.locator(".dream-card[data-question-id] h2")).toBeVisible();
      } else await click(scene===2 ? options.nth(info.project.name === "desktop-chrome" ? 2 : 4) : options.first());
      if (scene===2 && info.project.name === "mobile-chrome") await expect(page.locator(".character-response")).toContainText("นำทางไปโต๊ะขนม");
    }
    if(await page.getByText("คุณนึกภาพว่าเพื่อนในจินตนาการแต่งตัวแบบไหน?").isVisible()) {
      await click(page.getByRole("button", {name:"สบาย ๆ",exact:true}));
      await click(page.getByRole("button", {name:"ยิ้มให้จากตรงนี้"}));
    }
    for(let guard=0;guard<10;guard++) {
      if(await page.getByRole("button",{name:"ไปต่อ →"}).isVisible()) break;
      const textarea=page.locator(".dream-card textarea");
      const prompt = await page.locator(".dream-card h2").innerText();
      await expect(page.locator(".character-speech")).toBeVisible();
      if(await textarea.isVisible()) {
        if(scene===2) {
          await expect(page.getByRole("heading",{name:"เพื่อน ๆ คุณสนใจสิ่งนี้"})).toBeVisible();
          await expect(page.getByText(/ข้อมูลตัวอย่างเพื่อสาธิตเท่านั้น/)).toBeVisible();
          await page.getByRole("button",{name:"คืนดาว",exact:true}).click();
          await expect(textarea).toHaveValue("คืนดาว");
          await expect(page.locator(".theme-preview")).toContainText("คืนดาว");
          await page.getByRole("button",{name:"ไม่เจาะจง",exact:true}).click();
          await expect(textarea).toHaveValue("ไม่เจาะจง");
          await textarea.fill("คืนดาวของคุณ");
          await expect(page.locator(".theme-preview")).toContainText("คืนดาวของคุณ");
          await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-theme-${info.project.name}.png`,fullPage:true});
        } else if(scene===5 && info.project.name==="desktop-chrome") {
          await page.getByRole("button",{name:"ศิลปินตัวอย่าง A"}).click();
          await expect(textarea).toHaveValue("ศิลปินตัวอย่าง A");
          await textarea.fill("ศิลปินสมมติ A, ศิลปินสมมติ B");
          await page.getByRole("button",{name:"เลื่อน ศิลปินสมมติ B ขึ้น"}).click();
          await expect(textarea).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
          await expect(page.getByRole("region",{name:"เวทีศิลปินในจินตนาการ"})).toBeVisible();
          await expect(page.locator(".artist-order")).toHaveCSS("list-style-type","decimal");
          await page.getByRole("button",{name:"นำ ศิลปินสมมติ A ออกจากรายการ"}).click();
          await expect(textarea).toHaveValue("ศิลปินสมมติ B");
          await textarea.fill("ศิลปินสมมติ B, ศิลปินสมมติ A");
          await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-artist-${info.project.name}.png`,fullPage:true});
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
        await expect(page.getByText("สถานที่ทั้งหมดเป็นเพียงตัวอย่างสมมติ",{exact:false})).toBeVisible();
        await expect(page.getByRole("img",{name:"ห้องจัดเลี้ยงสมมติ มีพื้นที่โต๊ะและเวที"})).toBeVisible();
        await page.getByRole("button",{name:"ร้านอาหารเหมาทั้งร้าน",exact:true}).click();
        await expect(page.getByRole("img",{name:"ร้านอาหารสมมติ มีโต๊ะให้นั่งคุยกัน"})).toBeVisible();
        await page.getByRole("button",{name:"ห้องจัดเลี้ยงโรงแรม",exact:true}).click();
      }
      if (id === "area") await expect(page.getByText(/แผนที่สมมติ ไม่ใช่เส้นทางจริง/)).toBeVisible();
      if (id === "dress") {
        await expect(page.locator(".interaction-dress button .dress-code-preview")).toHaveCount(6);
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
        await expect(page.getByText(/ยังไม่มีเส้นทางหรือสถานที่จริง/)).toBeVisible();
        await expect(page.getByLabel("ภาพการเดินทางสมมติ")).toContainText("จุดนัดพบใกล้ขนส่งสาธารณะ");
        await page.getByRole("button",{name:"รถส่วนตัว",exact:true}).click();
        await expect(page.getByLabel("ภาพการเดินทางสมมติ")).toContainText("วางแผนที่จอดรถ");
        await page.getByRole("button",{name:"รถสาธารณะ",exact:true}).click();
      }
      if (id === "drinks") await expect(page.getByText("เมนูเครื่องดื่มสมมติ",{exact:true})).toBeVisible();
      if (id === "genres" || id === "performance") await expect(page.getByText("ยังไม่มีการจองศิลปิน",{exact:true})).toBeVisible();
      if (id === "genres") {
        await page.getByRole("button",{name:"ร็อก",exact:true}).click();
        await page.getByRole("button",{name:"อินดี้",exact:true}).click();
        await page.getByRole("button",{name:"ไม่เจาะจง",exact:true}).click();
        await expect(page.getByRole("button",{name:"ป๊อป",exact:true})).toHaveAttribute("aria-pressed","false");
        await page.getByRole("button",{name:"ป๊อป",exact:true}).click();
        await expect(page.getByRole("button",{name:"ไม่เจาะจง",exact:true})).toHaveAttribute("aria-pressed","false");
      }
      if (id === "budget_comfort" || id === "budget_max") await expect(page.getByText(/ตัวเลขเป็นช่วงสมมติ/)).toBeVisible();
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
        await expect(page.getByText(/ไม่มีวันที่จัดงานจริง/)).toBeVisible();
        const dayButtons=page.locator(".interaction-days button");
        for (const button of await dayButtons.all()) {
          const box=await button.boundingBox();
          expect(box && box.width >= 44 && box.height >= 44).toBeTruthy();
        }
        await dayButtons.nth(1).click();
        await expect(dayButtons.nth(1)).toHaveAttribute("aria-pressed","true");
        await dayButtons.nth(1).click();
      }
      if (id === "zones") {
        await expect(page.locator(".exploration-floorplan img")).toBeVisible();
        const photoHotspot=page.getByRole("button", {name:"สำรวจ Photobooth"});
        if (info.project.name === "desktop-chrome") { await photoHotspot.focus(); await page.keyboard.press("Enter"); }
        else await photoHotspot.click();
        await expect.poll(()=>page.locator(".zone-experience").evaluate(element=>{const top=element.getBoundingClientRect().top;return top >= 0 && top < window.innerHeight*.6;})).toBe(true);
        await expect(page.getByRole("img",{name:"ภาพสถานที่สมมติ Photobooth"})).toBeVisible();
        await page.getByRole("img",{name:"ภาพสถานที่สมมติ Photobooth"}).evaluate(async image=>{await (image as HTMLImageElement).decode();});
        await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("zone-photo.png");
        await expect(page.getByText(/เพื่อน C ถือป้ายพร็อพกลับด้าน/)).toBeVisible();
        await page.getByRole("button",{name:"ถ่ายภาพกับเพื่อน",exact:true}).click();
        await expect(page.getByText(/เดี๋ยวเรานับหนึ่งถึงสาม/)).toBeVisible();
        await page.getByRole("button",{name:"ชมภาพก่อน",exact:true}).click();
        await expect(page.getByRole("button",{name:"ชมภาพก่อน",exact:true})).toHaveAttribute("aria-pressed","true");
        await expect(page.getByText(/ลองดูภาพตัวอย่างก่อนได้/)).toBeVisible();
        await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-exploration-${info.project.name}.png`,fullPage:true});
        await page.getByRole("button", {name:"กลับไปดูแผนที่"}).click();
        await expect.poll(()=>page.locator(".exploration-hub").evaluate(element=>{const top=element.getBoundingClientRect().top;return top >= 0 && top < window.innerHeight*.6;})).toBe(true);
        await expect(page.locator(".dream-options button").first()).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByRole("button",{name:"Karaoke",exact:true})).toHaveAttribute("aria-pressed","false");
        await page.getByRole("button",{name:"สำรวจ Karaoke"}).click();
        await expect(page.getByRole("img",{name:"ภาพสถานที่สมมติ Karaoke"})).toBeVisible();
        await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain("zone-karaoke.png");
        await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
        await expect(page.getByRole("button",{name:"Karaoke",exact:true})).toHaveAttribute("aria-pressed","false");
        if (entry === "skip") for (const [zone,file] of [["Game Zone","game"],["Chill Zone","chill"],["Food Zone","food"],["Dance Floor","dance"]]) {
          await page.getByRole("button",{name:`สำรวจ ${zone}`}).click();
          await expect(page.getByRole("img",{name:`ภาพสถานที่สมมติ ${zone}`})).toBeVisible();
          await page.getByRole("img",{name:`ภาพสถานที่สมมติ ${zone}`}).evaluate(async image=>{await (image as HTMLImageElement).decode();});
          await expect.poll(()=>page.locator(".dream-screen").evaluate(element=>getComputedStyle(element).backgroundImage)).toContain(`zone-${file}.png`);
          await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-zone-${file}-${info.project.name}.png`,fullPage:true});
          await page.getByRole("button",{name:"กลับไปดูแผนที่"}).click();
          await expect(page.getByRole("button",{name:zone,exact:true})).toHaveAttribute("aria-pressed","false");
        }
      }
      if (id === "food") {
        await expect(page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"})).toBeVisible();
        await page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"}).click();
        await expect(page.getByText("คุณยังไม่ได้เลือกอาหาร")).toBeVisible();
        await page.locator(".food-menu button").first().click();
        await expect(page.getByRole("button",{name:"นำ อาหารไทย ออกจากจาน"})).toBeVisible();
        for (const button of (await page.locator(".food-menu button").all()).slice(1)) await button.click();
        await expect(page.locator(".food-sprite-on-plate")).toHaveCount(5);
        await page.locator(".food-sprite-on-plate img").evaluateAll(async images=>{await Promise.all(images.map(image=>(image as HTMLImageElement).decode()));});
        await page.locator(".food-sprite-on-plate").evaluateAll(async elements=>{await Promise.all(elements.flatMap(element=>element.getAnimations().map(animation=>animation.finished)));});
        await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-food-full-${info.project.name}.png`,fullPage:true});
        for (const food of ["อาหารไทย","อาหารนานาชาติ","อาหารมังสวิรัติ","ของหวาน","อาหารว่าง"]) {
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
      if (id === "energy" && entry === "skip" && info.project.name === "mobile-chrome") { await click(page.getByRole("button",{name:"ข้ามคำถามเพิ่มเติม"})); continue; }
      if (id === "energy") {
        await page.getByRole("button", {name:"เกมข้ามสาขา",exact:true}).click();
        await page.getByRole("button", {name:"คาราโอเกะ",exact:true}).click();
        await expect(page.getByRole("button", {name:"เต้น",exact:true})).toBeDisabled();
        await page.getByRole("button",{name:"นำตั๋วออกจาก ภาพหมู่"}).click();
        await expect(page.getByRole("button", {name:"เต้น",exact:true})).toBeEnabled();
        await page.getByRole("button", {name:"เต้น",exact:true}).click();
        await expect(page.getByRole("button",{name:"นำตั๋วออกจาก เต้น"})).toBeVisible();
        await page.getByRole("button", {name:"นั่งพัก",exact:true}).click();
        await expect(page.getByText(/ตั๋วว่าง 3 ใบ · คุณเลือกพักได้โดยไม่ใช้ตั๋ว/)).toBeVisible();
        await expect(page.getByRole("button", {name:"นั่งพัก",exact:true})).toHaveAttribute("aria-pressed","true");
        if (!(info.project.name === "mobile-chrome" && entry === "normal")) {
          await page.getByRole("button", {name:"เกมข้ามสาขา",exact:true}).click();
          await expect(page.getByRole("button", {name:"นั่งพัก",exact:true})).toHaveAttribute("aria-pressed","false");
        }
      }
      if (id && ["days","venue","area","transport","dress","food","drinks","zones","energy","priorities"].includes(id)) {
        const button=page.getByRole("button",{name:"ยืนยัน →"});
        const widths=await button.evaluate(element=>{ const parent=element.parentElement!; const style=getComputedStyle(parent); return {button:element.getBoundingClientRect().width,content:parent.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)}; });
        expect(Math.abs(widths.button-widths.content)).toBeLessThan(2);
        await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-interaction-${id}-${info.project.name}.png`,fullPage:true});
      }
      if (id === "facilities" && entry === "skip") { await click(page.getByRole("button",{name:"ข้ามคำถามเพิ่มเติม"})); break; }
      await click(page.getByRole("button",{name:"ยืนยัน →"}));
      await expect(page.locator(".dream-card [role=alert]"), `scene ${scene+1}: ${prompt}`).toHaveCount(0);
      if (id === "energy") {
        const quiet=info.project.name === "mobile-chrome" && entry === "normal";
        await expect(page.getByText(quiet ? /ภาพเก่าสมัยเรียนปรากฏบนจอสมมติ/ : /ทีมต่างสาขากำลังหาคนช่วยถือแบบร่าง/)).toBeVisible();
        await page.locator(".dream-options button").nth(quiet ? 2 : 0).click();
        await expect(page.locator(".character-response")).toContainText(quiet ? "ภาพ" : "แบบร่าง");
      }
      await expect(page.locator(".character-response")).toBeVisible();
      if (id === "period") {
        await page.getByRole("button",{name:"แก้ไขคำตอบก่อนหน้า"}).click();
        await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","period");
        await expect(page.locator(".dream-options button").first()).toHaveAttribute("aria-pressed","true");
        await page.getByRole("button",{name:"ยืนยัน →"}).click();
      }
    }
    if (entry === "skip" && info.project.name === "mobile-chrome" && scene === 0) {
      await page.getByRole("button",{name:"แก้ไขคำตอบก่อนหน้า"}).click();
      await expect(page.locator(".dream-card")).toHaveAttribute("data-question-id","days");
      await page.waitForTimeout(4500);
      await expect(page.locator(".dream-kicker")).toContainText("ฉากที่ 1");
      await page.getByRole("button",{name:"ยืนยัน →"}).click();
      await page.getByRole("button",{name:"หยุดชั่วคราว"}).click({timeout:5000});
      await page.waitForTimeout(4500);
      await expect(page.locator(".dream-kicker")).toContainText("ฉากที่ 1");
      await page.getByRole("button",{name:"เล่นต่อ"}).click();
      await expect(page.locator(".dream-kicker")).toContainText("ฉากที่ 2",{timeout:10000});
    } else await click(page.getByRole("button",{name:"ไปต่อ →"}));
  }
  await expect(page.getByText("PHASE 3 COMPLETE")).toBeVisible();
  if (entry === "skip") {
    await page.getByRole("button",{name:"แก้ไขความเห็นเกี่ยวกับงาน"}).click();
    await page.getByLabel("เลือกคำถาม").selectOption("facilities");
    await page.getByRole("button",{name:"ที่นั่งพัก",exact:true}).click();
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("บันทึกคำตอบนี้");
    await page.getByLabel("เลือกคำถาม").selectOption("artists");
    const artistInput=page.getByLabel("ศิลปินในฝันของคุณสูงสุด 3 ชื่อ เรียงลำดับด้วยเครื่องหมายจุลภาค (ไม่บังคับ ไม่ใช่การจอง)");
    await artistInput.fill("Artist A, artist a");
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("ตรวจสอบคำตอบ");
    await artistInput.fill("ศิลปินสมมติ A, ศิลปินสมมติ B");
    await page.getByRole("button",{name:"เลื่อน ศิลปินสมมติ B ขึ้น"}).click();
    await expect(artistInput).toHaveValue("ศิลปินสมมติ B, ศิลปินสมมติ A");
    await page.getByRole("button",{name:"บันทึกคำตอบนี้"}).click();
    await expect(page.getByRole("status")).toContainText("บันทึกคำตอบนี้");
    await page.screenshot({path:`screenshots/${screenshotPrefix}-${entry}-preferences-${info.project.name}.png`,fullPage:true});
    await page.getByRole("button",{name:"กลับไปหน้าจบเรื่อง"}).click();
  }
  await click(page.getByRole("button", {name:/เล่นเรื่องนี้ใหม่/}));
  await expect(page.locator(".dream-kicker")).toContainText("ฉากที่ 1");
  if (entry === "skip") for (let replayScene=0;replayScene<10;replayScene++) {
    await expect(page.locator(".dream-kicker")).toContainText(`ฉากที่ ${replayScene+1}`);
    await page.getByRole("button",{name:"เริ่มฉาก →"}).click();
    if (await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).isVisible()) await page.getByRole("button",{name:"ข้ามเรื่องนี้"}).click();
    await expect(page.locator(".dream-card[data-question-id]")).toHaveCount(0);
    await page.getByRole("button",{name:"ไปต่อ →"}).click();
  }
  if (entry === "skip") await expect(page.getByText("PHASE 3 COMPLETE")).toBeVisible();
  expect(writes).toEqual([]);
  expect(externalRequests).toEqual([]);
  expect(await page.evaluate(()=>({local:localStorage.length,session:sessionStorage.length}))).toEqual({local:0,session:0});
  console.log(`${entry} ${info.project.name}: ${clicks} clicks, ${((Date.now()-started)/1000).toFixed(1)} s scripted`);
});
