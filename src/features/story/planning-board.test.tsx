import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PlanningBoard } from "./planning-board";

describe("planning board", () => {
  it("uses the approved day values on a date-free calendar", () => {
    const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["จันทร์–พฤหัสบดี","ศุกร์","ยังไม่แน่ใจ"]} selected={["ศุกร์"]} onToggle={vi.fn()} />);
    expect(html).toContain("ปฏิทินสมมติ ไม่มีวันที่จัดงานจริง");
    expect(html).toContain("จันทร์–พฤหัสบดี");
    expect(html).toContain('aria-pressed="true"');
  });
  it("keeps the timing note tied to the same preference", () => {
    const html=renderToStaticMarkup(<PlanningBoard kind="period" options={["หลังสอบ","หลังจบโปรเจกต์"]} selected={["หลังสอบ"]} onToggle={vi.fn()} />);
    expect(html).toContain("หลังสอบ");
    expect(html).toContain("ยังไม่ได้กำหนดวันจริง");
  });
  it("marks a confirmed calendar without inventing an event date",()=>{
    const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={["ศุกร์"]} onToggle={vi.fn()} confirmed/>);
    expect(html).toContain('data-calendar-confirmed="true"');
    expect(html).toContain('บันทึกวันสะดวกแล้ว');
    expect(html).toContain('ไม่มีวันที่จัดงานจริง');
  });
});
