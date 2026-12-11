import { afterEach, describe, expect, it, vi } from "vitest";
import { createPacer, readingDelay, sceneReadingDelay, scenePassage } from "./pacing";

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
  it("includes visible narrative continuations in the scene reading time",()=>{
    const base="สั้น";
    const passage=scenePassage(base,[null,"เพื่อนสมมติชวนคุณฟังเพลงและเก็บเรื่องราวไว้ด้วยกัน",undefined]);
    expect(passage).toContain("เพื่อนสมมติ");
    expect(sceneReadingDelay(passage,1)).toBeGreaterThan(sceneReadingDelay(base,1));
    expect(passage).not.toContain("undefined");
  });
  it("allows longer scene introductions time to be read while respecting playback speed", () => {
    const longText="เพื่อนชวนคุณออกไปสำรวจงานด้วยกัน ".repeat(8);
    expect(sceneReadingDelay(longText,1)).toBeGreaterThan(readingDelay(longText,1));
    expect(sceneReadingDelay(longText,2)).toBe(sceneReadingDelay(longText,1)/2);
  });
  it("continues giving longer Thai passages proportionately more reading time beyond the old cap",()=>{
    const long="เพื่อนชวนคุณออกไปสำรวจงานด้วยกัน ".repeat(12);
    const longer=long.repeat(2);
    expect(sceneReadingDelay(longer,1)).toBeGreaterThan(sceneReadingDelay(long,1));
    expect(sceneReadingDelay(longer,2)).toBe(sceneReadingDelay(longer,1)/2);
  });
});
