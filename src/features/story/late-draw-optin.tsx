"use client";
import { useEffect, useState } from "react";
import { browserDemoMode, localPlayer, PlayerApiError } from "../registration/player-api";
import { provisionalMajors } from "../registration/registration";

/**
 * Self-contained optional Lucky Draw opt-in card shown on the postgame screen ONLY
 * when connected to the database, draw is open, and this session has not registered yet.
 * Never modifies survey responses.
 */
export function LateLuckyDrawOptIn() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [major, setMajor] = useState<string>(provisionalMajors[0] ?? "");
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (browserDemoMode) return;
    let active = true;
    void localPlayer
      .session()
      .then((sess) => {
        if (!active || !sess) return;
        if (sess.registered && sess.drawAvailable !== false && !sess.participant?.luckyDraw) {
          setMajor(sess.participant?.major || provisionalMajors[0] || "");
          setVisible(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!visible) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await localPlayer.optInDraw({ name: name.trim(), major, digits: digits.trim() });
      setDone(true);
      setStatus("สมัครร่วม Lucky Draw เรียบร้อยแล้ว (ไม่กระทบคำตอบแบบสอบถามเดิม)");
    } catch (err) {
      if (err instanceof PlayerApiError && err.code === "already_registered") {
        setDone(true);
        setStatus("บัญชีนี้สมัคร Lucky Draw ไปแล้ว");
      } else if (err instanceof PlayerApiError && err.code === "duplicate_entry") {
        setStatus("สาขาและเลขท้าย 4 หลักนี้เคยลงทะเบียน Lucky Draw ไปแล้วค่ะ");
      } else if (err instanceof PlayerApiError && err.code === "draw_closed") {
        setStatus("ทะเบียนรางวัลปิดแล้ว");
      } else {
        setStatus("สมัครไม่สำเร็จ กรุณาตรวจสอบข้อมูลและลองอีกครั้ง");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="late-draw-optin" aria-label="สมัคร Lucky Draw เพิ่มเติม">
      {!open && !done ? (
        <button type="button" className="oracle-back-link" onClick={() => setOpen(true)}>
          ลืมติ๊ก Lucky Draw รอบแรก? กดสมัครเพิ่มตรงนี้
        </button>
      ) : done ? (
        <p className="dream-hint" role="status">{status}</p>
      ) : (
        <form onSubmit={(e) => void submit(e)} style={{ display: "grid", gap: "0.65rem", marginTop: "0.75rem", textAlign: "left" }}>
          <h3 style={{ margin: 0, fontSize: "1rem", color: "#f4ca83" }}>สมัคร Lucky Draw เพิ่มเติม</h3>
          <p className="dream-hint" style={{ margin: 0 }}>
            บันทึกเฉพาะชื่อ สาขา และเลขท้าย 4 หลัก แยกจากคำตอบแบบสอบถามเดิม (จำกัด 1 สิทธิ์ต่อ 1 คน)
          </p>
          <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.88rem" }}>
            ชื่อเล่น / ชื่อที่ใช้ติดต่อ
            <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.88rem" }}>
            สาขาวิศวกรรม
            <select value={major} onChange={(e) => setMajor(e.target.value)}>
              {provisionalMajors.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
          <label style={{ display: "grid", gap: "0.25rem", fontSize: "0.88rem" }}>
            เลขท้ายรหัสนักศึกษา 4 หลัก
            <input
              required
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              value={digits}
              onChange={(e) => setDigits(e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </label>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <button type="submit" className="dream-next" disabled={busy || !name.trim() || digits.length !== 4}>
              {busy ? "กำลังบันทึก..." : "ยืนยันสมัคร Lucky Draw"}
            </button>
            <button type="button" className="oracle-back-link" onClick={() => setOpen(false)}>
              ยกเลิก
            </button>
          </div>
          {status && <p className="dream-hint" role="status" style={{ margin: 0 }}>{status}</p>}
        </form>
      )}
    </section>
  );
}
