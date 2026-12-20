export type Beat = { kind: "narration" | "dialogue" | "thought" | "chat" | "action" | "choice" | "reaction" | "end"; text: string; speaker?: string; options?: string[]; responses?: string[] };
type Scene = { title: string; image: string; beats: Beat[] };
const d = (text: string): Beat => ({ kind: "dialogue", speaker: "เรา", text });
const chat = (speaker: string, text: string): Beat => ({ kind: "chat", speaker, text });
export const scenes: Scene[] = [
  { title: "โปรเจกต์รอบสุดท้าย · 23:58", image: "desk", beats: [
    { kind: "narration", text: "หลังผ่านการสอบและการแก้โปรเจกต์ที่เหมือนไม่มีวันจบ คืนนี้เหลืออีกแค่การส่งครั้งสุดท้าย" }, d("แก้รอบสุดท้ายแล้วจริง ๆ นะ..."),
    { kind: "action", text: "ส่ง Final_Project_FINAL_จริงๆ_v19.zip" },
    { kind: "narration", text: "อัปโหลดสำเร็จ · 23:59" }, d("ทันด้วย..."), d("เดี๋ยวนะ ส่งไฟล์ถูกหรือเปล่า"),
  ] },
  { title: "คืนแรกที่ไม่มีเดดไลน์", image: "bed", beats: [
    { kind: "narration", text: "และแล้ว คืนแรกที่ไม่มี Deadline รออยู่ในวันพรุ่งนี้ก็มาถึง" }, d("ในที่สุดก็ได้นอน..."),
    { kind: "thought", text: "แล้วหลังจากนี้จะทำอะไรดีนะ" }, { kind: "thought", text: "ปกติมีแต่คนทักมาถามว่างานเสร็จยัง" }, d("นอนไม่หลับเฉย"),
    { kind: "choice", text: "จะทำอะไรดี", options: ["นอนต่อ เดี๋ยวก็หลับเอง", "หยิบโทรศัพท์มาไถเล่น", "เปิดแชทไปกวนเพื่อน"], responses: ["พลิกตัวไปอีกด้าน... ก็ยังตาสว่าง", "ไถไปสามโพสต์ เจอแต่มีมส่งงาน", "พิมพ์ว่า ‘นอนยัง’ แล้วลบทิ้ง กลัวเพื่อนนอนแล้ว"] },
    { kind: "reaction", text: "" },
  ] },
  { title: "ENGR66 · 00:07", image: "phone", beats: [
    { kind: "action", text: "เปิดแจ้งเตือน ENGR66" },
    chat("เพื่อน A", "ทุกคนนนนนน"), chat("เพื่อน B", "โอ้โห กลุ่มนี้ยังมีคนอยู่ด้วยเหรอ 555"), chat("เพื่อน A", "อยู่สิ แค่อยู่กันเงียบ ๆ"), chat("เพื่อน A", "เราว่าจะชวนจัดงานรวมรุ่นอะ"), chat("เพื่อน C", "เมื่อไหร่ ที่ไหน มีรายละเอียดรึยัง"), chat("เหรัญญิก", "ขอถามก่อนเลยนะ งบเท่าไหร่"), chat("เพื่อน A", "ใจเย็นนน ยังไม่ได้คิดอะไรเลย"), chat("เรา", "เดี๋ยวนะ กลุ่มนี้กลุ่มอะไร"), chat("เพื่อน A", "อ้าว แกยังอยู่ปีนี้เหรอ"),
    d("ห๊ะ?"), d("ปีนี้คือปีไหนของแก"), chat("เพื่อน A", "เอาไว้เล่าให้ฟังนะ"), chat("เพื่อน A", "พวกเรากำลังจะจัดงานรวมรุ่น"), chat("เพื่อน C", "แต่ยังตกลงอะไรกันไม่ได้เลยสักอย่าง"), chat("เหรัญญิก", "โดยเฉพาะเรื่องเงิน"), chat("เพื่อน A", "เลยอยากให้แกมาช่วยออกแบบงานหน่อย"),
  ] },
  { title: "คำเชิญปริศนา", image: "phone", beats: [
    { kind: "action", text: "เปิดไฟล์แนบคำเชิญ" },
    { kind: "narration", text: "ENGR66: คืนนี้มีเรื่อง\nวันจัดงาน: ยังไม่รู้\nสถานที่: ยังไม่รู้\nศิลปิน: ยังเถียงกันอยู่\nค่าบัตร: เหรัญญิกกำลังคำนวณ\nคนที่จะช่วยตัดสินใจ: คุณ" },
    chat("เรา", "สรุปคือยังไม่มีอะไรเลยใช่มั้ย"), chat("เพื่อน A", "มีชื่อกลุ่มแล้วไง"), chat("เรา", "..."),
  ] },
  { title: "คืนนี้มีเรื่อง", image: "phone", beats: [
    { kind: "narration", text: "ถ้าคุณสามารถออกแบบงานรวมรุ่นในฝันของตัวเองได้... คุณอยากให้คืนนั้นเป็นแบบไหน?" },
    { kind: "choice", text: "ตอบกลับ", options: ["ได้เลย อยากลองออกแบบ", "ขอดูก่อนว่าต้องจ่ายเท่าไหร่", "ขอดูก่อน ยังไม่แน่ใจว่าจะไป"], responses: ["ดีมาก! งั้นมาออกแบบงานกัน", "ยังไม่รู้เลย นี่แหละเหตุผลที่ต้องถามแก", "ใจเย็น ยังไม่ได้ให้มางานจริง ให้มาลองออกแบบก่อน"] },
    { kind: "reaction", speaker: "เพื่อน A", text: "" },
  ] },
  { title: "การผจญภัยกำลังเริ่ม", image: "phone", beats: [{ kind: "end", text: "ขั้นตอนลงทะเบียนจะมาในอนาคต ตอนนี้ยังไม่มีการเก็บข้อมูลส่วนบุคคล" }] },
];
export type State = { scene: number; beat: number; response: string };
export type Event = { type: "next" | "skip" | "skip-chat" | "activate" } | { type: "choose"; choice: number };
export const initialState: State = { scene: 0, beat: 0, response: "" };
export function currentBeat(state: State): Beat { return scenes[state.scene].beats[state.beat]; }
export function transition(state: State, event: Event): State {
  if (event.type === "skip" || event.type === "skip-chat") {
    let cursor = state;
    while (true) {
      const current = currentBeat(cursor);
      if (current.kind === "action" || current.kind === "choice" || current.kind === "end") return cursor;
      if (event.type === "skip-chat" && current.kind !== "chat") return cursor;
      const next = cursor.beat + 1 < scenes[cursor.scene].beats.length ? { ...cursor, beat: cursor.beat + 1 } : { scene: Math.min(cursor.scene + 1, scenes.length - 1), beat: 0, response: "" };
      if (event.type === "skip" && next.scene !== state.scene) return next;
      cursor = next;
    }
  }
  const beat = currentBeat(state);
  if (beat.kind === "end") return state;
  if (beat.kind === "choice") {
    if (event.type !== "choose" || !beat.responses?.[event.choice]) return state;
    return { ...state, beat: state.beat + 1, response: beat.responses[event.choice] };
  }
  if (beat.kind === "action" && event.type !== "activate") return state;
  if (beat.kind !== "action" && event.type !== "next") return state;
  if (state.beat + 1 < scenes[state.scene].beats.length) return { ...state, beat: state.beat + 1 };
  return { scene: Math.min(state.scene + 1, scenes.length - 1), beat: 0, response: "" };
}
