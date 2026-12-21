import {useEffect,useRef,useState,type CSSProperties} from "react";
import {ticketFlight} from "./ticket-flight";
import { budgetValid, dressCodeSuggestions, moveRanked } from "./dream";
import { ThaiText } from "./thai-text";
type Kind = "drinks"|"genres"|"performance"|"budget_comfort"|"budget_max"|"priorities";
type Props = {kind:Kind; options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void; max?:number; labels?:Record<string,string>; comfortable?:string; exclusive?:readonly string[]};

/** Ticket slots and stations edit the same Energy Ticket answer; hideStations keeps answer buttons inside the Question Card. */
export function EnergyTickets({options,selected,onToggle,hideStations=false}:{options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void; hideStations?:boolean}) {
  const allocations=selected.filter(value=>value !== "นั่งพัก");
  const wallet=useRef<HTMLDivElement>(null), stations=useRef<HTMLDivElement>(null), serial=useRef(0);
  const [flight,setFlight]=useState<{key:number;option:string;remove:boolean;left:number;top:number;dx:number;dy:number}|null>(null);
  useEffect(()=>{if(!flight)return;const key=flight.key;const timer=setTimeout(()=>setFlight(current=>current?.key===key?null:current),1200);return()=>clearTimeout(timer);},[flight]);
  function toggle(option:string) {
    const isSelected=selected.includes(option);
    const station=[...(stations.current?.querySelectorAll<HTMLButtonElement>("button[data-station]") ?? [])].find(button=>button.dataset.station===option);
    const start=(isSelected?station:wallet.current)?.getBoundingClientRect(), end=(isSelected?wallet.current:station)?.getBoundingClientRect();
    if(option!=="นั่งพัก" && start && end && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFlight({key:++serial.current,option,remove:isSelected,...ticketFlight(start,end)}); else setFlight(null);
    onToggle(option);
  }
  return <section className={`energy-game golden-tickets-stage${hideStations ? " energy-game-stage-only" : ""}`} data-golden-tickets="true" data-ticket-count={allocations.length} aria-label="คืนนี้อยากทำอะไรที่สุด?">
    <header className="energy-simple-header golden-tickets-header">
      <h2 className="energy-simple-title">จะใช้ตั๋วกับกิจกรรมไหน?</h2>
      <p className="energy-simple-hint">เลือกกิจกรรมได้สูงสุด 3 อย่าง · แตะตัวเลือกเดิมอีกครั้งเพื่อยกเลิก</p>
      <div className="energy-capacity-bar golden-star-counter" aria-label={`เลือกแล้ว ${allocations.length} จาก 3`}>
        <span className="golden-stars" aria-hidden="true">
          {[0,1,2].map(slot=><span key={slot} className={`energy-pip${allocations[slot] ? " used" : ""}`}>{allocations[slot] ? "★" : "☆"}</span>)}
        </span>
        <small>{selected.includes("นั่งพัก") ? "เลือกพักผ่อน · ไม่ต้องเลือกกิจกรรม" : `เลือกแล้ว ${allocations.length} / 3 · ตั๋วว่าง ${3-allocations.length} ใบ`}</small>
      </div>
    </header>
    <div className="energy-wallet golden-ticket-list" ref={wallet} aria-label={`ตั๋วว่าง ${3-allocations.length} ใบ`}>
      {[0,1,2].map(index=>{
        const serial = `0${index+1}`;
        const item = allocations[index];
        const artDecoFrame = (
          <svg className="golden-ticket-artdeco-frame" viewBox="0 0 264 96" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path
              d="M14 6 H250 Q258 6 258 14 V82 Q258 90 250 90 H14 Q6 90 6 82 V14 Q6 6 14 6 Z"
              fill="none"
              stroke="#c5933d"
              strokeWidth="1.2"
              strokeOpacity="0.78"
            />
            <path
              d="M19 10.5 H245 C247 14 250 17 253.5 19 V77 C250 79 247 82 245 85.5 H19 C17 82 14 79 10.5 77 V19 C14 17 17 14 19 10.5 Z"
              fill="none"
              stroke="#c5933d"
              strokeWidth="0.85"
              strokeOpacity="0.58"
            />
            <path
              d="M12 22 C16 20 20 16 22 12 M252 22 C248 20 244 16 242 12 M12 74 C16 76 20 80 22 84 M252 74 C248 76 244 80 242 84"
              fill="none"
              stroke="#b68029"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M116 10.5 L132 6.5 L148 10.5 M116 85.5 L132 89.5 L148 85.5"
              fill="none"
              stroke="#c5933d"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="15,48 18.5,44.5 22,48 18.5,51.5" fill="#c5933d" fillOpacity="0.65" />
            <polygon points="242,48 245.5,44.5 249,48 245.5,51.5" fill="#c5933d" fillOpacity="0.65" />
          </svg>
        );
        const starMedallion = (
          <svg className="golden-ticket-medallion" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
            <circle cx="20" cy="20" r="16.5" fill="none" stroke="#f4ca83" strokeWidth="1" strokeOpacity="0.62" />
            <circle cx="20" cy="20" r="13.5" fill="none" stroke="#f4ca83" strokeWidth="0.65" strokeDasharray="2 2" strokeOpacity="0.55" />
            <path d="M20 7.5 22.3 15.8 30.5 20 22.3 24.2 20 32.5 17.7 24.2 9.5 20 17.7 15.8Z" fill="#f4ca83" />
            <path d="M20 12 21.3 17.5 26.8 20 21.3 22.5 20 28 18.7 22.5 13.2 20 18.7 17.5Z" fill="#fff4d6" fillOpacity="0.68" />
          </svg>
        );
        return (
          <div
            className={`energy-ticket golden-ticket-card ${item ? "allocated" : "empty"}`}
            data-ticket-style="art-deco-keepsake"
            data-ticket-serial={serial}
            data-in-flight={Boolean(item && flight?.option === item && !flight.remove)}
            key={index}
          >
            <span className="golden-ticket-main">
              {artDecoFrame}
              <span className="golden-ticket-copy">
                <span className="golden-ticket-admit" aria-hidden="true">ENGR66 · ADMIT ONE</span>
                {item ? (
                  <span className="golden-ticket-activity"><ThaiText text={item} /></span>
                ) : (
                  <span className="golden-ticket-placeholder"><ThaiText text="เลือกกิจกรรม" /></span>
                )}
              </span>
            </span>
            <span className="golden-ticket-perf" aria-hidden="true" />
            <span className="golden-ticket-stub" aria-hidden="true">
              {starMedallion}
              <span className="golden-ticket-serial">{serial}</span>
            </span>
          </div>
        );
      })}
    </div>
    {!hideStations && <div className="dream-options energy-stations" ref={stations} aria-label="สถานีกิจกรรมคืนนี้">{options.map(option=><button type="button" key={option} data-station={option} aria-pressed={selected.includes(option)} disabled={option !== "นั่งพัก" && !selected.includes(option) && allocations.length>=3} onClick={()=>toggle(option)}><span aria-hidden="true">✦ </span><ThaiText text={option} /></button>)}</div>}
    {flight && <div key={flight.key} className="energy-transfer" data-ticket-flight="true" aria-hidden="true" style={{left:flight.left,top:flight.top,"--ticket-dx":`${flight.dx}px`,"--ticket-dy":`${flight.dy}px`} as CSSProperties} onAnimationEnd={()=>setFlight(current=>current?.key===flight.key?null:current)}>ENGR66 ✦</div>}
  </section>;
}

/** Energy station selection buttons designed to live inside the main Question Card. */
export function EnergyStationControls({options,selected,onToggle}:{options:readonly string[]; selected:readonly string[]; onToggle:(value:string)=>void}) {
  const allocations=selected.filter(value=>value !== "นั่งพัก");
  return <div className="dream-options energy-stations" aria-label="สถานีกิจกรรมคืนนี้">{options.map(option=><button type="button" key={option} data-station={option} aria-pressed={selected.includes(option)} disabled={option !== "นั่งพัก" && !selected.includes(option) && allocations.length>=3} onClick={()=>onToggle(option)}><span aria-hidden="true">✦ </span><ThaiText text={option} /></button>)}</div>;
}

/** The stage edits the same ordered text answer; no booking or additional answer is created. */
export function ArtistLineup({artists,onChange}:{artists:readonly string[]; onChange:(artists:string[])=>void}) {
  return <section className="artist-stage" aria-label="เวทีศิลปินที่อยากชวนมา">
    <h3>✦ เวทีศิลปินที่อยากชวนมา ✦</h3><p>คุณปรับลำดับหรือนำรายชื่อออกได้</p>
    {artists.length ? <ol className="artist-order" aria-label="ลำดับศิลปินที่คุณเสนอ">{artists.map((artist,index)=><li key={`${index}-${artist}`}><span>{artist}</span><div><button type="button" disabled={index===0} aria-label={`เลื่อน ${artist} ขึ้น`} onClick={()=>onChange(moveRanked(artists,index,-1))}>↑</button><button type="button" disabled={index===artists.length-1} aria-label={`เลื่อน ${artist} ลง`} onClick={()=>onChange(moveRanked(artists,index,1))}>↓</button><button type="button" aria-label={`นำ ${artist} ออกจากรายการ`} onClick={()=>onChange(artists.filter((_,i)=>i!==index))}>×</button></div></li>)}</ol> : <p>คุณยังไม่เสนอศิลปิน ข้ามข้อนี้ได้</p>}
  </section>;
}

/** Decorative garment sketches describe event dress codes; they are not avatar configuration. */
export function DressCodePreview({option}:{option:string}) {
  const formal=option === "กาลา", smart=option === "สมาร์ตแคชชวล", retro=option === "ย้อนยุค", workshop=option === "เสื้อช็อป", fancy=option === "แฟนซี";
  if (formal) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M28 43h24l3 29H43l-3-21-3 21H25z" fill="#373255" stroke="#f4ca83" strokeWidth="1.5"/>
    <path d="M27 12 17 17 11 40l10 3 4-13-1 24h32l-1-24 4 13 10-3-6-23-10-5-13 8z" fill="#49436d" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="m28 13 12 17 12-17-5 23-7 8-7-8z" fill="#fff0d9"/><path d="m28 13 5 22 7 9-10-5 2-4-5-3z M52 13l-5 22-7 9 10-5-2-4 5-3z" fill="#8272b3"/>
    <path d="m33 25 7 4 7-4-2 8-5-3-5 3z" fill="#f4ca83"/><circle cx="40" cy="47" r="1.4" fill="#f4ca83"/>
  </svg>;
  if (retro) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M28 43h24l6 29H43l-3-18-3 18H22z" fill="#8272b3" stroke="#f4ca83" strokeWidth="2"/>
    <path d="M27 13 17 18 10 35l10 4 5-10-1 20q16 5 32 0l-1-20 5 10 10-4-7-17-10-5q-13 12-26 0z" fill="#bca9db" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M27 13 40 27 53 13 M24 44q16 4 32 0" fill="none" stroke="#fff0d9" strokeWidth="2"/><circle cx="31" cy="34" r="2.2" fill="#fff0d9"/><circle cx="48" cy="36" r="2.2" fill="#fff0d9"/><circle cx="40" cy="41" r="2.2" fill="#fff0d9"/>
  </svg>;
  if (fancy) return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M27 25 13 34 6 67q34 12 68 0l-7-33-14-9q-13 10-26 0z" fill="#8272b3" stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M28 25q12 12 24 0 M18 64q22 6 44 0" fill="none" stroke="#fff0d9" strokeWidth="2"/>
    <path d="m40 36 2.5 7 7.5.2-6 4.5 2.2 7.1-6.2-4.2-6.2 4.2 2.2-7.1-6-4.5 7.5-.2z" fill="#f4ca83"/>
    <path d="m30 19 10-15 10 15z" fill="#bca9db" stroke="#f4ca83" strokeWidth="2"/><circle cx="40" cy="5" r="2" fill="#f4ca83"/>
  </svg>;
  const fill=workshop ? "#354562" : "#e7d7f4";
  return <svg className="dress-code-preview" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
    <path d="M27 17 16 22 8 37 19 42 23 34 23 69Q40 73 57 69V34L61 42 72 37 64 22 53 17Q49 24 40 24T27 17Z" fill={fill} stroke="#f4ca83" strokeWidth="2" strokeLinejoin="round"/>
    {(workshop || smart) && <><path d="M28 18 40 33 52 18 M40 33V68" fill="none" stroke={smart ? "#8272b3" : "#fff0d9"} strokeWidth="2"/><path d="M44 39h8v6h-8z" fill="none" stroke="#f4ca83" strokeWidth="1.5"/></>}
    {!smart && !workshop && <path d="M31 19Q40 30 49 19 M28 61Q40 64 52 61" fill="none" stroke="#8272b3" strokeWidth="2"/>}
  </svg>;
}

export const dressCodeLabels: Record<string, string> = {
  กาลา: "Gala · ชุดทางการ",
  สมาร์ตแคชชวล: "Smart Casual · สุภาพสบาย ๆ",
  ย้อนยุค: "Retro · ย้อนยุค",
  แฟนซี: "Fancy Dress · แต่งแฟนซี",
  ตามสบาย: "Anything Goes · ตามสบาย",
};

/** Editable event dress-code selector matching ThemeControls: 5 illustrated suggestions + custom input. */
export function DressCodeControls({
  value,
  onChange,
  prompt,
}: {
  value: string;
  onChange: (value: string) => void;
  prompt: string;
}) {
  return (
    <div className="dress-controls-block" data-dress-editable="true">
      <div className="dream-options interaction-dress">
        {dressCodeSuggestions.map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={value.trim() === option}
            onClick={() => onChange(option)}
          >
            <DressCodePreview option={option} />
            <span>{dressCodeLabels[option] ?? option}</span>
          </button>
        ))}
      </div>
      <textarea
        aria-label={prompt}
        maxLength={120}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="เลือกด้านบนแล้วแก้ไข หรือพิมพ์แนวการแต่งตัวของคุณเองได้เลย"
      />
    </div>
  );
}

/** Music choices share the scene's stage rather than rendering a second copy of its artwork. */
function ConcertBoard({options,selected,onToggle,max,labels={},exclusive=[]}:Pick<Props,"options"|"selected"|"onToggle"|"max"|"labels"|"exclusive">) {
  return <section className="concert-board" aria-label="เลือกเสียงเพลงสำหรับเวทีคืนนี้">
    <div className="dream-options concert-choices">{options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={Boolean(max && !selected.includes(option) && !exclusive.includes(option) && selected.length>=max)} onClick={()=>onToggle(option)}>{labels[option] ?? option}</button>)}</div>
  </section>;
}

export function CombinedBudgetPlanner({
  comfortOptions,
  maxOptions,
  comfortSelected,
  maxSelected,
  labels,
  onSelectComfort,
  onSelectMax,
}: {
  comfortOptions: readonly string[];
  maxOptions: readonly string[];
  comfortSelected: string;
  maxSelected: string;
  labels: Record<string, string>;
  onSelectComfort: (value: string) => void;
  onSelectMax: (value: string) => void;
}) {
  const rangeInvalid = Boolean(comfortSelected && maxSelected && !budgetValid(comfortSelected, maxSelected));
  return (
    <div className="combined-budget-planner" data-combined-budget-planner="true">
      <section className="budget-question-block" data-budget-question="budget_comfort">
        <span className="budget-question-tag">ราคาที่อยากจ่าย</span>
        <h3>ถ้าซื้อบัตรเข้างาน คุณสบายใจที่จะจ่ายในช่วงราคาเท่าไหร่?</h3>
        <div className="dream-options budget-card-grid" role="group" aria-label="ราคาที่อยากจ่าย">
          {comfortOptions.map((option) => (
            <button
              type="button"
              key={option}
              className="budget-price-card"
              aria-pressed={comfortSelected === option}
              onClick={() => onSelectComfort(option)}
            >
              <strong className="budget-card-price"><ThaiText text={labels[option] ?? option} /></strong>
            </button>
          ))}
        </div>
      </section>

      <section className="budget-question-block" data-budget-question="budget_max">
        <span className="budget-question-tag">ราคาสูงสุดที่ยอมจ่าย</span>
        <h3>ถ้างานออกมาตรงใจมาก ๆ คุณยอมจ่ายค่าบัตรได้สูงสุดเท่าไหร่?</h3>
        <div className="dream-options budget-card-grid" role="group" aria-label="ราคาสูงสุดที่ยอมจ่าย">
          {maxOptions.map((option) => {
            const compatible = budgetValid(comfortSelected || undefined, option);
            return (
              <button
                type="button"
                key={option}
                className="budget-price-card"
                disabled={!compatible}
                aria-pressed={maxSelected === option}
                onClick={() => onSelectMax(option)}
              >
                <strong className="budget-card-price"><ThaiText text={labels[option] ?? option} /></strong>
              </button>
            );
          })}
        </div>
        {rangeInvalid && (
          <p role="alert" className="budget-range-alert">
            เพดานราคาสูงสุดต้องไม่น้อยกว่าราคาที่อยากจ่าย กรุณาเลือกข้อ 2 ใหม่
          </p>
        )}
      </section>
    </div>
  );
}

/** Visual interactions retain the original normalized question values. */
export function PartyInteraction({kind,options,selected,onToggle,max,labels={},comfortable,exclusive=[]}:Props) {
  const stage=kind === "genres" || kind === "performance";
  if (stage) return <ConcertBoard options={options} selected={selected} onToggle={onToggle} max={max} labels={labels} exclusive={exclusive} />;
  return <div className={`party-interaction party-${kind}`}>
    {kind === "drinks" && <p>เลือกเครื่องดื่มที่อยากให้มีในงาน</p>}
    {kind === "budget_max" && !budgetValid(comfortable,selected[0]) && <p role="status">งบสูงสุดที่คุณเลือกต่ำกว่าช่วงที่คุณสบายใจ คุณเปลี่ยนช่วงใดช่วงหนึ่งได้</p>}
    {kind === "priorities" && <div className="priority-display"><strong>{`สิ่งที่คุณปกป้องไว้ ${selected.length} จาก ${max ?? 3}`}</strong><p>คุณเลือกสิ่งสำคัญจากด้านล่าง และแตะดาวเพื่อนำออกได้</p><div className="priority-slots" aria-label="สิ่งที่คุณเลือกปกป้อง">{selected.map(option=><button type="button" key={option} aria-label={`นำ ${option} ออกจากสิ่งที่ปกป้อง`} onClick={()=>onToggle(option)}><span aria-hidden="true">★ </span>{option}<span aria-hidden="true"> ×</span></button>)}{selected.length < (max ?? 3) && <span className="priority-empty">{`ช่องว่าง ${(max ?? 3)-selected.length} ช่อง`}</span>}</div><small>ความปลอดภัยและการเข้าถึงเป็นพื้นฐานสำหรับทุกคน</small></div>}
    <div className={`dream-options party-choices party-choices-${kind}`}>
      {options.map(option=><button type="button" key={option} aria-pressed={selected.includes(option)} disabled={Boolean(max && !selected.includes(option) && !exclusive.includes(option) && selected.length>=max)} onClick={()=>onToggle(option)}>{kind === "drinks" && <svg className="drink-icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7 H17 L15.5 20 H8.5 Z" fill="#fff0d9" stroke="#f4ca83" strokeWidth="1.6"/><path d="M12 7 L14.5 2.5 H17" fill="none" stroke="#f4ca83" strokeWidth="1.6" strokeLinecap="round"/><path d="M8.5 13 H15.5" stroke="#a99bd5" strokeWidth="2"/></svg>}{kind === "priorities" && <span aria-hidden="true">✦ </span>}<ThaiText text={labels[option] ?? option} /></button>)}
    </div>
  </div>;
}
