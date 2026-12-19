import { describe, expect, it, vi } from "vitest";
import { resolvePose, resolveReviewedPose, resolvePreparedAnimation } from "./pose-assets";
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
  expect(resolvePreparedPose({...initialAvatar, fur:'gray'}, 'sit_chairfree').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar, expression:'sleepy'}, 'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar, outfit:'glam', expression:'sleepy', fur:'dark'}, 'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar, outfit:'gown', expression:'smile', fur:'cream'}, 'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar, outfit:'formal', expression:'fun', fur:'gray'}, 'stand').status).toBe('EXPERIMENTAL');
});

it('supports verified fur masks and calibrated accessories across compatible poses while rejecting conflicts', async () => {
 const {resolvePreparedPose, resolvePreparedAnimation, preparedNpcAssets} = await import('./pose-assets');
 for (const outfit of ['casual','formal','gown','handsome','glam'] as const) {
  expect(resolvePreparedPose({...initialAvatar,outfit,fur:'cream'},'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar,outfit,fur:'dark',accessory:'glasses'},'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar,outfit,accessory:'crown'},'stand').status).toBe('EXPERIMENTAL');
  expect(resolvePreparedPose({...initialAvatar,outfit,accessory:'flower'},'stand').status).toBe('EXPERIMENTAL');
 }
 expect(resolvePreparedPose({...initialAvatar,fur:'gray'},'sit_chairfree').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'formal',fur:'dark',accessory:'glasses'},'type_desk').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'formal',accessory:'bow'},'stand').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'formal',accessory:'bow'},'stand').asset?.accessoryBoxes.bow.href).toContain('bow-formal.svg');
 expect(resolvePreparedPose({...initialAvatar,outfit:'handsome',accessory:'bow'},'stand').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'casual',accessory:'bow'},'drink').status).toBe('MISSING');
 expect(resolvePreparedPose({...initialAvatar,outfit:'casual',accessory:'bow'},'sit_chairfree').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,expression:'sleepy'},'stand').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'gown'},'dance').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'gown',fur:'cream',accessory:'crown'},'mic_cheer').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'glam',fur:'dark',accessory:'glasses'},'wave_empty').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'handsome',fur:'gray',accessory:'flower'},'walk').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedAnimation({...initialAvatar,fur:'dark',accessory:'glasses'},'wave').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedAnimation({...initialAvatar,outfit:'formal'},'wave').status).toBe('MISSING');
 expect(resolvePreparedAnimation({...initialAvatar,expression:'smile'},'walk').status).toBe('MISSING');
 expect(preparedNpcAssets.pim.setup).toContain('/images/npc/m9b/pim/setup_upside_down.webp');
 expect(preparedNpcAssets.khao.cast).toContain('/images/npc/m9b/khao/cast.webp');
});

it('uses the authored reduced-motion frame instead of a looping frame',()=>{
 const frame=vi.fn();
 const player=createFramePlayer({frames:['a','b','c'],frameMs:100,loop:true,onFrame:frame,onComplete:vi.fn(),reducedIndex:1});
 player.showReduced();expect(frame).toHaveBeenLastCalledWith('b',1);
});

it('resolves new seated outfits and exact authored casual expressions without substitution',async()=>{
 const {resolvePreparedPose}=await import('./pose-assets');
 for(const outfit of ['formal','gown','handsome','glam'] as const) expect(resolvePreparedPose({...initialAvatar,outfit},'sit_chairfree').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,expression:'smile'},'stand').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,expression:'smile'},'sit_chairfree').status).toBe('MISSING');
 expect(resolvePreparedPose({...initialAvatar,outfit:'gown'},'eat').status).toBe('MISSING');
});

it('exposes V3.2 validated singing and dance clips across all 4 fur colors and calibrated accessories',()=>{
 expect(resolvePreparedAnimation({...initialAvatar,fur:'light',accessory:'none'},'sing').clip?.frameMs).toBe(220);
 expect(resolvePreparedAnimation({...initialAvatar,fur:'light',accessory:'none'},'dance').clip?.frameMs).toBe(190);
 expect(resolvePreparedAnimation({...initialAvatar,fur:'dark',accessory:'glasses'},'sing').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedAnimation({...initialAvatar,fur:'cream',accessory:'crown'},'dance').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedAnimation({...initialAvatar,accessory:'bow'},'sing').status).toBe('MISSING');
 expect(resolvePreparedAnimation({...initialAvatar,expression:'sleepy'},'dance').status).toBe('MISSING');
});

it('resolves V3.2 verified party poses across 4 fur colors and reclassifies glam/mic_cheer to fun',async()=>{
 const {resolvePreparedPose}=await import('./pose-assets');
 for (const pose of ['dance','drink','eat','mic_cheer']) {
  expect(resolvePreparedPose({...initialAvatar,outfit:'handsome'},pose).asset?.pose).toBe(pose);
  expect(resolvePreparedPose({...initialAvatar,outfit:'handsome',fur:'dark',accessory:'glasses'},pose).status).toBe('EXPERIMENTAL');
 }
 expect(resolvePreparedPose({...initialAvatar,outfit:'glam',fur:'cream',accessory:'flower'},'drink').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'glam',expression:'blank'},'mic_cheer').status).toBe('MISSING');
 expect(resolvePreparedPose({...initialAvatar,outfit:'glam',expression:'fun',fur:'dark',accessory:'crown'},'mic_cheer').status).toBe('EXPERIMENTAL');
 expect(resolvePreparedPose({...initialAvatar,outfit:'handsome',accessory:'bow'},'eat').status).toBe('MISSING');
});
