import {budgetValid} from "./dream";
export function BudgetDesk({comfortable,maximum,draft,labels}:{comfortable?:string;maximum?:string;draft?:string;labels:Record<string,string>}) {
 const confirmed=Boolean(comfortable && maximum && budgetValid(comfortable,maximum));
 const display=draft || maximum || comfortable;
 return <section className="budget-display budget-desk" aria-label="โต๊ะวางแผนงบสมมติ">
  <div className="budget-receipt"><strong>เครื่องคิดเลขของเหรัญญิก</strong><p>{display && display!=="unsure" ? `ช่วงที่คุณเลือก: ${labels[display] ?? display}` : "คุณยังไม่ระบุช่วงงบ"}</p><small>ตัวเลขเป็นช่วงสมมติ ไม่ใช่ราคาบัตรจริง</small>{confirmed && <div className="budget-confirmed-receipt" data-confirmed-receipt><strong>บันทึกความเห็นเรื่องงบ</strong><p>สบายใจ: {labels[comfortable!] ?? comfortable}</p><p>สูงสุด: {labels[maximum!] ?? maximum}</p><small>เป็นความเห็นในการวางแผน ไม่ใช่คำขอชำระเงิน</small></div>}</div>
  <div className="budget-calculator" aria-hidden="true"><span className="calc-lcd">{display && display!=="unsure" ? labels[display] ?? display : "EN66 ---"}</span><span>7　8　9</span><span>4　5　6</span><span>1　2　3</span><span>0　＋　＝</span></div>
 </section>;
}
