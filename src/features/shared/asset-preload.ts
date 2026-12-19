import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";

const loadedUrls = new Set<string>();
const inFlightUrls = new Set<string>();

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

export function shouldSkipSpeculativePreload(): boolean {
  if (typeof navigator === "undefined") return false;
  const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

export function isLoadedOrPending(url: string): boolean {
  return loadedUrls.has(url) || inFlightUrls.has(url);
}

export function resetPreloadRegistryForTests(): void {
  loadedUrls.clear();
  inFlightUrls.clear();
}

function defaultMaxConcurrent(): number {
  if (typeof window !== "undefined" && window.innerWidth <= 700) return 2;
  return 3;
}

/**
 * Bounded, deduplicated progressive image preloader for local `/images/*` assets.
 * Uses idle scheduling by default so current-scene critical assets are never starved.
 * Returns a cancellation callback that aborts queued (not-yet-started) preloads.
 */
export function preloadAssets(
  urls: readonly string[],
  options?: { maxConcurrent?: number; immediate?: boolean },
): () => void {
  if (typeof window === "undefined" && typeof Image === "undefined") return () => {};
  if (shouldSkipSpeculativePreload()) return () => {};

  const queue: string[] = [];
  const seenLocal = new Set<string>();
  for (const url of urls) {
    if (!url || !url.startsWith("/") || url.startsWith("//")) continue;
    if (seenLocal.has(url) || loadedUrls.has(url) || inFlightUrls.has(url)) continue;
    seenLocal.add(url);
    queue.push(url);
  }
  if (queue.length === 0) return () => {};

  let cancelled = false;
  let active = 0;
  let idleHandle: number | null = null;
  let timerHandle: ReturnType<typeof setTimeout> | null = null;
  const limit = Math.max(1, options?.maxConcurrent ?? defaultMaxConcurrent());

  const pump = () => {
    if (cancelled) return;
    while (active < limit && queue.length > 0) {
      const nextUrl = queue.shift()!;
      if (loadedUrls.has(nextUrl) || inFlightUrls.has(nextUrl)) continue;
      inFlightUrls.add(nextUrl);
      active += 1;
      const img = new Image();
      img.decoding = "async";
      const finish = (ok: boolean) => {
        inFlightUrls.delete(nextUrl);
        if (ok) loadedUrls.add(nextUrl);
        img.onload = null;
        img.onerror = null;
        active = Math.max(0, active - 1);
        if (!cancelled) pump();
      };
      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = nextUrl;
    }
  };

  if (options?.immediate) {
    pump();
  } else if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    idleHandle = window.requestIdleCallback(() => {
      idleHandle = null;
      pump();
    }, { timeout: 220 });
  } else {
    timerHandle = setTimeout(() => {
      timerHandle = null;
      pump();
    }, 160);
  }

  return () => {
    cancelled = true;
    queue.length = 0;
    if (idleHandle !== null && typeof window !== "undefined" && "cancelIdleCallback" in window) {
      window.cancelIdleCallback(idleHandle);
    }
    if (timerHandle !== null) clearTimeout(timerHandle);
  };
}

function addPose(urls: string[], avatar: AvatarConfig, pose: string) {
  const resolved = resolvePreparedPose(avatar, pose);
  if (!resolved.asset) return;
  urls.push(resolved.asset.src);
  if (avatar.fur !== "light") urls.push(resolved.asset.furMask);
}

/**
 * Returns only the immediate upcoming scene (`scene + 1`) backgrounds, NPCs,
 * key prop art, and the player's own outfit pose—never preloading the whole game.
 */
export function buildScenePreloadUrls(scene: number, avatar: AvatarConfig): string[] {
  const urls: string[] = [];
  switch (scene) {
    case 0:
      urls.push("/images/phase3/travel.webp", "/images/phase3/venue-hotel-v1.webp");
      addPose(urls, avatar, "stand");
      break;
    case 1:
      urls.push(
        "/images/phase3/entrance-v2.webp",
        "/images/phase3/venue-hotel-v1.webp",
        "/images/phase3/venue-outdoor-v1.webp",
        "/images/npc/m22/friend-a.webp",
        "/images/npc/m22/friend-a-face.webp",
      );
      addPose(urls, avatar, "wave_empty");
      break;
    case 2:
      urls.push(
        "/images/phase3/scene-food-floor-v1.webp",
        "/images/npc/m9b/khao/cast.webp",
        "/images/phase3/food-thai.webp",
        "/images/phase3/food-international.webp",
        "/images/phase3/food-dessert.webp",
        "/images/phase3/food-snack.webp",
      );
      addPose(urls, avatar, "eat");
      break;
    case 3:
      urls.push(
        "/images/phase3/scene-exploration-floor-v1.webp",
        "/images/phase3/floorplan-v1.webp",
        "/images/npc/m9b/pim/cast.webp",
      );
      addPose(urls, avatar, "walk");
      break;
    case 4:
      urls.push(
        "/images/phase3/scene-stage-floor-v1.webp",
        "/images/npc/m9b/note/cast.webp",
        "/images/npc/m9b-v3/note/sing_cheer.webp",
        "/images/npc/m9b-v3/prae/invite_dance.webp",
      );
      break;
    case 5:
      urls.push(
        "/images/phase3/scene-activity-floor-v1.webp",
        "/images/npc/m9b/ton/cast.webp",
        "/images/npc/m9b-v3/ton/paper_bridge.webp",
      );
      addPose(urls, avatar, "mic_cheer");
      break;
    case 6:
      urls.push(
        "/images/phase3/treasurer-v2.webp",
        "/images/m12/treasurer-ledger.webp",
      );
      addPose(urls, avatar, "stand");
      break;
    case 7:
      urls.push(
        "/images/phase3/farewell-v1.webp",
        "/images/phase3/zone-photo.webp",
        "/images/phase3/zone-game.webp",
        "/images/phase3/zone-karaoke.webp",
      );
      addPose(urls, avatar, "wave_empty");
      break;
    case 8:
      urls.push(
        "/images/opening/room.webp",
        "/images/phase3/persona-portraits-v1.webp",
        "/images/phase3/oracle-card-back-v1.webp",
      );
      break;
    default:
      break;
  }
  return urls;
}
