import Image from "next/image";

export type NpcId =
  | "pim"
  | "khao"
  | "note"
  | "ton"
  | "mek"
  | "prae"
  | "friendA"
  | "friendB"
  | "friendC"
  | "emcee"
  | "treasurer"
  | "player";

export type NpcMood = "idle" | "talk" | "cheer" | "smile";

type NpcPalette = {
  bg: string;
  hair: string;
  skin: string;
  shirt: string;
  accent: string;
  glasses?: boolean;
  beret?: boolean;
  headphones?: boolean;
  label: string;
};

const palettes: Record<NpcId, NpcPalette> = {
  pim: { bg: "#5a467c", hair: "#322347", skin: "#f9dec8", shirt: "#8272b3", accent: "#f4ca83", beret: true, label: "พิม" },
  khao: { bg: "#6c4868", hair: "#3d2738", skin: "#fae2cc", shirt: "#e6b89c", accent: "#fff0d9", label: "ข้าว" },
  note: { bg: "#49436d", hair: "#27223e", skin: "#f5d7be", shirt: "#6b5ca5", accent: "#f4ca83", headphones: true, label: "โน้ต" },
  ton: { bg: "#384664", hair: "#262338", skin: "#f4d3b8", shirt: "#354562", accent: "#f4ca83", label: "ต้น" },
  mek: { bg: "#4d4c73", hair: "#2f2c4a", skin: "#fae2cc", shirt: "#7f72a8", accent: "#fff0d9", glasses: true, label: "เมฆ" },
  prae: { bg: "#644478", hair: "#3b2349", skin: "#fbe3ce", shirt: "#9d7ec4", accent: "#f4ca83", label: "แพร" },
  friendA: { bg: "#54477d", hair: "#2b2242", skin: "#f7dac2", shirt: "#7665ab", accent: "#f4ca83", label: "เพื่อน A" },
  friendB: { bg: "#674a6b", hair: "#38243b", skin: "#fae2cc", shirt: "#9c749f", accent: "#f4ca83", label: "เพื่อน B" },
  friendC: { bg: "#454a73", hair: "#252642", skin: "#f4d6bc", shirt: "#646ea3", accent: "#fff0d9", glasses: true, label: "เพื่อน C" },
  emcee: { bg: "#5a4178", hair: "#241d38", skin: "#f7dac2", shirt: "#8a72b8", accent: "#f4ca83", label: "พิธีกร" },
  treasurer: { bg: "#3f436b", hair: "#222038", skin: "#f6d7bd", shirt: "#344263", accent: "#f4ca83", glasses: true, label: "เหรัญญิก" },
  player: { bg: "#765d85", hair: "#6b4f3f", skin: "#c99f87", shirt: "#bca9db", accent: "#f4ca83", label: "เรา" },
};

const ink = "#231e30";

export function speakerToNpcId(speaker?: string): NpcId {
  if (!speaker) return "friendA";
  if (speaker.includes("พิม")) return "pim";
  if (speaker.includes("ข้าว")) return "khao";
  if (speaker.includes("โน้ต")) return "note";
  if (speaker.includes("ต้น")) return "ton";
  if (speaker.includes("เมฆ")) return "mek";
  if (speaker.includes("แพร")) return "prae";
  if (speaker.includes("เพื่อน B")) return "friendB";
  if (speaker.includes("เพื่อน C")) return "friendC";
  if (speaker.includes("พิธีกร")) return "emcee";
  if (speaker.includes("เหรัญญิก")) return "treasurer";
  if (speaker === "เรา") return "player";
  return "friendA";
}

/** Compact illustrated speaker portrait for chat bubbles and dialogue headers. */
export function NpcAvatar({ id, size = 36 }: { id: NpcId; size?: number }) {
  const p = palettes[id];
  if (id === "friendA") return <Image unoptimized src="/images/npc/m22/friend-a-face.webp" alt="" width={size} height={size} className="npc-avatar-svg" style={{ borderRadius:"50%",background:p.bg,border:"2px solid #f4ca83" }} />;
  if (id === "player") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="npc-avatar-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill={p.bg} stroke="#f4ca83" strokeWidth="2.5" />
        <circle cx="19" cy="21" r="6" fill="#c99f87" stroke={ink} strokeWidth="2.2" />
        <circle cx="45" cy="21" r="6" fill="#c99f87" stroke={ink} strokeWidth="2.2" />
        <circle cx="32" cy="34" r="16" fill="#c99f87" stroke={ink} strokeWidth="2.4" />
        <ellipse cx="32" cy="38" rx="7" ry="5" fill="#f7cfc3" stroke={ink} strokeWidth="2" />
        <ellipse cx="32" cy="36" rx="3" ry="2" fill={ink} />
        <circle cx="25" cy="30" r="2.2" fill={ink} />
        <circle cx="39" cy="30" r="2.2" fill={ink} />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="npc-avatar-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={p.bg} stroke="#f4ca83" strokeWidth="2.5" />
      <path d="M14 58 Q18 44 32 44 Q46 44 50 58 Z" fill={p.shirt} stroke={ink} strokeWidth="2.2" />
      <circle cx="32" cy="29" r="13" fill={p.skin} stroke={ink} strokeWidth="2.2" />
      <path d="M19 27 Q22 13 32 14 Q42 13 45 27 Q39 20 32 21 Q25 20 19 27 Z" fill={p.hair} stroke={ink} strokeWidth="2" />
      {p.beret && <ellipse cx="34" cy="14" rx="13" ry="5" fill={p.accent} stroke={ink} strokeWidth="2" />}
      {p.headphones && (
        <g stroke={ink} strokeWidth="2">
          <path d="M18 28 A14 14 0 0 1 46 28" fill="none" stroke="#f4ca83" strokeWidth="3" />
          <rect x="15" y="24" width="5" height="10" rx="2" fill="#f4ca83" />
          <rect x="44" y="24" width="5" height="10" rx="2" fill="#f4ca83" />
        </g>
      )}
      <circle cx="27" cy="29" r="1.8" fill={ink} />
      <circle cx="37" cy="29" r="1.8" fill={ink} />
      {p.glasses && (
        <g fill="none" stroke={p.accent} strokeWidth="1.8">
          <circle cx="27" cy="29" r="4.2" />
          <circle cx="37" cy="29" r="4.2" />
          <path d="M31.2 29 H32.8" />
        </g>
      )}
      <path d="M28 35 Q32 38 36 35" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Independent, reusable 2D storybook NPC sprite in the warm purple-and-gold palette. */
export function NpcSprite({ id, mood = "idle" }: { id: NpcId; mood?: NpcMood }) {
  const p = palettes[id];
  const armMode = mood === "cheer" ? "raised" : mood === "talk" ? "gesture" : "relaxed";
  return (
    <div
      className="npc-sprite"
      data-npc-id={id}
      data-npc-mood={mood}
      data-npc-arm={armMode}
      data-npc-rim="true"
      aria-hidden="true"
    >
      <svg viewBox="0 0 280 410" className="npc-sprite-svg">
        {/* Floor contact shadow */}
        <ellipse cx="140" cy="390" rx="70" ry="12" fill="#171329" opacity=".52" />

        {/* Back hair silhouette for longer styles */}
        {(id === "pim" || id === "khao" || id === "prae" || id === "friendB") && (
          <path
            d={id === "khao"
              ? "M170 92 Q212 108 206 168 Q190 158 178 136 Z"
              : "M82 96 Q74 162 94 186 L186 186 Q206 162 198 96 Z"}
            fill={p.hair}
            stroke={ink}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        )}

        {/* Legs & shoes */}
        <path
          d="M110 272 L102 380 H126 L134 278 M170 272 L178 380 H154 L146 278"
          fill="#2c2648"
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <ellipse cx="112" cy="382" rx="18" ry="8" fill="#1d1833" stroke={ink} strokeWidth="3.5" />
        <ellipse cx="168" cy="382" rx="18" ry="8" fill="#1d1833" stroke={ink} strokeWidth="3.5" />

        {/* Torso & layered outfit */}
        <path
          d="M90 164 Q140 148 190 164 L182 276 Q140 288 98 276 Z"
          fill={p.shirt}
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Soft vertical shading & golden rim light */}
        <path
          d="M98 170 Q114 216 106 272 L98 272 Z"
          fill="#f4ca83"
          opacity=".22"
        />
        <path d="M120 158 L140 184 L160 158" fill="#fff0d9" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />

        {/* Left arm */}
        <path
          d="M92 168 Q68 206 72 246 Q82 252 94 244 L100 192"
          fill={p.shirt}
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <circle cx="80" cy="250" r="10.5" fill={p.skin} stroke={ink} strokeWidth="4" />

        {/* Right articulated arm by mood */}
        {armMode === "raised" ? (
          <g className="npc-arm-raised">
            <path
              d="M188 168 Q218 144 230 106 Q240 108 242 120 Q226 168 194 196 Z"
              fill={p.shirt}
              stroke={ink}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <circle cx="236" cy="106" r="11" fill={p.skin} stroke={ink} strokeWidth="4" />
            <polygon points="246,72 249,80 258,81 251,86 253,95 246,90 239,95 241,86 234,81 243,80" fill="#f4ca83" stroke={ink} strokeWidth="2.5" />
          </g>
        ) : armMode === "gesture" ? (
          <g className="npc-arm-gesture">
            <path
              d="M188 168 Q216 196 226 176 Q234 182 232 194 Q212 224 186 198 Z"
              fill={p.shirt}
              stroke={ink}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <circle cx="230" cy="180" r="10.5" fill={p.skin} stroke={ink} strokeWidth="4" />
          </g>
        ) : (
          <g>
            <path
              d="M188 168 Q212 206 208 246 Q198 252 186 244 L180 192"
              fill={p.shirt}
              stroke={ink}
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <circle cx="200" cy="250" r="10.5" fill={p.skin} stroke={ink} strokeWidth="4" />
          </g>
        )}

        {/* Character props */}
        {id === "pim" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="122" y="198" width="36" height="25" rx="5" fill="#292543" />
            <circle cx="140" cy="210" r="7.5" fill="#f4ca83" />
          </g>
        )}
        {id === "khao" && (
          <g stroke={ink} strokeWidth="3.5">
            <ellipse cx="188" cy="236" rx="24" ry="9" fill="#fff0d9" />
            <path d="M179 233 L188 216 L197 233 Z" fill="#f4ca83" />
          </g>
        )}
        {id === "note" && (
          <g stroke={ink} strokeWidth="3.5">
            <line x1="200" y1="204" x2="200" y2="238" stroke="#f4ca83" strokeWidth="4.5" />
            <circle cx="200" cy="198" r="9" fill="#f4ca83" />
          </g>
        )}
        {id === "ton" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="74" y="204" width="13" height="36" rx="4" fill="#fff0d9" transform="rotate(-14 80 222)" />
            <circle cx="154" cy="190" r="5.5" fill="#f4ca83" />
          </g>
        )}
        {id === "mek" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="176" y="220" width="20" height="22" rx="4" fill="#fff0d9" />
            <path d="M182 212 Q186 204 183 198" fill="none" stroke="#f4ca83" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {(id === "prae" || id === "emcee" || id === "friendA") && (
          <polygon points="160,180 163,187 171,188 165,193 167,200 160,196 153,200 155,193 149,188 157,187" fill="#f4ca83" stroke={ink} strokeWidth="2.5" />
        )}
        {id === "treasurer" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="170" y="214" width="26" height="32" rx="4" fill="#292543" />
            <rect x="175" y="220" width="16" height="7" fill="#fff0d9" />
          </g>
        )}

        {/* Neck & Sculpted Storybook Head */}
        <rect x="131" y="140" width="18" height="22" rx="6" fill={p.skin} stroke={ink} strokeWidth="3.5" />
        <path
          d="M94 100 Q94 52 140 52 Q186 52 186 100 Q186 144 140 148 Q94 144 94 100 Z"
          fill={p.skin}
          stroke={ink}
          strokeWidth="4.5"
        />
        {/* Hair & rim highlight */}
        <path
          d="M90 102 Q90 44 140 44 Q190 44 190 102 Q170 72 140 76 Q110 72 90 102 Z"
          fill={p.hair}
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path d="M108 58 Q140 50 172 60" fill="none" stroke="#f4ca83" strokeWidth="3" opacity=".45" strokeLinecap="round" />
        {p.beret && <ellipse cx="146" cy="48" rx="40" ry="13" fill={p.accent} stroke={ink} strokeWidth="4" />}
        {p.headphones && (
          <g>
            <path d="M88 100 A52 52 0 0 1 192 100" fill="none" stroke="#f4ca83" strokeWidth="7" />
            <rect x="82" y="88" width="13" height="28" rx="5" fill="#f4ca83" stroke={ink} strokeWidth="3.5" />
            <rect x="185" y="88" width="13" height="28" rx="5" fill="#f4ca83" stroke={ink} strokeWidth="3.5" />
          </g>
        )}

        {/* Expressive Eyes, Brows & Smile */}
        <path d="M113 92 Q122 87 130 92 M150 92 Q158 87 167 92" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <g className="npc-eyes" data-rig-part="eyes">
          <ellipse cx="122" cy="105" rx="5.2" ry="6.2" fill={ink} />
          <ellipse cx="158" cy="105" rx="5.2" ry="6.2" fill={ink} />
          <circle cx="120" cy="102.5" r="2" fill="#fff4e3" />
          <circle cx="156" cy="102.5" r="2" fill="#fff4e3" />
        </g>
        <ellipse cx="110" cy="117" rx="7" ry="3.5" fill="#f09a9b" opacity=".55" />
        <ellipse cx="170" cy="117" rx="7" ry="3.5" fill="#f09a9b" opacity=".55" />
        {p.glasses && (
          <g fill="none" stroke="#f4ca83" strokeWidth="3.2">
            <circle cx="122" cy="105" r="12" />
            <circle cx="158" cy="105" r="12" />
            <path d="M134 105 H146" />
          </g>
        )}
        {mood === "cheer" || mood === "talk" ? (
          <path d="M128 124 Q140 138 152 124 Z" fill="#e27d88" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
        ) : (
          <path d="M129 125 Q140 133 151 125" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
