import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";

/** The preview intentionally accepts only information suitable for a fictional poster. */
export function DreamPoster({name,avatar,theme}:{name:string;avatar:AvatarConfig;theme?:string}) {
  return <figure className="dream-poster" aria-label="โปสเตอร์งานในจินตนาการ">
    <div className="dream-poster-avatar"><AvatarRenderer config={avatar}/></div>
    <figcaption><small>ENGR66 · Dream Party</small><strong>คืนนี้มีเรื่อง</strong><span>{name} · {theme || "ค่ำคืนในจินตนาการ"}</span><small>ภาพจำลอง · ยังไม่ใช่งานจริง</small></figcaption>
  </figure>;
}
