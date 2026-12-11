"use client";
import type { ReactNode } from "react";
import { NpcAvatar, speakerToNpcId, type NpcId } from "./npc-sprites";
import { ThaiText } from "./thai-text";

export type SpeechBubbleProps = {
  speaker: string;
  text: string;
  npcId?: NpcId;
  side?: "left" | "right";
  quoted?: boolean;
  variant?: "default" | "reaction";
  avatarOverride?: ReactNode;
  className?: string;
  role?: "status";
  ariaLive?: "polite";
};

/**
 * Shared M13.11 speech-bubble presentation across dressing room, cinematic dialogue,
 * pre-question prompts, food interactions, post-confirmation reactions, and farewell scenes.
 * Places the avatar beside the message group, aligns the speaker name above the bubble
 * on the same side as the text, and renders a lightweight bubble surface with a tail
 * pointing toward the speaker's avatar (no nested rectangular card wrapper).
 */
export function SpeechBubble({
  speaker,
  text,
  npcId,
  side,
  quoted = false,
  variant = "default",
  avatarOverride,
  className = "",
  role,
  ariaLive,
}: SpeechBubbleProps) {
  const resolvedSide = side ?? (speaker === "เรา" ? "right" : "left");
  const resolvedNpcId = npcId ?? speakerToNpcId(speaker);
  const displayText = quoted ? `“${text}”` : text;

  return (
    <div
      className={`speech-bubble-group is-${resolvedSide}${variant === "reaction" ? " is-reaction" : ""}${className ? ` ${className}` : ""}`}
      data-speech-bubble="true"
      data-speaker-side={resolvedSide}
      data-reaction-overlay={variant === "reaction" ? "true" : undefined}
      role={role}
      aria-live={ariaLive}
    >
      <div className="speech-bubble-avatar" aria-hidden="true">
        {avatarOverride ?? <NpcAvatar id={resolvedNpcId} size={46} />}
      </div>
      <div className="speech-bubble-body">
        <strong className="speech-bubble-speaker">{speaker}</strong>
        <div className="speech-bubble-surface">
          <span className="speech-bubble-tail" aria-hidden="true" />
          <p className="speech-bubble-text"><ThaiText text={displayText} /></p>
        </div>
      </div>
    </div>
  );
}
