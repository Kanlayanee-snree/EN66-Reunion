import type { AvatarConfig } from "../avatar/config";
import type { ScoringV21Result, ScoringV22Result, ScoringV23Result, ScoringV24Result, ScoringV25Result, ScoringV26Result, ScoringV27Result } from "../story/persona-scoring-v2";
import type { PublicPopularityResponse } from "../server/popularity";
import type { Registration } from "./registration";
/** Baked into the isolated demo build; the demo launcher sets this explicitly. */
export const browserDemoMode = process.env.NEXT_PUBLIC_EN66_DEMO_MODE === "1";
export type StoryCheckpoint={scene:number;encounterDone:boolean;relationshipDone:boolean;replayExplorationDone:boolean;replayEnergyDone:boolean};

export type LocalRun = {
  id: string;
  revision: number;
  seed: number;
  avatar: AvatarConfig;
  state: {
    answers: Record<string, string[]>;
    story: { events: unknown[] };
    isReplay?: boolean;
    fictionalEnergy?: string[];
    checkpoint?: StoryCheckpoint;
    photos?: AvatarConfig[];
  };
};

export type AcceptedResult = {
  runId: string;
  revision: number;
  answers: Record<string, string[]>;
  story: {events:unknown[]};
  seed: number;
  photos: AvatarConfig[];
  avatar: AvatarConfig;
  scoring: ScoringV21Result | ScoringV22Result | ScoringV23Result | ScoringV24Result | ScoringV25Result | ScoringV26Result | ScoringV27Result;
  completedRuns?: number;
};

export type LocalSession = {
  mode: "synthetic-local-only" | "owner-approved-production";
  noticeText?:string|null;
  registered: boolean;
  sessionStatus: "active" | "anonymous" | "expired_or_revoked";
  participant: { major: string; luckyDraw: boolean } | null;
  drawAvailable?:boolean;
  collectionOpen?:boolean;
  activeRun: LocalRun | null;
  acceptedResult: AcceptedResult | null;
  history: AcceptedResult[];
  historyTruncated:boolean;
  noticeVersion: string;
};

export class PlayerApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(`HTTP ${status}: ${code}`);
    this.status = status;
    this.code = code;
  }
}

async function call<T>(path: string, method = "GET", data?: unknown, key?: string): Promise<T> {
  if (browserDemoMode) throw new PlayerApiError(0, "demo_api_disabled");
  let response: Response;
  try {
    response = await fetch(`/api/player/${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      ...(data === undefined
        ? {}
        : {
            headers: {
              "content-type": "application/json",
              ...(key ? { "idempotency-key": key } : {}),
            },
            body: JSON.stringify(data),
          }),
    });
  } catch {
    throw new PlayerApiError(0, "network_error");
  }
  if (!response.ok) {
    let code = "request_failed";
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) code = payload.error;
    } catch {
      /* ignore non-JSON error body */
    }
    throw new PlayerApiError(response.status, code);
  }
  return response.json() as Promise<T>;
}

export function createOperationKey(prefix = "op"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

let cachedSession: { value: LocalSession | null; expiresAt: number } | null = null;
let inflightSession: Promise<LocalSession | null> | null = null;

export function clearSessionCache() {
  cachedSession = null;
  inflightSession = null;
}

export const localPlayer = {
  session: async (): Promise<LocalSession | null> => {
    if (browserDemoMode) return null;
    if (cachedSession && cachedSession.expiresAt > Date.now()) {
      return cachedSession.value;
    }
    if (!inflightSession) {
      inflightSession = call<LocalSession | { mode: "memory-only" }>("session")
        .then((response) => {
          const val = response.mode === "memory-only" ? null : response;
          cachedSession = { value: val, expiresAt: Date.now() + 600_000 };
          return val;
        })
        .finally(() => {
          inflightSession = null;
        });
    }
    return inflightSession;
  },
  register: async (registration: Registration, noticeVersion: string) => {
    clearSessionCache();
    return call<{ registered: true }>("registration", "POST", {
      major:registration.major,luckyDraw:registration.luckyDraw,digits:registration.luckyDraw?registration.digits:'',
      ...(registration.luckyDraw?{name:registration.name}:{}),
      noticeVersion,
      acknowledged: true,
    });
  },
  withdrawDraw: async () => {
    clearSessionCache();
    return call<{ withdrawn: true }>("draw/withdraw", "POST", {});
  },
  optInDraw: async (input: { name: string; major: string; digits: string }) => {
    clearSessionCache();
    return call<{ registered: true }>("draw/opt-in", "POST", input);
  },
  run: async (avatar: AvatarConfig, replay = false) => {
    clearSessionCache();
    return call<LocalRun>("runs", "POST", replay ? { avatar, replay: true } : { avatar });
  },
  getRun: (id: string) => call<LocalRun>(`runs/${id}`),
  save: (
    id: string,
    revision: number,
    answers: Record<string, string[]>,
    story: { events: unknown[] },
    avatar: AvatarConfig,
    fictionalEnergy?: string[],
    checkpoint?: StoryCheckpoint,
    photos?: AvatarConfig[],
  ) => call<{ revision: number }>(`runs/${id}`, "PATCH", { revision, answers, story, avatar, ...(fictionalEnergy ? {fictionalEnergy} : {}), ...(checkpoint ? {checkpoint} : {}), ...(photos ? {photos} : {}) }),
  finalize: async (id: string, revision: number, key: string) => {
    clearSessionCache();
    return call<{
      runId: string;
      scoringVersion: "v2.1";
      selectedPersonaId: string | null;
      scoring: ScoringV21Result | ScoringV22Result | ScoringV23Result | ScoringV24Result | ScoringV25Result | ScoringV26Result | ScoringV27Result;
      acceptedRevision: number;
    }>(`runs/${id}/finalize`, "POST", { revision }, key);
  },
  result: () => call<AcceptedResult>("result"),
  updateResponse: async (revision: number, answers: Record<string, string[]>, key: string) => {
    clearSessionCache();
    return call<{ runId: string; revision: number; answers: Record<string, string[]> }>(
      "response",
      "PATCH",
      { revision, answers },
      key,
    );
  },
  popularity: (kind: "themes" | "artists" | "question", questionId?: string) =>
    call<PublicPopularityResponse>(
      kind === "question" && questionId
        ? `popularity?kind=question&questionId=${encodeURIComponent(questionId)}`
        : `popularity?kind=${kind}`,
    ),
};
