"use client";
import { useEffect, useRef, useState } from "react";
import { outfitOptions, type AvatarConfig } from "../avatar/config";
import { preparedPoseAssets, resolvePreparedAnimation, resolvePreparedPose, type PreparedAnimationName } from "./pose-assets";
import { PreparedCharacter } from "./prepared-character";
import { createFramePlayer, preloadFrames } from "./pose-player";

const poses = ["stand", "sit_chairfree", "wave_star", "wave_empty", "walk", "phone", "type_desk", "eat", "drink", "mic_cheer", "dance"] as const;
type Player = ReturnType<typeof createFramePlayer>;

export function PreparedPreview({ config, reduced, speed }: { config: AvatarConfig; reduced: boolean; speed: string }) {
  const [pose, setPose] = useState<string>("stand");
  const [background, setBackground] = useState("dark");
  const [animation, setAnimation] = useState<"none" | PreparedAnimationName>("none");
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const player = useRef<Player | null>(null);
  const resolved = resolvePreparedPose(config, pose);
  const animResolved = animation === "none" ? null : resolvePreparedAnimation(config, animation);

  useEffect(() => {
    if (animation === "none" || !animResolved?.clip) return;
    const clip = animResolved.clip;
    const frames = clip.order.map(index => clip.frames[index].src);
    const masks = clip.frames.map(item => item.furMask);
    let cancelled = false;
    const controller = createFramePlayer({
      frames,
      frameMs: clip.frameMs,
      reducedIndex: clip.reducedIndex,
      loop: true,
      onFrame: (_src, index) => setFrame(index),
      onComplete: () => {},
    });
    player.current = controller;
    preloadFrames([...new Set([...frames, ...masks])])
      .then(() => { if (!cancelled) setLoaded(true); })
      .catch(() => { if (!cancelled) setLoaded(false); });
    return () => { cancelled = true; controller.cancel(); player.current = null; };
  }, [animation, animResolved?.clip, reduced]);

  useEffect(() => { player.current?.setSpeed(Number(speed)); }, [speed, animation]);
  useEffect(() => {
    if (reduced) player.current?.showReduced();
    else if (playing && loaded) player.current?.play();
    else player.current?.pause();
  }, [reduced, playing, loaded, animation]);

  const activeClip = animResolved?.clip ?? null;
  const activeFrameAsset = activeClip ? activeClip.frames[activeClip.order[Math.min(frame, activeClip.order.length - 1)]] : null;

  return (
    <section className="prepared-review" aria-label="ภาพท่า M9B">
      <h2>ภาพท่าสมบูรณ์ M9B · ทดลอง</h2>
      <p>ภาพต้นฉบับพร้อมท่าทางใหม่ รองรับสีขนและเครื่องประดับตามจุดยึดที่ตรวจแล้วในท่าที่มี มีสีหน้ายิ้มและสนุกเฉพาะเสื้อยืดท่ายืน สีหน้าอื่นยังไม่รองรับ</p>
      <label>
        ท่า M9B{" "}
        <select value={pose} onChange={e => setPose(e.target.value)}>
          {poses.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </label>{" "}
      <label>
        พื้นหลัง{" "}
        <select value={background} onChange={e => setBackground(e.target.value)}>
          <option value="dark">เข้ม</option>
          <option value="light">อ่อน</option>
        </select>
      </label>
      <div className="prepared-stage" data-background={background}>
        {resolved.asset ? (
          <PreparedCharacter
            asset={resolved.asset}
            config={config}
            poseName={pose}
            label={`ภาพทดลอง ${config.outfit} ${pose} ${config.fur} ${config.accessory}`}
          />
        ) : (
          <p role="status">{resolved.reason}</p>
        )}
      </div>
      <details>
        <summary>ตารางท่าที่มีตามชุด</summary>
        <table>
          <thead>
            <tr><th>ชุด</th>{poses.map(p => <th key={p}>{p}</th>)}</tr>
          </thead>
          <tbody>
            {outfitOptions.map(outfit => (
              <tr key={outfit.id}>
                <th>{outfit.label}</th>
                {poses.map(p => (
                  <td key={p}>{preparedPoseAssets.some(a => a.outfit === outfit.id && a.pose === p) ? "ทดลอง" : "—"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <h3>เฟรมเคลื่อนไหวทดลอง · ชุดเสื้อยืดเท่านั้น</h3>
      <p>รองรับสีขนและเครื่องประดับด้วยมาสก์รายเฟรม รอตรวจความต่อเนื่องโดยผู้ใช้</p>
      <label>
        คลิป{" "}
        <select value={animation} onChange={e => { setAnimation(e.target.value as typeof animation); setLoaded(false); setPlaying(false); setFrame(0); }}>
          <option value="none">ปิด</option>
          <option value="wave">โบกมือ</option>
          <option value="walk">เดิน</option>
        </select>
      </label>
      {animation !== "none" && (activeFrameAsset ? (
        <>
          <div className="prepared-stage" data-background={background} data-anim-frame={frame + 1}>
            <PreparedCharacter
              asset={activeFrameAsset}
              config={config}
              poseName={animation}
              label={`เฟรม ${frame + 1} ของ ${animation}`}
            />
          </div>
          <p>เฟรม {frame + 1} · {loaded ? "พร้อม" : "กำลังโหลดหรือโหลดไม่สำเร็จ"}</p>
          <button type="button" disabled={!loaded || reduced} onClick={() => setPlaying(!playing)}>
            {playing ? "หยุดชั่วคราว" : "เล่น"}
          </button>{" "}
          <button type="button" disabled={!loaded || reduced} onClick={() => { player.current?.replay(); setPlaying(true); }}>
            เล่นใหม่
          </button>
        </>
      ) : (
        <p role="status">{animResolved?.reason ?? "คลิปนี้ยังไม่รองรับชุดหรือการปรับแต่งที่เลือก"}</p>
      ))}
    </section>
  );
}
