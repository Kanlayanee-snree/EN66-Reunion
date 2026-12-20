export type OpeningScene = {
  id: string;
  title: string;
  lines: { speaker: string; text: string }[];
};

/** Fictional opening content; no answers or personal data are collected. */
export const openingScenes: OpeningScene[] = [
  { id: "deadline", title: "หลังส่งโปรเจกต์", lines: [
    { speaker: "เรา", text: "ส่งโปรเจกต์แล้ว... หรือส่งไฟล์ผิดนะ" },
    { speaker: "เรา", text: "ช่างมันก่อน สมองขอรีสตาร์ตห้านาที" },
  ] },
  { id: "message", title: "ข้อความจากอนาคต", lines: [
    { speaker: "ระบบ", text: "ติ๊ง! กรุ๊ป ENGR66 มีข้อความใหม่... จากอนาคต?" },
    { speaker: "ENGR66 Official (มั้ง)", text: "ทุกคนพร้อมสำหรับคืนรวมรุ่นในจินตนาการหรือยัง" },
    { speaker: "เรา", text: "เดี๋ยวนะ มือถือเราข้ามเวลาได้ตั้งแต่เมื่อไหร่" },
  ] },
  { id: "invitation", title: "ซองปริศนา", lines: [
    { speaker: "ENGR66 Official (มั้ง)", text: "ขอเชิญมาสร้างงานในฝันด้วยกัน เรื่องจริงหรือเปล่า... ต้องรอดู" },
    { speaker: "เรา", text: "ถ้าไม่มีเดดไลน์เพิ่ม ก็น่าสนใจนะ" },
  ] },
  { id: "registration-boundary", title: "การผจญภัยกำลังเริ่ม", lines: [
    { speaker: "ระบบ", text: "ขั้นตอนลงทะเบียนจะมาในอนาคต ตอนนี้ยังไม่มีการเก็บข้อมูลส่วนบุคคล" },
  ] },
];

export type OpeningPosition = { scene: number; line: number };
export function advanceOpening(position: OpeningPosition): OpeningPosition {
  const scene = openingScenes[position.scene];
  if (position.line + 1 < scene.lines.length) return { ...position, line: position.line + 1 };
  if (position.scene + 1 < openingScenes.length) return { scene: position.scene + 1, line: 0 };
  return position;
}
