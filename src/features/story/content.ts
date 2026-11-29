export type StoryQuestion = { id: number; act: number; prompt: string; rule?: string };
/** Content only: this is not a form or a persistence contract in Phase 0. */
export const coreQuestions: StoryQuestion[] = [
  { id: 1, act: 1, prompt: "ปฏิกิริยาแรกต่อคำเชิญ" }, { id: 2, act: 1, prompt: "ช่วงเวลาที่อยากจัดหลังสอบ/โปรเจกต์" },
  { id: 3, act: 2, prompt: "สถานที่ที่ชอบ" }, { id: 4, act: 2, prompt: "ทำเลและการเดินทางที่สะดวก" },
  { id: 5, act: 3, prompt: "ธีมชุด" }, { id: 6, act: 4, prompt: "กิจกรรมแรกเมื่อมาถึง" },
  { id: 7, act: 5, prompt: "รูปแบบอาหาร" }, { id: 8, act: 5, prompt: "เครื่องดื่ม" },
  { id: 9, act: 6, prompt: "แนวดนตรี", rule: "เลือกได้สูงสุด 3" }, { id: 10, act: 6, prompt: "เรียงศิลปินในฝัน", rule: "ไม่บังคับ สูงสุด 3" },
  { id: 11, act: 6, prompt: "รูปแบบคอนเสิร์ต" }, { id: 12, act: 7, prompt: "ใช้ตั๋วพลังงาน 3 ใบกับกิจกรรม" },
  { id: 13, act: 9, prompt: "งบที่สบายใจ" }, { id: 14, act: 9, prompt: "งบสูงสุด" },
  { id: 15, act: 9, prompt: "ฟีเจอร์ที่ยอมตัดได้" }, { id: 16, act: 9, prompt: "ยอมจ่ายเพิ่มเพื่อศิลปินที่ชอบ" },
  { id: 17, act: 11, prompt: "ความตั้งใจเข้าร่วมแบบมีเงื่อนไข", rule: "ไม่ใช่การจอง" }, { id: 18, act: 11, prompt: "ปัจจัยที่มีผลต่อการมา", rule: "เลือกได้สูงสุด 3" },
];
