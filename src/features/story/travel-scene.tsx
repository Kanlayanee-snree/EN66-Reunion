import {venueCaptions,venueImages} from "./venue-planner";
export function resolveVenueEnvironment(value?:string):string|null { return value ? venueImages[value] ?? null : null; }
export function resolveTravelEnvironment(value?:string):"public"|"private"|"friends"|"undecided" {
 if(value === "รถสาธารณะ") return "public";
 if(value === "รถส่วนตัว") return "private";
 if(value === "ไปกับเพื่อน") return "friends";
 return "undecided";
}
/** A single full-scene image is replaced synchronously with the current draft. */
export function VenueEnvironment({choice,arrival=false}:{choice?:string;arrival?:boolean}) {
 const src=resolveVenueEnvironment(choice);
 return <div key={src ?? "none"} className={`venue-environment${src ? " venue-environment-selected" : ""}${arrival ? " venue-environment-arrival" : ""}`} data-arrival={arrival} data-venue-image={src ?? "none"} role="img" aria-label={choice && venueCaptions[choice] ? venueCaptions[choice] : "ยังไม่มีสถานที่ที่เลือก"} style={src ? {backgroundImage:`linear-gradient(#1f1b3830,#1f1b3888),url("${src}")`} : undefined}/>;
}
/** Public transport has a local interior; other exact modes have no approved scene art. */
export function TravelEnvironment({choice}:{choice?:string}) {
 const kind=resolveTravelEnvironment(choice);
 return <div key={kind} className={`travel-environment travel-environment-${kind}`} data-travel-kind={kind} data-arrival-view={kind === "friends" ? "friends" : undefined} role="img" aria-label={kind === "public" ? "ภาพภายในรถขนส่งสาธารณะสมมติ" : kind === "friends" ? "ถึงสถานที่สมมติพร้อมเพื่อน" : "ภาพบรรยากาศการเดินทางสมมติ"}>
  {kind === "public" && <div className="travel-window-light" aria-hidden="true"/>}
  {kind !== "public" && kind !== "friends" && <svg className="travel-route-scene" viewBox="0 0 600 300" aria-hidden="true">
    <rect width="600" height="300" fill="#6c608e"/><path d="M-20 235 C120 220 180 82 350 145 S510 235 630 48" fill="none" stroke="#d9c5d6" strokeWidth="35"/><path d="M-20 235 C120 220 180 82 350 145 S510 235 630 48" fill="none" stroke="#9884ad" strokeWidth="3" strokeDasharray="12 12"/>
    <circle cx="95" cy="62" r="35" fill="#819c88"/><circle cx="510" cy="75" r="45" fill="#819c88"/><path d="M265 40 h65 v38 h-65z M410 220 h75 v43 h-75z" fill="#f4ca83" opacity=".5"/>
    {kind === "private" && <g className="travel-route-marker"><path d="M236 156 l14 -30 h65 l18 30 v19 h-97z" fill="#8272b3" stroke="#292543" strokeWidth="4"/><path d="M253 132 h56 l11 22 h-77z" fill="#fff0d9"/><circle cx="255" cy="177" r="9" fill="#292543"/><circle cx="315" cy="177" r="9" fill="#292543"/></g>}
  </svg>}
 </div>;
}
