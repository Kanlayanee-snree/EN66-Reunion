import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PlanningBoard } from "./planning-board";
import { initialAvatar } from "../avatar/config";

describe("planning board", () => {
  it("uses the approved day values on a date-free calendar", () => {
    const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["จันทร์–พฤหัสบดี","ศุกร์","ยังไม่แน่ใจ"]} selected={["ศุกร์"]} onToggle={vi.fn()} />);
    expect(html).toContain("เลือกวันที่สะดวกมาร่วมงาน");
    expect(html).toContain("จันทร์–พฤหัสบดี");
    expect(html).toContain('aria-pressed="true"');
  });
  it("keeps the timing note tied to the same preference", () => {
    const html=renderToStaticMarkup(<PlanningBoard kind="period" options={["หลังสอบ","หลังจบโปรเจกต์"]} selected={["หลังสอบ"]} onToggle={vi.fn()} />);
    expect(html).toContain("หลังสอบ");
    expect(html).toContain("เลือกช่วงเวลาที่สะดวก");
  });
  it("marks a confirmed calendar without inventing an event date",()=>{
    const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={["ศุกร์"]} onToggle={vi.fn()} confirmed/>);
    expect(html).toContain('data-calendar-confirmed="true"');
    expect(html).toContain('บันทึกวันสะดวกแล้ว');
    expect(html).toContain('เลือกวันที่สะดวกมาร่วมงาน');
  });
  it("renders compatible phone and desk poses for the player avatar and omits incompatible ones",()=>{
    const phoneHtml=renderToStaticMarkup(<PlanningBoard kind="period" options={["หลังสอบ"]} selected={[]} onToggle={vi.fn()} avatar={{...initialAvatar,fur:"dark",accessory:"glasses"}}/>);
    expect(phoneHtml).toContain("/images/poses/m9b/bear/casual/phone.png");
    expect(phoneHtml).toContain('data-layer="fur"');
    const deskHtml=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={["ศุกร์"]} onToggle={vi.fn()} avatar={{...initialAvatar,outfit:"formal",fur:"cream"}}/>);
    expect(deskHtml).toContain("/images/poses/m9b/bear/formal/type_desk.png");
    const unsupportedHtml=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={["ศุกร์"]} onToggle={vi.fn()} avatar={{...initialAvatar,expression:"smile"}}/>);
    expect(unsupportedHtml).not.toContain("scene-prepared-bear");
  });
});

it('registers the planning desk foreground while keeping the date-free calendar interactive',()=>{
 const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={[]} onToggle={vi.fn()} avatar={initialAvatar}/>);
 expect(html).toContain('data-registered-stage="planning"');
 expect(html).toContain('planning_desk_fg.webp');
 expect(html.indexOf('data-prepared-outfit')).toBeLessThan(html.indexOf('planning_desk_fg.webp'));
 expect(html).toContain('aria-pressed="false"');
 expect(html).toContain('เลือกวันที่สะดวกมาร่วมงาน');
});

it('keeps an appearance-preserving standing fallback when the desk pose is unavailable',()=>{
 const html=renderToStaticMarkup(<PlanningBoard kind="days" options={["ศุกร์"]} selected={[]} onToggle={vi.fn()} avatar={{...initialAvatar,expression:'sleepy',fur:'gray',outfit:'glam'}}/>);
 expect(html).toContain('data-planning-fallback="standing"');
 expect(html).toContain('fur-gray');
 expect(html).toContain('data-registered-stage="planning"');
});
