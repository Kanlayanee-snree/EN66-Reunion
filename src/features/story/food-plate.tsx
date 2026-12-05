import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { AvatarConfig } from "../avatar/config";
import { resolvePreparedPose } from "../character-playground/pose-assets";
import { PreparedCharacter } from "../character-playground/prepared-character";
type FoodPlateProps = { options:readonly string[]; selected:readonly string[]; onToggle:(option:string)=>void; avatar?:AvatarConfig };

const foodArt:Record<string,{file:string; slot:string}> = {"อาหารไทย":{file:"food-thai.png",slot:"thai"}, "อาหารนานาชาติ":{file:"food-international.png",slot:"international"}, "อาหารมังสวิรัติ":{file:"food-vegetarian.png",slot:"vegetarian"}, "ของหวาน":{file:"food-dessert.png",slot:"dessert"}, "อาหารว่าง":{file:"food-snack.png",slot:"snack"}};

/** The plate is a view of the same draft answer as the menu, not a second response. */
export function FoodPlate({options,selected,onToggle,avatar}:FoodPlateProps) {
  const plateRef=useRef<HTMLDivElement>(null), menuRef=useRef<HTMLDivElement>(null), serial=useRef(0);
  const [flight,setFlight]=useState<{key:number;option:string;left:number;top:number;dx:number;dy:number;remove:boolean}|null>(null);
  useEffect(()=>{if(!flight)return;const key=flight.key;const timeout=setTimeout(()=>setFlight(previous=>previous?.key === key ? null : previous),1200);return ()=>clearTimeout(timeout);},[flight]);
  function toggle(option:string,event:MouseEvent<HTMLButtonElement>,remove:boolean) {
    const start=event.currentTarget.getBoundingClientRect();
    const target=remove ? [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("button[data-food-option]") ?? [])].find(button=>button.dataset.foodOption === option) : plateRef.current;
    const end=target?.getBoundingClientRect();
    if(end && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFlight({key:++serial.current,option,left:start.left+start.width/2,top:start.top+start.height/2,dx:end.left+end.width/2-start.left-start.width/2,dy:end.top+end.height/2-start.top-start.height/2,remove});
    else setFlight(null);
    onToggle(option);
  }
  // Only show the baked-in dessert eating pose when dessert is actually selected; use stand otherwise.
  const diningPose = selected.includes("ของหวาน") ? "eat" : "stand";
  const resolvedBear = avatar ? resolvePreparedPose(avatar, diningPose) : null;
  const fallbackBear = avatar && !resolvedBear?.asset && diningPose === "eat" ? resolvePreparedPose(avatar, "stand") : null;
  const activeBear = resolvedBear?.asset ?? fallbackBear?.asset ?? null;
  const activePose = resolvedBear?.asset ? diningPose : "stand";

  return <div className="food-builder">
    <p>คุณเลือกจากเมนูเพื่อจัดจาน และแตะรายการบนจานเพื่อนำออกได้</p>
    <div className="food-table">
      {avatar && activeBear && <div className="dining-character" data-scene-character="dining"><PreparedCharacter asset={activeBear} config={avatar} poseName={activePose} className="scene-prepared-bear" /></div>}
      <div className="food-plate" ref={plateRef} aria-label="จานอาหารที่คุณเลือก">
      {selected.length ? selected.map(option=>foodArt[option] && <button type="button" className={`food-sprite-on-plate food-slot-${foodArt[option].slot}`} data-in-flight={flight?.option === option && !flight.remove} key={option} aria-label={`นำ ${option} ออกจากจาน`} onClick={event=>toggle(option,event,true)}><Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="150px" /></button>) : <span className="food-empty">คุณยังไม่ได้เลือกอาหาร</span>}
      </div>
    </div>
    <div className="dream-options food-menu" ref={menuRef} aria-label="เมนูอาหารสมมติ">
      {options.map(option=><button type="button" key={option} data-food-option={option} aria-pressed={selected.includes(option)} onClick={event=>toggle(option,event,false)}>{foodArt[option] && <Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="80px" />}<span>{option}</span></button>)}
    </div>
    {flight && foodArt[flight.option] && <div key={flight.key} className="food-transfer" data-food-transfer={flight.option} style={{left:flight.left,top:flight.top,"--food-dx":`${flight.dx}px`,"--food-dy":`${flight.dy}px`} as CSSProperties} onAnimationEnd={()=>setFlight(previous=>previous?.key === flight.key ? null : previous)} aria-hidden="true"><Image src={`/images/phase3/${foodArt[flight.option].file}`} alt="" width={90} height={60}/></div>}
  </div>;
}
