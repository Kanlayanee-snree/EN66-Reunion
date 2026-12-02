import type { Persona } from "./dream";
import { personas } from "./persona-catalog";

export type ExportKind = "personality"|"poster";
/** Export content is deliberately allowlisted; never accept names or planning text. */
export function exportCardText(kind:ExportKind,persona:Persona|null):string[] {
  return kind === "personality" ? ["EN66 · PERSONALITY CARD",persona ?? "คืนในแบบของคุณ","เรื่องราวจากการเล่นสมมติ"] : ["EN66 · Dream Party","คืนนี้มีเรื่อง",persona ?? "คืนในแบบของคุณ","ภาพจำลอง · ยังไม่ใช่งานจริง"];
}
function loadImage(url:string):Promise<HTMLImageElement> { return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error("ไม่สามารถเตรียมภาพอวตารได้"));image.src=url;}); }
/** Draw only the existing avatar layers and fixed fictional text; all work stays in this browser. */
export async function downloadResultImage(root:HTMLElement,kind:ExportKind,persona:Persona|null):Promise<void> {
  const avatar=root.querySelector<HTMLElement>(".avatar-render");
  const base=avatar?.querySelector<HTMLImageElement>(".avatar-base");
  if(!avatar || !base) throw new Error("ไม่พบภาพอวตาร");
  if(!base.complete || !base.naturalWidth) await base.decode();
  const baseCanvas=document.createElement("canvas");baseCanvas.width=base.naturalWidth;baseCanvas.height=base.naturalHeight;
  const baseContext=baseCanvas.getContext("2d");if(!baseContext) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");
  baseContext.drawImage(base,0,0);const baseData=baseCanvas.toDataURL("image/png");
  const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=800;
  const ctx=canvas.getContext("2d");if(!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการสร้างภาพ");
  const gradient=ctx.createLinearGradient(0,0,1200,800);gradient.addColorStop(0,kind === "poster" ? "#49436d" : "#8272b3");gradient.addColorStop(1,"#292543");ctx.fillStyle=gradient;ctx.fillRect(0,0,1200,800);
  ctx.strokeStyle="#f4ca83";ctx.lineWidth=8;ctx.strokeRect(32,32,1136,736);
  const x=110,y=100,w=340,h=510;
  ctx.filter=getComputedStyle(base).filter;ctx.drawImage(base,x,y,w,h);ctx.filter="none";
  for(const layer of avatar.querySelectorAll<SVGSVGElement>("svg.avatar-layer")) {
    const clone=layer.cloneNode(true) as SVGSVGElement;clone.setAttribute("xmlns","http://www.w3.org/2000/svg");clone.setAttribute("width","1024");clone.setAttribute("height","1536");
    clone.querySelectorAll("image").forEach(image=>image.setAttribute("href",baseData));
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:"image/svg+xml"}));
    try { const image=await loadImage(url);ctx.filter=getComputedStyle(layer).filter;ctx.drawImage(image,x,y,w,h);ctx.filter="none"; } finally { URL.revokeObjectURL(url); }
  }
  const mascotIndex=personas.findIndex(item=>item.name===persona);
  if(mascotIndex>=0) { const sheet=await loadImage("/images/phase3/persona-portraits-v1.png");const sw=sheet.naturalWidth/4,sh=sheet.naturalHeight/3;ctx.save();ctx.beginPath();ctx.arc(1025,620,85,0,Math.PI*2);ctx.clip();ctx.drawImage(sheet,(mascotIndex%4)*sw,Math.floor(mascotIndex/4)*sh,sw,sh,940,535,170,170);ctx.restore(); }
  await document.fonts.ready;const lines=exportCardText(kind,persona);
  ctx.textBaseline="middle";ctx.fillStyle="#f4ca83";ctx.font="bold 38px sans-serif";ctx.fillText(lines[0],495,220,620);
  ctx.fillStyle="#fff0d9";ctx.font="bold 62px sans-serif";ctx.fillText(lines[1],495,340,620);
  ctx.font="32px sans-serif";lines.slice(2).forEach((line,index)=>ctx.fillText(line,495,445+index*65,620));
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob) throw new Error("ไม่สามารถสร้างไฟล์ภาพได้");
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=`en66-${kind}.png`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
