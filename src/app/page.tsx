import Link from "next/link";
import { PromScene } from "@/components/prom-scene";
import { getPreviewPath } from "@/features/story/navigation";
export default function InvitationPage() {
  return <PromScene><section className="title-content">
    <p className="eyebrow">ENGR66 OFFICIAL (มั้ง) ขอนำเสนอ</p><p className="kicker">✧ ค่ำคืนของพวกเรา ✧</p>
    <h1><span className="logo-en">ENGR66:</span> <span className="logo-th">คืนนี้มีเรื่อง</span></h1><div className="divider" aria-hidden="true">✦ ─────── ✦ ─────── ✦</div>
    <p className="intro">คำเชิญปริศนาหลุดมาจากกรุ๊ปแชต<br />คืนนี้... เรื่องราวของพวกเรากำลังจะเริ่มขึ้น</p>
    <Link className="ticket" href={getPreviewPath()}><span>ADMIT ONE · ENGR66</span><strong>เปิดซองคำเชิญ</strong><small>แตะเพื่อเริ่มเรื่องราว →</small></Link>
    <Link className="skip-opening" href="/start">ข้ามบทนำ ไปออกแบบงานเลย</Link>
    {process.env.NEXT_PUBLIC_EN66_DEMO_MODE === "1" && <p className="notice">เวอร์ชันทดสอบสำหรับเพื่อน · ใช้ข้อมูลสมมติ · ไม่บันทึกคำตอบ</p>}
  </section></PromScene>;
}
