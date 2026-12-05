import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import type { FutureResult } from "./dream";
import { personas, type PersonaId } from "./persona-catalog";

export function PersonaPortrait({id}:{id:PersonaId}) {
  const index=personas.findIndex(persona=>persona.id===id);
  return <span className="persona-portrait" role="img" aria-label={`ภาพ ${personas[index].name}`} style={{backgroundPosition:`${(index%4)*100/3}% ${Math.floor(index/4)*50}%`}} />;
}

/** Collectible personality card: highlights the persona illustration as the hero focus while keeping the bear as a companion badge. */
export function PersonalityCard({name,avatar,card,moments}:{name:string;avatar:AvatarConfig;card:FutureResult["personaCard"];moments:readonly string[]}) {
  const profile=personas.find(item=>item.id===card.personaId);
  const shown=card.personaScores.filter(item=>item.score>0).sort((a,b)=>b.score-a.score || personas.findIndex(item=>item.id===a.id)-personas.findIndex(item=>item.id===b.id));
  return <section className="persona-preview persona-collectible" data-persona-focus="hero" aria-label="การ์ดบุคลิกจากเรื่องสมมติ">
    <div className="persona-art persona-hero-stage">
      {profile ? <div className="persona-hero-medallion"><PersonaPortrait id={profile.id}/></div> : <div className="persona-hero-fallback" aria-hidden="true">✦</div>}
      <div className="persona-avatar persona-companion-badge" title="อวตารของคุณในคืนนี้"><AvatarRenderer config={avatar}/></div>
    </div>
    <div className="persona-body">
      <small className="persona-kicker">EN66 · COLLECTIBLE PERSONALITY CARD · บุคลิกจากเรื่องสมมติ · ไม่ใช่แบบทดสอบทางจิตวิทยา</small>
      <h2>{card.persona ?? "คืนในแบบของคุณ"}</h2>
      <p className="persona-desc">{name} · {profile?.description ?? "คุณเลือกจังหวะของคืนนี้ได้ด้วยตัวเอง"}</p>
      {card.secondaryPersonas.length>0 && <p className="persona-chips">{`อีกมุมของคุณ: ${card.secondaryPersonas.map(item=>personas.find(persona=>persona.id===item.id)?.name).join(" · ")}`}</p>}
      {card.evidence.length>0 && <p className="persona-evidence">{`เพราะคุณเลือกในเรื่อง: ${card.evidence.join(" · ")}`}</p>}
      {shown.length>0 && <details className="persona-details"><summary>ดูที่มาจากการเลือกของคุณ</summary><ul>{shown.map(item=><li key={item.id}>{personas.find(persona=>persona.id===item.id)?.name}: {item.evidence.join(" · ")}</li>)}</ul></details>}
      {moments.length>0 && <p className="persona-moments">{`ช่วงเวลาที่จำได้: ${moments.slice(0,2).join(" · ")}`}</p>}
    </div>
  </section>;
}
