import type { Persona } from "./dream";
import { personas } from "./persona-catalog";

export type ExportKind = "personality" | "poster";
export type ExportFormat = "4:5" | "9:16";

export function exportDimensions(format: ExportFormat = "4:5"): { width: number; height: number } {
  return format === "9:16" ? { width: 1080, height: 1920 } : { width: 1080, height: 1350 };
}

/** Export content is deliberately allowlisted; never accept names or planning text. */
export function exportCardText(kind: ExportKind, persona: Persona | null): string[] {
  return kind === "personality"
    ? ["EN66 · PERSONALITY CARD", persona ?? "คืนในแบบของคุณ", "เรื่องราวจากการเล่นสมมติ"]
    : ["EN66 · Dream Party", "คืนนี้มีเรื่อง", persona ?? "คืนในแบบของคุณ", "ภาพจำลอง · ยังไม่ใช่งานจริง"];
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("ไม่สามารถเตรียมภาพอวตารได้"));
    image.src = url;
  });
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 === 0 ? r : r * 0.36;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Draw only allowlisted fictional art and text in 4:5 (1080x1350) or 9:16 (1080x1920); all work stays in this browser. */
export async function downloadResultImage(
  root: HTMLElement,
  kind: ExportKind,
  persona: Persona | null,
  format: ExportFormat = "4:5"
): Promise<void> {
  const avatar = root.querySelector<HTMLElement>(".avatar-render");
  const preparedSvg = avatar?.querySelector<SVGSVGElement>("svg.avatar-prepared-svg") ?? null;
  const base = avatar?.querySelector<HTMLImageElement>(".avatar-base") ?? null;
  if (!avatar || (!preparedSvg && !base)) throw new Error("ไม่พบภาพอวตาร");

  let baseData = "";
  if (base) {
    if (!base.complete || !base.naturalWidth) await base.decode();
    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = base.naturalWidth;
    baseCanvas.height = base.naturalHeight;
    const baseContext = baseCanvas.getContext("2d");
    if (!baseContext) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");
    baseContext.drawImage(base, 0, 0);
    baseData = baseCanvas.toDataURL("image/png");
  }

  const { width: W, height: H } = exportDimensions(format);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");

  // Rich starry twilight backdrop
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, kind === "poster" ? "#4e4478" : "#6c5b9a");
  gradient.addColorStop(0.55, "#332c58");
  gradient.addColorStop(1, "#211c3a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Warm spotlight behind centerpiece
  const spotY = Math.round(H * 0.42);
  const spotlight = ctx.createRadialGradient(W / 2, spotY, 40, W / 2, spotY, W * 0.48);
  spotlight.addColorStop(0, "rgba(244, 202, 131, 0.26)");
  spotlight.addColorStop(0.6, "rgba(169, 155, 213, 0.10)");
  spotlight.addColorStop(1, "rgba(33, 28, 58, 0)");
  ctx.fillStyle = spotlight;
  ctx.fillRect(0, 0, W, H);

  // Starlight accents
  for (const [rx, ry, sr, sa] of [
    [0.14, 0.10, 12, 0.5],
    [0.86, 0.11, 15, 0.6],
    [0.20, 0.78, 10, 0.4],
    [0.82, 0.80, 13, 0.45],
    [0.50, 0.08, 14, 0.55],
  ]) {
    drawStar(ctx, W * rx, H * ry, sr, "#f4ca83", sa);
  }

  // Double ornate champagne-gold border
  ctx.strokeStyle = "#f4ca83";
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.strokeStyle = "rgba(244, 202, 131, 0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  async function drawAvatarAt(ax: number, ay: number, aw: number, ah: number) {
    ctx!.save();
    ctx!.fillStyle = "rgba(17, 13, 35, 0.48)";
    ctx!.beginPath();
    ctx!.ellipse(ax + aw / 2, ay + ah * 0.96, aw * 0.34, ah * 0.036, 0, 0, Math.PI * 2);
    ctx!.fill();
    ctx!.restore();

    if (preparedSvg) {
      const spriteHref = preparedSvg.querySelector(":scope > image")?.getAttribute("href");
      if (!spriteHref) throw new Error("ไม่พบภาพตัวละคร");
      const spriteImg = await loadImage(spriteHref);
      const fur = preparedSvg.dataset.preparedFur ?? "light";
      const vbParts = (preparedSvg.getAttribute("viewBox") ?? `0 0 ${spriteImg.naturalWidth} ${spriteImg.naturalHeight}`).split(/\s+/).map(Number);
      const vw = vbParts[2] || spriteImg.naturalWidth;
      const vh = vbParts[3] || spriteImg.naturalHeight;

      const off = document.createElement("canvas");
      off.width = spriteImg.naturalWidth;
      off.height = spriteImg.naturalHeight;
      const octx = off.getContext("2d");
      if (!octx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");
      octx.drawImage(spriteImg, 0, 0);

      if (fur !== "light") {
        const maskHref = preparedSvg.querySelector("mask image")?.getAttribute("href");
        if (maskHref) {
          const maskImg = await loadImage(maskHref);
          const mcan = document.createElement("canvas");
          mcan.width = off.width;
          mcan.height = off.height;
          const mctx = mcan.getContext("2d")!;
          mctx.drawImage(maskImg, 0, 0, off.width, off.height);
          const sdata = octx.getImageData(0, 0, off.width, off.height);
          const mdata = mctx.getImageData(0, 0, off.width, off.height).data;
          const spx = sdata.data;
          for (let i = 0; i < spx.length; i += 4) {
            const m = mdata[i] / 255;
            if (m <= 0 || spx[i + 3] === 0) continue;
            const r = spx[i], g = spx[i + 1], b = spx[i + 2];
            let nr = r, ng = g, nb = b;
            if (fur === "cream") {
              const lum = 0.30 * r + 0.59 * g + 0.11 * b;
              nr = lum + 0.17 * 255; ng = lum + 0.12 * 255; nb = lum + 0.08 * 255;
            } else if (fur === "dark") {
              const lum = 0.21 * r + 0.41 * g + 0.08 * b;
              nr = lum + 0.04 * 255; ng = lum - 0.04 * 255; nb = lum - 0.08 * 255;
            } else {
              const lum = 0.30 * r + 0.59 * g + 0.11 * b;
              nr = lum; ng = lum; nb = lum;
            }
            spx[i] = Math.round(r * (1 - m) + Math.max(0, Math.min(255, nr)) * m);
            spx[i + 1] = Math.round(g * (1 - m) + Math.max(0, Math.min(255, ng)) * m);
            spx[i + 2] = Math.round(b * (1 - m) + Math.max(0, Math.min(255, nb)) * m);
          }
          octx.putImageData(sdata, 0, 0);
        }
      }

      const scale = Math.min(aw / vw, ah / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      const dx = ax + (aw - dw) / 2;
      const dy = ay + (ah - dh);
      ctx!.drawImage(off, dx, dy, dw, dh);

      const accEl = preparedSvg.querySelector<SVGImageElement>('image[data-layer="accessory"]');
      const accHref = accEl?.getAttribute("href");
      if (accEl && accHref) {
        const accImg = await loadImage(accHref);
        const ax0 = Number(accEl.getAttribute("x") ?? 0);
        const ay0 = Number(accEl.getAttribute("y") ?? 0);
        const aw0 = Number(accEl.getAttribute("width") ?? 0);
        const ah0 = Number(accEl.getAttribute("height") ?? 0);
        ctx!.drawImage(accImg, dx + ax0 * scale, dy + ay0 * scale, aw0 * scale, ah0 * scale);
      }
      return;
    }

    ctx!.filter = getComputedStyle(base!).filter;
    ctx!.drawImage(base!, ax, ay, aw, ah);
    ctx!.filter = "none";

    for (const layer of avatar!.querySelectorAll<SVGSVGElement>("svg.avatar-layer")) {
      const clone = layer.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "1024");
      clone.setAttribute("height", "1536");
      clone.querySelectorAll("image").forEach((image) => image.setAttribute("href", baseData));
      const url = URL.createObjectURL(
        new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" })
      );
      try {
        const image = await loadImage(url);
        ctx!.filter = getComputedStyle(layer).filter;
        ctx!.drawImage(image, ax, ay, aw, ah);
        ctx!.filter = "none";
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  }

  const mascotIndex = personas.findIndex((item) => item.name === persona);
  if (kind === "personality" && mascotIndex >= 0) {
    // Personality Card: Large persona illustration hero + companion bear badge
    const sheet = await loadImage("/images/phase3/persona-portraits-v1.png");
    const sw = sheet.naturalWidth / 4;
    const sh = sheet.naturalHeight / 3;
    const radius = format === "9:16" ? 260 : 230;
    const cx = W / 2;
    const cy = Math.round(H * 0.39);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(244, 202, 131, 0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sheet, (mascotIndex % 4) * sw, Math.floor(mascotIndex / 4) * sh, sw, sh, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
    ctx.strokeStyle = "#f4ca83";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Small companion bear badge at bottom-right of hero medallion
    await drawAvatarAt(cx + radius * 0.42, cy + radius * 0.16, 175, 262);
  } else {
    // Dream Party Poster: Large bear hero centerpiece + optional mascot medallion
    const ah = format === "9:16" ? 760 : 580;
    const aw = Math.round(ah * (2 / 3));
    await drawAvatarAt((W - aw) / 2, Math.round(H * 0.20), aw, ah);
    if (mascotIndex >= 0) {
      const sheet = await loadImage("/images/phase3/persona-portraits-v1.png");
      const sw = sheet.naturalWidth / 4;
      const sh = sheet.naturalHeight / 3;
      const cx = W - 165;
      const cy = Math.round(H * 0.20) + 95;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sheet, (mascotIndex % 4) * sw, Math.floor(mascotIndex / 4) * sh, sw, sh, cx - 78, cy - 78, 156, 156);
      ctx.restore();
      ctx.strokeStyle = "#f4ca83";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  await document.fonts.ready;
  const lines = exportCardText(kind, persona);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ca83";
  ctx.font = 'bold 34px "Sarabun", "Noto Sans Thai", sans-serif';
  ctx.fillText(lines[0], W / 2, Math.round(H * 0.12), W - 140);

  const textTop = Math.round(H * 0.72);
  ctx.strokeStyle = "rgba(244, 202, 131, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W * 0.25, textTop - 48);
  ctx.lineTo(W * 0.75, textTop - 48);
  ctx.stroke();

  ctx.fillStyle = "#fff0d9";
  ctx.font = 'bold 64px "Sarabun", "Noto Sans Thai", sans-serif';
  ctx.fillText(lines[1], W / 2, textTop + 12, W - 140);
  ctx.font = '34px "Sarabun", "Noto Sans Thai", sans-serif';
  lines.slice(2).forEach((line, index) => ctx.fillText(line, W / 2, textTop + 92 + index * 58, W - 160));

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = format === "9:16" ? `en66-${kind}-story.png` : `en66-${kind}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
