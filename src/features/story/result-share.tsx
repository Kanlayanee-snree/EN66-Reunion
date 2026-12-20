import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { Persona } from "./dream";
import { PersonaPortrait } from "./personality-card";
import { personas } from "./persona-catalog";
import type { ExportFormat } from "./result-export";

/** Allowlisted fictional content only; no registration or free-text planning data. */
export function ResultSharePreview({avatar,persona,format="4:5"}:{avatar:AvatarConfig;persona:Persona|null;format?:ExportFormat}) {
  const matched = persona ? personas.find(item => item.name === persona) : undefined;
  return <figure className="result-share" data-export-format={format} aria-label="ตัวอย่างสำหรับแชร์">
    <div className="result-share-visuals">
      {matched && <div className="result-share-persona"><PersonaPortrait id={matched.id}/></div>}
      <div className="result-share-avatar"><AvatarRenderer config={avatar}/></div>
    </div>
    <figcaption>
      <small>ENGR66 · DREAM PARTY · {format}</small>
      <strong>คืนนี้มีเรื่อง</strong>
      <span>{persona ?? "คืนในแบบของคุณ"}</span>
      <small>เรื่องราวสมมติ · ตัวอย่างสำหรับแชร์</small>
    </figcaption>
  </figure>;
}
