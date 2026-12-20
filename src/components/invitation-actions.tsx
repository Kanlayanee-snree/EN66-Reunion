"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserDemoMode, localPlayer } from "@/features/registration/player-api";
import { LOCAL_REPLAY_KEY } from "@/components/replay-flag-sync";

type LandingStatus = "checking" | "new" | "in_progress" | "completed";

function markReplay() {
  try {
    sessionStorage.setItem(LOCAL_REPLAY_KEY, "1");
  } catch {
    /* ignore storage restrictions */
  }
}

function clearReplayFlag() {
  try {
    sessionStorage.removeItem(LOCAL_REPLAY_KEY);
  } catch {
    /* ignore storage restrictions */
  }
}

export function InvitationActions({ isReplay, previewPath }: { isReplay: boolean; previewPath: string }) {
  const [status, setStatus] = useState<LandingStatus>("checking");

  useEffect(() => {
    let active = true;
    if (isReplay || browserDemoMode) {
      if (isReplay) markReplay();
      void Promise.resolve().then(() => {
        if (active) setStatus("new");
      });
      return () => {
        active = false;
      };
    }

    clearReplayFlag();
    void localPlayer
      .session()
      .then((sess) => {
        if (!active) return;
        if (!sess || !sess.registered) {
          setStatus("new");
        } else if (sess.acceptedResult) {
          setStatus("completed");
        } else {
          setStatus("in_progress");
        }
      })
      .catch(() => {
        if (active) setStatus("new");
      });

    return () => {
      active = false;
    };
  }, [isReplay]);

  if (status === "checking") {
    return (
      <div className="invitation-loader" role="status" aria-label="กำลังโหลด">
        <span className="invitation-spinner" aria-hidden="true" />
      </div>
    );
  }

  if (status === "in_progress") {
    return (
      <>
        <Link className="ticket" href="/start" onClick={clearReplayFlag}>
          <span>ENGR66 · ยินดีต้อนรับกลับมา</span>
          <strong>เล่นต่อจากที่ค้างไว้</strong>
          <small>ต่อจากจุดเดิมและบันทึกข้อมูล →</small>
        </Link>
        <Link className="skip-opening" href={`${previewPath}?replay=1`} onClick={markReplay}>
          เริ่มเล่นใหม่ตั้งแต่ต้น (ไม่บันทึกทับข้อมูล)
        </Link>
      </>
    );
  }

  if (status === "completed") {
    return (
      <>
        <Link className="ticket" href="/start" onClick={clearReplayFlag}>
          <span>ENGR66 · เล่นจบรอบแรกแล้ว</span>
          <strong>ดูผลคาแรกเตอร์ของคุณ</strong>
          <small>ดูการ์ด ไพ่ดูดวง และ Lucky Draw →</small>
        </Link>
        <Link className="skip-opening" href={`${previewPath}?replay=1`} onClick={markReplay}>
          เริ่มเล่นใหม่ตั้งแต่ต้น (ไม่บันทึกทับข้อมูล)
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        className="ticket"
        href={isReplay ? `${previewPath}?replay=1` : previewPath}
        onClick={isReplay ? markReplay : clearReplayFlag}
      >
        <span>ADMIT ONE · ENGR66</span>
        <strong>เปิดซองคำเชิญ</strong>
        <small>แตะเพื่อเริ่มเรื่องราว →</small>
      </Link>
      <Link
        className="skip-opening"
        href={isReplay ? "/start?replay=1" : "/start"}
        onClick={isReplay ? markReplay : clearReplayFlag}
      >
        ข้ามบทนำ ไปออกแบบงานเลย
      </Link>
    </>
  );
}
