import type { AvatarConfig } from "../avatar/config";
export type PoseName = "standing" | "talking" | "greeting" | "seated" | "travel" | "eating" | "drinking" | "dancing" | "cheering" | "farewell" | "photo" | "wave";
export type AssetStatus = "APPROVED" | "EXPERIMENTAL" | "MISSING" | "REJECTED";
export type PoseResolution = {status:AssetStatus; pose:PoseName; outfit:AvatarConfig["outfit"]; source:"existing-avatar"|null; frames:readonly string[]; anchor:{x:number;y:number}|null; reason?:string};
/** Preserve the actual outfit and customization; missing artwork never silently falls back. */
export function resolvePose(config:AvatarConfig,pose:PoseName):PoseResolution {
  if(pose === "standing") return {status:"APPROVED",pose,outfit:config.outfit,source:"existing-avatar",frames:[],anchor:{x:.5,y:1}};
  return {status:"MISSING",pose,outfit:config.outfit,source:null,frames:[],anchor:null,reason:"ยังไม่มีภาพท่านี้ที่ตรงกับชุด สีขน สีหน้า และเครื่องประดับ"};
}
