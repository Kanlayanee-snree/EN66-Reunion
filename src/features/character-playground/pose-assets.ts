import type { AvatarConfig } from "../avatar/config";
export type PoseName = "standing" | "talking" | "greeting" | "seated" | "travel" | "eating" | "drinking" | "dancing" | "cheering" | "farewell" | "photo" | "wave";
export type AssetStatus = "APPROVED" | "EXPERIMENTAL" | "MISSING" | "REJECTED";
export type PoseResolution = {status:AssetStatus; pose:PoseName; outfit:AvatarConfig["outfit"]; source:"existing-avatar"|null; frames:readonly string[]; anchor:{x:number;y:number}|null; reason?:string};
/** Preserve the actual outfit and customization; missing artwork never silently falls back. */
export function resolvePose(config:AvatarConfig,pose:PoseName):PoseResolution {
  if(pose === "standing") return {status:"APPROVED",pose,outfit:config.outfit,source:"existing-avatar",frames:[],anchor:{x:.5,y:1}};
  return {status:"MISSING",pose,outfit:config.outfit,source:null,frames:[],anchor:null,reason:"ยังไม่มีภาพท่านี้ที่ตรงกับชุด สีขน สีหน้า และเครื่องประดับ"};
}

/** Candidate complete-pose crops; a stool and a star wand are part of the original art. */
export type ReviewedPoseName = "standing" | "seated-stool" | "star-wand";
export type ReviewedPoseAsset = {outfit:AvatarConfig["outfit"];pose:ReviewedPoseName;src:string;source:string;width:number;height:number;anchor:{footBaseline:number;eyes:null;head:null;ears:null;neck:null;hands:null;seatedContact:null};masks:{fur:false;expression:false};accessories:readonly ["none"];status:"EXPERIMENTAL"};
const sourceSheets:Record<AvatarConfig["outfit"],string>={casual:"m8_bear_pose_sheet_v2_1796318906733.jpg",formal:"en66_bear_formal_suit_sheet_1796320390536.jpg",gown:"en66_bear_evening_gown_sheet_v2_1796320708783.jpg",handsome:"en66_bear_party_handsome_sheet_1796320541172.jpg",glam:"bear_party_glam_pose_sheet_1796320449619.jpg"};
const reviewedPoses:readonly ReviewedPoseName[]=["standing","seated-stool","star-wand"];
export const reviewedPoseAssets:readonly ReviewedPoseAsset[]=(Object.keys(sourceSheets) as AvatarConfig["outfit"][]).flatMap(outfit=>reviewedPoses.map(pose=>({outfit,pose,src:`/images/poses/m9a/${outfit}-${pose}.png`,source:sourceSheets[outfit],width:520,height:800,anchor:{footBaseline:.95,eyes:null,head:null,ears:null,neck:null,hands:null,seatedContact:null},masks:{fur:false,expression:false},accessories:["none"] as const,status:"EXPERIMENTAL" as const})));
export const reviewedNpcAssets=[{id:"pim",source:"en66_npc_cast_sheet_1796320847666.jpg",action:"ถือกล้องและดาว"},{id:"khao",source:"en66_npc_cast_sheet_1796320847666.jpg",action:"ถือจานขนม"},{id:"note",source:"en66_npc_cast_sheet_1796320847666.jpg",action:"ถือไมโครโฟน"},{id:"ton",source:"en66_npc_cast_sheet_1796320816967.jpg",action:"ถือแบบสะพาน"},{id:"mek",source:"en66_npc_cast_sheet_1796320816967.jpg",action:"นั่งบนเก้าอี้พร้อมแก้ว"},{id:"prae",source:"en66_npc_cast_sheet_1796320816967.jpg",action:"ท่าเต้น"}].map(item=>({...item,src:`/images/npc/m9a/${item.id}.png`,width:520,height:900,status:"EXPERIMENTAL" as const}));
/** Never replace a user's selected customization with a different pose, color, or outfit. */
export function resolveReviewedPose(config:AvatarConfig,pose:ReviewedPoseName):{status:"EXPERIMENTAL"|"MISSING";asset:ReviewedPoseAsset|null;reason?:string}{
 const asset=reviewedPoseAssets.find(item=>item.outfit===config.outfit && item.pose===pose) ?? null;
 if(!asset || config.fur!=="light" || config.expression!=="blank" || config.accessory!=="none") return {status:"MISSING",asset:null,reason:"ยังไม่มีมาสก์หรือจุดยึดที่ตรวจสอบแล้วสำหรับตัวเลือกนี้"};
 return {status:"EXPERIMENTAL",asset};
}

/** Gemini M9B prepared complete illustrations; still pending user visual approval. */
import preparedData from "./prepared-pose-data.json";
export const preparedPoseAssets = preparedData.map(item => ({
 ...item,
 outfit: item.outfit as AvatarConfig["outfit"],
 src: `/images/poses/m9b/bear/${item.outfit}/${item.pose}.png`,
 source: "Gemini m9b-prep-v1 asset-manifest.json",
 status: "EXPERIMENTAL" as const,
}));
export function resolvePreparedPose(config:AvatarConfig, pose:string) {
 const asset=preparedPoseAssets.find(item=>item.outfit===config.outfit && item.pose===pose) ?? null;
 if(!asset || config.expression!=="blank" || (config.fur!=="light" && pose!=="stand") || (config.accessory!=="none" && (config.outfit!=="casual" || pose!=="stand"))) return {status:"MISSING" as const,asset:null,reason:"ภาพหรือตัวเลือกนี้ยังไม่มีชิ้นงานที่ตรวจสอบแล้ว · ตัวเลือกของคุณยังคงเดิม"};
 return {status:"EXPERIMENTAL" as const,asset};
}
