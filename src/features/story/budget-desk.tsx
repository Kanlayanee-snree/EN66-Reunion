import Image from "next/image";
import { budgetValid } from "./dream";

/** Compact live notebook summary for the combined Scene 7 budget planning view. */
export function CombinedBudgetSummary({
  comfortable,
  maximum,
  labels,
}: {
  comfortable?: string;
  maximum?: string;
  labels: Record<string, string>;
}) {
  const isRangeInvalid = Boolean(comfortable && maximum && !budgetValid(comfortable, maximum));
  return (
    <section
      className="budget-notebook-summary"
      data-combined-budget-summary="true"
      aria-label="สรุปงบประมาณในสมุดบันทึก"
    >
      <header className="budget-notebook-summary-head">
        <span className="budget-ledger-badge">ENGR66 · สมุดจดงบ</span>
        <strong>สรุปงบประมาณต่อคน</strong>
      </header>
      <div className="budget-notebook-summary-grid">
        <article className={`budget-summary-band${comfortable ? " is-filled" : ""}`} data-summary-slot="comfort">
          <span className="budget-summary-label">ราคาที่อยากจ่าย</span>
          <strong className="budget-summary-price">
            {comfortable ? (labels[comfortable] ?? comfortable) : "ยังไม่ได้เลือก"}
          </strong>
          <small className="budget-summary-desc">ช่วงราคาที่จ่ายได้สบาย ๆ</small>
        </article>
        <article className={`budget-summary-band${maximum ? " is-filled" : ""}${isRangeInvalid ? " is-invalid" : ""}`} data-summary-slot="max">
          <span className="budget-summary-label">ราคาสูงสุดที่ยอมจ่าย</span>
          <strong className="budget-summary-price">
            {maximum ? (labels[maximum] ?? maximum) : "ยังไม่ได้เลือก"}
          </strong>
          <small className="budget-summary-desc">เพดานราคาที่ยังรับไหว</small>
        </article>
      </div>
      {isRangeInvalid && (
        <p className="budget-summary-warning" role="status">
          เพดานราคาสูงสุดต้องไม่น้อยกว่าราคาที่อยากจ่าย
        </p>
      )}
      <p className="budget-summary-footnote">
        ทั้งสองข้อเป็นราคาบัตรรวมต่อคน ไม่ใช่การนำมาบวกกัน และไม่ใช่ข้อผูกมัดในการซื้อบัตร
      </p>
    </section>
  );
}

/** Painted open accounting ledger notebook anchored cleanly at desk height (never covering the treasurer's face). */
export function BudgetDesk({
  comfortable,
  maximum,
  labels,
  artistPremium,
  artists = [],
}: {
  comfortable?: string;
  maximum?: string;
  draft?: string;
  labels: Record<string, string>;
  extras?: readonly string[];
  priorities?: readonly string[];
  artistPremium?: string;
  artists?: readonly string[];
}) {
  const confirmed = Boolean(comfortable && maximum && budgetValid(comfortable, maximum));
  const isRangeInvalid = Boolean(comfortable && maximum && !budgetValid(comfortable, maximum));

  return (
    <section
      className="budget-display budget-desk budget-desk-painted"
      data-budget-ledger="true"
      data-ledger-tradeoffs={artistPremium ? "true" : undefined}
      aria-label="โต๊ะวางแผนงบ"
    >
      <div className="budget-receipt">
        <Image
          src="/images/m12/treasurer-ledger.webp"
          alt=""
          width={640}
          height={479}
          unoptimized
          className="budget-ledger-art"
        />
        <div className="budget-ledger-pages">
          <div className="budget-ledger-left" data-summary-slot="comfort">
            <span className="budget-ledger-badge">ENGR66 · สมุดบัญชี</span>
            <strong>สมุดจดงบของเหรัญญิก</strong>
            <span className="budget-ledger-label">ราคาที่สบายใจ</span>
            <strong className={`budget-ledger-price${comfortable ? " is-filled" : ""}`}>
              {comfortable ? (labels[comfortable] ?? comfortable) : "ยังไม่ได้เลือก"}
            </strong>
          </div>
          <div className="budget-ledger-right" data-summary-slot="max">
            <div className={confirmed ? "budget-confirmed-receipt" : undefined} data-confirmed-receipt={confirmed ? "" : undefined}>
              <span className="budget-ledger-label">ราคาสูงสุดที่ยอมจ่าย</span>
              <strong className={`budget-ledger-price${maximum ? " is-filled" : ""}${isRangeInvalid ? " is-invalid" : ""}`}>
                {maximum ? (labels[maximum] ?? maximum) : "ยังไม่ได้เลือก"}
              </strong>
              {artistPremium && (
                <p className="budget-ledger-sub">
                  ♪ ศิลปินที่อยากชวนมา{artists[0] ? ` (${artists[0]})` : ""}: {artistPremium}
                </p>
              )}
              <small className="budget-ledger-disclosure">ราคาบัตรต่อคน ไม่บวกกัน และไม่ใช่คำขอชำระเงิน</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
