import type { DreamState } from "./dream";
import type { PersonaId, PersonaScore } from "./persona-catalog";

export const SCORING_V2_VERSION = "v2.0" as const;

export type EvidenceGroupId =
  | "personalityAnswers"
  | "selectedActivities"
  | "zoneActions"
  | "encountersAndRelationship";

export type ScoringGroupConfig = {
  readonly weight: number;
  readonly minDenominator: number;
};

/** Centralized, versioned scoring configuration (no magic numbers scattered across UI/story code). */
export const SCORING_V2_CONFIG = {
  version: SCORING_V2_VERSION,
  primaryWeight: 2,
  secondaryWeight: 1,
  groups: {
    personalityAnswers: { weight: 0.4, minDenominator: 6 },
    selectedActivities: { weight: 0.2, minDenominator: 4 },
    zoneActions: { weight: 0.2, minDenominator: 4 },
    encountersAndRelationship: { weight: 0.2, minDenominator: 4 },
  } as const satisfies Record<EvidenceGroupId, ScoringGroupConfig>,
  wildcard: {
    minActivePersonas: 5,
    minActiveGroups: 3,
    minDistinctEvidence: 6,
    /** 4th-ranked non-wildcard persona must be at least 82% of the leader's score to indicate true balance. */
    balanceRatioMin: 0.82,
    /** Modest uplift above a genuinely flat top-4 spread (replaces V1's unconditional max+1 override). */
    upliftFactor: 1.05,
  },
} as const;

type NonWildcardId = Exclude<PersonaId, "wildcard">;
type Contribution = { primary: NonWildcardId; secondary?: NonWildcardId };

/**
 * Group 1 (40%): Personality-relevant behavioral answers.
 * Strictly excludes logistical/financial questions (period, days, venue, area, transport,
 * transport_needs, theme, dress, food, drinks, catering, genres, artists, budget_*,
 * extras, priorities, artist_premium, attendance, conditions, suggestions).
 */
export const PERSONALITY_ANSWER_MATRIX: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  partner: {
    เพื่อนเก่า: { primary: "friendship", secondary: "sentimental" },
    เพื่อนใหม่: { primary: "social", secondary: "adventure" },
    คนพิเศษในจินตนาการ: { primary: "romance", secondary: "sentimental" },
    สุ่มคู่: { primary: "adventure", secondary: "social" },
    "ขอเชียร์อยู่ข้าง ๆ": { primary: "chill", secondary: "friendship" },
  },
  closing: {
    ถ่ายภาพหมู่: { primary: "sentimental", secondary: "creativity" },
    ร้องเพลงด้วยกัน: { primary: "music", secondary: "friendship" },
    ฉายอวตารรวมในจินตนาการ: { primary: "creativity", secondary: "social" },
    เต้นเพลงสุดท้าย: { primary: "adventure", secondary: "music" },
    พักคุยกัน: { primary: "chill", secondary: "friendship" },
  },
  performance: {
    ศิลปินที่มีชื่อเสียง: { primary: "music", secondary: "social" },
    วงคัฟเวอร์: { primary: "sentimental", secondary: "music" },
    ดีเจ: { primary: "adventure", secondary: "music" },
    การแสดงนักศึกษา: { primary: "leadership", secondary: "creativity" },
    ไม่มีคอนเสิร์ต: { primary: "chill", secondary: "friendship" },
  },
  /** Only scored for zones where the player did NOT record an explicit zoneAction (prevents double-counting). */
  zones: {
    Photobooth: { primary: "creativity", secondary: "sentimental" },
    Karaoke: { primary: "music", secondary: "social" },
    "Game Zone": { primary: "competitive", secondary: "leadership" },
    "Chill Zone": { primary: "chill", secondary: "friendship" },
    "Food Zone": { primary: "foodie", secondary: "social" },
    "Dance Floor": { primary: "adventure", secondary: "music" },
  },
};

/** Group 2 (20%): Selected Energy Ticket activities (Scene 7 `energy`). */
export const ACTIVITY_MATRIX: Readonly<Record<string, Contribution>> = {
  ภาพหมู่: { primary: "sentimental", secondary: "creativity" },
  เกมข้ามสาขา: { primary: "competitive", secondary: "leadership" },
  คาราโอเกะ: { primary: "music", secondary: "social" },
  ลุ้นรางวัล: { primary: "adventure", secondary: "competitive" },
  เต้น: { primary: "music", secondary: "adventure" },
  มินิเกม: { primary: "competitive", secondary: "adventure" },
  พบเพื่อนใหม่: { primary: "social", secondary: "adventure" },
  คุยกับเพื่อน: { primary: "friendship", secondary: "sentimental" },
  วิดีโอความทรงจำ: { primary: "sentimental", secondary: "creativity" },
  ภารกิจร่วมกัน: { primary: "leadership", secondary: "competitive" },
  นั่งพัก: { primary: "chill" },
};

/** Group 3 (20%): All 12 Scene 5 zone actions keyed by stable `zone::action` identifier. */
export const ZONE_ACTION_MATRIX: Readonly<Record<string, Contribution>> = {
  "Photobooth::ถ่ายภาพกับเพื่อน": { primary: "creativity", secondary: "friendship" },
  "Photobooth::ชมภาพก่อน": { primary: "sentimental", secondary: "creativity" },
  "Food Zone::แบ่งขนมกับเพื่อน": { primary: "foodie", secondary: "friendship" },
  "Food Zone::ดูเมนูก่อน": { primary: "foodie", secondary: "chill" },
  "Karaoke::ร้องเพลงกับเพื่อน": { primary: "music", secondary: "social" },
  "Karaoke::นั่งฟังเพลง": { primary: "music", secondary: "chill" },
  "Game Zone::ช่วยต่อสะพาน": { primary: "competitive", secondary: "leadership" },
  "Game Zone::เชียร์ทีม": { primary: "friendship", secondary: "chill" },
  "Chill Zone::คุยเบา ๆ กับเพื่อน": { primary: "friendship", secondary: "chill" },
  "Chill Zone::นั่งพักเงียบ ๆ": { primary: "chill", secondary: "sentimental" },
  "Dance Floor::เต้นกับเพื่อน": { primary: "adventure", secondary: "music" },
  "Dance Floor::ฟังเพลงอยู่ข้าง ๆ": { primary: "music", secondary: "chill" },
};

/** Group 4 (20%): Story encounter choices + Scene 7 relationship choices (dominant +3 removed). */
export const ENCOUNTER_MATRIX: Readonly<Record<string, Contribution>> = {
  // Scene 2 (1)
  ชวนไปด้วยกัน: { primary: "social", secondary: "friendship" },
  นัดเจอกันที่งาน: { primary: "chill" },
  ช่วยดูเส้นทางใหม่: { primary: "adventure", secondary: "leadership" },
  รอหมุดที่ถูกต้อง: { primary: "chill" },
  นัดเจอกันใกล้รถไฟฟ้า: { primary: "leadership", secondary: "social" },
  ชวนเพื่อนนั่งด้วย: { primary: "social", secondary: "friendship" },
  "เลือกที่นั่งเงียบ ๆ": { primary: "chill" },
  เจอกันที่งาน: { primary: "chill" },
  ชวนเพื่อนเตรียมร่ม: { primary: "leadership", secondary: "friendship" },
  ตรวจเส้นทางในร่ม: { primary: "leadership", secondary: "adventure" },
  รอดูใกล้วัน: { primary: "chill" },
  // Scene 3 (2) — entrance (previously overlooked choices now mapped!)
  เพื่อนเก่า: { primary: "friendship", secondary: "sentimental" },
  เพื่อนร่วมโปรเจกต์: { primary: "leadership", secondary: "competitive" },
  คนที่เคยแอบชอบในจินตนาการ: { primary: "romance", secondary: "sentimental" },
  เพื่อนใหม่: { primary: "social", secondary: "adventure" },
  อาหารก่อนเลย: { primary: "foodie" },
  // Scene 4 (3)
  ชวนมานั่งด้วยกัน: { primary: "social", secondary: "friendship" },
  ยิ้มและชี้ที่นั่ง: { primary: "chill", secondary: "social" },
  "ขอพักเงียบ ๆ ก่อน": { primary: "chill" },
  ชวนเพื่อนลองชิม: { primary: "foodie", secondary: "social" },
  ถ่ายภาพขนม: { primary: "creativity", secondary: "foodie" },
  เลือกของว่างอย่างอื่น: { primary: "foodie" },
  ช่วยดูเมนูด้วย: { primary: "foodie", secondary: "leadership" },
  ขอบคุณและเลือกอาหาร: { primary: "foodie" },
  พักรอที่โต๊ะ: { primary: "chill" },
  ร่วมโต๊ะด้วย: { primary: "social", secondary: "adventure" },
  คุยกับเพื่อนเดิม: { primary: "friendship", secondary: "sentimental" },
  เลือกมุมเงียบ: { primary: "chill" },
  // Scene 5 (4)
  ถ่ายภาพกับเพื่อน: { primary: "creativity", secondary: "friendship" },
  ขอชมก่อน: { primary: "sentimental", secondary: "creativity" },
  แวะโซนอื่น: { primary: "adventure" },
  ร้องกับเพื่อน: { primary: "music", secondary: "social" },
  ช่วยเลือกเพลง: { primary: "music", secondary: "leadership" },
  "ฟังอยู่ข้าง ๆ": { primary: "music", secondary: "chill" },
  ช่วยต่อสะพาน: { primary: "competitive", secondary: "leadership" },
  อ่านคู่มือให้เพื่อน: { primary: "leadership", secondary: "competitive" },
  "เชียร์อยู่ข้าง ๆ": { primary: "friendship", secondary: "chill" },
  ชวนเพื่อนมาพัก: { primary: "friendship", secondary: "chill" },
  นั่งพักสักครู่: { primary: "chill" },
  สำรวจต่อ: { primary: "adventure" },
  // Scene 6 (5)
  แบ่งขนมระหว่างฟังเพลง: { primary: "foodie", secondary: "music" },
  ชวนข้าวคุยเรื่องเพลง: { primary: "music", secondary: "social" },
  นั่งพักฟังเพลง: { primary: "chill", secondary: "music" },
  ช่วยต้นดูภาพสะพาน: { primary: "leadership", secondary: "competitive" },
  ชวนต้นเดาเพลง: { primary: "adventure", secondary: "music" },
  "พักดูเวทีเงียบ ๆ": { primary: "chill", secondary: "music" },
  ลองท่าเต้นกับแพร: { primary: "competitive", secondary: "adventure" },
  ชวนแพรฟังเพลง: { primary: "music", secondary: "social" },
  นั่งฟังใกล้ฟลอร์: { primary: "music", secondary: "chill" },
  ไปฟังกับเพื่อน: { primary: "music", secondary: "friendship" },
  ฟังจากที่นั่ง: { primary: "music", secondary: "chill" },
  พักก่อน: { primary: "chill" },
  ลองเดาด้วยกัน: { primary: "adventure", secondary: "social" },
  "รอฟังเฉย ๆ": { primary: "chill" },
  ชวนเพื่อนคุย: { primary: "social", secondary: "friendship" },
  ไปนั่งกับเพื่อน: { primary: "friendship", secondary: "chill" },
  ฟังเพลงต่อ: { primary: "music" },
  "ขอพักเงียบ ๆ": { primary: "chill" },
  ชวนเพื่อนถ่ายภาพ: { primary: "creativity", secondary: "social" },
  ดูแสงไฟสักครู่: { primary: "creativity", secondary: "sentimental" },
  เดินไปหาที่นั่ง: { primary: "adventure", secondary: "chill" },
  // Scene 7 (6)
  ช่วยประกอบด้วยกัน: { primary: "competitive", secondary: "leadership" },
  ช่วยอ่านแบบให้เพื่อน: { primary: "leadership", secondary: "friendship" },
  "ขอเชียร์อยู่ข้าง ๆ": { primary: "chill", secondary: "friendship" },
  ช่วยจัดดาวด้วยกัน: { primary: "romance", secondary: "creativity" },
  คุยกันระหว่างช่วยทีม: { primary: "romance", secondary: "friendship" },
  ร่วมกับเพื่อนเก่า: { primary: "friendship", secondary: "sentimental" },
  ร่วมกับเพื่อนใหม่: { primary: "social", secondary: "adventure" },
  ช่วยเพื่อนหาคำใบ้: { primary: "competitive", secondary: "adventure" },
  ส่งกำลังใจให้ทีม: { primary: "friendship", secondary: "leadership" },
  "พักดูอยู่ข้าง ๆ": { primary: "chill" },
  ช่วยทีมต่างสาขา: { primary: "leadership", secondary: "competitive" },
  ช่วยเพื่อนเก่า: { primary: "friendship", secondary: "leadership" },
  เล่าเรื่องกับเพื่อน: { primary: "sentimental", secondary: "friendship" },
  ฟังเรื่องของเพื่อน: { primary: "sentimental", secondary: "chill" },
  "นั่งดูเงียบ ๆ": { primary: "chill", secondary: "sentimental" },
};

export const RELATIONSHIP_MATRIX: Readonly<Record<"friendship" | "romance" | "quiet", { label: string; contribution: Contribution }>> = {
  friendship: { label: "ชวนคุยกันแบบเพื่อน", contribution: { primary: "friendship" } },
  romance: { label: "ลองทำความรู้จักแบบพิเศษ", contribution: { primary: "romance" } },
  quiet: { label: "อยู่เป็นเพื่อนกันเงียบ ๆ", contribution: { primary: "chill", secondary: "friendship" } },
};

export type PersonaScoreV2 = PersonaScore & {
  groupCount: number;
  rawScore: number;
  groupBreakdown: Record<EvidenceGroupId, number>;
};

export type EvidenceGroupSummary = {
  weight: number;
  effectiveWeight: number;
  active: boolean;
  rawTotal: number;
  denominator: number;
  evidenceCount: number;
};

export type ScoringV2Result = {
  scoringVersion: typeof SCORING_V2_VERSION;
  seed: number;
  selectedPersonaId: PersonaId | null;
  secondaryPersonaIds: PersonaId[];
  insufficientEvidence: boolean;
  tieBreakMethod: "score" | "independent-groups" | "evidence-count" | "seeded-tie-break" | "none";
  tiedCandidates: PersonaId[];
  activeGroupCount: number;
  groups: Record<EvidenceGroupId, EvidenceGroupSummary>;
  personaScores: PersonaScoreV2[];
};

const ALL_PERSONA_IDS: readonly PersonaId[] = [
  "foodie",
  "music",
  "social",
  "chill",
  "adventure",
  "creativity",
  "friendship",
  "romance",
  "leadership",
  "sentimental",
  "competitive",
  "wildcard",
] as const;

const GROUP_IDS: readonly EvidenceGroupId[] = [
  "personalityAnswers",
  "selectedActivities",
  "zoneActions",
  "encountersAndRelationship",
] as const;

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Pure deterministic hash for session-seeded tie-breaking (eliminates static array-order bias). */
export function seededTieRank(seed: number, personaId: PersonaId): number {
  let hash = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < personaId.length; i++) {
    hash = Math.imul(hash ^ personaId.charCodeAt(i), 0x01000193) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  return hash >>> 0;
}

/**
 * Pure deterministic Personality Scoring V2 engine.
 * Computes normalized 4-group scores from the current valid session snapshot without mutating state.
 */
export function evaluatePersonalityV2(
  state: DreamState,
  relationship: "friendship" | "romance" | "quiet" | null,
  seed = 66,
): ScoringV2Result {
  const rawByGroup: Record<EvidenceGroupId, Record<PersonaId, number>> = {
    personalityAnswers: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    selectedActivities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    zoneActions: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    encountersAndRelationship: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
  };
  const evidenceByPersona: Record<PersonaId, Set<string>> = Object.fromEntries(
    ALL_PERSONA_IDS.map((id) => [id, new Set<string>()]),
  ) as Record<PersonaId, Set<string>>;
  const groupEvidenceCounts: Record<EvidenceGroupId, number> = {
    personalityAnswers: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
  };

  function apply(group: EvidenceGroupId, label: string, contribution: Contribution | undefined) {
    if (!contribution) return;
    groupEvidenceCounts[group] += 1;
    rawByGroup[group][contribution.primary] += SCORING_V2_CONFIG.primaryWeight;
    evidenceByPersona[contribution.primary].add(label);
    if (contribution.secondary) {
      rawByGroup[group][contribution.secondary] += SCORING_V2_CONFIG.secondaryWeight;
      evidenceByPersona[contribution.secondary].add(label);
    }
  }

  // Group 1 (40%): Personality-relevant behavioral answers (deduplicated per question)
  for (const [qId, mapping] of Object.entries(PERSONALITY_ANSWER_MATRIX)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      // Avoid double-counting a zone preference if the player already recorded an explicit zoneAction for that zone
      if (qId === "zones" && Boolean(state.story.zoneActions[val])) continue;
      apply("personalityAnswers", val, mapping[val]);
    }
  }

  // Group 2 (20%): Selected Energy Ticket activities (deduplicated)
  for (const activity of new Set(state.planning.energy ?? [])) {
    apply("selectedActivities", activity, ACTIVITY_MATRIX[activity]);
  }

  // Group 3 (20%): Scene 5 zone actions keyed by stable `zone::action`
  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    if (!action) continue;
    apply("zoneActions", action, ZONE_ACTION_MATRIX[`${zone}::${action}`]);
  }

  // Group 4 (20%): Story encounters (deduplicated across encounterChoices + moments) & relationship
  const uniqueEncounterChoices = new Set<string>([
    ...Object.values(state.story.encounterChoices),
    ...state.story.moments,
  ]);
  for (const choice of uniqueEncounterChoices) {
    if (!choice) continue;
    // Prevent double-counting a zoneAction string if it also appeared in moments
    if (Object.values(state.story.zoneActions).includes(choice) && !Object.values(state.story.encounterChoices).includes(choice)) {
      continue;
    }
    apply("encountersAndRelationship", choice, ENCOUNTER_MATRIX[choice]);
  }
  if (relationship) {
    const relSpec = RELATIONSHIP_MATRIX[relationship];
    apply("encountersAndRelationship", relSpec.label, relSpec.contribution);
  }

  // Compute per-group totals & re-normalize weights across active groups (skipped groups = 0, never NaN)
  const rawTotals: Record<EvidenceGroupId, number> = {
    personalityAnswers: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
  };
  let activeWeightSum = 0;
  let activeGroupCount = 0;

  for (const g of GROUP_IDS) {
    const total = ALL_PERSONA_IDS.reduce((sum, id) => sum + rawByGroup[g][id], 0);
    rawTotals[g] = total;
    if (total > 0) {
      activeWeightSum += SCORING_V2_CONFIG.groups[g].weight;
      activeGroupCount += 1;
    }
  }

  const groups = {} as Record<EvidenceGroupId, EvidenceGroupSummary>;
  for (const g of GROUP_IDS) {
    const cfg = SCORING_V2_CONFIG.groups[g];
    const active = rawTotals[g] > 0;
    groups[g] = {
      weight: cfg.weight,
      effectiveWeight: active && activeWeightSum > 0 ? cfg.weight / activeWeightSum : 0,
      active,
      rawTotal: rawTotals[g],
      denominator: active ? Math.max(rawTotals[g], cfg.minDenominator) : 0,
      evidenceCount: groupEvidenceCounts[g],
    };
  }

  // Score all 11 non-wildcard personas
  const personaScores: PersonaScoreV2[] = ALL_PERSONA_IDS.map((id) => {
    if (id === "wildcard") {
      return {
        id,
        score: 0,
        evidence: [],
        groupCount: 0,
        rawScore: 0,
        groupBreakdown: { personalityAnswers: 0, selectedActivities: 0, zoneActions: 0, encountersAndRelationship: 0 },
      };
    }
    const breakdown: Record<EvidenceGroupId, number> = {
      personalityAnswers: 0,
      selectedActivities: 0,
      zoneActions: 0,
      encountersAndRelationship: 0,
    };
    let groupCount = 0;
    let rawScore = 0;
    let weightedSum = 0;

    for (const g of GROUP_IDS) {
      const r = rawByGroup[g][id];
      rawScore += r;
      if (r > 0 && groups[g].active) {
        groupCount += 1;
        const share = groups[g].effectiveWeight * (r / groups[g].denominator);
        breakdown[g] = round2(share * 100);
        weightedSum += share;
      }
    }

    return {
      id,
      score: round2(weightedSum * 100),
      evidence: [...evidenceByPersona[id]],
      groupCount,
      rawScore,
      groupBreakdown: breakdown,
    };
  });

  // Balanced Wildcard rule: requires >=5 active non-wildcard personas, >=3 active groups, >=6 distinct evidence items,
  // AND genuine balance across top 4 (4th >= 65% of 1st). Never auto-overrides a clear leading persona!
  const activeNonWildcard = personaScores
    .filter((p) => p.id !== "wildcard" && p.score > 0)
    .sort((a, b) => b.score - a.score);
  const distinctEvidence = new Set(activeNonWildcard.flatMap((p) => p.evidence));
  const wcCfg = SCORING_V2_CONFIG.wildcard;
  if (
    activeNonWildcard.length >= wcCfg.minActivePersonas &&
    activeGroupCount >= wcCfg.minActiveGroups &&
    distinctEvidence.size >= wcCfg.minDistinctEvidence &&
    activeNonWildcard[3].score >= activeNonWildcard[0].score * wcCfg.balanceRatioMin
  ) {
    const wc = personaScores.find((p) => p.id === "wildcard")!;
    wc.score = round2(activeNonWildcard[0].score * wcCfg.upliftFactor);
    wc.groupCount = activeGroupCount;
    wc.rawScore = activeNonWildcard.length;
    wc.evidence = [...distinctEvidence].slice(0, 4);
  }

  const candidates = personaScores.filter((p) => p.score > 0);
  if (candidates.length === 0) {
    return {
      scoringVersion: SCORING_V2_VERSION,
      seed,
      selectedPersonaId: null,
      secondaryPersonaIds: [],
      insufficientEvidence: true,
      tieBreakMethod: "none",
      tiedCandidates: [],
      activeGroupCount: 0,
      groups,
      personaScores,
    };
  }

  // Deterministic ranking: 1) score, 2) independent evidence groups, 3) evidence count, 4) seeded tie-break
  const ranked = [...candidates].sort(
    (a, b) =>
      b.score - a.score ||
      b.groupCount - a.groupCount ||
      b.evidence.length - a.evidence.length ||
      seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
  );

  const top = ranked[0];
  const scoreTied = ranked.filter((c) => c.score === top.score);
  const groupTied = scoreTied.filter((c) => c.groupCount === top.groupCount);
  const evidenceTied = groupTied.filter((c) => c.evidence.length === top.evidence.length);

  const tieBreakMethod: ScoringV2Result["tieBreakMethod"] =
    scoreTied.length === 1
      ? "score"
      : groupTied.length === 1
        ? "independent-groups"
        : evidenceTied.length === 1
          ? "evidence-count"
          : "seeded-tie-break";

  return {
    scoringVersion: SCORING_V2_VERSION,
    seed,
    selectedPersonaId: top.id,
    secondaryPersonaIds: ranked.slice(1, 3).map((c) => c.id),
    insufficientEvidence: false,
    tieBreakMethod,
    tiedCandidates: scoreTied.length > 1 ? scoreTied.map((c) => c.id) : [],
    activeGroupCount,
    groups,
    personaScores,
  };
}

/* ==========================================================================
   M14.3 — Personality Scoring V2.1 (`scoringVersion: "v2.1"`)
   Expands scoring to 5 normalized evidence groups (30/20/20/20/10) using
   semantically audited existing options while preserving V2.0 reproducibility.
   ========================================================================== */

export const SCORING_V21_VERSION = "v2.1" as const;

export type EvidenceGroupV21Id =
  | "personalityPreferences"
  | "selectedActivities"
  | "zoneActions"
  | "encountersAndRelationship"
  | "eventPriorities";

export const SCORING_V21_CONFIG = {
  version: SCORING_V21_VERSION,
  primaryWeight: 2,
  secondaryWeight: 1,
  /** Multi-select genres are capped at 1 point each (max 3 raw points total) so genres never dominate preferences. */
  genreSingleWeight: 1,
  groups: {
    personalityPreferences: { weight: 0.3, minDenominator: 6 },
    selectedActivities: { weight: 0.2, minDenominator: 4 },
    zoneActions: { weight: 0.2, minDenominator: 4 },
    encountersAndRelationship: { weight: 0.2, minDenominator: 4 },
    eventPriorities: { weight: 0.1, minDenominator: 4 },
  } as const satisfies Record<EvidenceGroupV21Id, ScoringGroupConfig>,
  wildcard: SCORING_V2_CONFIG.wildcard,
} as const;

/** Newly audited curated preset options added to Group 1 (unrecognized custom text stays neutral 0). */
export const PREFERENCE_V21_EXPANSION_MATRIX: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  theme: {
    คืนดาว: { primary: "creativity", secondary: "sentimental" },
    ย้อนวันเรียน: { primary: "sentimental", secondary: "friendship" },
    เทศกาลสีสัน: { primary: "adventure", secondary: "social" },
    เรียบง่าย: { primary: "chill" },
  },
  dress: {
    ย้อนยุค: { primary: "sentimental", secondary: "creativity" },
    แฟนซี: { primary: "creativity", secondary: "adventure" },
    ตามสบาย: { primary: "chill" },
  },
  catering: {
    บุฟเฟต์: { primary: "foodie", secondary: "adventure" },
    โต๊ะจีน: { primary: "friendship", secondary: "foodie" },
    ค็อกเทล: { primary: "social", secondary: "creativity" },
    ซุ้มอาหาร: { primary: "foodie", secondary: "adventure" },
  },
};

/** Capped +1 genre vibes inside Group 1 (never infers romance; ไม่เจาะจง is neutral 0). */
export const GENRE_V21_MATRIX: Readonly<Record<string, NonWildcardId>> = {
  ป๊อป: "social",
  ร็อก: "music",
  อินดี้: "creativity",
  ฮิปฮอป: "adventure",
  ลูกทุ่ง: "friendship",
  อิเล็กทรอนิกส์: "adventure",
};

/** Group 5 (10%): Meaningful non-logistical event priorities (สถานที่ and financial extras excluded). */
export const EVENT_PRIORITIES_V21_MATRIX: Readonly<Record<string, Contribution>> = {
  อาหาร: { primary: "foodie" },
  ศิลปิน: { primary: "music" },
  กิจกรรม: { primary: "competitive", secondary: "adventure" },
  ตกแต่ง: { primary: "creativity" },
  โฟโต้บูธ: { primary: "creativity", secondary: "sentimental" },
  ของที่ระลึก: { primary: "sentimental" },
};

export type PersonaScoreV21 = PersonaScore & {
  groupCount: number;
  rawScore: number;
  groupBreakdown: Record<EvidenceGroupV21Id, number>;
};

export type ScoringV21Result = {
  scoringVersion: typeof SCORING_V21_VERSION;
  seed: number;
  selectedPersonaId: PersonaId | null;
  secondaryPersonaIds: PersonaId[];
  insufficientEvidence: boolean;
  tieBreakMethod: "score" | "independent-groups" | "evidence-count" | "seeded-tie-break" | "none";
  tiedCandidates: PersonaId[];
  activeGroupCount: number;
  groups: Record<EvidenceGroupV21Id, EvidenceGroupSummary>;
  personaScores: PersonaScoreV21[];
};

const GROUP_V21_IDS: readonly EvidenceGroupV21Id[] = [
  "personalityPreferences",
  "selectedActivities",
  "zoneActions",
  "encountersAndRelationship",
  "eventPriorities",
] as const;

/**
 * Pure deterministic Personality Scoring V2.1 engine (5 normalized evidence groups).
 * Server-recomputable from raw answers + behavioral events + seed without mutating state.
 */
export function evaluatePersonalityV21(
  state: DreamState,
  relationship: "friendship" | "romance" | "quiet" | null,
  seed = 66,
): ScoringV21Result {
  const rawByGroup: Record<EvidenceGroupV21Id, Record<PersonaId, number>> = {
    personalityPreferences: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    selectedActivities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    zoneActions: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    encountersAndRelationship: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    eventPriorities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
  };
  const evidenceByPersona: Record<PersonaId, Set<string>> = Object.fromEntries(
    ALL_PERSONA_IDS.map((id) => [id, new Set<string>()]),
  ) as Record<PersonaId, Set<string>>;
  const groupEvidenceCounts: Record<EvidenceGroupV21Id, number> = {
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  };

  function apply(group: EvidenceGroupV21Id, label: string, contribution: Contribution | undefined) {
    if (!contribution) return;
    groupEvidenceCounts[group] += 1;
    rawByGroup[group][contribution.primary] += SCORING_V21_CONFIG.primaryWeight;
    evidenceByPersona[contribution.primary].add(label);
    if (contribution.secondary) {
      rawByGroup[group][contribution.secondary] += SCORING_V21_CONFIG.secondaryWeight;
      evidenceByPersona[contribution.secondary].add(label);
    }
  }

  // Group 1 (30%): Personality-relevant preferences (V2.0 behavioral answers + audited curated presets + capped genres)
  for (const [qId, mapping] of Object.entries(PERSONALITY_ANSWER_MATRIX)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      if (qId === "zones" && Boolean(state.story.zoneActions[val])) continue;
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const [qId, mapping] of Object.entries(PREFERENCE_V21_EXPANSION_MATRIX)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const genre of [...new Set(state.planning.genres ?? [])].slice(0, 3)) {
    const target = GENRE_V21_MATRIX[genre];
    if (!target) continue;
    groupEvidenceCounts.personalityPreferences += 1;
    rawByGroup.personalityPreferences[target] += SCORING_V21_CONFIG.genreSingleWeight;
    evidenceByPersona[target].add(genre);
  }

  // Group 2 (20%): Selected Energy Ticket activities
  for (const activity of new Set(state.planning.energy ?? [])) {
    apply("selectedActivities", activity, ACTIVITY_MATRIX[activity]);
  }

  // Group 3 (20%): Explicit Scene 5 zone actions
  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    if (!action) continue;
    apply("zoneActions", action, ZONE_ACTION_MATRIX[`${zone}::${action}`]);
  }

  // Group 4 (20%): Deduplicated encounters + Scene 7 relationship
  const uniqueEncounterChoices = new Set<string>([
    ...Object.values(state.story.encounterChoices),
    ...state.story.moments,
  ]);
  for (const choice of uniqueEncounterChoices) {
    if (!choice) continue;
    if (Object.values(state.story.zoneActions).includes(choice) && !Object.values(state.story.encounterChoices).includes(choice)) {
      continue;
    }
    apply("encountersAndRelationship", choice, ENCOUNTER_MATRIX[choice]);
  }
  if (relationship) {
    const relSpec = RELATIONSHIP_MATRIX[relationship];
    apply("encountersAndRelationship", relSpec.label, relSpec.contribution);
  }

  // Group 5 (10%): Non-logistical event priorities (deduped against Photobooth zoneAction)
  for (const priority of [...new Set(state.planning.priorities ?? [])].slice(0, 3)) {
    if (priority === "โฟโต้บูธ" && Boolean(state.story.zoneActions.Photobooth)) continue;
    apply("eventPriorities", priority, EVENT_PRIORITIES_V21_MATRIX[priority]);
  }

  // Re-normalize active group weights (skipped optional groups = 0, never NaN)
  const rawTotals = {} as Record<EvidenceGroupV21Id, number>;
  let activeWeightSum = 0;
  let activeGroupCount = 0;
  for (const g of GROUP_V21_IDS) {
    const total = ALL_PERSONA_IDS.reduce((sum, id) => sum + rawByGroup[g][id], 0);
    rawTotals[g] = total;
    if (total > 0) {
      activeWeightSum += SCORING_V21_CONFIG.groups[g].weight;
      activeGroupCount += 1;
    }
  }

  const groups = {} as Record<EvidenceGroupV21Id, EvidenceGroupSummary>;
  for (const g of GROUP_V21_IDS) {
    const cfg = SCORING_V21_CONFIG.groups[g];
    const active = rawTotals[g] > 0;
    groups[g] = {
      weight: cfg.weight,
      effectiveWeight: active && activeWeightSum > 0 ? cfg.weight / activeWeightSum : 0,
      active,
      rawTotal: rawTotals[g],
      denominator: active ? Math.max(rawTotals[g], cfg.minDenominator) : 0,
      evidenceCount: groupEvidenceCounts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = ALL_PERSONA_IDS.map((id) => {
    if (id === "wildcard") {
      return {
        id,
        score: 0,
        evidence: [],
        groupCount: 0,
        rawScore: 0,
        groupBreakdown: {
          personalityPreferences: 0,
          selectedActivities: 0,
          zoneActions: 0,
          encountersAndRelationship: 0,
          eventPriorities: 0,
        },
      };
    }
    const breakdown: Record<EvidenceGroupV21Id, number> = {
      personalityPreferences: 0,
      selectedActivities: 0,
      zoneActions: 0,
      encountersAndRelationship: 0,
      eventPriorities: 0,
    };
    let groupCount = 0;
    let rawScore = 0;
    let weightedSum = 0;

    for (const g of GROUP_V21_IDS) {
      const r = rawByGroup[g][id];
      rawScore += r;
      if (r > 0 && groups[g].active) {
        groupCount += 1;
        const share = groups[g].effectiveWeight * (r / groups[g].denominator);
        breakdown[g] = round2(share * 100);
        weightedSum += share;
      }
    }

    return {
      id,
      score: round2(weightedSum * 100),
      evidence: [...evidenceByPersona[id]],
      groupCount,
      rawScore,
      groupBreakdown: breakdown,
    };
  });

  // Evidence-based balanced Wildcard diversity rule (preserved from V2.0)
  const activeNonWildcard = personaScores
    .filter((p) => p.id !== "wildcard" && p.score > 0)
    .sort((a, b) => b.score - a.score);
  const distinctEvidence = new Set(activeNonWildcard.flatMap((p) => p.evidence));
  const wcCfg = SCORING_V21_CONFIG.wildcard;
  if (
    activeNonWildcard.length >= wcCfg.minActivePersonas &&
    activeGroupCount >= wcCfg.minActiveGroups &&
    distinctEvidence.size >= wcCfg.minDistinctEvidence &&
    activeNonWildcard[3].score >= activeNonWildcard[0].score * wcCfg.balanceRatioMin
  ) {
    const wc = personaScores.find((p) => p.id === "wildcard")!;
    wc.score = round2(activeNonWildcard[0].score * wcCfg.upliftFactor);
    wc.groupCount = activeGroupCount;
    wc.rawScore = activeNonWildcard.length;
    wc.evidence = [...distinctEvidence].slice(0, 4);
  }

  const candidates = personaScores.filter((p) => p.score > 0);
  if (candidates.length === 0) {
    return {
      scoringVersion: SCORING_V21_VERSION,
      seed,
      selectedPersonaId: null,
      secondaryPersonaIds: [],
      insufficientEvidence: true,
      tieBreakMethod: "none",
      tiedCandidates: [],
      activeGroupCount: 0,
      groups,
      personaScores,
    };
  }

  const ranked = [...candidates].sort(
    (a, b) =>
      b.score - a.score ||
      b.groupCount - a.groupCount ||
      b.evidence.length - a.evidence.length ||
      seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
  );

  const top = ranked[0];
  const scoreTied = ranked.filter((c) => c.score === top.score);
  const groupTied = scoreTied.filter((c) => c.groupCount === top.groupCount);
  const evidenceTied = groupTied.filter((c) => c.evidence.length === top.evidence.length);

  const tieBreakMethod: ScoringV21Result["tieBreakMethod"] =
    scoreTied.length === 1
      ? "score"
      : groupTied.length === 1
        ? "independent-groups"
        : evidenceTied.length === 1
          ? "evidence-count"
          : "seeded-tie-break";

  return {
    scoringVersion: SCORING_V21_VERSION,
    seed,
    selectedPersonaId: top.id,
    secondaryPersonaIds: ranked.slice(1, 3).map((c) => c.id),
    insufficientEvidence: false,
    tieBreakMethod,
    tiedCandidates: scoreTied.length > 1 ? scoreTied.map((c) => c.id) : [],
    activeGroupCount,
    groups,
    personaScores,
  };
}

/* ==========================================================================
   M20 — Personality Scoring V2.2 (`scoringVersion: "v2.2"`)
   Balances evidence availability across all 12 personas, removes duplicate
   friendship/music/chill inflation, and prevents group-absence dilution for
   explicit romance consent while preserving V2.0 and V2.1 compatibility.
   ========================================================================== */

export const SCORING_V22_VERSION = "v2.2" as const;

export const SCORING_V22_CONFIG = {
  version: SCORING_V22_VERSION,
  primaryWeight: 2,
  secondaryWeight: 1,
  genreSingleWeight: 1,
  groups: {
    personalityPreferences: { weight: 0.3, minDenominator: 6 },
    selectedActivities: { weight: 0.2, minDenominator: 4 },
    zoneActions: { weight: 0.2, minDenominator: 4 },
    encountersAndRelationship: { weight: 0.2, minDenominator: 4 },
    eventPriorities: { weight: 0.1, minDenominator: 4 },
  } as const satisfies Record<EvidenceGroupV21Id, ScoringGroupConfig>,
  wildcard: {
    minActivePersonas: 5,
    minActiveGroups: 3,
    minDistinctEvidence: 6,
    balanceRatioMin: 0.82,
    upliftFactor: 1.05,
  },
} as const;

export const PERSONALITY_ANSWER_MATRIX_V22: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  ...PERSONALITY_ANSWER_MATRIX,
  closing: {
    ถ่ายภาพหมู่: { primary: "sentimental", secondary: "creativity" },
    ร้องเพลงด้วยกัน: { primary: "music", secondary: "friendship" },
    ฉายอวตารรวมในจินตนาการ: { primary: "creativity", secondary: "social" },
    เต้นเพลงสุดท้าย: { primary: "adventure", secondary: "social" },
    พักคุยกัน: { primary: "chill", secondary: "friendship" },
  },
};

export const PREFERENCE_V22_EXPANSION_MATRIX: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  theme: {
    คืนดาว: { primary: "creativity", secondary: "sentimental" },
    ย้อนวันเรียน: { primary: "sentimental", secondary: "friendship" },
    เทศกาลสีสัน: { primary: "adventure", secondary: "social" },
    เรียบง่าย: { primary: "chill" },
  },
  dress: {
    กาลา: { primary: "social", secondary: "creativity" },
    สมาร์ตแคชชวล: { primary: "leadership", secondary: "social" },
    ย้อนยุค: { primary: "sentimental", secondary: "creativity" },
    แฟนซี: { primary: "creativity", secondary: "adventure" },
    ตามสบาย: { primary: "chill" },
  },
  catering: {
    บุฟเฟต์: { primary: "foodie", secondary: "adventure" },
    โต๊ะจีน: { primary: "foodie", secondary: "friendship" },
    ค็อกเทล: { primary: "social", secondary: "creativity" },
    ซุ้มอาหาร: { primary: "foodie", secondary: "adventure" },
  },
};

export const ACTIVITY_MATRIX_V22: Readonly<Record<string, Contribution>> = {
  ...ACTIVITY_MATRIX,
  ลุ้นรางวัล: { primary: "competitive", secondary: "adventure" },
};

export const ZONE_ACTION_MATRIX_V22: Readonly<Record<string, Contribution>> = {
  "Photobooth::ถ่ายภาพกับเพื่อน": { primary: "creativity", secondary: "friendship" },
  "Photobooth::ชมภาพก่อน": { primary: "sentimental", secondary: "creativity" },
  "Food Zone::แบ่งขนมกับเพื่อน": { primary: "foodie", secondary: "friendship" },
  "Food Zone::ดูเมนูก่อน": { primary: "foodie", secondary: "chill" },
  "Karaoke::ร้องเพลงกับเพื่อน": { primary: "music", secondary: "social" },
  "Karaoke::นั่งฟังเพลง": { primary: "music", secondary: "chill" },
  "Game Zone::ช่วยต่อสะพาน": { primary: "competitive", secondary: "leadership" },
  "Game Zone::เชียร์ทีม": { primary: "friendship", secondary: "social" },
  "Chill Zone::คุยเบา ๆ กับเพื่อน": { primary: "friendship", secondary: "chill" },
  "Chill Zone::นั่งพักเงียบ ๆ": { primary: "chill", secondary: "sentimental" },
  "Dance Floor::เต้นกับเพื่อน": { primary: "adventure", secondary: "social" },
  "Dance Floor::ฟังเพลงอยู่ข้าง ๆ": { primary: "music", secondary: "chill" },
};

export const EVENT_PRIORITIES_V22_MATRIX: Readonly<Record<string, Contribution>> = {
  อาหาร: { primary: "foodie" },
  ศิลปิน: { primary: "music" },
  กิจกรรม: { primary: "competitive", secondary: "leadership" },
  ตกแต่ง: { primary: "creativity" },
  โฟโต้บูธ: { primary: "creativity", secondary: "sentimental" },
  ของที่ระลึก: { primary: "sentimental" },
};

export type ScoringV22Result = Omit<ScoringV21Result, "scoringVersion"> & {
  scoringVersion: typeof SCORING_V22_VERSION;
};

/**
 * Pure deterministic Personality Scoring V2.2 engine (5 normalized evidence groups).
 * Shared identically by database-free demo mode and connected mode.
 */
export function evaluatePersonalityV22(
  state: DreamState,
  relationship: "friendship" | "romance" | "quiet" | null,
  seed = 66,
): ScoringV22Result {
  const rawByGroup: Record<EvidenceGroupV21Id, Record<PersonaId, number>> = {
    personalityPreferences: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    selectedActivities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    zoneActions: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    encountersAndRelationship: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    eventPriorities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
  };
  const evidenceByPersona: Record<PersonaId, Set<string>> = Object.fromEntries(
    ALL_PERSONA_IDS.map((id) => [id, new Set<string>()]),
  ) as Record<PersonaId, Set<string>>;
  const groupEvidenceCounts: Record<EvidenceGroupV21Id, number> = {
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  };

  function apply(group: EvidenceGroupV21Id, label: string, contribution: Contribution | undefined) {
    if (!contribution) return;
    groupEvidenceCounts[group] += 1;
    rawByGroup[group][contribution.primary] += SCORING_V22_CONFIG.primaryWeight;
    evidenceByPersona[contribution.primary].add(label);
    if (contribution.secondary) {
      rawByGroup[group][contribution.secondary] += SCORING_V22_CONFIG.secondaryWeight;
      evidenceByPersona[contribution.secondary].add(label);
    }
  }

  for (const [qId, mapping] of Object.entries(PERSONALITY_ANSWER_MATRIX_V22)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      if (qId === "zones" && Boolean(state.story.zoneActions[val])) continue;
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const [qId, mapping] of Object.entries(PREFERENCE_V22_EXPANSION_MATRIX)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const genre of [...new Set(state.planning.genres ?? [])].slice(0, 3)) {
    const target = GENRE_V21_MATRIX[genre];
    if (!target) continue;
    groupEvidenceCounts.personalityPreferences += 1;
    rawByGroup.personalityPreferences[target] += SCORING_V22_CONFIG.genreSingleWeight;
    evidenceByPersona[target].add(genre);
  }

  for (const activity of new Set(state.planning.energy ?? [])) {
    apply("selectedActivities", activity, ACTIVITY_MATRIX_V22[activity]);
  }

  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    if (!action) continue;
    apply("zoneActions", action, ZONE_ACTION_MATRIX_V22[`${zone}::${action}`]);
  }

  const uniqueEncounterChoices = new Set<string>([
    ...Object.values(state.story.encounterChoices),
    ...state.story.moments,
  ]);
  for (const choice of uniqueEncounterChoices) {
    if (!choice) continue;
    if (Object.values(state.story.zoneActions).includes(choice) && !Object.values(state.story.encounterChoices).includes(choice)) {
      continue;
    }
    apply("encountersAndRelationship", choice, ENCOUNTER_MATRIX[choice]);
  }
  if (relationship) {
    const relSpec = RELATIONSHIP_MATRIX[relationship];
    apply("encountersAndRelationship", relSpec.label, relSpec.contribution);
  }

  for (const priority of [...new Set(state.planning.priorities ?? [])].slice(0, 3)) {
    if (priority === "โฟโต้บูธ" && Boolean(state.story.zoneActions.Photobooth)) continue;
    apply("eventPriorities", priority, EVENT_PRIORITIES_V22_MATRIX[priority]);
  }

  const rawTotals = {} as Record<EvidenceGroupV21Id, number>;
  let activeWeightSum = 0;
  let activeGroupCount = 0;
  for (const g of GROUP_V21_IDS) {
    const total = ALL_PERSONA_IDS.reduce((sum, id) => sum + rawByGroup[g][id], 0);
    rawTotals[g] = total;
    if (total > 0) {
      activeWeightSum += SCORING_V22_CONFIG.groups[g].weight;
      activeGroupCount += 1;
    }
  }

  const groups = {} as Record<EvidenceGroupV21Id, EvidenceGroupSummary>;
  for (const g of GROUP_V21_IDS) {
    const cfg = SCORING_V22_CONFIG.groups[g];
    const active = rawTotals[g] > 0;
    groups[g] = {
      weight: cfg.weight,
      effectiveWeight: active && activeWeightSum > 0 ? cfg.weight / activeWeightSum : 0,
      active,
      rawTotal: rawTotals[g],
      denominator: active ? Math.max(rawTotals[g], cfg.minDenominator) : 0,
      evidenceCount: groupEvidenceCounts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = ALL_PERSONA_IDS.map((id) => {
    if (id === "wildcard") {
      return {
        id,
        score: 0,
        evidence: [],
        groupCount: 0,
        rawScore: 0,
        groupBreakdown: {
          personalityPreferences: 0,
          selectedActivities: 0,
          zoneActions: 0,
          encountersAndRelationship: 0,
          eventPriorities: 0,
        },
      };
    }
    const breakdown: Record<EvidenceGroupV21Id, number> = {
      personalityPreferences: 0,
      selectedActivities: 0,
      zoneActions: 0,
      encountersAndRelationship: 0,
      eventPriorities: 0,
    };
    let groupCount = 0;
    let rawScore = 0;
    let weightedSum = 0;

    for (const g of GROUP_V21_IDS) {
      const r = rawByGroup[g][id];
      rawScore += r;
      if (r > 0 && groups[g].active) {
        groupCount += 1;
        const share = groups[g].effectiveWeight * (r / groups[g].denominator);
        breakdown[g] = round2(share * 100);
        weightedSum += share;
      }
    }

    return {
      id,
      score: round2(weightedSum * 100),
      evidence: [...evidenceByPersona[id]],
      groupCount,
      rawScore,
      groupBreakdown: breakdown,
    };
  });

  const activeNonWildcard = personaScores
    .filter((p) => p.id !== "wildcard" && p.score > 0)
    .sort((a, b) => b.score - a.score);
  const distinctEvidence = new Set(activeNonWildcard.flatMap((p) => p.evidence));
  const wcCfg = SCORING_V22_CONFIG.wildcard;
  if (
    activeNonWildcard.length >= wcCfg.minActivePersonas &&
    activeGroupCount >= wcCfg.minActiveGroups &&
    distinctEvidence.size >= wcCfg.minDistinctEvidence &&
    activeNonWildcard[3].score >= activeNonWildcard[0].score * wcCfg.balanceRatioMin
  ) {
    const wc = personaScores.find((p) => p.id === "wildcard")!;
    wc.score = round2(activeNonWildcard[0].score * wcCfg.upliftFactor);
    wc.groupCount = activeGroupCount;
    wc.rawScore = activeNonWildcard.length;
    wc.evidence = [...distinctEvidence].slice(0, 4);
  }

  const candidates = personaScores.filter((p) => p.score > 0);
  if (candidates.length === 0) {
    return {
      scoringVersion: SCORING_V22_VERSION,
      seed,
      selectedPersonaId: null,
      secondaryPersonaIds: [],
      insufficientEvidence: true,
      tieBreakMethod: "none",
      tiedCandidates: [],
      activeGroupCount: 0,
      groups,
      personaScores,
    };
  }

  const ranked = [...candidates].sort(
    (a, b) =>
      b.score - a.score ||
      b.groupCount - a.groupCount ||
      b.evidence.length - a.evidence.length ||
      seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
  );

  const top = ranked[0];
  const scoreTied = ranked.filter((c) => c.score === top.score);
  const groupTied = scoreTied.filter((c) => c.groupCount === top.groupCount);
  const evidenceTied = groupTied.filter((c) => c.evidence.length === top.evidence.length);

  const tieBreakMethod: ScoringV22Result["tieBreakMethod"] =
    scoreTied.length === 1
      ? "score"
      : groupTied.length === 1
        ? "independent-groups"
        : evidenceTied.length === 1
          ? "evidence-count"
          : "seeded-tie-break";

  return {
    scoringVersion: SCORING_V22_VERSION,
    seed,
    selectedPersonaId: top.id,
    secondaryPersonaIds: ranked.slice(1, 3).map((c) => c.id),
    insufficientEvidence: false,
    tieBreakMethod,
    tiedCandidates: scoreTied.length > 1 ? scoreTied.map((c) => c.id) : [],
    activeGroupCount,
    groups,
    personaScores,
  };
}

/* ==========================================================================
   M21 — Personality Scoring V2.3 (`scoringVersion: "v2.3"`)
   Retires eventPriorities and partner from the active flow, scores the new
   Scene 6 `table_challenge` situational role and the 5 consolidated Scene 2
   entrance choices, and uses equal global group normalization across 4 active
   groups (33 / 20 / 25 / 22) while preserving V2.0, V2.1, and V2.2.
   ========================================================================== */

export const SCORING_V23_VERSION = "v2.3" as const;

export const SCORING_V23_CONFIG = {
  version: SCORING_V23_VERSION,
  primaryWeight: 2,
  secondaryWeight: 1,
  genreSingleWeight: 1,
  groups: {
    personalityPreferences: { weight: 0.33, minDenominator: 6 },
    selectedActivities: { weight: 0.2, minDenominator: 4 },
    zoneActions: { weight: 0.25, minDenominator: 4 },
    encountersAndRelationship: { weight: 0.22, minDenominator: 4 },
    eventPriorities: { weight: 0, minDenominator: 4 },
  } as const satisfies Record<EvidenceGroupV21Id, ScoringGroupConfig>,
  wildcard: {
    minActivePersonas: 5,
    minActiveGroups: 3,
    minDistinctEvidence: 6,
    balanceRatioMin: 0.82,
    upliftFactor: 1.05,
  },
} as const;

export const TABLE_CHALLENGE_MATRIX_V23: Readonly<Record<string, Contribution>> = {
  รีบขึ้นเวทีเลย: { primary: "adventure", secondary: "competitive" },
  ขอวางแผนเอาชนะก่อน: { primary: "competitive", secondary: "leadership" },
  ช่วยคิดโชว์ให้ไม่เหมือนใคร: { primary: "creativity", secondary: "music" },
  รับหน้าที่จัดทีมและแบ่งงาน: { primary: "leadership", secondary: "competitive" },
  ขอเป็นกองเชียร์ตัวตึง: { primary: "friendship", secondary: "social" },
  "ขอนั่งดูชิล ๆ ดีกว่า": { primary: "chill" },
};

export const PERSONALITY_ANSWER_MATRIX_V23: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  ...PERSONALITY_ANSWER_MATRIX_V22,
  closing: {
    ถ่ายภาพหมู่: { primary: "sentimental", secondary: "creativity" },
    ร้องเพลงด้วยกัน: { primary: "music", secondary: "friendship" },
    ฉายอวตารรวมในจินตนาการ: { primary: "creativity", secondary: "leadership" },
    เต้นเพลงสุดท้าย: { primary: "adventure", secondary: "music" },
    พักคุยกัน: { primary: "chill", secondary: "friendship" },
  },
  performance: {
    ศิลปินที่มีชื่อเสียง: { primary: "music", secondary: "social" },
    วงคัฟเวอร์: { primary: "music", secondary: "sentimental" },
    ดีเจ: { primary: "adventure", secondary: "music" },
    การแสดงนักศึกษา: { primary: "leadership", secondary: "creativity" },
    ไม่มีคอนเสิร์ต: { primary: "chill", secondary: "friendship" },
  },
  zones: {
    ...PERSONALITY_ANSWER_MATRIX.zones,
    "Food Zone": { primary: "foodie" },
  },
};

export const PREFERENCE_V23_EXPANSION_MATRIX: Readonly<Record<string, Readonly<Record<string, Contribution>>>> = {
  ...PREFERENCE_V22_EXPANSION_MATRIX,
  dress: {
    กาลา: { primary: "social", secondary: "creativity" },
    สมาร์ตแคชชวล: { primary: "leadership", secondary: "competitive" },
    ย้อนยุค: { primary: "sentimental", secondary: "creativity" },
    แฟนซี: { primary: "creativity", secondary: "adventure" },
    ตามสบาย: { primary: "chill" },
  },
  catering: {
    บุฟเฟต์: { primary: "foodie" },
    โต๊ะจีน: { primary: "foodie", secondary: "friendship" },
    ค็อกเทล: { primary: "social", secondary: "creativity" },
    ซุ้มอาหาร: { primary: "foodie" },
  },
};

export const ENCOUNTER_MATRIX_V23: Readonly<Record<string, Contribution>> = {
  ...ENCOUNTER_MATRIX,
  เดินเข้าไปหาแก๊งเพื่อนเก่า: { primary: "friendship", secondary: "sentimental" },
  เข้าไปทำความรู้จักเพื่อนใหม่: { primary: "social" },
  เดินไปหาคนพิเศษที่อยากเจอ: { primary: "romance", secondary: "sentimental" },
  เดินสุ่มไปแจมสักกลุ่ม: { primary: "adventure", secondary: "social" },
  ยิ้มทักทายแล้วขอเดินดูงานก่อน: { primary: "chill" },
};

export type ScoringV23Result = Omit<ScoringV21Result, "scoringVersion"> & {
  scoringVersion: typeof SCORING_V23_VERSION;
};

/**
 * Pure deterministic Personality Scoring V2.3 engine.
 * Shared identically by database-free demo mode and connected mode.
 */
export function evaluatePersonalityV23(
  state: DreamState,
  relationship: "friendship" | "romance" | "quiet" | null,
  seed = 66,
): ScoringV23Result {
  const rawByGroup: Record<EvidenceGroupV21Id, Record<PersonaId, number>> = {
    personalityPreferences: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    selectedActivities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    zoneActions: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    encountersAndRelationship: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
    eventPriorities: Object.fromEntries(ALL_PERSONA_IDS.map((id) => [id, 0])) as Record<PersonaId, number>,
  };
  const evidenceByPersona: Record<PersonaId, Set<string>> = Object.fromEntries(
    ALL_PERSONA_IDS.map((id) => [id, new Set<string>()]),
  ) as Record<PersonaId, Set<string>>;
  const groupEvidenceCounts: Record<EvidenceGroupV21Id, number> = {
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  };

  function apply(group: EvidenceGroupV21Id, label: string, contribution: Contribution | undefined) {
    if (!contribution) return;
    groupEvidenceCounts[group] += 1;
    rawByGroup[group][contribution.primary] += SCORING_V23_CONFIG.primaryWeight;
    evidenceByPersona[contribution.primary].add(label);
    if (contribution.secondary) {
      rawByGroup[group][contribution.secondary] += SCORING_V23_CONFIG.secondaryWeight;
      evidenceByPersona[contribution.secondary].add(label);
    }
  }

  for (const [qId, mapping] of Object.entries(PERSONALITY_ANSWER_MATRIX_V22)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      if (qId === "zones" && Boolean(state.story.zoneActions[val])) continue;
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const [qId, mapping] of Object.entries(PREFERENCE_V22_EXPANSION_MATRIX)) {
    const rawValues = state.planning[qId];
    if (!rawValues?.length) continue;
    for (const val of new Set(rawValues)) {
      apply("personalityPreferences", val, mapping[val]);
    }
  }
  for (const genre of [...new Set(state.planning.genres ?? [])].slice(0, 3)) {
    const target = GENRE_V21_MATRIX[genre];
    if (!target) continue;
    groupEvidenceCounts.personalityPreferences += 1;
    rawByGroup.personalityPreferences[target] += SCORING_V23_CONFIG.genreSingleWeight;
    evidenceByPersona[target].add(genre);
  }

  for (const activity of new Set(state.planning.energy ?? [])) {
    apply("selectedActivities", activity, ACTIVITY_MATRIX_V22[activity]);
  }
  for (const role of new Set(state.planning.table_challenge ?? [])) {
    apply("selectedActivities", role, TABLE_CHALLENGE_MATRIX_V23[role]);
  }

  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    if (!action) continue;
    apply("zoneActions", action, ZONE_ACTION_MATRIX_V22[`${zone}::${action}`]);
  }

  const uniqueEncounterChoices = new Set<string>([
    ...Object.values(state.story.encounterChoices),
    ...state.story.moments,
  ]);
  for (const choice of uniqueEncounterChoices) {
    if (!choice) continue;
    if (Object.values(state.story.zoneActions).includes(choice) && !Object.values(state.story.encounterChoices).includes(choice)) {
      continue;
    }
    apply("encountersAndRelationship", choice, ENCOUNTER_MATRIX_V23[choice]);
  }
  if (relationship) {
    const relSpec = RELATIONSHIP_MATRIX[relationship];
    groupEvidenceCounts.encountersAndRelationship += 1;
    rawByGroup.encountersAndRelationship[relSpec.contribution.primary] += SCORING_V23_CONFIG.primaryWeight + 1;
    evidenceByPersona[relSpec.contribution.primary].add(relSpec.label);
  }

  const rawTotals = {} as Record<EvidenceGroupV21Id, number>;
  let activeWeightSum = 0;
  let activeGroupCount = 0;
  for (const g of GROUP_V21_IDS) {
    const total = ALL_PERSONA_IDS.reduce((sum, id) => sum + rawByGroup[g][id], 0);
    rawTotals[g] = total;
    if (total > 0 && SCORING_V23_CONFIG.groups[g].weight > 0) {
      activeWeightSum += SCORING_V23_CONFIG.groups[g].weight;
      activeGroupCount += 1;
    }
  }

  const groups = {} as Record<EvidenceGroupV21Id, EvidenceGroupSummary>;
  for (const g of GROUP_V21_IDS) {
    const cfg = SCORING_V23_CONFIG.groups[g];
    const active = rawTotals[g] > 0 && cfg.weight > 0;
    groups[g] = {
      weight: cfg.weight,
      effectiveWeight: active && activeWeightSum > 0 ? cfg.weight / activeWeightSum : 0,
      active,
      rawTotal: rawTotals[g],
      denominator: active ? Math.max(rawTotals[g], cfg.minDenominator) : 0,
      evidenceCount: groupEvidenceCounts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = ALL_PERSONA_IDS.map((id) => {
    if (id === "wildcard") {
      return {
        id,
        score: 0,
        evidence: [],
        groupCount: 0,
        rawScore: 0,
        groupBreakdown: {
          personalityPreferences: 0,
          selectedActivities: 0,
          zoneActions: 0,
          encountersAndRelationship: 0,
          eventPriorities: 0,
        },
      };
    }
    const breakdown: Record<EvidenceGroupV21Id, number> = {
      personalityPreferences: 0,
      selectedActivities: 0,
      zoneActions: 0,
      encountersAndRelationship: 0,
      eventPriorities: 0,
    };
    let groupCount = 0;
    let rawScore = 0;
    let weightedSum = 0;

    for (const g of GROUP_V21_IDS) {
      const r = rawByGroup[g][id];
      rawScore += r;
      if (r > 0 && groups[g].active) {
        groupCount += 1;
        const share = groups[g].effectiveWeight * (r / groups[g].denominator);
        breakdown[g] = round2(share * 100);
        weightedSum += share;
      }
    }

    return {
      id,
      score: round2(weightedSum * 100),
      evidence: [...evidenceByPersona[id]],
      groupCount,
      rawScore,
      groupBreakdown: breakdown,
    };
  });

  const activeNonWildcard = personaScores
    .filter((p) => p.id !== "wildcard" && p.score > 0)
    .sort((a, b) => b.score - a.score);
  const distinctEvidence = new Set(activeNonWildcard.flatMap((p) => p.evidence));
  const wcCfg = SCORING_V23_CONFIG.wildcard;
  if (
    activeNonWildcard.length >= wcCfg.minActivePersonas &&
    activeGroupCount >= wcCfg.minActiveGroups &&
    distinctEvidence.size >= wcCfg.minDistinctEvidence &&
    activeNonWildcard[3].score >= activeNonWildcard[0].score * wcCfg.balanceRatioMin
  ) {
    const wc = personaScores.find((p) => p.id === "wildcard")!;
    wc.score = round2(activeNonWildcard[0].score * wcCfg.upliftFactor);
    wc.groupCount = activeGroupCount;
    wc.rawScore = activeNonWildcard.length;
    wc.evidence = [...distinctEvidence].slice(0, 4);
  }

  const candidates = personaScores.filter((p) => p.score > 0);
  if (candidates.length === 0) {
    return {
      scoringVersion: SCORING_V23_VERSION,
      seed,
      selectedPersonaId: null,
      secondaryPersonaIds: [],
      insufficientEvidence: true,
      tieBreakMethod: "none",
      tiedCandidates: [],
      activeGroupCount: 0,
      groups,
      personaScores,
    };
  }

  const ranked = [...candidates].sort(
    (a, b) =>
      b.score - a.score ||
      b.groupCount - a.groupCount ||
      b.evidence.length - a.evidence.length ||
      seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
  );

  const top = ranked[0];
  const scoreTied = ranked.filter((c) => c.score === top.score);
  const groupTied = scoreTied.filter((c) => c.groupCount === top.groupCount);
  const evidenceTied = groupTied.filter((c) => c.evidence.length === top.evidence.length);

  const tieBreakMethod: ScoringV23Result["tieBreakMethod"] =
    scoreTied.length === 1
      ? "score"
      : groupTied.length === 1
        ? "independent-groups"
        : evidenceTied.length === 1
          ? "evidence-count"
          : "seeded-tie-break";

  return {
    scoringVersion: SCORING_V23_VERSION,
    seed,
    selectedPersonaId: top.id,
    secondaryPersonaIds: ranked.slice(1, 3).map((c) => c.id),
    insufficientEvidence: false,
    tieBreakMethod,
    tiedCandidates: scoreTied.length > 1 ? scoreTied.map((c) => c.id) : [],
    activeGroupCount,
    groups,
    personaScores,
  };
}

export type ScoringV24Result = Omit<ScoringV21Result,"scoringVersion"> & {scoringVersion:"v2.4"};

// Only authored actions. The old result field names remain stable for saved cards.
export const PARTY_MATRIX = {
  energy: {
    ...ACTIVITY_MATRIX,
    ชิมอาหาร: {primary:"foodie"},
    ลุ้นรางวัล: {primary:"adventure"},
    ภารกิจร่วมกัน: {primary:"leadership",secondary:"friendship"},
  },
  table_challenge: {
    ...TABLE_CHALLENGE_MATRIX_V23,
    ช่วยคิดโชว์ให้ไม่เหมือนใคร: {primary:"creativity"},
    รับหน้าที่จัดทีมและแบ่งงาน: {primary:"leadership"},
  },
  closing: {
    ...PERSONALITY_ANSWER_MATRIX_V23.closing,
    ฉายอวตารรวมในจินตนาการ: {primary:"creativity",secondary:"sentimental"},
  },
} as const satisfies Record<string,Record<string,Contribution>>;

// Being in the same photo does not by itself mean supporting a team.
// A star on the map is derived UI and never enters this matrix.
const partyZoneActions:Record<string,Contribution> = {
  ...ZONE_ACTION_MATRIX_V22,
  "Photobooth::ถ่ายภาพกับเพื่อน": {primary:"creativity"},
  "Chill Zone::นั่งพักเงียบ ๆ": {primary:"chill"},
  "Game Zone::เชียร์ทีม": {primary:"friendship"},
  "Game Zone::ช่วยต่อสะพาน": {primary:"competitive",secondary:"leadership"},
  "Food Zone::ดูเมนูก่อน": {primary:"foodie"},
};
export function evaluatePersonalityV24(
  state:DreamState, relationship:keyof typeof RELATIONSHIP_MATRIX|null, seed=66,
):ScoringV24Result {
  const points = () => ({personalityPreferences:0, selectedActivities:0, zoneActions:0, encountersAndRelationship:0, eventPriorities:0});
  const counts = points();
  const rows = ALL_PERSONA_IDS.map(id=>({id,raw:points(),labels:new Set<string>()}));
  const byId = new Map(rows.map(row=>[row.id,row]));
  const seen = new Set<string>();
  const entrance = state.story.encounterChoices[2];
  const romantic = relationship === "romance" || (!relationship && entrance === "เดินไปหาคนพิเศษที่อยากเจอ");
  function add(group:EvidenceGroupV21Id,label:string,cue:Contribution|undefined,weight=2) {
    if (!cue || !Object.hasOwn(cue,"primary") || seen.has(label) || (cue.primary==="romance" && !romantic)) return;
    seen.add(label);
    counts[group]++;
    const award=(id:PersonaId,value:number)=>{
      const row=byId.get(id)!;
      row.raw[group]+=value;
      row.labels.add(label);
    };
    award(cue.primary,weight);
    if(cue.secondary) award(cue.secondary,weight/4);
  }
  // Split the influence of each multi-pick occasion across its distinct choices.
  for(const [id,matrix] of Object.entries(PARTY_MATRIX)){
    const choices=[...new Set(state.planning[id]??[])].filter(v=>Object.hasOwn(matrix,v));
    for(const choice of choices){
      const cue=(matrix as Record<string,Contribution>)[choice];
      add(id==="energy"?"selectedActivities":"personalityPreferences",choice,cue,
        id==="table_challenge"?2:(id==="closing"?1.5:2)/choices.length);
    }
  }
  for(const [zone,action] of Object.entries(state.story.zoneActions)){
    const passive = ["ชมภาพก่อน","ดูเมนูก่อน","นั่งฟังเพลง","ฟังเพลงอยู่ข้าง ๆ"].includes(action);
    add("zoneActions",action,partyZoneActions[zone+"::"+action],passive?1:2);
  }
  // Exclude travel and recap strings. Encounters are already keyed once per scene.
  for(const [scene,choice] of Object.entries(state.story.encounterChoices)){
    if(Number(scene)<2) continue;
    const cue = ENCOUNTER_MATRIX_V23[choice];
    add("encountersAndRelationship",choice,cue);
  }
  if(relationship){
    const {label,contribution}=RELATIONSHIP_MATRIX[relationship];
    add("encountersAndRelationship",label,contribution,2.5);
  }
  const totals=points();
  for(const g of GROUP_V21_IDS) for(const row of rows) totals[g]+=row.raw[g];
  const total=Object.values(totals).reduce((sum,n)=>sum+n,0);
  const activeGroupCount=GROUP_V21_IDS.filter(g=>counts[g]).length;
  const groups={} as ScoringV24Result["groups"];
  for(const g of GROUP_V21_IDS){
    groups[g]={weight:g==="eventPriorities"?0:1,effectiveWeight:total?totals[g]/total:0,
      active:counts[g]>0,rawTotal:totals[g],denominator:totals[g],evidenceCount:counts[g]};
  }
  const personaScores:PersonaScoreV21[]=rows.map(({id,raw,labels})=>{
    const rawScore=Object.values(raw).reduce((sum,n)=>sum+n,0);
    const groupBreakdown=points();
    for(const g of GROUP_V21_IDS) groupBreakdown[g]=total?round2(100*raw[g]/total):0;
    return {id,rawScore,score:total?round2(100*rawScore/total):0,evidence:[...labels],
      groupCount:Object.values(raw).filter(Boolean).length,groupBreakdown};
  });
  const ranked=personaScores.filter(p=>p.score>0).sort((a,b)=>
    b.score-a.score || b.groupCount-a.groupCount || b.evidence.length-a.evidence.length ||
    seededTieRank(seed,b.id)-seededTieRank(seed,a.id));
  const cfg=SCORING_V23_CONFIG.wildcard;
  if(ranked.length>=cfg.minActivePersonas && activeGroupCount>=cfg.minActiveGroups &&
    seen.size>=cfg.minDistinctEvidence && ranked[3].score>=ranked[0].score*cfg.balanceRatioMin){
    const card=personaScores.find(p=>p.id==="wildcard")!;
    card.score=round2(ranked[0].score*cfg.upliftFactor);
    card.rawScore=ranked.length;
    card.groupCount=activeGroupCount;
    card.evidence=[...new Set(ranked.map(p=>p.evidence[0]))].slice(0,4);
    ranked.unshift(card);
  }
  const top=ranked[0];
  const tied=ranked.filter(p=>p.score===top.score);
  const peers=tied.filter(p=>p.groupCount===top.groupCount);
  return {scoringVersion:"v2.4",seed,selectedPersonaId:top?.id??null,secondaryPersonaIds:ranked.slice(1,3).map(p=>p.id),
    insufficientEvidence:!top,activeGroupCount,groups,personaScores,
    tiedCandidates:tied.length>1?tied.map(p=>p.id):[],
    tieBreakMethod:!top?"none":tied.length===1?"score":peers.length===1?"independent-groups":
      peers.filter(p=>p.evidence.length===top.evidence.length).length===1?"evidence-count":"seeded-tie-break"};
}

/* ==========================================================================
   M22.1 — Personality Scoring V2.5 (`scoringVersion: "v2.5"`)
   Survey-first authored-behavior evaluator with within-group diminishing
   returns, cross-situation consistency bonus, and balanced evidence for
   foodie, social, and sentimental while reducing friendship stacking.
   ========================================================================== */

export const SCORING_V25_VERSION = "v2.5" as const;

export type ScoringV25Result = Omit<ScoringV21Result, "scoringVersion"> & {
  scoringVersion: typeof SCORING_V25_VERSION;
};

export const PARTY_MATRIX_V25 = {
  energy: {
    ...ACTIVITY_MATRIX,
    ชิมอาหาร: { primary: "foodie" },
    ลุ้นรางวัล: { primary: "adventure", secondary: "competitive" },
    ภารกิจร่วมกัน: { primary: "leadership", secondary: "friendship" },
  },
  table_challenge: {
    ...TABLE_CHALLENGE_MATRIX_V23,
    ช่วยคิดโชว์ให้ไม่เหมือนใคร: { primary: "creativity" },
    รับหน้าที่จัดทีมและแบ่งงาน: { primary: "leadership" },
  },
  closing: {
    ถ่ายภาพหมู่: { primary: "sentimental", secondary: "creativity" },
    ร้องเพลงด้วยกัน: { primary: "music", secondary: "friendship" },
    ฉายอวตารรวมในจินตนาการ: { primary: "creativity", secondary: "sentimental" },
    เต้นเพลงสุดท้าย: { primary: "adventure", secondary: "music" },
    พักคุยกัน: { primary: "chill", secondary: "sentimental" },
  },
} as const satisfies Record<string, Record<string, Contribution>>;

const ZONE_ACTIONS_V25: Readonly<Record<string, Contribution>> = {
  "Photobooth::ถ่ายภาพกับเพื่อน": { primary: "creativity", secondary: "sentimental" },
  "Photobooth::ชมภาพก่อน": { primary: "sentimental" },
  "Food Zone::แบ่งขนมกับเพื่อน": { primary: "foodie", secondary: "social" },
  "Food Zone::ดูเมนูก่อน": { primary: "foodie" },
  "Karaoke::ร้องเพลงกับเพื่อน": { primary: "music", secondary: "social" },
  "Karaoke::นั่งฟังเพลง": { primary: "music", secondary: "chill" },
  "Game Zone::ช่วยต่อสะพาน": { primary: "competitive", secondary: "leadership" },
  "Game Zone::เชียร์ทีม": { primary: "friendship", secondary: "social" },
  "Chill Zone::คุยเบา ๆ กับเพื่อน": { primary: "friendship", secondary: "social" },
  "Chill Zone::นั่งพักเงียบ ๆ": { primary: "chill" },
  "Dance Floor::เต้นกับเพื่อน": { primary: "adventure", secondary: "music" },
  "Dance Floor::ฟังเพลงอยู่ข้าง ๆ": { primary: "music", secondary: "chill" },
};

export function evaluatePersonalityV25(
  state: DreamState,
  relationship: keyof typeof RELATIONSHIP_MATRIX | null,
  seed = 66,
): ScoringV25Result {
  const points = () => ({
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  });
  const counts = points();
  const rows = ALL_PERSONA_IDS.map((id) => ({
    id,
    raw: points(),
    hits: points(),
    labels: new Set<string>(),
  }));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const seen = new Set<string>();
  const entrance = state.story.encounterChoices[2];
  const romantic = relationship === "romance" || (!relationship && entrance === "เดินไปหาคนพิเศษที่อยากเจอ");

  function decayFactor(hits: number): number {
    if (hits <= 0) return 1;
    if (hits === 1) return 0.5;
    return 0.25;
  }

  function add(group: EvidenceGroupV21Id, label: string, cue: Contribution | undefined, weight = 2, skipDecay = false) {
    if (!cue || !Object.hasOwn(cue, "primary") || seen.has(label) || (cue.primary === "romance" && !romantic)) return;
    seen.add(label);
    counts[group] += 1;
    const award = (id: PersonaId, base: number) => {
      const row = byId.get(id)!;
      const factor = skipDecay ? 1 : decayFactor(row.hits[group]);
      row.hits[group] += 1;
      row.raw[group] += base * factor;
      row.labels.add(label);
    };
    award(cue.primary, weight);
    if (cue.secondary) award(cue.secondary, weight * 0.25);
  }

  for (const [id, matrix] of Object.entries(PARTY_MATRIX_V25)) {
    const choices = [...new Set(state.planning[id] ?? [])].filter((v) => Object.hasOwn(matrix, v));
    for (const choice of choices) {
      const cue = (matrix as Record<string, Contribution>)[choice];
      let weight = 2;
      if (id === "energy") {
        if (choice === "นั่งพัก") weight = 1.5;
        else {
          const baseTicket = choices.length === 1 ? 1.8 : choices.length === 2 ? 1.25 : 1.0;
          weight = choice === "ชิมอาหาร" ? baseTicket + 0.25 : baseTicket;
        }
      } else if (id === "closing") {
        weight = 1.6 / choices.length;
      }
      add(id === "energy" ? "selectedActivities" : "personalityPreferences", choice, cue, weight);
    }
  }

  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    const key = `${zone}::${action}`;
    let weight = 1.8;
    if (["Food Zone::แบ่งขนมกับเพื่อน", "Game Zone::ช่วยต่อสะพาน", "Karaoke::ร้องเพลงกับเพื่อน", "Dance Floor::เต้นกับเพื่อน"].includes(key)) {
      weight = 2.0;
    } else if (key === "Photobooth::ชมภาพก่อน") {
      weight = 1.7;
    } else if (key === "Food Zone::ดูเมนูก่อน") {
      weight = 1.6;
    } else if (["Karaoke::นั่งฟังเพลง", "Dance Floor::ฟังเพลงอยู่ข้าง ๆ"].includes(key)) {
      weight = 1.3;
    }
    add("zoneActions", action, ZONE_ACTIONS_V25[key], weight);
  }

  for (const [scene, choice] of Object.entries(state.story.encounterChoices)) {
    if (Number(scene) < 2) continue;
    add("encountersAndRelationship", choice, ENCOUNTER_MATRIX_V23[choice], 1.9);
  }

  if (relationship) {
    const { label, contribution } = RELATIONSHIP_MATRIX[relationship];
    // Explicit post-zone romance consent is an independent beat; do not penalize it as a repeated weak signal.
    add("encountersAndRelationship", label, contribution, relationship === "romance" ? 2.8 : 2.2, relationship === "romance");
  }

  // Cross-situation consistency bonus for personas supported in >= 2 independent groups
  const rawWithConsistency = new Map<PersonaId, number>();
  let grandTotal = 0;
  for (const row of rows) {
    const baseRaw = Object.values(row.raw).reduce((sum, n) => sum + n, 0);
    const groupCount = Object.values(row.raw).filter((v) => v > 0).length;
    const bonus = groupCount >= 2 ? (groupCount - 1) * 0.35 : 0;
    const totalForPersona = baseRaw + bonus;
    rawWithConsistency.set(row.id, totalForPersona);
    grandTotal += totalForPersona;
  }

  const totals = points();
  for (const g of GROUP_V21_IDS) for (const row of rows) totals[g] += row.raw[g];
  const groupSum = Object.values(totals).reduce((sum, n) => sum + n, 0);
  const activeGroupCount = GROUP_V21_IDS.filter((g) => counts[g] > 0).length;
  const groups = {} as ScoringV25Result["groups"];
  for (const g of GROUP_V21_IDS) {
    groups[g] = {
      weight: g === "eventPriorities" ? 0 : 1,
      effectiveWeight: groupSum ? totals[g] / groupSum : 0,
      active: counts[g] > 0,
      rawTotal: totals[g],
      denominator: totals[g],
      evidenceCount: counts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = rows.map(({ id, raw, labels }) => {
    const rawScore = rawWithConsistency.get(id) ?? 0;
    const groupBreakdown = points();
    for (const g of GROUP_V21_IDS) groupBreakdown[g] = grandTotal ? round2((100 * raw[g]) / grandTotal) : 0;
    return {
      id,
      rawScore: round2(rawScore),
      score: grandTotal ? round2((100 * rawScore) / grandTotal) : 0,
      evidence: [...labels],
      groupCount: Object.values(raw).filter((v) => v > 0).length,
      groupBreakdown,
    };
  });

  const ranked = personaScores
    .filter((p) => p.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.groupCount - a.groupCount ||
        b.evidence.length - a.evidence.length ||
        seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
    );

  const cfg = SCORING_V23_CONFIG.wildcard;
  if (
    ranked.length >= cfg.minActivePersonas &&
    activeGroupCount >= cfg.minActiveGroups &&
    seen.size >= cfg.minDistinctEvidence &&
    ranked[3].score >= ranked[0].score * cfg.balanceRatioMin
  ) {
    const card = personaScores.find((p) => p.id === "wildcard")!;
    card.score = round2(ranked[0].score * cfg.upliftFactor);
    card.rawScore = ranked.length;
    card.groupCount = activeGroupCount;
    card.evidence = [...new Set(ranked.map((p) => p.evidence[0]))].slice(0, 4);
    ranked.unshift(card);
  }

  const top = ranked[0];
  const tied = ranked.filter((p) => p.score === top?.score);
  const peers = tied.filter((p) => p.groupCount === top?.groupCount);
  return {
    scoringVersion: SCORING_V25_VERSION,
    seed,
    selectedPersonaId: top?.id ?? null,
    secondaryPersonaIds: ranked.slice(1, 3).map((p) => p.id),
    insufficientEvidence: !top,
    activeGroupCount,
    groups,
    personaScores,
    tiedCandidates: tied.length > 1 ? tied.map((p) => p.id) : [],
    tieBreakMethod: !top
      ? "none"
      : tied.length === 1
        ? "score"
        : peers.length === 1
          ? "independent-groups"
          : peers.filter((p) => p.evidence.length === top.evidence.length).length === 1
            ? "evidence-count"
            : "seeded-tie-break",
  };
}

/* ==========================================================================
   M23 — Personality Scoring V2.6 (`scoringVersion: "v2.6"`)
   Extends V2.5 with the 3 behavioral in-party scenarios (`solo_friend`,
   `stage_spotlight`, `last_15_min`) while keeping V2.0–V2.5 historical
   evaluators, romance gating, and non-scoring exclusions intact.
   ========================================================================== */

export const SCORING_V26_VERSION = "v2.6" as const;

export type ScoringV26Result = Omit<ScoringV21Result, "scoringVersion"> & {
  scoringVersion: typeof SCORING_V26_VERSION;
};

export const SCENARIO_MATRIX_V26 = {
  solo_friend: {
    เข้าไปชวนคุย: { primary: "social", secondary: "friendship" },
    ชวนเพื่อนในกลุ่มไปด้วยกัน: { primary: "leadership", secondary: "friendship" },
    ยิ้มทักทายแล้วเดินต่อ: { primary: "chill", secondary: "sentimental" },
    เอาขนมไปฝากแล้วค่อยว่ากัน: { primary: "foodie", secondary: "friendship" },
  },
  stage_spotlight: {
    เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม: { primary: "music", secondary: "creativity" },
    "ท้าโต๊ะข้าง ๆ แข่งเปิดแฟลชและร้องประสานเสียงดูว่าโต๊ะไหนดังกว่า": { primary: "competitive" },
    "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน": { primary: "creativity", secondary: "sentimental" },
    "อาศัยจังหวะนี้พักหูแล้วแวะเติมของว่างเงียบ ๆ": { primary: "foodie", secondary: "chill" },
  },
  last_15_min: {
    "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน": { primary: "adventure", secondary: "competitive" },
    แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ: { primary: "friendship", secondary: "social" },
    "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย": { primary: "leadership", secondary: "friendship" },
    "ยิ้มปฏิเสธนุ่ม ๆ แล้วกลับไปพักเก็บความทรงจำดี ๆ ของคืนนี้": { primary: "sentimental", secondary: "chill" },
  },
} as const satisfies Record<string, Record<string, Contribution>>;

export function evaluatePersonalityV26(
  state: DreamState,
  relationship: keyof typeof RELATIONSHIP_MATRIX | null,
  seed = 66,
): ScoringV26Result {
  const points = () => ({
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  });
  const counts = points();
  const rows = ALL_PERSONA_IDS.map((id) => ({
    id,
    raw: points(),
    hits: points(),
    labels: new Set<string>(),
  }));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const seen = new Set<string>();
  const entrance = state.story.encounterChoices[2];
  const romantic = relationship === "romance" || (!relationship && entrance === "เดินไปหาคนพิเศษที่อยากเจอ");

  function decayFactor(hits: number): number {
    if (hits <= 0) return 1;
    if (hits === 1) return 0.5;
    return 0.25;
  }

  function add(group: EvidenceGroupV21Id, label: string, cue: Contribution | undefined, weight = 2, skipDecay = false) {
    if (!cue || !Object.hasOwn(cue, "primary") || seen.has(label) || (cue.primary === "romance" && !romantic)) return;
    seen.add(label);
    counts[group] += 1;
    const award = (id: PersonaId, base: number) => {
      const row = byId.get(id)!;
      const factor = skipDecay ? 1 : decayFactor(row.hits[group]);
      row.hits[group] += 1;
      row.raw[group] += base * factor;
      row.labels.add(label);
    };
    award(cue.primary, weight);
    if (cue.secondary) award(cue.secondary, weight * 0.25);
  }

  for (const [id, matrix] of Object.entries(PARTY_MATRIX_V25)) {
    const choices = [...new Set(state.planning[id] ?? [])].filter((v) => Object.hasOwn(matrix, v));
    for (const choice of choices) {
      const cue = (matrix as Record<string, Contribution>)[choice];
      let weight = 2;
      if (id === "energy") {
        if (choice === "นั่งพัก") weight = 1.5;
        else {
          const baseTicket = choices.length === 1 ? 1.8 : choices.length === 2 ? 1.25 : 1.0;
          weight = choice === "ชิมอาหาร" ? baseTicket + 0.25 : baseTicket;
        }
      } else if (id === "closing") {
        weight = 1.6 / choices.length;
      }
      add(id === "energy" ? "selectedActivities" : "personalityPreferences", choice, cue, weight);
    }
  }

  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    const key = `${zone}::${action}`;
    let weight = 1.8;
    if (["Food Zone::แบ่งขนมกับเพื่อน", "Game Zone::ช่วยต่อสะพาน", "Karaoke::ร้องเพลงกับเพื่อน", "Dance Floor::เต้นกับเพื่อน"].includes(key)) {
      weight = 2.0;
    } else if (key === "Photobooth::ชมภาพก่อน") {
      weight = 1.7;
    } else if (key === "Food Zone::ดูเมนูก่อน") {
      weight = 1.6;
    } else if (["Karaoke::นั่งฟังเพลง", "Dance Floor::ฟังเพลงอยู่ข้าง ๆ"].includes(key)) {
      weight = 1.3;
    }
    add("zoneActions", action, ZONE_ACTIONS_V25[key], weight);
  }

  for (const [scene, choice] of Object.entries(state.story.encounterChoices)) {
    if (Number(scene) < 2) continue;
    add("encountersAndRelationship", choice, ENCOUNTER_MATRIX_V23[choice], 1.9);
  }

  for (const [scenarioId, choice] of Object.entries(state.story.scenarioChoices ?? {})) {
    if (!choice) continue;
    const matrix = (SCENARIO_MATRIX_V26 as Record<string, Record<string, Contribution>>)[scenarioId];
    if (!matrix) continue;
    add("encountersAndRelationship", choice, matrix[choice], 2.2);
  }

  if (relationship) {
    const { label, contribution } = RELATIONSHIP_MATRIX[relationship];
    add("encountersAndRelationship", label, contribution, relationship === "romance" ? 4.2 : 2.2, relationship === "romance");
  }

  const rawWithConsistency = new Map<PersonaId, number>();
  let grandTotal = 0;
  for (const row of rows) {
    const baseRaw = Object.values(row.raw).reduce((sum, n) => sum + n, 0);
    const groupCount = Object.values(row.raw).filter((v) => v > 0).length;
    const bonus = groupCount >= 2 ? (groupCount - 1) * 0.35 : 0;
    const totalForPersona = baseRaw + bonus;
    rawWithConsistency.set(row.id, totalForPersona);
    grandTotal += totalForPersona;
  }

  const totals = points();
  for (const g of GROUP_V21_IDS) for (const row of rows) totals[g] += row.raw[g];
  const groupSum = Object.values(totals).reduce((sum, n) => sum + n, 0);
  const activeGroupCount = GROUP_V21_IDS.filter((g) => counts[g] > 0).length;
  const groups = {} as ScoringV26Result["groups"];
  for (const g of GROUP_V21_IDS) {
    groups[g] = {
      weight: g === "eventPriorities" ? 0 : 1,
      effectiveWeight: groupSum ? totals[g] / groupSum : 0,
      active: counts[g] > 0,
      rawTotal: totals[g],
      denominator: totals[g],
      evidenceCount: counts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = rows.map(({ id, raw, labels }) => {
    const rawScore = rawWithConsistency.get(id) ?? 0;
    const groupBreakdown = points();
    for (const g of GROUP_V21_IDS) groupBreakdown[g] = grandTotal ? round2((100 * raw[g]) / grandTotal) : 0;
    return {
      id,
      rawScore: round2(rawScore),
      score: grandTotal ? round2((100 * rawScore) / grandTotal) : 0,
      evidence: [...labels],
      groupCount: Object.values(raw).filter((v) => v > 0).length,
      groupBreakdown,
    };
  });

  const ranked = personaScores
    .filter((p) => p.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.groupCount - a.groupCount ||
        b.evidence.length - a.evidence.length ||
        seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
    );

  const cfg = SCORING_V23_CONFIG.wildcard;
  if (
    ranked.length >= cfg.minActivePersonas &&
    activeGroupCount >= cfg.minActiveGroups &&
    seen.size >= cfg.minDistinctEvidence &&
    ranked[3].score >= ranked[0].score * cfg.balanceRatioMin
  ) {
    const card = personaScores.find((p) => p.id === "wildcard")!;
    card.score = round2(ranked[0].score * cfg.upliftFactor);
    card.rawScore = ranked.length;
    card.groupCount = activeGroupCount;
    card.evidence = [...new Set(ranked.map((p) => p.evidence[0]))].slice(0, 4);
    ranked.unshift(card);
  }

  const top = ranked[0];
  const tied = ranked.filter((p) => p.score === top?.score);
  const peers = tied.filter((p) => p.groupCount === top?.groupCount);
  return {
    scoringVersion: SCORING_V26_VERSION,
    seed,
    selectedPersonaId: top?.id ?? null,
    secondaryPersonaIds: ranked.slice(1, 3).map((p) => p.id),
    insufficientEvidence: !top,
    activeGroupCount,
    groups,
    personaScores,
    tiedCandidates: tied.length > 1 ? tied.map((p) => p.id) : [],
    tieBreakMethod: !top
      ? "none"
      : tied.length === 1
        ? "score"
        : peers.length === 1
          ? "independent-groups"
          : peers.filter((p) => p.evidence.length === top.evidence.length).length === 1
            ? "evidence-count"
            : "seeded-tie-break",
  };
}

/* ==========================================================================
   M23.4 — Personality Scoring V2.7 (`scoringVersion: "v2.7"`)
   Aligns behavioral choice mappings with the 12 updated ENGR66 personas:
   - chill ("อินเวอร์เตอร์"): introvert quiet small-group socializing (`Chill Zone::คุยเบา ๆ กับเพื่อน` -> chill)
   - social ("เอ็กโทรแว้ด"): extrovert cross-table mingling (`เดินสุ่มไปแจมสักกลุ่ม`, `ขอเป็นกองเชียร์ตัวตึง`, `Game Zone::เชียร์ทีม` -> social)
   - creativity ("ตากล้องไม่ยอมกิน"): camera/moment-capturing choices (`ภาพหมู่` -> creativity primary)
   - friendship ("คานรับน้ำหนักแก๊ง"): supporting & keeping the gang together (`ชวนเพื่อนในกลุ่มไปด้วยกัน`, `คุยกับเพื่อน`)
   - adventure ("ตัวเปิดโอเวอร์โหลด"): jumping in headfirst (`รีบขึ้นเวทีเลย`, `ไปต่อเลย!...`)
   Leaves V2.0–V2.6 historical evaluators completely untouched.
   ========================================================================== */

export const SCORING_V27_VERSION = "v2.7" as const;

export type ScoringV27Result = Omit<ScoringV21Result, "scoringVersion"> & {
  scoringVersion: typeof SCORING_V27_VERSION;
};

export const PARTY_MATRIX_V27 = {
  energy: {
    ...PARTY_MATRIX_V25.energy,
    ภาพหมู่: { primary: "creativity", secondary: "sentimental" },
    พบเพื่อนใหม่: { primary: "social" },
    คุยกับเพื่อน: { primary: "friendship", secondary: "sentimental" },
  },
  table_challenge: {
    ...PARTY_MATRIX_V25.table_challenge,
    รีบขึ้นเวทีเลย: { primary: "adventure", secondary: "social" },
    ขอเป็นกองเชียร์ตัวตึง: { primary: "social", secondary: "friendship" },
    "ขอนั่งดูชิล ๆ ดีกว่า": { primary: "chill" },
  },
  closing: {
    ...PARTY_MATRIX_V25.closing,
    พักคุยกัน: { primary: "chill", secondary: "sentimental" },
    เต้นเพลงสุดท้าย: { primary: "adventure", secondary: "music" },
  },
} as const satisfies Record<string, Record<string, Contribution>>;

const ZONE_ACTIONS_V27: Readonly<Record<string, Contribution>> = {
  ...ZONE_ACTIONS_V25,
  "Game Zone::เชียร์ทีม": { primary: "social", secondary: "friendship" },
  "Chill Zone::คุยเบา ๆ กับเพื่อน": { primary: "chill", secondary: "friendship" },
};

export const ENCOUNTER_MATRIX_V27: Readonly<Record<string, Contribution>> = {
  ...ENCOUNTER_MATRIX_V23,
  เดินเข้าไปหาแก๊งเพื่อนเก่า: { primary: "friendship", secondary: "sentimental" },
  เข้าไปทำความรู้จักเพื่อนใหม่: { primary: "social" },
  เดินไปหาคนพิเศษที่อยากเจอ: { primary: "romance", secondary: "sentimental" },
  เดินสุ่มไปแจมสักกลุ่ม: { primary: "social", secondary: "adventure" },
  ยิ้มทักทายแล้วขอเดินดูงานก่อน: { primary: "chill" },
};

export const SCENARIO_MATRIX_V27 = {
  solo_friend: {
    เข้าไปชวนคุย: { primary: "social", secondary: "friendship" },
    ชวนเพื่อนในกลุ่มไปด้วยกัน: { primary: "friendship", secondary: "leadership" },
    ยิ้มทักทายแล้วเดินต่อ: { primary: "chill" },
    เอาขนมไปฝากแล้วค่อยว่ากัน: { primary: "foodie", secondary: "friendship" },
  },
  stage_spotlight: {
    เปิดแฟลชมือถือแล้วร้องต่อให้ทั้งห้องร้องตาม: { primary: "music", secondary: "social" },
    "ท้าโต๊ะข้าง ๆ แข่งเปิดแฟลชและร้องประสานเสียงดูว่าโต๊ะไหนดังกว่า": { primary: "competitive" },
    "หยิบมือถือเก็บภาพบรรยากาศไฟมืด ๆ ไว้เป็นตำนาน": { primary: "creativity", secondary: "sentimental" },
    "อาศัยจังหวะนี้พักหูแล้วแวะเติมของว่างเงียบ ๆ": { primary: "foodie", secondary: "chill" },
  },
  last_15_min: {
    "ไปต่อเลย! คืนแบบนี้ไม่ได้มีบ่อย ๆ พรุ่งนี้ค่อยว่ากัน": { primary: "adventure", secondary: "social" },
    แวะไปนั่งแป๊บเดียวขอคุยกับเพื่อนให้หายคิดถึงก่อนกลับ: { primary: "friendship", secondary: "social" },
    "ช่วยเช็กทางกลับบ้านให้เพื่อน แล้วค่อยแยกย้ายอย่างปลอดภัย": { primary: "leadership", secondary: "friendship" },
    "ยิ้มปฏิเสธนุ่ม ๆ แล้วกลับไปพักเก็บความทรงจำดี ๆ ของคืนนี้": { primary: "sentimental", secondary: "chill" },
  },
} as const satisfies Record<string, Record<string, Contribution>>;

export function evaluatePersonalityV27(
  state: DreamState,
  relationship: keyof typeof RELATIONSHIP_MATRIX | null,
  seed = 66,
): ScoringV27Result {
  const points = () => ({
    personalityPreferences: 0,
    selectedActivities: 0,
    zoneActions: 0,
    encountersAndRelationship: 0,
    eventPriorities: 0,
  });
  const counts = points();
  const rows = ALL_PERSONA_IDS.map((id) => ({
    id,
    raw: points(),
    hits: points(),
    labels: new Set<string>(),
  }));
  const byId = new Map(rows.map((row) => [row.id, row]));
  const seen = new Set<string>();
  const entrance = state.story.encounterChoices[2];
  const romantic = relationship === "romance" || (!relationship && entrance === "เดินไปหาคนพิเศษที่อยากเจอ");

  function decayFactor(hits: number): number {
    if (hits <= 0) return 1;
    if (hits === 1) return 0.5;
    return 0.25;
  }

  function add(group: EvidenceGroupV21Id, label: string, cue: Contribution | undefined, weight = 2, skipDecay = false) {
    if (!cue || !Object.hasOwn(cue, "primary") || seen.has(label) || (cue.primary === "romance" && !romantic)) return;
    seen.add(label);
    counts[group] += 1;
    const award = (id: PersonaId, base: number) => {
      const row = byId.get(id)!;
      const factor = skipDecay ? 1 : decayFactor(row.hits[group]);
      row.hits[group] += 1;
      row.raw[group] += base * factor;
      row.labels.add(label);
    };
    award(cue.primary, weight);
    if (cue.secondary) award(cue.secondary, weight * 0.25);
  }

  for (const [id, matrix] of Object.entries(PARTY_MATRIX_V27)) {
    const choices = [...new Set(state.planning[id] ?? [])].filter((v) => Object.hasOwn(matrix, v));
    for (const choice of choices) {
      const cue = (matrix as Record<string, Contribution>)[choice];
      let weight = 2;
      if (id === "energy") {
        if (choice === "นั่งพัก") weight = 1.6;
        else {
          const baseTicket = choices.length === 1 ? 1.8 : choices.length === 2 ? 1.25 : 1.0;
          weight = choice === "ชิมอาหาร" ? baseTicket + 0.25 : baseTicket;
        }
      } else if (id === "closing") {
        weight = 1.6 / choices.length;
      }
      add(id === "energy" ? "selectedActivities" : "personalityPreferences", choice, cue, weight);
    }
  }

  for (const [zone, action] of Object.entries(state.story.zoneActions)) {
    const key = `${zone}::${action}`;
    let weight = 1.8;
    if (["Food Zone::แบ่งขนมกับเพื่อน", "Game Zone::ช่วยต่อสะพาน", "Karaoke::ร้องเพลงกับเพื่อน", "Dance Floor::เต้นกับเพื่อน"].includes(key)) {
      weight = 2.0;
    } else if (key === "Photobooth::ชมภาพก่อน") {
      weight = 1.7;
    } else if (key === "Food Zone::ดูเมนูก่อน") {
      weight = 1.6;
    } else if (["Karaoke::นั่งฟังเพลง", "Dance Floor::ฟังเพลงอยู่ข้าง ๆ"].includes(key)) {
      weight = 1.3;
    }
    add("zoneActions", action, ZONE_ACTIONS_V27[key], weight);
  }

  for (const [scene, choice] of Object.entries(state.story.encounterChoices)) {
    if (Number(scene) < 2) continue;
    add("encountersAndRelationship", choice, ENCOUNTER_MATRIX_V27[choice], 1.9);
  }

  for (const [scenarioId, choice] of Object.entries(state.story.scenarioChoices ?? {})) {
    if (!choice) continue;
    const matrix = (SCENARIO_MATRIX_V27 as Record<string, Record<string, Contribution>>)[scenarioId];
    if (!matrix) continue;
    add("encountersAndRelationship", choice, matrix[choice], 2.2);
  }

  if (relationship) {
    const { label, contribution } = RELATIONSHIP_MATRIX[relationship];
    add("encountersAndRelationship", label, contribution, relationship === "romance" ? 4.8 : 2.2, relationship === "romance");
  }

  const rawWithConsistency = new Map<PersonaId, number>();
  let grandTotal = 0;
  for (const row of rows) {
    const baseRaw = Object.values(row.raw).reduce((sum, n) => sum + n, 0);
    const groupCount = Object.values(row.raw).filter((v) => v > 0).length;
    const bonus = groupCount >= 2 ? (groupCount - 1) * 0.35 : 0;
    const totalForPersona = baseRaw + bonus;
    rawWithConsistency.set(row.id, totalForPersona);
    grandTotal += totalForPersona;
  }

  const totals = points();
  for (const g of GROUP_V21_IDS) for (const row of rows) totals[g] += row.raw[g];
  const groupSum = Object.values(totals).reduce((sum, n) => sum + n, 0);
  const activeGroupCount = GROUP_V21_IDS.filter((g) => counts[g] > 0).length;
  const groups = {} as ScoringV27Result["groups"];
  for (const g of GROUP_V21_IDS) {
    groups[g] = {
      weight: g === "eventPriorities" ? 0 : 1,
      effectiveWeight: groupSum ? totals[g] / groupSum : 0,
      active: counts[g] > 0,
      rawTotal: totals[g],
      denominator: totals[g],
      evidenceCount: counts[g],
    };
  }

  const personaScores: PersonaScoreV21[] = rows.map(({ id, raw, labels }) => {
    const rawScore = rawWithConsistency.get(id) ?? 0;
    const groupBreakdown = points();
    for (const g of GROUP_V21_IDS) groupBreakdown[g] = grandTotal ? round2((100 * raw[g]) / grandTotal) : 0;
    return {
      id,
      rawScore: round2(rawScore),
      score: grandTotal ? round2((100 * rawScore) / grandTotal) : 0,
      evidence: [...labels],
      groupCount: Object.values(raw).filter((v) => v > 0).length,
      groupBreakdown,
    };
  });

  const ranked = personaScores
    .filter((p) => p.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.groupCount - a.groupCount ||
        b.evidence.length - a.evidence.length ||
        seededTieRank(seed, b.id) - seededTieRank(seed, a.id),
    );

  const cfg = SCORING_V23_CONFIG.wildcard;
  if (
    ranked.length >= cfg.minActivePersonas &&
    activeGroupCount >= cfg.minActiveGroups &&
    seen.size >= cfg.minDistinctEvidence &&
    ranked[3].score >= ranked[0].score * cfg.balanceRatioMin
  ) {
    const card = personaScores.find((p) => p.id === "wildcard")!;
    card.score = round2(ranked[0].score * cfg.upliftFactor);
    card.rawScore = ranked.length;
    card.groupCount = activeGroupCount;
    card.evidence = [...new Set(ranked.map((p) => p.evidence[0]))].slice(0, 4);
    ranked.unshift(card);
  }

  const top = ranked[0];
  const tied = ranked.filter((p) => p.score === top?.score);
  const peers = tied.filter((p) => p.groupCount === top?.groupCount);
  return {
    scoringVersion: SCORING_V27_VERSION,
    seed,
    selectedPersonaId: top?.id ?? null,
    secondaryPersonaIds: ranked.slice(1, 3).map((p) => p.id),
    insufficientEvidence: !top,
    activeGroupCount,
    groups,
    personaScores,
    tiedCandidates: tied.length > 1 ? tied.map((p) => p.id) : [],
    tieBreakMethod: !top
      ? "none"
      : tied.length === 1
        ? "score"
        : peers.length === 1
          ? "independent-groups"
          : peers.filter((p) => p.evidence.length === top.evidence.length).length === 1
            ? "evidence-count"
            : "seeded-tie-break",
  };
}
