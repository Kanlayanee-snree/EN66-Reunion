"use client";
import {useState} from "react";
import {FoodPlate} from "./food-plate";
import {BeverageCounter} from "./beverage-counter";
import {PartyInteraction} from "./party-interactions";
import {questions,toggleSelection} from "./dream";
import "./dream.css";
export function FoodPreview(){
 const [kind,setKind]=useState<"food"|"drinks">("food");
 const [confirmed,setConfirmed]=useState(false);
 const [food,setFood]=useState<string[]>([]),[drinks,setDrinks]=useState<string[]>([]);
 const question=questions.find(item=>item.id===kind)!;
 const selection=kind === "food" ? food : drinks;
 function toggle(value:string){if(kind === "food")setFood(previous=>toggleSelection(question,previous,value));else setDrinks(previous=>toggleSelection(question,previous,value));}
 return <main className={`dream-screen dream-scene-3 food-preview food-preview-${kind}`}><header className="dream-header"><span>ตัวอย่างอาหารและเครื่องดื่ม · ข้อมูลชั่วคราว</span></header>
  <nav className="food-preview-nav"><button type="button" onClick={()=>{setKind("food");setConfirmed(false);}}>อาหาร</button><button type="button" onClick={()=>{setKind("drinks");setConfirmed(false);}}>เครื่องดื่ม</button></nav>
  <div className="food-preview-layout"><div className="scene-world-objects">{kind === "food" ? <FoodPlate options={question.options ?? []} selected={selection} onToggle={toggle}/> : <BeverageCounter selected={selection}/>}</div>
   <section className="dream-card" data-question-id={kind}><h2>{question.prompt}</h2>{kind === "drinks" && <PartyInteraction kind="drinks" options={question.options ?? []} selected={selection} onToggle={toggle} max={question.max} exclusive={["ไม่แน่ใจ"]}/>}<button type="button" className="dream-next" disabled={!selection.length} onClick={()=>{if(kind === "food")setKind("drinks");else setConfirmed(true);}}>ยืนยัน →</button>{confirmed && <p role="status">บันทึกตัวอย่างชั่วคราวแล้ว</p>}</section>
  </div>
 </main>;
}
