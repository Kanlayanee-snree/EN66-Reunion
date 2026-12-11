"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPacer, readingDelay, type Speed } from "./pacing";
import { PlaybackToggleButton, PreviousAnswerButton } from "./playback-controls";
import { SpeechBubble } from "./speech-bubble";
import { ThaiText } from "./thai-text";
import type { StoryBeat } from "./story-dialogue";

export type SpatialAnchor = "upper-left" | "upper-center" | "upper-right" | "mid-center";

const SCENE_ANCHORS: readonly SpatialAnchor[] = [
  "mid-center",   // 0: Bedroom thoughts centered in open space
  "mid-center",   // 1: Departure near twilight window
  "upper-right",  // 2: Entrance arrival near arch
  "mid-center",   // 3: Banquet food narration / dialogue
  "mid-center",   // 4: Festival hall overview
  "upper-center", // 5: Concert blackout dramatic reveal
  "mid-center",   // 6: Activities lounge
  "upper-right",  // 7: Treasurer desk
  "mid-center",   // 8: Animated Farewell montage
  "upper-center", // 9: Morning dream reveal + Dream Poster
];

export function sceneSpatialAnchor(scene: number): SpatialAnchor {
  return SCENE_ANCHORS[scene] ?? "mid-center";
}

export type StoryFrame = {
  kind: "narration" | "dialogue";
  beats: StoryBeat[];
};

/**
 * Separates narration frames from dialogue frames so narration and spoken character
 * dialogue never accumulate inside the same visible container. Consecutive dialogue
 * lines form a single conversation frame (revealed sequentially); narration beats
 * always occupy their own distinct centered narration frame.
 */
export function buildStoryFrames(beats: readonly StoryBeat[], isMontage = false): StoryFrame[] {
  if (beats.length === 0) return [];
  if (isMontage) {
    return beats.map((beat) => ({ kind: beat.kind, beats: [beat] }));
  }
  const frames: StoryFrame[] = [];
  for (const beat of beats) {
    const last = frames[frames.length - 1];
    if (beat.kind === "dialogue" && last && last.kind === "dialogue") {
      last.beats.push(beat);
    } else {
      frames.push({ kind: beat.kind, beats: [beat] });
    }
  }
  return frames;
}

export type CinematicBeatPlayerProps = {
  scene: number;
  title: string;
  clock?: string | null;
  beats: readonly StoryBeat[];
  paused: boolean;
  speed: Speed;
  onTogglePause: () => void;
  onComplete: () => void;
  onEditPrevious?: () => void;
  extraContent?: ReactNode;
  sceneTheme?: string;
  isMontage?: boolean;
  hideInlineControls?: boolean;
};

/**
 * Narrative Mode (M13.11):
 * - Separates Narration Frames (scene title + clock + centered borderless narration) from
 *   Dialogue Frames (shared SpeechBubble conversation without lingering narration).
 * - Uses the exact approved compact 3-slot horizontal control bar:
 *   left = icon-only left arrow (←), exact center = Pause/Play icon only, right = 'ต่อไป →'.
 */
export function CinematicBeatPlayer({
  scene,
  title,
  clock,
  beats,
  paused,
  speed,
  onTogglePause,
  onComplete,
  onEditPrevious,
  extraContent,
  sceneTheme,
  isMontage = false,
  hideInlineControls = false,
}: CinematicBeatPlayerProps) {
  const frames = useMemo(() => buildStoryFrames(beats, isMontage), [beats, isMontage]);
  const [beatIndex, setBeatIndex] = useState(0);
  const safeIndex = Math.min(beatIndex, Math.max(0, beats.length - 1));
  const activeBeat = beats[safeIndex] ?? { kind: "narration" as const, text: title };
  const anchor = sceneSpatialAnchor(scene);
  const playbackRef = useRef({ paused, speed });
  const completeRef = useRef(onComplete);
  const completedForScene = useRef<number | null>(null);

  useEffect(() => {
    playbackRef.current = { paused, speed };
  }, [paused, speed]);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  const prevScene = useRef(scene);
  useEffect(() => {
    if (prevScene.current !== scene) {
      prevScene.current = scene;
      completedForScene.current = null;
      setBeatIndex(0);
    }
  }, [scene]);

  const finishOnce = useCallback(() => {
    if (completedForScene.current === scene) return;
    completedForScene.current = scene;
    completeRef.current();
  }, [scene]);

  // Automatically reveal next beat/frame or advance to Question Mode using reading-length-aware timing
  const pacerRef = useRef<ReturnType<typeof createPacer> | null>(null);
  useEffect(() => {
    const pacer = createPacer(() => {
      if (safeIndex + 1 < beats.length) {
        setBeatIndex(safeIndex + 1);
      } else {
        finishOnce();
      }
    });
    pacerRef.current = pacer;
    const baseDelay = Math.max(1600, readingDelay(activeBeat.text, 1));
    pacer.schedule(baseDelay, playbackRef.current.speed);
    if (playbackRef.current.paused) pacer.pause();
    return () => {
      pacer.cancel();
      if (pacerRef.current === pacer) pacerRef.current = null;
    };
  }, [scene, safeIndex, beats.length, activeBeat.text, finishOnce]);

  useEffect(() => {
    const pacer = pacerRef.current;
    if (!pacer) return;
    pacer.pause();
    if (!paused) pacer.resume(speed);
  }, [paused, speed]);

  // Locate the active frame and how many beats inside that frame have been revealed so far
  let cursor = 0;
  let activeFrameIndex = 0;
  let visibleInFrame = 1;
  for (let i = 0; i < frames.length; i++) {
    const len = frames[i].beats.length;
    if (safeIndex < cursor + len) {
      activeFrameIndex = i;
      visibleInFrame = safeIndex - cursor + 1;
      break;
    }
    cursor += len;
  }
  const activeFrame = frames[activeFrameIndex] ?? { kind: "narration" as const, beats: [activeBeat] };
  const visibleBeats = activeFrame.beats.slice(0, visibleInFrame);

  return (
    <section
      className={`scene-narration cinematic-spatial-stage${isMontage ? " is-farewell-montage" : ""}`}
      data-presentation-mode="narrative"
      data-frame-kind={activeFrame.kind}
      data-scene-theme={sceneTheme}
      data-spatial-anchor={anchor}
      data-active-beat={safeIndex}
      data-beat-count={beats.length}
      aria-live="polite"
    >
      <div className="scene-copy cinematic-spatial-copy" tabIndex={0} role="region" aria-label="บทบรรยายฉาก">
        {activeFrame.kind === "narration" && (
          <header className="cinematic-scene-heading">
            {clock && <p className="dream-kicker">{clock}</p>}
            {(!clock || !clock.includes(title)) && <h1>{title}</h1>}
          </header>
        )}

        {extraContent && activeFrame.kind === "narration" && (
          <div className="cinematic-extra-content">{extraContent}</div>
        )}

        <div
          className={`cinematic-beat-group is-frame-${activeFrame.kind}`}
          onClick={() => {
            if (safeIndex + 1 < beats.length) setBeatIndex(safeIndex + 1);
          }}
        >
          {visibleBeats.map((beat, idx) => {
            const beatKey = `${scene}-${activeFrameIndex}-${idx}`;
            return (
              <div key={beatKey} className={`cinematic-beat-frame is-${beat.kind}`}>
                {beat.kind === "dialogue" && beat.speaker ? (
                  <SpeechBubble speaker={beat.speaker} text={beat.text} quoted />
                ) : (
                  <p className="spatial-narration-text narration-sentence"><ThaiText text={beat.text} /></p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {!hideInlineControls && (
        <div className="dream-playback narrative-control-bar" data-narrative-controls="true">
          <div className="narrative-control-slot is-left">
            {onEditPrevious && <PreviousAnswerButton onClick={onEditPrevious} />}
          </div>
          <div className="narrative-control-slot is-center">
            <PlaybackToggleButton paused={paused} onToggle={onTogglePause} />
          </div>
          <div className="narrative-control-slot is-right">
            <button type="button" className="narrative-compact-btn narrative-next-btn" onClick={finishOnce}>
              <span>ต่อไป</span> <span>→</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
