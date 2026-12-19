import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BudgetDesk } from "./budget-desk";
import { ConcertEnvironment } from "./concert-environment";
import { PartyInteraction, DressCodePreview, ArtistLineup, EnergyTickets } from "./party-interactions";

describe("party interactions", () => {
  it.each(["กาลา","สมาร์ตแคชชวล","ย้อนยุค","แฟนซี","ตามสบาย"])("illustrates the %s event dress preference without changing the avatar", option => {
    const html=renderToStaticMarkup(<DressCodePreview option={option} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("dress-code-preview");
    expect(html).toContain("<svg");
  });
  it("renders selected drinks as a menu order with accessible choices", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="drinks" options={["ม็อกเทล","ไม่แน่ใจ"]} selected={["ม็อกเทล"]} onToggle={vi.fn()} />);
    expect(html).toContain("เลือกเครื่องดื่มที่อยากให้มีในงาน");
    expect(html.replace(/<wbr\/>/g, "")).toContain("ม็อกเทล");
    expect(html).toContain('aria-pressed="true"');
  });
  it("shows an uncertainty state rather than inventing a budget amount", () => {
    const html=renderToStaticMarkup(<BudgetDesk draft="unsure" labels={{}} />);
    expect(html).toContain("ยังไม่ได้เลือก");
    expect(html).toContain("ราคาบัตรต่อคน ไม่บวกกัน และไม่ใช่คำขอชำระเงิน");
    expect(html).not.toContain('role="meter"');
  });
  it("reveals an editable stage lineup without inventing bookings", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="genres" options={["ป๊อป","ร็อก"]} selected={["ร็อก"]} onToggle={vi.fn()} />);
    const stage=renderToStaticMarkup(<ConcertEnvironment genres={["ร็อก"]}/>);
    expect(stage).toContain("เวทีคอนเสิร์ต");
    expect(stage).toContain("เวทีคอนเสิร์ตคืนนี้");
    expect(html).toContain('aria-pressed="true"');
  });
  it("renders an optional ranked artist lineup with accessible editing controls", () => {
    const empty=renderToStaticMarkup(<ArtistLineup artists={[]} onChange={vi.fn()} />);
    expect(empty).toContain("คุณยังไม่เสนอศิลปิน");
    const filled=renderToStaticMarkup(<ArtistLineup artists={["ศิลปินสมมติ A","ศิลปินสมมติ B"]} onChange={vi.fn()} />);
    expect(filled).toContain("ลำดับศิลปินที่คุณเสนอ");
    expect(filled).toContain("เลื่อน ศิลปินสมมติ B ขึ้น");
    expect(filled).toContain("นำ ศิลปินสมมติ A ออกจากรายการ");
    expect(filled).toContain("เวทีศิลปินที่อยากชวนมา");
  });
  it("shows three reusable energy tickets as visual summaries with a separate rest option", () => {
    const html=renderToStaticMarkup(<EnergyTickets options={["ภาพหมู่","เกมข้ามสาขา","นั่งพัก"]} selected={["ภาพหมู่"]} onToggle={vi.fn()} />);
    expect(html).toContain("golden-ticket-card allocated");
    expect(html).toContain("ตั๋วว่าง 2 ใบ");
    expect(html).toContain("นั่งพัก");
    const rest=renderToStaticMarkup(<EnergyTickets options={["ภาพหมู่","นั่งพัก"]} selected={["นั่งพัก"]} onToggle={vi.fn()} />);
    expect(rest).toContain("ตั๋วว่าง 3 ใบ");
    expect(rest).not.toContain("golden-ticket-card allocated");
  });
  it("shows a neutral warning when the selected maximum is below the comfortable band", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="budget_max" options={["300","700"]} selected={["300"]} comfortable="700" onToggle={vi.fn()} />);
    expect(html).toContain("งบสูงสุดที่คุณเลือกต่ำกว่าช่วงที่คุณสบายใจ");
  });
  it("shows protected priorities in editable slots without collecting a second answer", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="priorities" options={["อาหาร","สถานที่","ศิลปิน","กิจกรรม"]} selected={["อาหาร","ศิลปิน"]} max={3} onToggle={vi.fn()} />);
    expect(html).toContain("สิ่งที่คุณปกป้องไว้ 2 จาก 3");
    expect(html).toContain("นำ อาหาร ออกจากสิ่งที่ปกป้อง");
    expect(html).toContain("ช่องว่าง 1 ช่อง");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("ความปลอดภัยและการเข้าถึงเป็นพื้นฐานสำหรับทุกคน");
  });
  it("presents a fictional stage reveal with the current music choice", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="genres" options={["ป๊อป"]} selected={["ป๊อป"]} onToggle={vi.fn()} />);
    const stage=renderToStaticMarkup(<ConcertEnvironment genres={["ป๊อป"]}/>);
    expect(stage).toContain('data-genre="ป๊อป"');
    expect(html).toContain("ป๊อป");
    expect(stage).toContain("เวทีคอนเสิร์ต");
    expect(stage).toContain("เวทีคอนเสิร์ตคืนนี้");
  });
  it("shows a fictional treasurer receipt without inventing costs", () => {
    const html=renderToStaticMarkup(<BudgetDesk draft="unsure" labels={{}} />);
    expect(html).toContain('class="budget-receipt"');
    expect(html).toContain("ยังไม่ได้เลือก");
    expect(html).toContain("ราคาบัตรต่อคน ไม่บวกกัน และไม่ใช่คำขอชำระเงิน");
  });

});

describe("concert interaction", () => {
  it("groups music choices as an interactive stage board", () => {
    const html=renderToStaticMarkup(<PartyInteraction kind="genres" options={["ป๊อป","ร็อก"]} selected={["ป๊อป"]} max={3} onToggle={vi.fn()} />);
    expect(html).toContain('aria-label="เลือกเสียงเพลงสำหรับเวทีคืนนี้"');
    expect(html).toContain('aria-pressed="true"');
    expect(renderToStaticMarkup(<ConcertEnvironment genres={["ป๊อป"]}/>)).toContain("เวทีคอนเสิร์ตคืนนี้");
  });
});
