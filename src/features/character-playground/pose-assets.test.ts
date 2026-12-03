import { describe, expect, it, vi } from "vitest";
import { resolvePose } from "./pose-assets";
import { createFramePlayer } from "./pose-player";
import { initialAvatar } from "../avatar/config";

describe("pose assets",()=>{
  it("never substitutes a missing selected-outfit pose",()=>{
    expect(resolvePose(initialAvatar,"standing").status).toBe("APPROVED");
    expect(resolvePose({...initialAvatar,outfit:"glam"},"seated").status).toBe("MISSING");
    expect(resolvePose({...initialAvatar,outfit:"formal"},"wave").status).toBe("MISSING");
  });
  it("advances frames once, preserves pause, and cancels stale completion",()=>{
    vi.useFakeTimers(); const frame=vi.fn(),done=vi.fn();
    const p=createFramePlayer({frames:["a","b","c"],frameMs:100,loop:false,onFrame:frame,onComplete:done});
    p.play();vi.advanceTimersByTime(100);expect(frame).toHaveBeenLastCalledWith("b",1);
    p.pause();vi.advanceTimersByTime(1000);expect(done).not.toHaveBeenCalled();
    p.play();vi.advanceTimersByTime(200);expect(done).toHaveBeenCalledTimes(1);
    p.replay();p.cancel();vi.advanceTimersByTime(1000);expect(done).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

it("supports speed changes, reduced-motion final frame, and looping cancellation",()=>{
  vi.useFakeTimers(); const frame=vi.fn(),done=vi.fn();
  const p=createFramePlayer({frames:["a","b"],frameMs:100,loop:true,onFrame:frame,onComplete:done});
  p.play();vi.advanceTimersByTime(25);p.setSpeed(1.5);vi.advanceTimersByTime(50);expect(frame).toHaveBeenLastCalledWith("b",1);
  vi.advanceTimersByTime(67);expect(frame).toHaveBeenLastCalledWith("a",0);
  p.showReduced();expect(frame).toHaveBeenLastCalledWith("b",1);vi.advanceTimersByTime(1000);expect(done).not.toHaveBeenCalled();vi.useRealTimers();
});
