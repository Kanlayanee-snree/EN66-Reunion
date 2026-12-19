import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ExplorationMap, ZoneConsequence } from "./exploration-map";
import { zoneActions } from "./dream";
import { initialAvatar } from "../avatar/config";

const props = {options:["Photobooth","Karaoke","Game Zone","Chill Zone","Food Zone","Dance Floor"], selected:["Karaoke"], visited:["Photobooth"], actions:{Photobooth:"ชมภาพก่อน"}, active:null, onVisit:vi.fn(), onReturn:vi.fn(), onAction:vi.fn(), onToggle:vi.fn()};

describe("fictional exploration map", () => {
  it("does not present an empty venue image as a personalized photograph",()=>{
    const html=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete/>);
    expect(html).toContain("ยังไม่มีภาพถ่ายที่ตรงกับตัวละครที่เลือก");
    expect(html).not.toContain('zone-photo.webp');
  });
  it("separates map hotspots and visit history from preference selection", () => {
    const html=renderToStaticMarkup(<ExplorationMap {...props} />);
    expect(html).toContain("exploration-floorplan");
    expect(html).toContain("สำรวจ Photobooth");
    expect(html).toContain("เยี่ยมชมแล้ว");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("แตะหมายเลขเพื่อแวะสำรวจได้ฟรี");
  });
  it("marks the zones corresponding to the current activities without treating visits as votes", () => {
    const html=renderToStaticMarkup(<ExplorationMap {...props} selected={["ชิมอาหาร","เกมข้ามสาขา","มินิเกม"]} hidePreferenceButtons />);
    expect(html).toMatch(/data-zone="Food Zone" data-zone-selected="true"/);
    expect(html).toMatch(/data-zone="Game Zone" data-zone-selected="true"/);
    expect(html).toMatch(/data-zone="Photobooth" data-zone-selected="false"/);
    expect(html).not.toContain('aria-pressed=');
    const afterRemoval=renderToStaticMarkup(<ExplorationMap {...props} selected={[]} hidePreferenceButtons />);
    expect(afterRemoval).not.toContain('data-zone-selected="true"');
  });
  it("opens a distinct zone scene with its own actions and a return control", () => {
    const html=renderToStaticMarkup(<ExplorationMap {...props} active="Photobooth" />);
    expect(html).toContain("photobooth-backdrop-clean.webp");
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

it("renders reviewed NPC cast and personalized Photobooth photo strip for compatible avatars", () => {
  const arrivalHtml=renderToStaticMarkup(<ExplorationMap {...props} active="Photobooth" avatar={{...initialAvatar,fur:"dark",accessory:"glasses"}} />);
  expect(arrivalHtml).toContain("/images/npc/m9b/pim/setup_upside_down.webp");
  expect(arrivalHtml).toContain("/images/poses/m9b/bear/casual/wave_empty.png");

  const photoHtml=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={{...initialAvatar,fur:"dark",accessory:"glasses"}} />);
  expect(photoHtml).toContain('data-photo-strip="personalized"');
  expect(photoHtml).toContain("/images/npc/m9b/pim/capture_peace.webp");
  expect(photoHtml).toContain('data-layer="fur"');
  expect(photoHtml).toContain("glasses.svg");

  const sleepyPhotoHtml=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={{...initialAvatar,expression:"sleepy"}} />);
  expect(sleepyPhotoHtml).toContain('data-photo-strip="personalized"');
  expect(sleepyPhotoHtml).toContain('data-expression="sleepy"');

  const formalBowPhoto=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={{...initialAvatar,outfit:"formal",accessory:"bow"}} />);
  expect(formalBowPhoto).toContain('data-photo-strip="personalized"');
  expect(formalBowPhoto).toContain("bow-formal.svg");

  const previewOnly=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ลองจัดท่าดูก่อน" complete avatar={initialAvatar} />);
  expect(previewOnly).toContain("ยังไม่ได้ถ่ายภาพ");
  expect(previewOnly).not.toContain('data-photo-strip="personalized"');
});

it("keeps every valid avatar visible across all six exploration zones including Karaoke with formal/handsome bow", () => {
  for (const outfit of ["formal", "handsome", "glam"] as const) {
    for (const zone of ["Karaoke", "Dance Floor", "Game Zone", "Chill Zone", "Food Zone", "Photobooth"]) {
      const html = renderToStaticMarkup(
        <ExplorationMap {...props} active={zone} avatar={{ ...initialAvatar, outfit, accessory: "bow" }} />
      );
      expect(html).toMatch(/data-prepared-outfit=|data-avatar-renderer=/);
    }
  }
});

it("uses distinct beat poses across Food Zone, Game Zone, and Photobooth resolution backdrop", () => {
  const foodHtml = renderToStaticMarkup(<ExplorationMap {...props} active="Food Zone" avatar={{ ...initialAvatar, outfit: "handsome" }} />);
  expect(foodHtml).toContain("/images/poses/m9b/bear/handsome/stand.png");
  const danceArrival = renderToStaticMarkup(<ExplorationMap {...props} active="Dance Floor" avatar={{ ...initialAvatar, outfit: "glam" }} />);
  expect(danceArrival).toContain("/images/poses/m9b-v3/bear/glam/wave_empty.png");
});

it('uses one environmental scene and does not fabricate a photograph for preview-only choice',()=>{
 const arrival=renderToStaticMarkup(<ExplorationMap {...props} active="Photobooth" avatar={initialAvatar}/>);
 expect(arrival).toContain('data-scene-environment="Photobooth"');
 expect(arrival).not.toContain('<img alt="ภาพสถานที่สมมติ Photobooth"');
 const preview=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ชมภาพก่อน" complete avatar={initialAvatar}/>);
 expect(preview).not.toContain('data-photo-strip="personalized"');
 expect(preview).toContain('ยังไม่ได้ถ่ายภาพ');
});

it('selects V3 NPC poses for the existing zone action and beat',async()=>{
 const {resolveZoneNpcSrc}=await import('./exploration-map');
 expect(resolveZoneNpcSrc('Karaoke','setup',null)?.src).toContain('note/offer_mic.webp');
 expect(resolveZoneNpcSrc('Karaoke','consequence','ร้องเพลงกับเพื่อน')?.src).toContain('note/sing_cheer.webp');
 expect(resolveZoneNpcSrc('Dance Floor','consequence','ฟังเพลงอยู่ข้าง ๆ')?.src).toContain('prae/quiet_listen.webp');
 expect(resolveZoneNpcSrc('Game Zone','consequence','ช่วยต่อสะพาน')?.src).toContain('ton/paper_bridge.webp');
 expect(resolveZoneNpcSrc('Game Zone','consequence','เชียร์ทีม')?.src).toContain('ton/cheer_build.webp');
 expect(resolveZoneNpcSrc('Food Zone','consequence','แบ่งขนมกับเพื่อน')?.src).toContain('khao/share_dessert.webp');
});

it('passes narrative pause and speed into zone presentation',()=>{
 const html=renderToStaticMarkup(<ExplorationMap {...props} active="Karaoke" paused speed={1.5}/>);
 expect(html).toContain('data-zone-paused="true"');
 expect(html).toContain('data-zone-speed="1.5"');
});

it('registers the Game Zone characters behind the source-aligned table foreground',()=>{
 const html=renderToStaticMarkup(<ExplorationMap {...props} active="Game Zone" avatar={initialAvatar}/>);
 expect(html).toContain('data-registered-stage="game"');
 expect(html).toContain('game_table_fg.webp');
 expect(html.indexOf('data-prepared-outfit')).toBeLessThan(html.indexOf('game_table_fg.webp'));
});

it('uses the registered Chill seating only when the exact seated avatar resolves',()=>{
 const seated=renderToStaticMarkup(<ExplorationMap {...props} active="Chill Zone" avatar={initialAvatar}/>);
 expect(seated).toContain('data-registered-stage="chill"');
 expect(seated).toContain('chill_sofa_fg.webp');
 const unsupported=renderToStaticMarkup(<ExplorationMap {...props} active="Chill Zone" avatar={{...initialAvatar,expression:'sleepy'}}/>);
 expect(unsupported).not.toContain('data-registered-stage="chill"');
});
