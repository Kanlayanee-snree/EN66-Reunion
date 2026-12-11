import { captureVisual } from "./artifacts";
import { expect, test } from "@playwright/test";
const screenshotPrefix = process.env.E2E_SCREENSHOT_PREFIX ? `${process.env.E2E_SCREENSHOT_PREFIX}-` : "";

test("all narrative choices converge without bypassing gates", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (let choice = 0; choice < 3; choice++) {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "EN66: คืนนี้มีเรื่อง" })).toBeVisible();
    if (!choice) await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase1-home-${info.project.name}.png` });
    await page.getByRole("link", { name: /เปิดซองคำเชิญ/ }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await expect(page.getByRole("button", { name: /ส่ง Final_Project/ })).toBeVisible();
    await page.getByRole("button", { name: /ส่ง Final_Project/ }).click();
    await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: ["นอนต่อ เดี๋ยวก็หลับเอง", "หยิบโทรศัพท์มาไถเล่น", "เปิดแชทไปกวนเพื่อน"][choice] }).click();
    await expect(page.getByText(["พลิกตัวไปอีกด้าน... ก็ยังตาสว่าง", "ไถไปสามโพสต์ เจอแต่มีมส่งงาน", "พิมพ์ว่า ‘นอนยัง’ แล้วลบทิ้ง กลัวเพื่อนนอนแล้ว"][choice])).toBeVisible();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click();
    await expect(page.getByRole("complementary", { name: "แชตกลุ่ม EN66" })).toBeVisible();
    await expect(page.getByText("ทุกคนนนนนน")).toBeVisible();
    if (!choice) await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase1-chat-${info.project.name}.png` });
    await page.getByRole("button", { name: "ข้ามแชต" }).click();
    await expect(page.getByText("ห๊ะ?", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click();
    await expect(page.getByText(/ศิลปิน: ยังเถียงกันอยู่/)).toBeVisible();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: ["ได้เลย อยากลองออกแบบ", "ขอดูก่อนว่าต้องจ่ายเท่าไหร่", "ขอดูก่อน ยังไม่แน่ใจว่าจะไป"][choice] }).click();
    await expect(page.getByText(["ดีมาก! งั้นมาออกแบบงานกัน", "ยังไม่รู้เลย นี่แหละเหตุผลที่ต้องถามแก", "ใจเย็น ยังไม่ได้ให้มางานจริง ให้มาลองออกแบบก่อน"][choice])).toBeVisible();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await expect(page.getByText("ก่อนอื่นลงทะเบียนก่อนนะ")).toBeVisible();
  }
});

test("automatic chat respects pause, speed and message order", async ({ page }, info) => {
  await page.goto("/preview");
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click();
  await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "หยิบโทรศัพท์มาไถเล่น" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click();
  await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();
  await page.waitForTimeout(2300);
  await expect(page.getByText("โอ้โห กลุ่มนี้ยังมีคนอยู่ด้วยเหรอ 555")).toHaveCount(0);
  await page.getByLabel("ความเร็วการเล่น").selectOption("2");
  await page.getByRole("button", { name: "เล่นต่อ" }).click();
  await expect(page.getByText("โอ้โห กลุ่มนี้ยังมีคนอยู่ด้วยเหรอ 555")).toBeVisible({ timeout: 7000 });
  await expect(page.getByText("อยู่สิ แค่อยู่กันเงียบ ๆ")).toBeVisible({ timeout: 7000 });
  const messages = page.locator(".chat-row p");
  await expect(messages.nth(0)).toHaveText("ทุกคนนนนนน");
  await expect(messages.nth(1)).toHaveText("โอ้โห กลุ่มนี้ยังมีคนอยู่ด้วยเหรอ 555");
  await expect(messages.nth(2)).toHaveText("อยู่สิ แค่อยู่กันเงียบ ๆ");
  await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase1-conversation-${info.project.name}.png` });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test("measures automatic playback at 2x", async ({ page }, info) => {
  test.skip(!process.env.E2E_MEASURE || info.project.name !== "desktop-chrome");
  test.setTimeout(180000);
  await page.goto("/preview");
  const started = Date.now();
  await page.getByLabel("ความเร็วการเล่น").selectOption("2");
  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click({ timeout: 20000 });
  await page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" }).click({ timeout: 30000 });
  await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click({ timeout: 15000 });
  await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click({ timeout: 60000 });
  await page.getByRole("button", { name: "ได้เลย อยากลองออกแบบ" }).click({ timeout: 30000 });
  await expect(page.getByText("ก่อนอื่นลงทะเบียนก่อนนะ")).toBeVisible({ timeout: 15000 });
  console.log(`Observed automated 2x path: ${((Date.now() - started) / 1000).toFixed(1)} seconds`);
});

test("local registration, dressing room and guest pass", async ({ page }, info) => {
  test.setTimeout(90000); // Full customization matrix and exports, not a single interaction latency target.
  const writes: string[] = [];
  page.on("request", request => { if (!["GET", "HEAD"].includes(request.method())) writes.push(request.method()); });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: /เปิดซองคำเชิญ/ }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click();
  await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click();
  await page.getByRole("button", { name: "ข้ามแชต" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "ได้เลย อยากลองออกแบบ" }).click();
  await page.getByRole("button", { name: "ข้ามฉาก" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await page.getByRole("button", { name: "เปิด EN66 Guest Registration" }).click();
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-registration-${info.project.name}.png`, fullPage: true });
  const next = page.getByRole("button", { name: "ไปแต่งตัวกัน" });
  await expect(next).toBeDisabled();
  await page.getByLabel(/ชื่อหรือชื่อเล่น/).fill("ตัวอย่าง");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("checkbox").check();
  await expect(next).toBeDisabled();
  await page.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill("0012");
  await expect(next).toBeEnabled();
  await page.getByRole("checkbox").uncheck();
  await page.getByRole("checkbox").check();
  await expect(page.getByLabel(/เลขท้ายรหัสนักศึกษา/)).toHaveValue("");
  await page.getByLabel(/เลขท้ายรหัสนักศึกษา/).fill("0012");
  await next.click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await expect(page.locator(".avatar-render")).toHaveAttribute("data-avatar-renderer", "prepared-complete-pose");
  const avatarSamples:{label:string; markup:string}[]=[];
  async function captureAvatar(label:string) { if (process.env.E2E_VISUAL === "1" && info.project.name === "desktop-chrome") avatarSamples.push({label,markup:await page.locator(".avatar-render").evaluate(element=>element.outerHTML)}); }
  for (const [index,fur] of ["น้ำตาลอ่อน","ครีม","น้ำตาลเข้ม","เทา"].entries()) {
    await page.getByRole("button", {name:fur,exact:true}).click();
    await expect(page.locator(".avatar-render")).toHaveAttribute("data-avatar-renderer", "prepared-complete-pose");
    await expect(page.locator(".avatar-prepared-svg")).toHaveAttribute("data-prepared-fur", ["light","cream","dark","gray"][index]);
    if (index > 0) await expect(page.locator('.avatar-render [data-layer="fur"]')).toBeVisible();
    await captureAvatar(`สีขน: ${fur}`);
    await captureVisual(page, {path:`screenshots/${screenshotPrefix}continuation-fur-${index}-${info.project.name}.png`,fullPage:true});
  }
  await page.getByRole("button", {name:"น้ำตาลอ่อน",exact:true}).click();
  for (const [index,outfit] of ["เสื้อยืด","ชุดสูท","ชุดราตรี","ชุดสุดหล่อ","ชุดสุดสวย"].entries()) {
    await page.getByRole("button", { name: outfit, exact: true }).click();
    const art=page.locator(".avatar-prepared-svg");
    await expect(art).toHaveAttribute("data-prepared-outfit", ["casual","formal","gown","handsome","glam"][index]);
    const sprite=await art.locator(":scope > image").first().getAttribute("href");
    expect(sprite).toBeTruthy();
    expect(await page.evaluate(async src=>{const image=new Image();image.src=src!;try {await image.decode();return image.naturalWidth>0;} catch {return false;}},sprite)).toBe(true);
    await captureAvatar(`ชุด: ${outfit}`);
    await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-outfit-${["เสื้อยืด","ชุดสูท","ชุดราตรี","ชุดสุดหล่อ","ชุดสุดสวย"].indexOf(outfit)}-${info.project.name}.png`, fullPage: true });
  }
  for (const expression of ["เอ๋อ","ยิ้ม","สนุก","ง่วง"]) { await page.getByRole("button", { name: expression, exact: true }).click(); await captureAvatar(`สีหน้า: ${expression}`); await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-expression-${["เอ๋อ","ยิ้ม","สนุก","ง่วง"].indexOf(expression)}-${info.project.name}.png`, fullPage: true }); }
  await page.getByRole("button", { name: "มงกุฎ" }).click();
  await captureAvatar("เครื่องประดับ: มงกุฎ");
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-accessory-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "แว่นตา" }).click();
  await captureAvatar("เครื่องประดับ: แว่นตา");
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-glasses-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "หูกระต่าย" }).click();
  await captureAvatar("เครื่องประดับ: หูกระต่าย");
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-bow-${info.project.name}.png`, fullPage: true });
  if (avatarSamples.length) {
    await page.evaluate(async samples=>{
      const panel=document.createElement("section"); panel.id="avatar-contact-sheet";
      panel.style.cssText="position:absolute;top:0;left:0;z-index:9999;width:1000px;padding:24px;background:#292543;color:#fff0d9;display:grid;grid-template-columns:repeat(4,1fr);gap:16px";
      for(const sample of samples) { const cell=document.createElement("div"); cell.style.cssText="text-align:center;background:#49436d;padding:12px;border-radius:12px"; const title=document.createElement("p"); title.textContent=sample.label; const holder=document.createElement("div"); holder.innerHTML=sample.markup; const avatar=holder.querySelector<HTMLElement>(".avatar-render"); if(avatar) avatar.style.width="130px"; cell.append(title,holder); panel.append(cell); }
      document.body.append(panel);
      for (const image of panel.querySelectorAll("img")) image.loading="eager";
      await Promise.all(Array.from(panel.querySelectorAll("img")).map(image=>image.decode().catch(()=>undefined)));
    },avatarSamples);
    await captureVisual(page.locator("#avatar-contact-sheet"), {path:`screenshots/${screenshotPrefix}resume-avatar-contact-sheet-v3-desktop.png`});
    await page.evaluate(()=>document.getElementById("avatar-contact-sheet")?.remove());
  }
  await page.getByRole("button", { name: "สุ่มชุด" }).click();
  await page.getByRole("button", { name: "รีเซ็ต" }).click();
  await expect(page.getByRole("button", { name: "เสื้อยืด", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "ชุดสุดสวย" }).click();
  const normalizeIds = (markup:string) => markup.replace(/_r_[a-z0-9]+_/g, "_react_id_");
  const avatarBefore = normalizeIds(await page.locator(".avatar-render").innerHTML());
  await page.getByRole("button", { name: "รับ Guest Pass" }).click();
  expect(normalizeIds(await page.locator(".avatar-render").innerHTML())).toBe(avatarBefore);
  await expect(page.getByText("ตัวอย่าง", { exact: true })).toBeVisible();
  await expect(page.getByText("วิศวกรรมคอมพิวเตอร์", { exact: true })).toBeVisible();
  await expect(page.getByText("0012")).toHaveCount(0);
  await captureVisual(page, { path: `screenshots/${screenshotPrefix}resume-dresses-regression-phase2-pass-${info.project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: "ต่อไป →" }).click();
  await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
  await expect(page.getByText("สงครามหาวันว่าง", { exact: true })).toBeVisible();
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => ({ local:localStorage.length, session:sessionStorage.length }))).toEqual({ local:0, session:0 });
});
