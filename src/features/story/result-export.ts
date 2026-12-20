import type { Persona } from "./dream";
import { getOracleReading } from "./oracle-readings";
import { personas } from "./persona-catalog";

export type ExportKind = "personality" | "poster";
export type ExportFormat = "4:5" | "9:16";

export function exportDimensions(format: ExportFormat = "4:5"): { width: number; height: number } {
  return format === "9:16" ? { width: 1080, height: 1920 } : { width: 1080, height: 1350 };
}

/** Non-overlapping layout geometry for Personality Card exports in both 4:5 and 9:16. */
export function personalityExportLayout(format: ExportFormat = "4:5") {
  const { height: H } = exportDimensions(format);
  if (format === "9:16") {
    return {
      medallion: { cx: 382, cy: Math.round(H * 0.286), radius: 215, halo: 14 },
      companion: { x: 664, y: Math.round(H * 0.286) - 148, width: 226, height: 339 },
    };
  }
  return {
    medallion: { cx: 380, cy: Math.round(H * 0.30), radius: 188, halo: 14 },
    companion: { x: 650, y: Math.round(H * 0.30) - 122, width: 204, height: 306 },
  };
}

const EXPORT_DISPLAY_FONT = '"IBM Plex Sans Thai", "Sarabun", "Noto Sans Thai", sans-serif';
const EXPORT_THAI_FONT = '"IBM Plex Sans Thai", "Sarabun", "Noto Sans Thai", sans-serif';
const EXPORT_SERIF_FONT = '"Cormorant Garamond", Georgia, serif';

async function ensureExportFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load(`400 32px "IBM Plex Sans Thai"`),
      document.fonts.load(`500 32px "IBM Plex Sans Thai"`),
      document.fonts.load(`600 36px "IBM Plex Sans Thai"`),
      document.fonts.load(`700 48px "IBM Plex Sans Thai"`),
      document.fonts.load(`600 36px "Cormorant Garamond"`),
      document.fonts.load(`700 36px "Cormorant Garamond"`),
    ]);
    await document.fonts.ready;
  } catch {
    // Graceful fallback if font loading is unavailable offline.
  }
}

/**
 * Safari/WebKit bug workaround: never combine `textAlign = "center"` with `fillText(..., maxWidth)`,
 * which renders Thai script left-aligned from `centerX`. Instead, measure explicitly and draw with `textAlign = "left"`.
 */
function drawCenteredLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  maxWidth: number,
  fontWeight: "bold" | "normal",
  initialSize: number,
  minSize = 18,
  family: string = EXPORT_THAI_FONT
) {
  let size = initialSize;
  const setFont = (px: number) => {
    ctx.font = `${fontWeight === "bold" ? "700 " : "500 "}${px}px ${family}`;
  };
  setFont(size);
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    setFont(size);
  }
  const width = ctx.measureText(text).width;
  ctx.textAlign = "left";
  ctx.fillText(text, Math.round(centerX - width / 2), y);
}

function segmentThaiWords(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter("th", { granularity: "word" });
    return Array.from(seg.segment(text), (part) => part.segment);
  }
  return text.split(/(\s+)/);
}

function wrapThaiText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const tokens = segmentThaiWords(text);
  const lines: string[] = [];
  let current = "";

  for (const token of tokens) {
    const candidate = current + token;
    if (ctx.measureText(candidate.trimEnd()).width <= maxWidth) {
      current = candidate;
    } else {
      if (current.trim().length > 0) {
        lines.push(current.trim());
        current = token.trimStart();
        if (lines.length >= maxLines) break;
      } else {
        // Fallback character split if a single unsegmented token exceeds maxWidth
        let chunk = "";
        for (const ch of token) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk.length > 0) {
            lines.push(chunk);
            chunk = ch;
            if (lines.length >= maxLines) break;
          } else {
            chunk += ch;
          }
        }
        current = lines.length >= maxLines ? "" : chunk;
        if (lines.length >= maxLines) break;
      }
    }
  }
  if (current.trim().length > 0 && lines.length < maxLines) {
    lines.push(current.trim());
  }
  return lines.slice(0, maxLines);
}

function drawCenteredWrappedBlock(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  centerX: number,
  startY: number,
  lineHeight: number
) {
  ctx.textAlign = "left";
  lines.forEach((line, index) => {
    const width = ctx.measureText(line).width;
    ctx.fillText(line, Math.round(centerX - width / 2), startY + index * lineHeight);
  });
}

/** Export content is deliberately allowlisted; never accept names or planning text. */
export function exportCardText(kind: ExportKind, persona: Persona | null): string[] {
  const matched = persona ? personas.find((item) => item.name === persona) : undefined;
  return kind === "personality"
    ? [
        "ENGR66 · NIGHT PERSONA",
        persona ?? "คืนในแบบของคุณ",
        matched ? matched.tagline : "เรื่องราวจากการเล่นสมมติ",
      ]
    : ["ENGR66 · Dream Party", "คืนนี้มีเรื่อง", persona ?? "คืนในแบบของคุณ", "ภาพจำลอง · ยังไม่ใช่งานจริง"];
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
async function renderResultImageBlob(
  root: HTMLElement,
  kind: ExportKind,
  persona: Persona | null,
  format: ExportFormat = "4:5",
  playerName?: string | null,
  identityOverride?: string | null
): Promise<Blob> {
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
  ]) {
    drawStar(ctx, W * rx, H * ry, sr, "#f4ca83", sa);
  }

  // Single delicate editorial hairline (unslop: no heavy double border boxes)
  ctx.strokeStyle = "rgba(244, 202, 131, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 44, W - 88, H - 88);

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

      const expr = preparedSvg.dataset.preparedExpression;
      const faceBoxRaw = preparedSvg.dataset.faceBox;
      if (expr && expr !== "blank" && faceBoxRaw) {
        try {
          const fb = JSON.parse(faceBoxRaw) as {
            leftEye: [number, number];
            rightEye: [number, number];
            snout: [number, number, number, number];
            furColor: string;
          };
          const [lx, ly] = fb.leftEye;
          const [rx, ry] = fb.rightEye;
          const [sx, sy, sw, sh] = fb.snout;
          const scx = sx + sw / 2;
          const mouthY = sy + sh * 0.52;
          // Apply the exact same sRGB fur matrix to the eye-patch fill
          let pr = 196, pg = 158, pb = 143;
          if (fur === "cream") {
            const lum = 0.30 * pr + 0.59 * pg + 0.11 * pb;
            pr = Math.min(255, Math.round(lum + 0.17 * 255));
            pg = Math.min(255, Math.round(lum + 0.12 * 255));
            pb = Math.min(255, Math.round(lum + 0.08 * 255));
          } else if (fur === "dark") {
            const lum = 0.21 * pr + 0.41 * pg + 0.08 * pb;
            pr = Math.max(0, Math.round(lum + 0.04 * 255));
            pg = Math.max(0, Math.round(lum - 0.04 * 255));
            pb = Math.max(0, Math.round(lum - 0.08 * 255));
          } else if (fur === "gray") {
            const lum = Math.round(0.30 * pr + 0.59 * pg + 0.11 * pb);
            pr = lum; pg = lum; pb = lum;
          }
          octx.save();
          octx.fillStyle = `rgb(${pr}, ${pg}, ${pb})`;
          for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
            octx.beginPath();
            octx.ellipse(ex, ey, 12, 12, 0, 0, Math.PI * 2);
            octx.fill();
          }
          octx.lineCap = "round";
          if (expr === "smile") {
            octx.strokeStyle = "#231e30";
            octx.lineWidth = 5;
            for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
              octx.beginPath();
              octx.moveTo(ex - 11, ey + 3);
              octx.quadraticCurveTo(ex, ey - 9, ex + 11, ey + 3);
              octx.stroke();
            }
            octx.fillStyle = "rgba(208, 128, 114, 0.56)";
            for (const [ex, ey, dxB] of [[lx, ly, -1], [rx, ry, 1]]) {
              octx.beginPath();
              octx.ellipse(ex + dxB, ey + 20, 12, 5.5, 0, 0, Math.PI * 2);
              octx.fill();
            }
            octx.strokeStyle = "#3a292d";
            octx.lineWidth = 4;
            octx.beginPath();
            octx.moveTo(scx - 15, mouthY);
            octx.quadraticCurveTo(scx, mouthY + 13, scx + 15, mouthY);
            octx.stroke();
          } else if (expr === "fun") {
            for (const [ex, ey, dxB] of [[lx, ly, -1], [rx, ry, 1]]) {
              octx.fillStyle = "#231e30";
              octx.beginPath(); octx.arc(ex, ey, 11.5, 0, Math.PI * 2); octx.fill();
              octx.fillStyle = "#ffffff";
              octx.beginPath(); octx.arc(ex + 3, ey - 3.5, 3.6, 0, Math.PI * 2); octx.fill();
              octx.fillStyle = "#f2e6ff";
              octx.beginPath(); octx.arc(ex - 3.5, ey + 3.5, 2, 0, Math.PI * 2); octx.fill();
              octx.fillStyle = "rgba(208, 128, 114, 0.62)";
              octx.beginPath(); octx.ellipse(ex + dxB, ey + 20, 12, 5.5, 0, 0, Math.PI * 2); octx.fill();
            }
            octx.fillStyle = "#a64a52";
            octx.strokeStyle = "#2d202a";
            octx.lineWidth = 3;
            octx.beginPath();
            octx.moveTo(scx - 15, mouthY - 2);
            octx.quadraticCurveTo(scx, mouthY + 20, scx + 15, mouthY - 2);
            octx.closePath();
            octx.fill();
            octx.stroke();
            octx.fillStyle = "#e88a8e";
            octx.beginPath();
            octx.moveTo(scx - 8, mouthY + 6);
            octx.quadraticCurveTo(scx, mouthY + 15, scx + 8, mouthY + 6);
            octx.closePath();
            octx.fill();
          } else if (expr === "sleepy") {
            octx.strokeStyle = "#231e30";
            octx.lineWidth = 5;
            for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
              octx.beginPath();
              octx.moveTo(ex - 11, ey - 2);
              octx.quadraticCurveTo(ex, ey + 8, ex + 11, ey - 2);
              octx.stroke();
            }
          }
          octx.restore();
        } catch {
          // Ignore malformed faceBox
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
    // Personality Card: Large persona illustration hero + clearly separated companion bear badge
    const sheet = await loadImage("/images/phase3/persona-portraits-v1.webp");
    const sw = sheet.naturalWidth / 4;
    const sh = sheet.naturalHeight / 3;
    const inset = 6;
    const layout = personalityExportLayout(format);
    const { cx, cy, radius, halo } = layout.medallion;
    const comp = layout.companion;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + halo, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(244, 202, 131, 0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      sheet,
      (mascotIndex % 4) * sw + inset,
      Math.floor(mascotIndex / 4) * sh + inset,
      sw - inset * 2,
      sh - inset * 2,
      cx - radius,
      cy - radius,
      radius * 2,
      radius * 2
    );
    ctx.restore();
    ctx.strokeStyle = "#f4ca83";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Seamless companion bear cleanly separated to the right of the hero medallion (no outer box)
    await drawAvatarAt(comp.x, comp.y, comp.width, comp.height);
  } else {
    // Dream Party Poster: Large bear hero centerpiece + optional mascot medallion
    const ah = format === "9:16" ? 760 : 580;
    const aw = Math.round(ah * (2 / 3));
    await drawAvatarAt((W - aw) / 2, Math.round(H * 0.20), aw, ah);
    if (mascotIndex >= 0) {
      const sheet = await loadImage("/images/phase3/persona-portraits-v1.webp");
      const sw = sheet.naturalWidth / 4;
      const sh = sheet.naturalHeight / 3;
      const inset = 6;
      const cx = W - 165;
      const cy = Math.round(H * 0.20) + 95;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        sheet,
        (mascotIndex % 4) * sw + inset,
        Math.floor(mascotIndex / 4) * sh + inset,
        sw - inset * 2,
        sh - inset * 2,
        cx - 78,
        cy - 78,
        156,
        156
      );
      ctx.restore();
      ctx.strokeStyle = "#f4ca83";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  await ensureExportFonts();
  const lines = exportCardText(kind, persona);
  const matched = persona ? personas.find((item) => item.name === persona) : undefined;
  const likeMindedName = matched
    ? personas.find((item) => item.id === matched.compatibility.likeMinded.id)?.name
    : undefined;
  void likeMindedName;

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ca83";
  drawCenteredLine(
    ctx,
    matched && kind === "personality"
      ? `ENGR66 · NIGHT PERSONA · NO. ${matched.oracle.romanNumeral}`
      : lines[0],
    W / 2,
    kind === "personality" ? Math.round(H * 0.062) : Math.round(H * 0.11),
    W - 140,
    "bold",
    format === "9:16" ? 32 : 28,
    18,
    EXPORT_SERIF_FONT
  );

  if (kind === "personality" && matched) {
    const isStory = format === "9:16";
    const cleanPlayerName = playerName?.trim() && playerName.trim() !== "คุณ" ? playerName.trim() : "";
    if (cleanPlayerName) {
      ctx.fillStyle = "#fff6e8";
      drawCenteredLine(
        ctx,
        cleanPlayerName,
        W / 2,
        isStory ? Math.round(H * 0.12) : Math.round(H * 0.165),
        W - 140,
        "bold",
        isStory ? 72 : 56,
        24,
        EXPORT_DISPLAY_FONT
      );
    }
    const nameY = isStory ? Math.round(H * 0.456) : Math.round(H * 0.485);
    const likeMinded = personas.find((item) => item.id === matched.compatibility.likeMinded.id);
    const complementary = personas.find((item) => item.id === matched.compatibility.complementary.id);

    ctx.fillStyle = "#f6d492";
    drawCenteredLine(ctx, lines[1], W / 2, nameY, W - 120, "bold", isStory ? 76 : 62, 24, EXPORT_DISPLAY_FONT);

    ctx.fillStyle = "#c9b8eb";
    drawCenteredLine(
      ctx,
      matched.oracle.cardTitle.toUpperCase(),
      W / 2,
      nameY + (isStory ? 68 : 52),
      W - 140,
      "bold",
      isStory ? 34 : 28,
      18,
      EXPORT_SERIF_FONT
    );

    // Unslop inline traits separated by soft gold dots (no pill boxes)
    const traitsLine = matched.traits.join("   ·   ");
    ctx.fillStyle = "#efe5ff";
    drawCenteredLine(ctx, traitsLine, W / 2, nameY + (isStory ? 128 : 96), W - 120, "normal", isStory ? 29 : 25);

    // Quote line directly on twilight canvas
    ctx.fillStyle = "#fff6e8";
    drawCenteredLine(
      ctx,
      `“${matched.quote}”`,
      W / 2,
      nameY + (isStory ? 198 : 146),
      W - 130,
      "normal",
      isStory ? 38 : 31,
      20,
      EXPORT_DISPLAY_FONT
    );

    // Subtle hairline divider above identity text (no heavy dark box)
    const ruleY = nameY + (isStory ? 248 : 190);
    ctx.strokeStyle = "rgba(244, 202, 131, 0.34)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.30, ruleY);
    ctx.lineTo(W * 0.70, ruleY);
    ctx.stroke();

    ctx.fillStyle = "#f4ca83";
    drawCenteredLine(ctx, "ตัวตนของคุณ", W / 2, ruleY + (isStory ? 46 : 36), W - 120, "normal", isStory ? 30 : 23, 18, EXPORT_DISPLAY_FONT);

    const identityFontPx = isStory ? 31 : 25;
    const identityLineH = isStory ? 50 : 38;
    ctx.fillStyle = "#f5ecff";
    ctx.font = `${identityFontPx}px "IBM Plex Sans Thai", "Sarabun", "Noto Sans Thai", sans-serif`;
    const wrappedIdentity = wrapThaiText(ctx, identityOverride?.trim() || matched.coreIdentity, W - 150, isStory ? 4 : 3);
    const identityStartY = ruleY + (isStory ? 100 : 76);
    drawCenteredWrappedBlock(ctx, wrappedIdentity, W / 2, identityStartY, identityLineH);

    // Companion duo portraits positioned dynamically below wrapped identity text (overlap-proof)
    if (likeMinded && complementary) {
      const identityBottomY =
        identityStartY + Math.max(0, wrappedIdentity.length - 1) * identityLineH + identityFontPx * 0.5;
      const compRuleY = isStory
        ? Math.max(1388, Math.round(identityBottomY + 46))
        : identityStartY + wrappedIdentity.length * identityLineH + 18;
      ctx.strokeStyle = "rgba(244, 202, 131, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.16, compRuleY);
      ctx.lineTo(W * 0.84, compRuleY);
      ctx.stroke();

      ctx.fillStyle = "#f4ca83";
      drawCenteredLine(ctx, "คู่หูที่เข้ากับคุณ", W / 2, compRuleY + (isStory ? 44 : 30), W - 120, "normal", isStory ? 30 : 24, 18, EXPORT_DISPLAY_FONT);

      const sheet = await loadImage("/images/phase3/persona-portraits-v1.webp");
      const sw = sheet.naturalWidth / 4;
      const sh = sheet.naturalHeight / 3;
      const inset = 6;
      const duoR = isStory ? 80 : 52;
      const duoY = compRuleY + (isStory ? 150 : 106);
      const pairs = [
        { item: likeMinded, role: "คู่หูรู้ใจ", cx: Math.round(W * 0.30) },
        { item: complementary, role: "คู่หูเติมเต็ม", cx: Math.round(W * 0.70) },
      ];

      for (const pair of pairs) {
        const idx = personas.findIndex((p) => p.id === pair.item.id);
        if (idx >= 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pair.cx, duoY, duoR + 6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(244, 202, 131, 0.14)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pair.cx, duoY, duoR, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            sheet,
            (idx % 4) * sw + inset,
            Math.floor(idx / 4) * sh + inset,
            sw - inset * 2,
            sh - inset * 2,
            pair.cx - duoR,
            duoY - duoR,
            duoR * 2,
            duoR * 2
          );
          ctx.restore();
          ctx.strokeStyle = "rgba(244, 202, 131, 0.72)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pair.cx, duoY, duoR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#cbb8eb";
        drawCenteredLine(ctx, pair.role, pair.cx, duoY + duoR + (isStory ? 30 : 24), 340, "bold", isStory ? 23 : 18);
        ctx.fillStyle = "#fff4e4";
        drawCenteredLine(ctx, pair.item.name, pair.cx, duoY + duoR + (isStory ? 64 : 52), 360, "normal", isStory ? 30 : 22, 16, EXPORT_DISPLAY_FONT);
      }
    }

    // Minimal editorial footer
    ctx.fillStyle = "#f4ca83";
    drawCenteredLine(ctx, "ENGR66 · คืนนี้มีเรื่อง · เพื่อนคุณได้ตัวไหน?", W / 2, Math.round(H * 0.935), W - 120, "normal", isStory ? 30 : 25, 18, EXPORT_DISPLAY_FONT);
    ctx.fillStyle = "#bfb0dc";
    drawCenteredLine(ctx, "ภาพจำลองเพื่อความบันเทิง · ไม่มีข้อมูลส่วนตัว", W / 2, Math.round(H * 0.962), W - 120, "normal", isStory ? 21 : 18);
  } else {
    const textTop = Math.round(H * 0.72);
    ctx.strokeStyle = "rgba(244, 202, 131, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, textTop - 48);
    ctx.lineTo(W * 0.75, textTop - 48);
    ctx.stroke();

    ctx.fillStyle = "#fff0d9";
    drawCenteredLine(ctx, lines[1], W / 2, textTop + 12, W - 140, "bold", 60);
    lines.slice(2).forEach((line, index) => {
      drawCenteredLine(ctx, line, W / 2, textTop + 92 + index * 58, W - 160, "normal", 34);
    });
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  return blob;
}

export async function downloadResultImage(
  root: HTMLElement,
  kind: ExportKind,
  persona: Persona | null,
  format: ExportFormat = "4:5",
  playerName?: string | null,
  identityOverride?: string | null
): Promise<void> {
  const blob = await renderResultImageBlob(root, kind, persona, format, playerName, identityOverride);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = format === "9:16" ? `en66-${kind}-story.png` : `en66-${kind}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates an allowlisted result PNG and shares via native Web Share API when supported,
 * falling back cleanly to a local PNG download.
 */
export async function shareOrDownloadResultImage(
  root: HTMLElement,
  kind: ExportKind,
  persona: Persona | null,
  format: ExportFormat = "9:16",
  playerName?: string | null,
  identityOverride?: string | null
): Promise<"shared" | "downloaded"> {
  const blob = await renderResultImageBlob(root, kind, persona, format, playerName, identityOverride);
  const filename = format === "9:16" ? `en66-${kind}-story.png` : `en66-${kind}.png`;
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
    share?: (data: ShareData) => Promise<void>;
  };

  if (typeof nav.share === "function" && (!nav.canShare || nav.canShare({ files: [file] }))) {
    try {
      await nav.share({
        title: `ENGR66 · ${persona ?? "คืนนี้มีเรื่อง"}`,
        text: "คืนนี้มีเรื่อง · เพื่อนคุณได้ตัวไหน?",
        files: [file],
      });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "shared";
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}


/** Allowlisted Guest Pass export text: strictly excludes student-ID digits, consent flags, and internal IDs. */
export function exportGuestPassText(pass: { name: string; major: string }): string[] {
  return [
    "ENGR66 · DREAM PARTY · GUEST PASS",
    "คืนนี้มีเรื่อง",
    pass.name.trim() || "แขกคนพิเศษ ENGR66",
    pass.major.trim() || "วิศวกรรมศาสตร์",
    "เวลาในฝัน 18:00 – 22:00 น. · วันจัดงาน: ยังเถียงกันอยู่",
    "บัตรจำลอง ไม่ใช่บัตรเข้าร่วมงานจริง",
  ];
}

async function inlineSvgImages(svg: SVGSVGElement): Promise<SVGSVGElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  const images = Array.from(clone.querySelectorAll<SVGImageElement>("image"));
  await Promise.all(
    images.map(async (img) => {
      const href = img.getAttribute("href") ?? img.getAttributeNS("http://www.w3.org/1999/xlink", "href");
      if (!href || href.startsWith("data:")) return;
      const res = await fetch(href);
      if (!res.ok) return;
      const blob = await res.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
      img.setAttribute("href", dataUrl);
      img.setAttributeNS("http://www.w3.org/1999/xlink", "href", dataUrl);
    })
  );
  return clone;
}

async function renderGuestPassBlob(
  root: HTMLElement,
  pass: { name: string; major: string }
): Promise<Blob> {
  const avatar = root.querySelector<HTMLElement>(".avatar-render");
  const preparedSvg = avatar?.querySelector<SVGSVGElement>("svg.avatar-prepared-svg") ?? null;
  const base = avatar?.querySelector<HTMLImageElement>(".avatar-base") ?? null;
  if (!avatar || (!preparedSvg && !base)) throw new Error("ไม่พบภาพอวตาร");

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");

  // VIP twilight ticket backdrop
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#4f457a");
  grad.addColorStop(0.55, "#2d264d");
  grad.addColorStop(1, "#1f1938");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const spot = ctx.createRadialGradient(W / 2, 515, 30, W / 2, 515, 420);
  spot.addColorStop(0, "rgba(244, 202, 131, 0.26)");
  spot.addColorStop(1, "rgba(31, 25, 56, 0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  for (const [rx, ry, sr, sa] of [
    [0.12, 0.11, 13, 0.55],
    [0.88, 0.11, 14, 0.6],
    [0.16, 0.82, 10, 0.45],
    [0.84, 0.82, 12, 0.5],
  ]) {
    drawStar(ctx, W * rx, H * ry, sr, "#f4ca83", sa);
  }

  // Single delicate editorial hairline
  ctx.strokeStyle = "rgba(244, 202, 131, 0.34)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Render avatar preserving exact natural aspect ratio (never stretched/wide!)
  const maxW = 460;
  const maxH = 510;
  const stageTop = 266;
  const drawContain = (img: HTMLImageElement, natW: number, natH: number) => {
    const rw = natW || img.naturalWidth || 2;
    const rh = natH || img.naturalHeight || 3;
    const scale = Math.min(maxW / rw, maxH / rh);
    const dw = Math.round(rw * scale);
    const dh = Math.round(rh * scale);
    const dx = Math.round((W - dw) / 2);
    const dy = Math.round(stageTop + (maxH - dh));
    ctx.drawImage(img, dx, dy, dw, dh);
  };
  if (preparedSvg) {
    const vbParts = (preparedSvg.getAttribute("viewBox") ?? "").split(/\s+/).map(Number);
    const vbW = vbParts[2] || 0;
    const vbH = vbParts[3] || 0;
    try {
      const inlined = await inlineSvgImages(preparedSvg);
      const serialized = new XMLSerializer().serializeToString(inlined);
      const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
      const img = await loadImage(svgUrl);
      drawContain(img, vbW, vbH);
    } catch {
      const baseImgEl = preparedSvg.querySelector<SVGImageElement>(":scope > image");
      const href = baseImgEl?.getAttribute("href") ?? baseImgEl?.getAttributeNS("http://www.w3.org/1999/xlink", "href");
      if (href) {
        const img = await loadImage(href);
        drawContain(img, vbW, vbH);
      }
    }
  } else if (base) {
    if (!base.complete || !base.naturalWidth) await base.decode();
    drawContain(base, base.naturalWidth, base.naturalHeight);
  }

  await ensureExportFonts();
  const lines = exportGuestPassText(pass);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ca83";
  drawCenteredLine(ctx, lines[0], W / 2, 118, W - 160, "bold", 30, 18, EXPORT_SERIF_FONT);
  ctx.fillStyle = "#fff0d9";
  drawCenteredLine(ctx, lines[1], W / 2, 192, W - 160, "normal", 60, 28, EXPORT_DISPLAY_FONT);

  // Dashed ticket perforation
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "rgba(244, 202, 131, 0.48)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(116, 830);
  ctx.lineTo(W - 116, 830);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#f4ca83";
  drawCenteredLine(ctx, lines[2], W / 2, 916, W - 160, "normal", 68, 28, EXPORT_DISPLAY_FONT);

  ctx.fillStyle = "#fff0d9";
  drawCenteredLine(ctx, lines[3], W / 2, 998, W - 160, "bold", 38, 22, EXPORT_THAI_FONT);

  ctx.fillStyle = "#e6d8f5";
  drawCenteredLine(ctx, lines[4], W / 2, 1080, W - 160, "normal", 29, 18, EXPORT_THAI_FONT);

  ctx.fillStyle = "rgba(244, 202, 131, 0.85)";
  drawCenteredLine(ctx, lines[5], W / 2, 1212, W - 160, "normal", 25, 16, EXPORT_THAI_FONT);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  return blob;
}

export async function downloadGuestPass(
  root: HTMLElement,
  pass: { name: string; major: string }
): Promise<void> {
  const blob = await renderGuestPassBlob(root, pass);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "en66-guest-pass.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Renders the personalized ENGR66 Guest Pass PNG on canvas (excluding student-ID digits/consent/IDs),
 * shares via native Web Share API when file sharing is supported, and falls back to PNG download otherwise.
 */
export async function shareOrDownloadGuestPass(
  root: HTMLElement,
  pass: { name: string; major: string }
): Promise<"shared" | "downloaded"> {
  const blob = await renderGuestPassBlob(root, pass);

  if (typeof File !== "undefined" && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    const file = new File([blob], "en66-guest-pass.png", { type: "image/png" });
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "ENGR66 Guest Pass" });
        return "shared";
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return "shared";
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "en66-guest-pass.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}

/**
 * Pure fortune-telling editorial tarot PNG (no duplicate personality/companion copy, zero heavy boxes).
 */
export async function renderOracleCardBlob(
  personaId: string | null | undefined,
  fallbackName: string | null = null,
  format: ExportFormat = "9:16",
  readingIndex = 0
): Promise<Blob> {
  const matched = personaId ? personas.find((item) => item.id === personaId) : undefined;
  const lucky = getOracleReading(matched?.id ?? null, readingIndex);
  const isStory = format === "9:16";
  const { width: W, height: H } = exportDimensions(format);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");

  // Velvet midnight sky backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#151029");
  bg.addColorStop(0.42, "#241b44");
  bg.addColorStop(1, "#120d24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const haloY = isStory ? 465 : 325;
  const glow = ctx.createRadialGradient(W / 2, haloY, 30, W / 2, haloY, isStory ? 420 : 320);
  glow.addColorStop(0, "rgba(246, 212, 146, 0.24)");
  glow.addColorStop(0.55, "rgba(148, 124, 214, 0.08)");
  glow.addColorStop(1, "rgba(18, 13, 36, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Subtle single editorial hairline
  ctx.strokeStyle = "rgba(244, 202, 131, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  await ensureExportFonts();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  // Arcana Header in crisp editorial serif
  ctx.fillStyle = "rgba(244, 202, 131, 0.9)";
  drawCenteredLine(
    ctx,
    matched ? `ENGR66 ORACLE  ·  NO. ${matched.oracle.romanNumeral}` : "ENGR66 ORACLE",
    W / 2,
    isStory ? 132 : 96,
    W - 150,
    "bold",
    isStory ? 28 : 22,
    18,
    EXPORT_SERIF_FONT
  );

  ctx.fillStyle = "#e6daf7";
  drawCenteredLine(
    ctx,
    (matched?.oracle.cardTitle ?? "The Night Wanderer").toUpperCase(),
    W / 2,
    isStory ? 188 : 140,
    W - 140,
    "bold",
    isStory ? 42 : 32,
    22,
    EXPORT_SERIF_FONT
  );

  // Clean portrait medallion
  if (matched) {
    const idx = personas.findIndex((p) => p.id === matched.id);
    if (idx >= 0) {
      const sheet = await loadImage("/images/phase3/persona-portraits-v1.webp");
      const sw = sheet.naturalWidth / 4;
      const sh = sheet.naturalHeight / 3;
      const inset = 6;
      const cx = W / 2;
      const r = isStory ? 205 : 138;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, haloY, r + 10, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(246, 212, 146, 0.14)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, haloY, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sheet, (idx % 4) * sw + inset, Math.floor(idx / 4) * sh + inset, sw - inset * 2, sh - inset * 2, cx - r, haloY - r, r * 2, r * 2);
      ctx.restore();

      ctx.strokeStyle = "rgba(246, 212, 146, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, haloY, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const titleY = isStory ? 752 : 522;
  ctx.fillStyle = "#f6d492";
  drawCenteredLine(ctx, matched?.oracle.subtitle ?? fallbackName ?? "คำทำนายประจำคืนนี้", W / 2, titleY, W - 150, "normal", isStory ? 44 : 32, 20, EXPORT_DISPLAY_FONT);

  // Pure Fortune-Telling Sections (no boxes, no duplicate persona/companion text)
  let curY = isStory ? 842 : 590;
  const sections: { label: string; text: string; maxLines: number }[] = [
    { label: "คำทำนายประจำคืน", text: lucky.fortune, maxLines: 4 },
    { label: "ลางดีชวนลุ้นคืนนี้", text: lucky.nightOmen, maxLines: 3 },
    { label: "ภารกิจนำโชค", text: lucky.luckyMission, maxLines: 3 },
  ];

  for (const sec of sections) {
    ctx.strokeStyle = "rgba(244, 202, 131, 0.26)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.26, curY);
    ctx.lineTo(W * 0.74, curY);
    ctx.stroke();

    curY += isStory ? 50 : 34;
    ctx.fillStyle = "#f4ca83";
    drawCenteredLine(ctx, sec.label, W / 2, curY, W - 150, "bold", isStory ? 27 : 21);

    curY += isStory ? 54 : 36;
    const bodyPx = isStory ? 34 : 25;
    const lineH = isStory ? 52 : 36;
    ctx.font = `500 ${bodyPx}px ${EXPORT_THAI_FONT}`;
    const lines = wrapThaiText(ctx, sec.text, W - 180, sec.maxLines);
    ctx.fillStyle = "#fff6e8";
    drawCenteredWrappedBlock(ctx, lines, W / 2, curY, lineH);
    curY += lines.length * lineH + (isStory ? 34 : 18);
  }

  // Bottom pure-oracle 3-column inline strip (only vertical hairlines, zero boxes)
  const stripY = isStory ? 1565 : 1095;
  ctx.strokeStyle = "rgba(244, 202, 131, 0.26)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.14, stripY);
  ctx.lineTo(W * 0.86, stripY);
  ctx.stroke();

  const cols = [
    { label: "สีนำโชค", value: lucky.color, cx: Math.round(W * 0.24) },
    { label: "เลขนำโชค", value: lucky.number, cx: Math.round(W * 0.50) },
    { label: "ช่วงเวลาทอง", value: lucky.hour, cx: Math.round(W * 0.76) },
  ];
  const divTop = stripY + (isStory ? 34 : 24);
  const divBot = stripY + (isStory ? 116 : 86);
  for (const dx of [Math.round(W * 0.37), Math.round(W * 0.63)]) {
    ctx.strokeStyle = "rgba(244, 202, 131, 0.22)";
    ctx.beginPath();
    ctx.moveTo(dx, divTop);
    ctx.lineTo(dx, divBot);
    ctx.stroke();
  }
  for (const col of cols) {
    ctx.fillStyle = "#c9b8eb";
    drawCenteredLine(ctx, col.label, col.cx, stripY + (isStory ? 44 : 30), 220, "bold", isStory ? 22 : 18);
    if (col.label === "สีนำโชค") {
      // Pure 2D color swatch circle with no text label
      const swatchR = isStory ? 26 : 19;
      const swatchY = stripY + (isStory ? 96 : 68);
      ctx.save();
      ctx.beginPath();
      ctx.arc(col.cx, swatchY, swatchR, 0, Math.PI * 2);
      ctx.fillStyle = lucky.colorHex;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 246, 232, 0.65)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = "#f6d492";
      drawCenteredLine(
        ctx,
        col.value,
        col.cx,
        stripY + (isStory ? 96 : 68),
        230,
        "bold",
        isStory ? (col.label === "เลขนำโชค" ? 42 : 28) : (col.label === "เลขนำโชค" ? 32 : 21)
      );
    }
  }

  ctx.fillStyle = "rgba(207, 192, 236, 0.78)";
  drawCenteredLine(
    ctx,
    "คำทำนายเพื่อความบันเทิง · ENGR66 คืนนี้มีเรื่อง",
    W / 2,
    isStory ? 1805 : 1265,
    W - 140,
    "normal",
    isStory ? 22 : 18
  );

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  return blob;
}

export async function downloadOracleCard(
  personaId: string | null | undefined,
  fallbackName: string | null = null,
  format: ExportFormat = "9:16",
  readingIndex = 0
): Promise<void> {
  const blob = await renderOracleCardBlob(personaId, fallbackName, format, readingIndex);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = format === "9:16" ? "en66-oracle-story.png" : "en66-oracle.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareOrDownloadOracleCard(
  personaId: string | null | undefined,
  fallbackName: string | null = null,
  format: ExportFormat = "9:16",
  readingIndex = 0
): Promise<"shared" | "downloaded"> {
  const blob = await renderOracleCardBlob(personaId, fallbackName, format, readingIndex);
  const filename = format === "9:16" ? "en66-oracle-story.png" : "en66-oracle.png";
  if (typeof File !== "undefined" && typeof navigator !== "undefined" && typeof navigator.share === "function") {
    const file = new File([blob], filename, { type: "image/png" });
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "ENGR66 Oracle Card" });
        return "shared";
      } catch (err) {
        if ((err as DOMException)?.name === "AbortError") return "shared";
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}
