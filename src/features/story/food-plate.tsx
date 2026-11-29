import Image from "next/image";
type FoodPlateProps = { options:readonly string[]; selected:readonly string[]; onToggle:(option:string)=>void };

const foodArt:Record<string,{file:string; slot:string}> = {"อาหารไทย":{file:"food-thai.png",slot:"thai"}, "อาหารนานาชาติ":{file:"food-international.png",slot:"international"}, "อาหารมังสวิรัติ":{file:"food-vegetarian.png",slot:"vegetarian"}, "ของหวาน":{file:"food-dessert.png",slot:"dessert"}, "อาหารว่าง":{file:"food-snack.png",slot:"snack"}};

/** The plate is a view of the same draft answer as the menu, not a second response. */
export function FoodPlate({options,selected,onToggle}:FoodPlateProps) {
  return <div className="food-builder">
    <p>คุณเลือกจากเมนูเพื่อจัดจาน และแตะรายการบนจานเพื่อนำออกได้</p>
    <div className="food-table"><div className="food-plate" aria-label="จานอาหารที่คุณเลือก">
      {selected.length ? selected.map(option=>foodArt[option] && <button type="button" className={`food-sprite-on-plate food-slot-${foodArt[option].slot}`} key={option} aria-label={`นำ ${option} ออกจากจาน`} onClick={()=>onToggle(option)}><Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="150px" /></button>) : <span className="food-empty">คุณยังไม่ได้เลือกอาหาร</span>}
    </div>
    </div>
    <div className="dream-options food-menu" aria-label="เมนูอาหารสมมติ">
      {options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} onClick={()=>onToggle(option)}>{foodArt[option] && <Image src={`/images/phase3/${foodArt[option].file}`} alt="" width={1536} height={1024} sizes="80px" />}<span>{option}</span></button>)}
    </div>
  </div>;
}
