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
import preparedAnimData from "./prepared-anim-data.json";

export type AccessoryBox = { x: number; y: number; width: number; height: number; href?: string };
export type FaceBox = {
 leftEye: readonly [number, number];
 rightEye: readonly [number, number];
 snout: readonly [number, number, number, number];
 furColor: string;
};
export type PreparedAccessoryName = "glasses" | "crown" | "flower" | "bow";
export type PreparedPoseAsset = {
 outfit: AvatarConfig["outfit"];
 pose: string;
 src: string;
 furMask: string;
 source: string;
 width: number;
 height: number;
 anchors: Record<string, readonly number[] | undefined>;
 accessoryBoxes: Record<PreparedAccessoryName, AccessoryBox>;
 supportedAccessories: readonly PreparedAccessoryName[];
 faceBox?: FaceBox;
 status: "EXPERIMENTAL";
};

export const preparedPoseAssets: readonly PreparedPoseAsset[] = preparedData.map(item => ({
 ...item,
 outfit: item.outfit as AvatarConfig["outfit"],
 src: "src" in item && item.src ? item.src : `/images/poses/m9b/bear/${item.outfit}/${item.pose}.png`,
 furMask: "furMask" in item && item.furMask ? item.furMask : `/images/poses/m9b/masks/${item.outfit}-${item.pose}-fur-mask.png`,
 source: "source" in item && item.source ? item.source : "Gemini m9b-prep-v1 asset-manifest.json",
 accessoryBoxes: item.accessoryBoxes as Record<PreparedAccessoryName, AccessoryBox>,
 supportedAccessories: item.supportedAccessories as PreparedAccessoryName[],
 faceBox: "faceBox" in item && item.faceBox ? (item.faceBox as unknown as FaceBox) : undefined,
 status: "EXPERIMENTAL" as const,
}));

export const preparedNpcAssets = {
 pim: {
  id: "pim",
  name: "พิม",
  cast: "/images/npc/m9b/pim/cast.webp",
  setup: "/images/npc/m9b/pim/setup_upside_down.webp",
  capture: "/images/npc/m9b/pim/capture_peace.webp",
  result: "/images/npc/m9b/pim/result_photo.webp",
 },
 khao: { id: "khao", name: "ข้าว", cast: "/images/npc/m9b/khao/cast.webp" },
 note: { id: "note", name: "โน้ต", cast: "/images/npc/m9b/note/cast.webp" },
 ton: { id: "ton", name: "ต้น", cast: "/images/npc/m9b/ton/cast.webp" },
 mek: { id: "mek", name: "เมฆ", cast: "/images/npc/m9b/mek/cast.webp" },
 prae: { id: "prae", name: "แพร", cast: "/images/npc/m9b/prae/cast.webp" },
} as const;

export type PreparedAnimationName = "wave" | "walk" | "sing" | "dance";
export type PreparedAnimationFrame = {
 src: string;
 furMask: string;
 width: number;
 height: number;
 accessoryBoxes: Record<PreparedAccessoryName, AccessoryBox>;
 supportedAccessories: readonly PreparedAccessoryName[];
};

export const preparedAnimations: Record<PreparedAnimationName, {
 order: readonly number[];
 frameMs: number;
 reducedIndex: number;
 frames: readonly PreparedAnimationFrame[];
}> = {
 sing: { order: [0, 1, 2, 3], frameMs: 220, reducedIndex: 2, frames: preparedAnimData.sing as PreparedAnimationFrame[] },
 dance: { order: [0, 1, 2, 3], frameMs: 190, reducedIndex: 0, frames: preparedAnimData.dance as PreparedAnimationFrame[] },
 wave: { order: [0, 1, 2, 3, 2, 3, 1], frameMs: 180, reducedIndex: 2, frames: preparedAnimData.wave as PreparedAnimationFrame[] },
 walk: { order: [0, 1, 2, 3], frameMs: 185, reducedIndex: 0, frames: preparedAnimData.walk as PreparedAnimationFrame[] },
};

export function resolvePreparedPose(config:AvatarConfig, pose:string) {
 const authoredPose = config.outfit === "casual" && pose === "stand" && config.expression === "smile"
  ? "stand_smile"
  : config.outfit === "casual" && pose === "stand" && config.expression === "fun"
   ? "stand_excited"
   : config.outfit === "glam" && pose === "mic_cheer" && config.expression === "fun"
    ? "mic_cheer_fun"
    : pose;
 const asset=preparedPoseAssets.find(item=>item.outfit===config.outfit && item.pose===authoredPose) ?? null;
 if(!asset) return {status:"MISSING" as const,asset:null,reason:"ภาพท่านี้ยังไม่มีสำหรับชุดที่เลือก · ตัวเลือกของคุณยังคงเดิม"};
 if(asset.source === "m9b-prep-v3-unverified-mask" && config.fur !== "light") return {status:"MISSING" as const,asset:null,reason:"ภาพท่านี้ยังไม่รองรับสีขนที่เลือก"};
 if(config.expression!=="blank" && authoredPose === pose && !asset.faceBox) return {status:"MISSING" as const,asset:null,reason:"ภาพสีหน้าเพิ่มเติมสำหรับท่านี้ยังไม่มี · ตัวเลือกของคุณยังคงเดิม"};
 if(config.accessory!=="none" && !asset.supportedAccessories.includes(config.accessory)) return {status:"MISSING" as const,asset:null,reason:"เครื่องประดับนี้ซ้อนทับชุดหรือพร็อพในท่านี้ · ตัวเลือกของคุณยังคงเดิม"};
 return {status:"EXPERIMENTAL" as const,asset};
}

export function resolvePreparedAnimation(config:AvatarConfig, animation:PreparedAnimationName) {
 const clip=preparedAnimations[animation];
 if(config.outfit!=="casual" || config.expression!=="blank") return {status:"MISSING" as const,clip:null,reason:"คลิปเคลื่อนไหวนี้ยังไม่รองรับชุดหรือสีหน้าที่เลือก · ตัวเลือกของคุณยังคงเดิม"};
 if(config.accessory!=="none" && !clip.frames.every(frame=>frame.supportedAccessories.includes(config.accessory as PreparedAccessoryName))) return {status:"MISSING" as const,clip:null,reason:"คลิปเคลื่อนไหวนี้ยังไม่รองรับเครื่องประดับที่เลือก · ตัวเลือกของคุณยังคงเดิม"};
 return {status:"EXPERIMENTAL" as const,clip};
}
