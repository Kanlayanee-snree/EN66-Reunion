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
  return (
    <div className="npc-sprite" data-npc-id={id} data-npc-mood={mood} aria-hidden="true">
      <svg viewBox="0 0 260 360" className="npc-sprite-svg">
        <ellipse cx="130" cy="342" rx="64" ry="11" fill="#171329" opacity=".5" />
        {/* Legs & shoes */}
        <path d="M100 245 L94 334 H116 L122 252 M160 245 L166 334 H144 L138 252" fill="#2d274a" stroke={ink} strokeWidth="4.5" strokeLinejoin="round" />
        <ellipse cx="102" cy="336" rx="16" ry="7" fill="#1f1a36" stroke={ink} strokeWidth="3.5" />
        <ellipse cx="158" cy="336" rx="16" ry="7" fill="#1f1a36" stroke={ink} strokeWidth="3.5" />
        {/* Torso & arms */}
        <path
          d="M84 148 Q130 134 176 148 L194 218 Q182 224 170 218 L166 250 Q130 260 94 250 L90 218 Q78 224 66 218 Z"
          fill={p.shirt}
          stroke={ink}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <circle cx="77" cy="222" r="10" fill={p.skin} stroke={ink} strokeWidth="4" />
        <circle cx="183" cy="222" r="10" fill={p.skin} stroke={ink} strokeWidth="4" />
        {/* Collar & character prop */}
        <path d="M112 142 L130 164 L148 142" fill="#fff0d9" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        {id === "pim" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="114" y="180" width="32" height="22" rx="4" fill="#292543" />
            <circle cx="130" cy="191" r="6.5" fill="#f4ca83" />
          </g>
        )}
        {id === "khao" && (
          <g stroke={ink} strokeWidth="3.5">
            <ellipse cx="178" cy="212" rx="22" ry="8" fill="#fff0d9" />
            <path d="M170 209 L178 195 L186 209 Z" fill="#f4ca83" />
          </g>
        )}
        {id === "note" && (
          <g stroke={ink} strokeWidth="3.5">
            <line x1="184" y1="184" x2="184" y2="216" stroke="#f4ca83" strokeWidth="4" />
            <circle cx="184" cy="180" r="8" fill="#f4ca83" />
          </g>
        )}
        {id === "ton" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="74" y="182" width="12" height="34" rx="4" fill="#fff0d9" transform="rotate(-14 80 198)" />
            <circle cx="144" cy="172" r="5" fill="#f4ca83" />
          </g>
        )}
        {id === "mek" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="168" y="200" width="18" height="20" rx="3" fill="#fff0d9" />
            <path d="M174 192 Q178 186 175 180" fill="none" stroke="#f4ca83" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {(id === "prae" || id === "emcee" || id === "friendA") && (
          <polygon points="150,164 153,171 160,172 155,176 156,183 150,179 144,183 145,176 140,172 147,171" fill="#f4ca83" stroke={ink} strokeWidth="2.5" />
        )}
        {id === "treasurer" && (
          <g stroke={ink} strokeWidth="3.5">
            <rect x="162" y="196" width="24" height="30" rx="4" fill="#292543" />
            <rect x="166" y="201" width="16" height="7" fill="#fff0d9" />
          </g>
        )}
        {/* Head */}
        <circle cx="130" cy="96" r="44" fill={p.skin} stroke={ink} strokeWidth="4.5" />
        <path d="M84 94 Q86 44 130 46 Q174 44 176 94 Q158 68 130 72 Q102 68 84 94 Z" fill={p.hair} stroke={ink} strokeWidth="4.5" strokeLinejoin="round" />
        {p.beret && <ellipse cx="136" cy="48" rx="38" ry="12" fill={p.accent} stroke={ink} strokeWidth="4" />}
        {p.headphones && (
          <g>
            <path d="M82 94 A48 48 0 0 1 178 94" fill="none" stroke="#f4ca83" strokeWidth="7" />
            <rect x="76" y="84" width="12" height="26" rx="5" fill="#f4ca83" stroke={ink} strokeWidth="3.5" />
            <rect x="172" y="84" width="12" height="26" rx="5" fill="#f4ca83" stroke={ink} strokeWidth="3.5" />
          </g>
        )}
        {/* Face */}
        <circle cx="114" cy="98" r="4.2" fill={ink} />
        <circle cx="146" cy="98" r="4.2" fill={ink} />
        <ellipse cx="105" cy="109" rx="6" ry="3.2" fill="#f09a9b" opacity=".55" />
        <ellipse cx="155" cy="109" rx="6" ry="3.2" fill="#f09a9b" opacity=".55" />
        {p.glasses && (
          <g fill="none" stroke="#f4ca83" strokeWidth="3.2">
            <circle cx="114" cy="98" r="11" />
            <circle cx="146" cy="98" r="11" />
            <path d="M125 98 H135" />
          </g>
        )}
        {mood === "cheer" || mood === "talk" ? (
          <path d="M119 115 Q130 128 141 115 Z" fill="#e27d88" stroke={ink} strokeWidth="3.2" strokeLinejoin="round" />
        ) : (
          <path d="M120 116 Q130 124 140 116" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
}
