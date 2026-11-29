import { afterEach, describe, expect, it, vi } from "vitest";
import { createPacer, readingDelay, sceneReadingDelay } from "./pacing";

afterEach(() => vi.useRealTimers());
describe("narrative pacing", () => {
  it("advances automatically, pauses, resumes and changes speed without duplicate timers", () => {
    vi.useFakeTimers();
    const advance = vi.fn();
    const pacer = createPacer(advance);
    pacer.schedule(2000, 1);
    vi.advanceTimersByTime(500);
    pacer.pause();
    vi.advanceTimersByTime(5000);
    expect(advance).not.toHaveBeenCalled();
    pacer.resume(2);
    vi.advanceTimersByTime(749);
    expect(advance).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(advance).toHaveBeenCalledTimes(1);
    pacer.schedule(2000, 1);
    pacer.cancel();
    vi.advanceTimersByTime(5000);
    expect(advance).toHaveBeenCalledTimes(1);
  });
  it("uses longer durations for longer text and scales with speed", () => {
    expect(readingDelay("ข้อความยาวกว่าข้อความสั้น", 1)).toBeGreaterThan(readingDelay("สั้น", 1));
    expect(readingDelay("ข้อความยาวกว่าข้อความสั้น", 2)).toBeLessThan(readingDelay("ข้อความยาวกว่าข้อความสั้น", 1));
  });
  it("allows longer scene introductions time to be read while respecting playback speed", () => {
    const longText="เพื่อนชวนคุณออกไปสำรวจงานด้วยกัน ".repeat(8);
    expect(sceneReadingDelay(longText,1)).toBeGreaterThan(readingDelay(longText,1));
    expect(sceneReadingDelay(longText,2)).toBe(sceneReadingDelay(longText,1)/2);
  });
});
