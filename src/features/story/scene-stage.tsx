import type { ReactNode } from "react";
import { AvatarRenderer } from "../avatar/avatar-renderer";
import type { AvatarConfig } from "../avatar/config";
import { sceneClock } from "./dream";

/** Composition describes the environment, not story state or a planning answer. */
const compositions = [
  {id:"bedroom",label:"ห้องนอน",actor:false},
  {id:"journey",label:"การเดินทาง",actor:false},
  {id:"entrance",label:"ทางเข้างาน",actor:true},
  {id:"dining",label:"โต๊ะอาหาร",actor:true},
  {id:"exploration",label:"สำรวจงาน",actor:true},
  {id:"concert",label:"เวทีคอนเสิร์ต",actor:false},
  {id:"activities",label:"ภารกิจร่วมกัน",actor:true},
  {id:"treasurer",label:"โต๊ะเหรัญญิก",actor:false},
  {id:"farewell",label:"ช่วงเวลาอำลา",actor:true},
  {id:"reveal",label:"กลับสู่ห้องนอน",actor:false},
] as const;

/** The actor belongs to the environment; the interaction surface is a separate sibling. */
export function SceneStage({scene,name,avatar,children}:{scene:number;name:string;avatar:AvatarConfig;children?:ReactNode}) {
  const composition=compositions[scene] ?? compositions[0];
  return <aside className="dream-character scene-stage" data-composition={composition.id} aria-label={`ฉาก ${composition.label}`}>
    {composition.actor && <div className="scene-actor"><span className="scene-ground" aria-hidden="true"/><AvatarRenderer config={avatar}/></div>}
    <div className="dream-character-meta"><p>{name}</p><small>{sceneClock(scene)}</small></div>
    {children && <div className="scene-caption">{children}</div>}
  </aside>;
}
