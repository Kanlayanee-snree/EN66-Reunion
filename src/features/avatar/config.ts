export const avatarLayers = ["base", "eyes", "mouth", "accessory"] as const;
export type AvatarLayer = (typeof avatarLayers)[number];
export const furOptions = [{id:"light",label:"น้ำตาลอ่อน"},{id:"cream",label:"ครีม"},{id:"dark",label:"น้ำตาลเข้ม"},{id:"gray",label:"เทา"}] as const;
export const outfitOptions = [{id:"casual",label:"เสื้อยืด",reaction:"เน้นสบาย ไม่เน้นสังคม"},{id:"formal",label:"ชุดสูท",reaction:"วันนี้ดูมีอนาคตขึ้นมาหน่อย"},{id:"gown",label:"ชุดราตรี",reaction:"งานรวมรุ่นหรือประกาศรางวัลอะ"},{id:"handsome",label:"ชุดสุดหล่อ",reaction:"คืนนี้ไม่ได้มาเล่น ๆ ครับ"},{id:"glam",label:"ชุดสุดสวย",reaction:"วันนี้ขอสวยไว้ก่อน เรื่องอื่นค่อยว่ากัน"}] as const;
export const expressionOptions = [{id:"blank",label:"เอ๋อ"},{id:"smile",label:"ยิ้ม"},{id:"fun",label:"สนุก"},{id:"sleepy",label:"ง่วง"}] as const;
export const accessoryOptions = [{id:"none",label:"ไม่มี"},{id:"glasses",label:"แว่นตา"},{id:"bow",label:"หูกระต่าย"},{id:"flower",label:"ดอกไม้"},{id:"crown",label:"มงกุฎ"}] as const;
export type AvatarConfig = { fur: typeof furOptions[number]["id"]; outfit: typeof outfitOptions[number]["id"]; expression: typeof expressionOptions[number]["id"]; accessory: typeof accessoryOptions[number]["id"] };
export const initialAvatar: AvatarConfig = { fur:"light", outfit:"casual", expression:"blank", accessory:"none" };
export function randomizeAvatar(random: () => number = Math.random): AvatarConfig {
  const pick = <T,>(items: readonly T[]) => items[Math.min(items.length - 1, Math.floor(random() * items.length))];
  return { fur:pick(furOptions).id, outfit:pick(outfitOptions).id, expression:pick(expressionOptions).id, accessory:pick(accessoryOptions).id };
}
