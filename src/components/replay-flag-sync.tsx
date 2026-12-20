"use client";
import { useEffect } from "react";

export const LOCAL_REPLAY_KEY = "en66_local_replay";

export function ReplayFlagSync({ active }: { active: boolean }) {
  useEffect(() => {
    try {
      if (active) sessionStorage.setItem(LOCAL_REPLAY_KEY, "1");
      else sessionStorage.removeItem(LOCAL_REPLAY_KEY);
    } catch {
      /* ignore storage restrictions */
    }
  }, [active]);
  return null;
}
