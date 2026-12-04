import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ExplorationMap, ZoneConsequence } from "./exploration-map";
import { zoneActions } from "./dream";

const props = {options:["Photobooth","Karaoke","Game Zone","Chill Zone","Food Zone","Dance Floor"], selected:["Karaoke"], visited:["Photobooth"], actions:{Photobooth:"ชมภาพก่อน"}, active:null, onVisit:vi.fn(), onReturn:vi.fn(), onAction:vi.fn(), onToggle:vi.fn()};

describe("fictional exploration map", () => {
  it("does not present an empty venue image as a personalized photograph",()=>{
    const html=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete/>);
    expect(html).toContain("ยังไม่มีภาพถ่ายที่ตรงกับตัวละครที่เลือก");
    expect(html).not.toContain('zone-photo.png');
  });
  it("separates map hotspots and visit history from preference selection", () => {
    const html=renderToStaticMarkup(<ExplorationMap {...props} />);
    expect(html).toContain("exploration-floorplan");
    expect(html).toContain("สำรวจ Photobooth");
    expect(html).toContain("เยี่ยมชมแล้ว");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("การสำรวจไม่ใช่การเลือกโซนที่สนใจ");
  });
  it("opens a distinct zone scene with its own actions and a return control", () => {
    const html=renderToStaticMarkup(<ExplorationMap {...props} active="Photobooth" />);
    expect(html).toContain("zone-photo.png");
    expect(html).toContain('data-zone-beat="arrival"');
    expect(zoneActions.Photobooth).toContain("ชมภาพก่อน");
    expect(html).toContain("กลับไปดูแผนที่");
    expect(html).not.toContain("exploration-floorplan");
  });
});

it("can offer free exploration without preference voting controls", () => {
  const html=renderToStaticMarkup(<ExplorationMap options={["Photobooth"]} selected={[]} visited={[]} actions={{}} active={null} onVisit={()=>{}} onReturn={()=>{}} onAction={()=>{}} onToggle={()=>{}} allowPreferences={false} />);
  expect(html).toContain("สำรวจ Photobooth");
  expect(html).not.toContain("โซนที่คุณสนใจ");
});
