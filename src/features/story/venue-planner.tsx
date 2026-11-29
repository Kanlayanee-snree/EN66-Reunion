import Image from "next/image";

type VenuePlannerProps = { kind:"venue"|"area"|"transport"; options:readonly string[]; selected:readonly string[]; onSelect:(value:string)=>void };
const pictograms:Record<string,string> = {"ห้องจัดเลี้ยงโรงแรม":"🏨", "ร้านอาหารเหมาทั้งร้าน":"🍽️", "สถานที่แสดงดนตรี":"🎵", "พื้นที่จัดงานกลางแจ้ง":"🌳", "ยังไม่แน่ใจ":"💭", "รถสาธารณะ":"🚆", "รถส่วนตัว":"🚗", "ไปกับเพื่อน":"🚙"};
const venueCaptions:Record<string,string> = {"ห้องจัดเลี้ยงโรงแรม":"ห้องจัดเลี้ยงสมมติ มีพื้นที่โต๊ะและเวที", "ร้านอาหารเหมาทั้งร้าน":"ร้านอาหารสมมติ มีโต๊ะให้นั่งคุยกัน", "สถานที่แสดงดนตรี":"สถานที่ดนตรีสมมติ มีเวทีและพื้นที่ฟังเพลง", "พื้นที่จัดงานกลางแจ้ง":"พื้นที่กลางแจ้งสมมติ มีสวนและแสงไฟ"};
const venueImages:Record<string,string> = {"ห้องจัดเลี้ยงโรงแรม":"/images/phase3/venue-hotel-v1.png", "ร้านอาหารเหมาทั้งร้าน":"/images/phase3/venue-restaurant-v1.png", "สถานที่แสดงดนตรี":"/images/phase3/venue-music-v1.png", "พื้นที่จัดงานกลางแจ้ง":"/images/phase3/venue-outdoor-v1.png"};
const travelIdeas:Record<string,string> = {"รถสาธารณะ":"ลองนึกถึงจุดนัดพบใกล้ขนส่งสาธารณะ", "รถส่วนตัว":"ลองนึกถึงการวางแผนที่จอดรถ", "ไปกับเพื่อน":"ลองนึกถึงการนัดพบเพื่อนก่อนเดินทาง"};

function VenuePreview({choice}:{choice:string}) {
  const caption=venueCaptions[choice];
  if (!caption) return <p>คุณยังไม่ต้องตัดสินใจเรื่องสถานที่</p>;
  return <figure className="venue-preview"><Image className="venue-preview-art" src={venueImages[choice]} alt={caption} width={1672} height={941} sizes="(max-width: 700px) 90vw, 500px" /><figcaption>{caption}</figcaption></figure>;
}

/** Choices represent preferences, not real bookings or geographic routes. */
export function VenuePlanner({kind,options,selected,onSelect}:VenuePlannerProps) {
  const isMap=kind === "area";
  return <div className={`venue-planner venue-planner-${kind}`}>
    <p>{isMap ? "แผนที่สมมติ ไม่ใช่เส้นทางจริง คุณเลือกพื้นที่ที่สะดวกได้" : kind === "venue" ? "สถานที่ทั้งหมดเป็นเพียงตัวอย่างสมมติ คุณเลือกบรรยากาศที่ชอบได้" : "คุณเลือกวิธีเดินทางที่สะดวก โดยยังไม่มีเส้นทางหรือสถานที่จริง"}</p>
    {kind === "venue" && selected[0] && <VenuePreview choice={selected[0]} />}
    {kind === "transport" && selected[0] && <div className="travel-preview" aria-label="ภาพการเดินทางสมมติ">
      <strong>ภาพการเดินทางสมมติ</strong>
      {travelIdeas[selected[0]] ? <><svg viewBox="0 0 360 50" aria-hidden="true"><path d="M25 25H335" fill="none" stroke="#f4ca83" strokeWidth="3" strokeDasharray="7 8"/><circle cx="25" cy="25" r="9" fill="#fff0d9"/><circle cx="180" cy="25" r="9" fill="#a99bd5"/><circle cx="335" cy="25" r="9" fill="#f4ca83"/></svg><p>{travelIdeas[selected[0]]}</p></> : <p>คุณยังไม่ต้องเลือกวิธีเดินทาง</p>}
      <small>ภาพสมมติ ไม่ใช่เส้นทางหรือบริการจริง</small>
    </div>}
    <div className={`dream-options ${isMap ? "fictional-map" : "venue-choices"}`} aria-label={isMap ? "พื้นที่สมมติ" : kind === "venue" ? "ประเภทสถานที่สมมติ" : "วิธีเดินทาง"}>
      {isMap && <svg className="fictional-map-art" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><rect width="600" height="300" fill="#a99bd5"/><path d="M-20 230 C130 215 130 70 330 105 S500 235 630 45" fill="none" stroke="#e4d2e5" strokeWidth="36"/><path d="M-20 230 C130 215 130 70 330 105 S500 235 630 45" fill="none" stroke="#c2abc9" strokeWidth="5" strokeDasharray="13 11"/><path d="M150 -20 C180 85 85 170 150 320" fill="none" stroke="#8074b5" strokeWidth="24"/><circle cx="505" cy="65" r="44" fill="#9fbaab"/><circle cx="65" cy="72" r="35" fill="#9fbaab"/><path d="M275 30h62v45h-62z M400 215h70v44h-70z" fill="#f4ca83" opacity=".7"/></svg>}
      {options.map((option,index)=><button type="button" className={isMap ? `map-point map-point-${index}` : "venue-choice"} key={option} aria-pressed={selected.includes(option)} onClick={()=>onSelect(option)}>{isMap ? <span aria-hidden="true">📍 </span> : <span className="venue-icon" aria-hidden="true">{pictograms[option] ?? "💭"}</span>}{option}</button>)}
    </div>
    {selected[0] && <p className="venue-feedback" role="status">คุณเลือก: {selected[0]}</p>}
  </div>;
}
