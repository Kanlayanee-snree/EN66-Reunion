import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { Persona } from "./dream";

/** Allowlisted fictional content only; no registration or free-text planning data. */
export function ResultSharePreview({avatar,persona}:{avatar:AvatarConfig;persona:Persona|null}) {
  return <figure className="result-share" aria-label="ตัวอย่างสำหรับแชร์"><div className="result-share-avatar"><AvatarRenderer config={avatar}/></div><figcaption><small>EN66 · DREAM PARTY</small><strong>คืนนี้มีเรื่อง</strong><span>{persona ?? "คืนในแบบของคุณ"}</span><small>เรื่องราวสมมติ · ตัวอย่างสำหรับแชร์</small></figcaption></figure>;
}
