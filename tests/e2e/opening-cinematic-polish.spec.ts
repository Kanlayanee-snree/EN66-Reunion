import { expect, test, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "iphone-se", width: 375, height: 667, minBearWidth: 164 },
  { name: "mobile-390", width: 390, height: 844, minBearWidth: 170 },
  { name: "desktop-1280", width: 1280, height: 800, minBearWidth: 224 },
] as const;

type NavBoxes = {
  toggle: { x: number; y: number; width: number; height: number };
  next: { x: number; y: number; width: number; height: number };
  barLeft: number;
  barRight: number;
};

async function measureNav(page: Page): Promise<NavBoxes> {
  return page.evaluate(() => {
    const bar = document.querySelector(".opening-nav-bar")!.getBoundingClientRect();
    const toggle = document.querySelector(".opening-toggle-btn")!.getBoundingClientRect();
    const next = document.querySelector(".opening-next-btn")!.getBoundingClientRect();
    return {
      toggle: { x: toggle.x, y: toggle.y, width: toggle.width, height: toggle.height },
      next: { x: next.x, y: next.y, width: next.width, height: next.height },
      barLeft: bar.left,
      barRight: bar.right,
    };
  });
}

async function assertDistributedGoldNextAndPurpleToggle(page: Page) {
  const styles = await page.evaluate(() => {
    const toggle = document.querySelector(".opening-toggle-btn")!;
    const next = document.querySelector(".opening-next-btn")!;
    const tcs = getComputedStyle(toggle);
    const ncs = getComputedStyle(next);
    return {
      toggleBg: tcs.backgroundColor,
      nextBgImage: ncs.backgroundImage,
      nextColor: ncs.color,
      nextRadius: ncs.borderRadius,
    };
  });
  expect(styles.toggleBg).toContain("73, 67, 109");
  expect(styles.nextBgImage).toContain("248, 215, 156");
  expect(styles.nextColor).toBe("rgb(41, 37, 67)");
  expect(parseFloat(styles.nextRadius)).toBeGreaterThanOrEqual(10);
}

async function assertUpperMiddleReadableAndClear(page: Page, headerSelector: string) {
  const metrics = await page.evaluate((sel) => {
    const header = document.querySelector(sel)!.getBoundingClientRect();
    const zone = document.querySelector('[data-narrative-zone="upper-middle"]')!.getBoundingClientRect();
    const nav = document.querySelector(".opening-nav-bar")!.getBoundingClientRect();
    const textEl = document.querySelector('[data-narrative-zone="upper-middle"] p');
    const fontSize = textEl ? parseFloat(getComputedStyle(textEl).fontSize) : 0;
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      headerBottom: header.bottom,
      zoneTop: zone.top,
      zoneBottom: zone.bottom,
      navTop: nav.top,
      fontSize,
    };
  }, headerSelector);
  expect(metrics.overflow).toBe(false);
  expect(metrics.zoneTop).toBeGreaterThanOrEqual(metrics.headerBottom - 2);
  expect(metrics.zoneBottom).toBeLessThan(metrics.navTop - 4);
  expect(metrics.fontSize).toBeGreaterThanOrEqual(16.5);
}

for (const vp of VIEWPORTS) {
  test(`opening & phase2 corrective layout, Screenshot-1 nav, 17-19px text, borderless actions, and restored bear on ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/preview");
    await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();

    // 1. Scene 0 narration + distributed bottom nav (purple toggle left, compact gold Next right)
    await assertUpperMiddleReadableAndClear(page, ".cinema-header");
    await assertDistributedGoldNextAndPurpleToggle(page);
    const navBaseline = await measureNav(page);
    expect(Math.abs(navBaseline.toggle.x - navBaseline.barLeft)).toBeLessThanOrEqual(2);
    expect(Math.abs(navBaseline.next.x + navBaseline.next.width - navBaseline.barRight)).toBeLessThanOrEqual(2);
    expect(navBaseline.next.width).toBeGreaterThanOrEqual(96);
    expect(navBaseline.next.width).toBeLessThanOrEqual(140);
    expect(navBaseline.next.x).toBeGreaterThan(navBaseline.toggle.x + navBaseline.toggle.width + 80);
    const deskZoneBottom = await page.locator('[data-narrative-zone="upper-middle"] > *').evaluate((el) => el.getBoundingClientRect().bottom);
    expect(deskZoneBottom).toBeGreaterThanOrEqual(vp.height * 0.26);
    expect(deskZoneBottom).toBeLessThanOrEqual(vp.height * 0.34);

    // 2. Scene 0 player dialogue (right bubble) + nav consistency
    await page.locator(".opening-next-btn").click();
    await expect(page.locator('[data-speech-bubble="true"]')).toHaveAttribute("data-speaker-side", "right");
    await assertUpperMiddleReadableAndClear(page, ".cinema-header");
    const navDialogue = await measureNav(page);
    expect(Math.abs(navDialogue.toggle.x - navBaseline.toggle.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(navDialogue.next.x - navBaseline.next.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(navDialogue.next.width - navBaseline.next.width)).toBeLessThanOrEqual(1);

    // 3. Scene 0 centered gold action with NO outer decorative card box
    await page.locator(".opening-next-btn").click();
    const actionBtn = page.getByRole("button", { name: /ส่ง Final_Project/ });
    await expect(actionBtn).toBeVisible();
    await expect(page.locator(".opening-next-btn")).toHaveCount(0);
    const actionCheck = await page.evaluate(() => {
      const wrap = document.querySelector(".opening-action-card")!;
      const wcs = getComputedStyle(wrap);
      const btn = document.querySelector(".opening-primary-action")!;
      const r = btn.getBoundingClientRect();
      return {
        wrapBg: wcs.backgroundColor,
        wrapBorder: wcs.borderTopWidth,
        btnBgImage: getComputedStyle(btn).backgroundImage,
        centerX: r.left + r.width / 2,
        vw: window.innerWidth,
      };
    });
    expect(actionCheck.wrapBg).toBe("rgba(0, 0, 0, 0)");
    expect(actionCheck.wrapBorder).toBe("0px");
    expect(actionCheck.btnBgImage).toContain("248, 215, 156");
    expect(Math.abs(actionCheck.centerX - actionCheck.vw / 2)).toBeLessThanOrEqual(8);
    await actionBtn.click();
    await expect(page.getByText("อัปโหลดสำเร็จ · 23:59")).toBeVisible();

    // 4. Choice screen: borderless container + skip to chat
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    const choiceWrap = await page.locator(".opening-choice-card").evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, border: cs.borderTopWidth };
    });
    expect(choiceWrap.bg).toBe("rgba(0, 0, 0, 0)");
    expect(choiceWrap.border).toBe("0px");
    await page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click();
    await expect(page.getByRole("complementary", { name: "แชตกลุ่ม EN66" })).toBeVisible();
    const navChat = await measureNav(page);
    expect(Math.abs(navChat.toggle.x - navBaseline.toggle.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(navChat.next.x - navBaseline.next.x)).toBeLessThanOrEqual(1);
    await assertDistributedGoldNextAndPurpleToggle(page);

    // 5. Skip chat -> Scene 3 -> Scene 4 choice -> NPC reaction (left bubble)
    await page.getByRole("button", { name: "ข้ามแชต" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByRole("button", { name: "ได้เลย อยากลองออกแบบ" }).click();
    await expect(page.locator('[data-speech-bubble="true"]')).toHaveAttribute("data-speaker-side", "left");
    await assertUpperMiddleReadableAndClear(page, ".cinema-header");

    // 6. Phase2 intro -> borderless attachment -> registration -> dressing-intro (restored bear & close bubbles)
    await page.getByRole("button", { name: "ข้ามฉาก" }).click();
    await page.getByText("ก่อนอื่นลงทะเบียนก่อนนะ").waitFor();
    await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();
    const navPhase2Intro = await measureNav(page);
    expect(Math.abs(navPhase2Intro.toggle.x - navBaseline.toggle.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(navPhase2Intro.next.x - navBaseline.next.x)).toBeLessThanOrEqual(1);
    await assertDistributedGoldNextAndPurpleToggle(page);

    await page.getByRole("button", { name: "ข้ามบทสนทนา" }).click();
    const regBtn = page.getByRole("button", { name: "เปิด EN66 Guest Registration" });
    await expect(regBtn).toBeVisible();
    const attachCheck = await page.locator(".phase2-attachment-stage").evaluate((el) => {
      const cs = getComputedStyle(el);
      const r = el.querySelector("button")!.getBoundingClientRect();
      return { bg: cs.backgroundColor, border: cs.borderTopWidth, centerX: r.left + r.width / 2, vw: window.innerWidth };
    });
    expect(attachCheck.bg).toBe("rgba(0, 0, 0, 0)");
    expect(attachCheck.border).toBe("0px");
    expect(Math.abs(attachCheck.centerX - attachCheck.vw / 2)).toBeLessThanOrEqual(8);
    await regBtn.click();

    await page.getByLabel(/ชื่อสมมติ|ชื่อหรือชื่อเล่น/).fill("ทดสอบ");
    await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
    await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
    await page.getByText(/ไม่รู้ว่ามาอยู่ที่นี่ได้ยังไง/).waitFor();
    await page.getByRole("button", { name: "หยุดชั่วคราว" }).click();

    const assertRestoredDressing = async () => {
      const d = await page.evaluate(() => {
        const header = document.querySelector(".phase2-header")!.getBoundingClientRect();
        const dialogue = document.querySelector(".phase2-dialogue")!.getBoundingClientRect();
        const bear = document.querySelector(".phase2-dressing-bear .avatar-render")!.getBoundingClientRect();
        const nav = document.querySelector(".opening-nav-bar")!.getBoundingClientRect();
        const textEl = document.querySelector(".phase2-dialogue p");
        return {
          headerBottom: header.bottom,
          dialogueTop: dialogue.top,
          dialogueBottom: dialogue.bottom,
          bearTop: bear.top,
          bearBottom: bear.bottom,
          bearWidth: bear.width,
          navTop: nav.top,
          fontSize: textEl ? parseFloat(getComputedStyle(textEl).fontSize) : 0,
        };
      });
      expect(d.dialogueTop).toBeGreaterThanOrEqual(d.headerBottom - 2);
      expect(d.dialogueBottom).toBeLessThanOrEqual(d.bearTop + 4);
      expect(d.bearTop - d.dialogueBottom).toBeLessThanOrEqual(36);
      expect(d.bearWidth).toBeGreaterThanOrEqual(vp.minBearWidth);
      expect(d.bearBottom).toBeLessThanOrEqual(d.navTop - 16);
      expect(d.fontSize).toBeGreaterThanOrEqual(16.5);
    };
    await assertRestoredDressing();

    await page.locator(".opening-next-btn").click();
    await expect(page.locator('[data-speech-bubble="true"]')).toHaveAttribute("data-speaker-side", "right");
    await assertRestoredDressing();

    await page.locator(".opening-next-btn").click();
    await expect(page.locator('[data-speech-bubble="true"]')).toHaveAttribute("data-speaker-side", "left");
    await assertRestoredDressing();
  });
}

test("auto-advance plays through ordinary narration and pauses only at mandatory checkpoints (5 opening + 4 phase2 clicks)", async ({ page }) => {
  test.setTimeout(120000);
  await page.goto("/preview");
  await page.getByLabel("ความเร็วการเล่น").selectOption("2");

  let mandatoryClicks = 0;

  await page.getByRole("button", { name: /ส่ง Final_Project/ }).click({ timeout: 15000 });
  mandatoryClicks++;
  await page.getByRole("button", { name: "นอนต่อ เดี๋ยวก็หลับเอง" }).click({ timeout: 25000 });
  mandatoryClicks++;

  await page.getByRole("button", { name: /เปิดแจ้งเตือน/ }).click({ timeout: 15000 });
  mandatoryClicks++;

  await page.getByRole("button", { name: "เปิดไฟล์แนบคำเชิญ" }).click({ timeout: 55000 });
  mandatoryClicks++;

  await page.getByRole("button", { name: "ได้เลย อยากลองออกแบบ" }).click({ timeout: 25000 });
  mandatoryClicks++;
  expect(mandatoryClicks).toBe(5);

  await page.getByRole("button", { name: "เปิด EN66 Guest Registration" }).click({ timeout: 35000 });
  mandatoryClicks++;

  await page.getByLabel(/ชื่อสมมติ|ชื่อหรือชื่อเล่น/).fill("หมีอัตโนมัติ");
  await page.getByLabel(/สาขาวิศวกรรม/).selectOption("วิศวกรรมคอมพิวเตอร์");
  await page.getByRole("button", { name: "ไปแต่งตัวกัน" }).click();
  mandatoryClicks++;

  await page.getByRole("button", { name: "รับ Guest Pass" }).click({ timeout: 25000 });
  mandatoryClicks++;

  await page.getByRole("button", { name: "ต่อไป →" }).click();
  mandatoryClicks++;

  await expect(page.getByText("สงครามหาวันว่าง")).toBeVisible({ timeout: 25000 });
  expect(mandatoryClicks).toBe(9);
});
