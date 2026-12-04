const colors:Record<string,string>={"ป๊อป":"#f3a6bd","ร็อก":"#e5a36a","อินดี้":"#a99bd5","ฮิปฮอป":"#c99ad4","ลูกทุ่ง":"#f4ca83","อิเล็กทรอนิกส์":"#90b9ca","ไม่เจาะจง":"#f4ca83"};
/** A fictional stage view; no audio or artist booking is implied. */
export function ConcertEnvironment({genres=[],performance,artists=[]}:{genres?:readonly string[];performance?:string;artists?:readonly string[]}) {
 const genre=genres[genres.length-1] ?? "";
 return <div className="concert-environment" role="region" aria-label="เวทีสมมติ" data-genre={genre} data-performance={performance ?? ""} style={{"--concert-light":colors[genre] ?? "#f4ca83"} as React.CSSProperties}>
  <svg className="concert-beams" viewBox="0 0 600 280" preserveAspectRatio="none" aria-hidden="true"><path d="M80 0 L10 255 L255 255Z M520 0 L345 255 L590 255Z" fill="var(--concert-light)" opacity=".28"/><circle cx="80" cy="12" r="12" fill="var(--concert-light)"/><circle cx="520" cy="12" r="12" fill="var(--concert-light)"/>{performance === "ไม่มีคอนเสิร์ต" ? null : performance === "ดีเจ" ? <g fill="#f4ca83"><rect x="210" y="185" width="180" height="55" rx="6"/><circle cx="260" cy="210" r="14" fill="#49436d"/><circle cx="340" cy="210" r="14" fill="#49436d"/></g> : <g fill="none" stroke="#f4ca83" strokeWidth="4"><path d="M285 100 v125 m30 -125 v125 M270 225 h30 m0 0 h30"/><circle cx="285" cy="95" r="8"/><circle cx="315" cy="95" r="8"/></g>}</svg>
  <div className="concert-screen"><strong>เวทีในจินตนาการ</strong>{artists.length>0 && <ol>{artists.map((name,index)=><li data-artist-rank={index+1} key={`${index}-${name}`}>{name}</li>)}</ol>}<small>ยังไม่มีการจองศิลปิน</small></div>
 </div>;
}
