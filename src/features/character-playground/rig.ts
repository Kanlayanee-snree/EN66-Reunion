/** Coordinate systems match the existing source artwork; no pose implies an authored rig. */
export const rigCoordinates = {
  bear: { viewBox: [1024, 1536] },
  npc: { viewBox: [280, 410], rightShoulder: [188, 170] },
} as const;
export const clipCatalog = [
  ["idle", "หายใจ"], ["blink", "กะพริบตา"], ["sit", "นั่ง"], ["type", "พิมพ์"],
  ["reach", "เอื้อมหยิบโทรศัพท์"], ["walk", "เดิน"], ["wave", "โบกมือ"], ["talk", "พูด"],
  ["eat", "กิน"], ["drink", "ดื่ม"], ["dance", "เต้น"], ["clap", "ปรบมือ"],
  ["ticket", "ถือตั๋ว"], ["photo", "ถ่ายรูป"],
] as const;
export type ClipId = typeof clipCatalog[number][0];
export type ActorKind = "bear" | "npc";
export function clipFor(actor: ActorKind, clip: ClipId) {
  return { available: actor === "npc" ? (clip === "wave" || clip === "blink") : (clip === "idle" || clip === "sit" || clip === "wave") };
}
