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
