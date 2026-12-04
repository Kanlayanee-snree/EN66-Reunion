import { describe, expect, it, vi } from "vitest";
import { resolvePose, resolveReviewedPose } from "./pose-assets";
import { createFramePlayer } from "./pose-player";
import { initialAvatar } from "../avatar/config";

describe("pose assets",()=>{
  it("resolves exact authored outfits and reports unavailable customization without substituting",()=>{
    const pose=resolveReviewedPose({...initialAvatar,outfit:"glam"},"star-wand");
    expect(pose.status).toBe("EXPERIMENTAL");
    expect(pose.asset?.outfit).toBe("glam");
    expect(pose.asset?.pose).toBe("star-wand");
    expect(resolveReviewedPose({...initialAvatar,fur:"gray"},"standing").status).toBe("MISSING");
    expect(resolveReviewedPose({...initialAvatar,accessory:"bow"},"standing").status).toBe("MISSING");
  });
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

it('resolves imported complete action poses without replacing unavailable selections', async () => {
  const { resolvePreparedPose } = await import('./pose-assets');
  expect(resolvePreparedPose(initialAvatar, 'sit_chairfree').asset?.pose).toBe('sit_chairfree');
  expect(resolvePreparedPose({...initialAvatar, outfit:'formal'}, 'dance').asset?.outfit).toBe('formal');
  expect(resolvePreparedPose({...initialAvatar, outfit:'glam'}, 'dance').status).toBe('MISSING');
  expect(resolvePreparedPose({...initialAvatar, fur:'gray'}, 'sit_chairfree').status).toBe('MISSING');
  expect(resolvePreparedPose({...initialAvatar, expression:'smile'}, 'stand').status).toBe('MISSING');
});

it('supports verified standing fur and rejects unverified or conflicting customization', async () => {
 const {resolvePreparedPose} = await import('./pose-assets');
 for (const outfit of ['casual','formal','gown','handsome','glam'] as const) {
  expect(resolvePreparedPose({...initialAvatar,outfit,fur:'cream'},'stand').status).toBe('EXPERIMENTAL');
 }
 expect(resolvePreparedPose({...initialAvatar,fur:'gray'},'sit_chairfree').status).toBe('MISSING');
 expect(resolvePreparedPose({...initialAvatar,accessory:'glasses'},'stand').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'formal',accessory:'bow'},'stand').status).toBe('MISSING');
 expect(resolvePreparedPose({...initialAvatar,expression:'smile'},'stand').status).toBe('MISSING');
});

it('uses the authored reduced-motion frame instead of a looping frame',()=>{
 const frame=vi.fn();
 const player=createFramePlayer({frames:['a','b','c'],frameMs:100,loop:true,onFrame:frame,onComplete:vi.fn(),reducedIndex:1});
 player.showReduced();expect(frame).toHaveBeenLastCalledWith('b',1);
});
