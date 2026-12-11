import Image from "next/image";
import { budgetValid } from "./dream";

/** Painted open accounting ledger notebook anchored cleanly at desk height (never covering the treasurer's face). */
export function BudgetDesk({
  comfortable,
  maximum,
  draft,
  labels,
  extras = [],
  priorities = [],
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
  const display = draft || maximum || comfortable;
  const hasTradeoffs = extras.length > 0 || priorities.length > 0 || Boolean(artistPremium);

  return (
    <section
      className="budget-display budget-desk budget-desk-painted"
      data-budget-ledger="true"
      data-ledger-tradeoffs={hasTradeoffs ? "true" : undefined}
      aria-label="โต๊ะวางแผนงบ"
    >
      <div className="budget-receipt">
        <Image
          src="/images/m12/treasurer-ledger.png"
          alt=""
          width={640}
          height={479}
          unoptimized
          className="budget-ledger-art"
        />
        <div className="budget-ledger-pages">
          <div className="budget-ledger-left">
            <span className="budget-ledger-badge">EN66 · สมุดบัญชี</span>
            <strong>สมุดจดงบของเหรัญญิก</strong>
            <p className="budget-ledger-active">
              {display && display !== "unsure" ? `ช่วงที่คุณเลือก: ${labels[display] ?? display}` : "คุณยังไม่ระบุช่วงงบ"}
            </p>
            <small className="budget-ledger-note">เลือกช่วงราคาที่รู้สึกสบายใจสำหรับคืนนี้</small>
          </div>
          <div className="budget-ledger-right">
            {confirmed ? (
              <div className="budget-confirmed-receipt" data-confirmed-receipt>
                <strong>บันทึกความเห็นเรื่องงบ</strong>
                <p>สบายใจ: {labels[comfortable!] ?? comfortable}</p>
                <p>สูงสุด: {labels[maximum!] ?? maximum}</p>
                {priorities.length > 0 && <p className="budget-ledger-sub">★ ปกป้อง: {priorities.join(" · ")}</p>}
                {extras.length > 0 && <p className="budget-ledger-sub">+ จ่ายแยก: {extras.join(" · ")}</p>}
                {artistPremium && (
                  <p className="budget-ledger-sub">
                    ♪ ศิลปินที่อยากชวนมา{artists[0] ? ` (${artists[0]})` : ""}: {artistPremium}
                  </p>
                )}
                <small>เป็นความเห็นในการวางแผน ไม่ใช่คำขอชำระเงิน</small>
              </div>
            ) : (
              <p className="budget-ledger-hint">เลือกช่วงงบที่สบายใจและงบสูงสุดเพื่อจดลงสมุด</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
