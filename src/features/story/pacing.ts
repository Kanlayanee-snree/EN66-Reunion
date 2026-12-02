export type Speed = 1 | 1.5 | 2;
export function readingDelay(text: string, speed: Speed): number {
  const count = Array.from(new Intl.Segmenter("th", { granularity: "grapheme" }).segment(text)).length;
  return Math.round(Math.min(7000, Math.max(1800, 1000 + count * 85)) / speed);
}
/** Include all visible story lines when estimating automatic reading time. */
export function scenePassage(base:string,extras:readonly (string|null|undefined)[]):string {
  return [base,...extras].filter((part):part is string=>Boolean(part)).join(" ");
}
/** Longer passive scene passages retain the same grapheme-based pace with a higher cap. */
export function sceneReadingDelay(text:string, speed:Speed):number {
  const count=Array.from(new Intl.Segmenter("th",{granularity:"grapheme"}).segment(text)).length;
  return Math.round(Math.min(14000,Math.max(1800,1000+count*85))/speed);
}

/** One cancellable timer; remaining time is preserved across pause and speed changes. */
export function createPacer(onAdvance: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = 0, started = 0, speed: Speed = 1;
  function cancel() { if (timer !== undefined) clearTimeout(timer); timer = undefined; }
  function pause() { if (timer !== undefined) { remaining = Math.max(0, remaining - (Date.now() - started) * speed); cancel(); } }
  function resume(nextSpeed: Speed) { cancel(); speed = nextSpeed; started = Date.now(); timer = setTimeout(() => { timer = undefined; remaining = 0; onAdvance(); }, remaining / speed); }
  return { schedule(duration: number, nextSpeed: Speed) { cancel(); remaining = duration; resume(nextSpeed); }, pause, resume, cancel };
}
