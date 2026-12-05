import { useId } from "react";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";
type DrinkKind = "water"|"coffee"|"mocktail"|"alcohol"|"unsure"|"empty";
export function beverageAppearance(value?:string):{kind:DrinkKind;color:string} {
  switch(value){
    case "น้ำเปล่าและน้ำอัดลม": return {kind:"water",color:"#b9e2ef"};
    case "ชาและกาแฟ": return {kind:"coffee",color:"#775043"};
    case "ม็อกเทล": return {kind:"mocktail",color:"#ed9fa8"};
    case "แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต": return {kind:"alcohol",color:"#dfb76f"};
    case "ไม่แน่ใจ": return {kind:"unsure",color:"transparent"};
    default:return {kind:"empty",color:"transparent"};
  }
}
/** An illustration of the most recently selected option; the answer remains multi-select. */
export function BeverageCounter({selected,avatar}:{selected:readonly string[];avatar?:AvatarConfig}) {
  const current=selected.at(-1), {kind,color}=beverageAppearance(current);
  const maskId=useId();
  // Only show the baked-in mocktail drinking pose when mocktail is selected; use stand otherwise.
  const drinkPose = kind === "mocktail" ? "drink" : "stand";
  const resolvedBear = avatar ? resolvePreparedPose(avatar, drinkPose) : null;
  const fallbackBear = avatar && !resolvedBear?.asset && drinkPose === "drink" ? resolvePreparedPose(avatar, "stand") : null;
  const activeBear = resolvedBear?.asset ?? fallbackBear?.asset ?? null;
  const activePose = resolvedBear?.asset ? drinkPose : "stand";
  return <section className="beverage-counter" aria-label="เคาน์เตอร์เครื่องดื่ม" data-drink-kind={kind}>
    <div className="beverage-shelf" aria-hidden="true"><span/><span/><span/></div>
    <div className="beverage-surface">
      {avatar && activeBear && <div className="beverage-character" data-scene-character="beverage"><PreparedCharacter asset={activeBear} config={avatar} poseName={activePose} className="scene-prepared-bear" /></div>}
      <svg key={current ?? "empty"} viewBox="0 0 240 260" role="img" aria-label={current ? `ตัวอย่าง ${current}` : "แก้วว่าง"}>
      <defs><clipPath id={maskId}><path d={kind === "mocktail" ? "M44 48 H196 L140 143 H100 Z" : "M61 42 H179 L164 219 Q120 231 76 219 Z"}/></clipPath></defs>
      <path d={kind === "mocktail" ? "M44 48 H196 L140 143 V209 H175 V222 H65 V209 H100 V143 Z" : "M61 42 H179 L164 219 Q120 231 76 219 Z"} fill="#fff0df55" stroke="#fff0df" strokeWidth="5"/>
      {kind !== "empty" && kind !== "unsure" && <g clipPath={`url(#${maskId})`}><rect className="beverage-liquid" data-liquid="true" x="40" y="94" width="160" height="140" fill={color}/>{(kind === "water" || kind === "mocktail") && <g className="beverage-ice" fill="#ffffffb8" stroke="#fff" strokeWidth="2"><rect x="82" y="115" width="28" height="27" rx="5" transform="rotate(8 96 128)"/><rect x="130" y="135" width="27" height="25" rx="5" transform="rotate(-12 143 148)"/></g>}{kind === "water" && <g fill="#fff" opacity=".8"><circle cx="105" cy="174" r="3"/><circle cx="145" cy="160" r="3"/><circle cx="126" cy="192" r="3"/></g>}</g>}
      {kind === "mocktail" && <g data-garnish="citrus"><circle cx="180" cy="48" r="23" fill="#f4ca83" stroke="#fff0df" strokeWidth="4"/><path d="M180 29 V67 M162 48 H198 M168 36 L192 60 M192 36 L168 60" stroke="#fff0df" strokeWidth="2"/></g>}
      {kind === "coffee" && <path d="M91 32 Q82 18 94 6 M125 32 Q116 18 128 6" fill="none" stroke="#fff0df" strokeWidth="4" strokeLinecap="round"/>}
      {kind === "alcohol" && <path d="M75 58 Q120 64 165 58" fill="none" stroke="#fff0df" strokeWidth="3"/>}
    </svg></div>
    {(kind === "empty" || kind === "unsure") && <p>{kind === "unsure" ? "คุณยังไม่ระบุเครื่องดื่ม" : "คุณเลือกเครื่องดื่มเพื่อดูตัวอย่าง"}</p>}
  </section>;
}
