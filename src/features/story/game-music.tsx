"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createGameSoundtrack, genrePreviewTrack } from "./game-soundtrack";
import "./game-music.css";

type Track = ReturnType<typeof genrePreviewTrack> | null;
type MusicControl = {
  enabled: boolean;
  activate: (track: Track) => () => void;
  toggle: () => void;
};

const GameMusicContext = createContext<MusicControl | null>(null);
const ambient = genrePreviewTrack();

export function GameMusicProvider({ children }: { children: ReactNode }) {
  // Default ON: browsers require a user gesture to resume AudioContext, so we unlock automatically on first tap/key.
  const [enabled, setEnabled] = useState(true);
  const music = useRef<ReturnType<typeof createGameSoundtrack> | null>(null);
  const active = useRef<{ track: Track } | null>(null);
  const requested = useRef(true);
  const ready = useRef(false);
  const attempt = useRef(0);

  const tryStart = useCallback(() => {
    if (!requested.current || ready.current) return;
    const id = ++attempt.current;
    music.current ??= createGameSoundtrack();
    void music.current
      .unlock()
      .then(() => {
        if (attempt.current !== id || !requested.current) return;
        ready.current = true;
        setEnabled(true);
        if (active.current) music.current?.play(active.current.track);
      })
      .catch(() => {
        // Browser may still block autoplay until an explicit user gesture; keep requested=true so next tap retries.
      });
  }, []);

  const activate = useCallback(
    (track: Track) => {
      const control = { track };
      active.current = control;
      if (requested.current && ready.current) {
        music.current?.play(track);
      } else if (requested.current) {
        tryStart();
      }
      return () => {
        if (active.current === control) active.current = null;
        // A new game header can take over in the same commit without restarting music.
        queueMicrotask(() => {
          if (!active.current) music.current?.stop();
        });
      };
    },
    [tryStart],
  );

  useEffect(() => {
    const onGesture = () => {
      if (requested.current && !ready.current) tryStart();
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      attempt.current += 1;
      music.current?.dispose();
      music.current = null;
      ready.current = false;
    };
  }, [tryStart]);

  function toggle() {
    const id = ++attempt.current;
    if (requested.current) {
      requested.current = false;
      setEnabled(false);
      music.current?.stop();
      return;
    }

    requested.current = true;
    music.current ??= createGameSoundtrack();
    void music.current
      .unlock()
      .then(() => {
        if (attempt.current !== id) return;
        ready.current = true;
        setEnabled(true);
        if (active.current) music.current?.play(active.current.track);
      })
      .catch(() => {
        if (attempt.current !== id) return;
        requested.current = false;
        ready.current = false;
        setEnabled(false);
      });
  }

  return <GameMusicContext.Provider value={{ enabled, activate, toggle }}>{children}</GameMusicContext.Provider>;
}

export function GameMusicToggle({ track = ambient }: { track?: Track }) {
  const music = useContext(GameMusicContext);
  const activate = music?.activate;
  useEffect(() => activate?.(track), [activate, track]);
  if (!music) return null;

  return (
    <button
      type="button"
      className="game-music-toggle"
      aria-label="เพลงประกอบ"
      aria-pressed={music.enabled}
      title={music.enabled ? "ปิดเพลงประกอบ" : "เปิดเพลงประกอบ"}
      onClick={music.toggle}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        {music.enabled
          ? <path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />
          : <path d="m16 10 5 5m0-5-5 5" />}
      </svg>
    </button>
  );
}
