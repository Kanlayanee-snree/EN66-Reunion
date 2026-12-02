import type { Persona } from "./dream";
import { personas } from "./persona-catalog";

export type ExportKind = "personality" | "poster";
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

/** Draw only the existing avatar layers and fixed fictional text; all work stays in this browser. */
export async function downloadResultImage(root: HTMLElement, kind: ExportKind, persona: Persona | null): Promise<void> {
  const avatar = root.querySelector<HTMLElement>(".avatar-render");
  const base = avatar?.querySelector<HTMLImageElement>(".avatar-base");
  if (!avatar || !base) throw new Error("ไม่พบภาพอวตาร");
  if (!base.complete || !base.naturalWidth) await base.decode();
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = base.naturalWidth;
  baseCanvas.height = base.naturalHeight;
  const baseContext = baseCanvas.getContext("2d");
  if (!baseContext) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");
  baseContext.drawImage(base, 0, 0);
  const baseData = baseCanvas.toDataURL("image/png");

  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");

  // Rich starry twilight backdrop
  const gradient = ctx.createLinearGradient(0, 0, 1200, 800);
  gradient.addColorStop(0, kind === "poster" ? "#4e4478" : "#6c5b9a");
  gradient.addColorStop(0.55, "#332c58");
  gradient.addColorStop(1, "#211c3a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 800);

  // Warm spotlight halo behind avatar
  const spotlight = ctx.createRadialGradient(280, 380, 30, 280, 380, 340);
  spotlight.addColorStop(0, "rgba(244, 202, 131, 0.24)");
  spotlight.addColorStop(0.6, "rgba(169, 155, 213, 0.1)");
  spotlight.addColorStop(1, "rgba(33, 28, 58, 0)");
  ctx.fillStyle = spotlight;
  ctx.fillRect(0, 0, 700, 800);

  // Subtle decorative starlight
  for (const [sx, sy, sr, sa] of [
    [130, 110, 10, 0.45],
    [470, 135, 13, 0.55],
    [1060, 125, 15, 0.6],
    [910, 185, 8, 0.4],
    [760, 620, 10, 0.35],
    [150, 665, 9, 0.4],
  ]) {
    drawStar(ctx, sx, sy, sr, "#f4ca83", sa);
  }

  // Double ornate champagne-gold frame
  ctx.strokeStyle = "#f4ca83";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, 1144, 744);
  ctx.strokeStyle = "rgba(244, 202, 131, 0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 1116, 716);

  // Floor contact shadow beneath bear feet
  ctx.save();
  ctx.fillStyle = "rgba(17, 13, 35, 0.52)";
  ctx.beginPath();
  ctx.ellipse(280, 610, 120, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const x = 110,
    y = 115,
    w = 340,
    h = 510;
  ctx.filter = getComputedStyle(base).filter;
  ctx.drawImage(base, x, y, w, h);
  ctx.filter = "none";

  for (const layer of avatar.querySelectorAll<SVGSVGElement>("svg.avatar-layer")) {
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
      ctx.filter = getComputedStyle(layer).filter;
      ctx.drawImage(image, x, y, w, h);
      ctx.filter = "none";
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Gold-ringed circular medallion for the persona mascot portrait
  const mascotIndex = personas.findIndex((item) => item.name === persona);
  if (mascotIndex >= 0) {
    const sheet = await loadImage("/images/phase3/persona-portraits-v1.png");
    const sw = sheet.naturalWidth / 4,
      sh = sheet.naturalHeight / 3;
    ctx.save();
    ctx.beginPath();
    ctx.arc(1025, 615, 92, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(244, 202, 131, 0.2)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1025, 615, 84, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      sheet,
      (mascotIndex % 4) * sw,
      Math.floor(mascotIndex / 4) * sh,
      sw,
      sh,
      941,
      531,
      168,
      168
    );
    ctx.restore();
    ctx.strokeStyle = "#f4ca83";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1025, 615, 84, 0, Math.PI * 2);
    ctx.stroke();
  }

  await document.fonts.ready;
  const lines = exportCardText(kind, persona);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ca83";
  ctx.font = 'bold 34px "Sarabun", "Noto Sans Thai", sans-serif';
  ctx.fillText(lines[0], 505, 225, 600);

  // Ornamental gold rule
  ctx.strokeStyle = "rgba(244, 202, 131, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(505, 268);
  ctx.lineTo(860, 268);
  ctx.stroke();

  ctx.fillStyle = "#fff0d9";
  ctx.font = 'bold 64px "Sarabun", "Noto Sans Thai", sans-serif';
  ctx.fillText(lines[1], 505, 345, 600);
  ctx.font = '32px "Sarabun", "Noto Sans Thai", sans-serif';
  lines.slice(2).forEach((line, index) => ctx.fillText(line, 505, 450 + index * 65, 580));

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `en66-${kind}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
