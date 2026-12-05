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
    expect(html).toContain("photobooth-backdrop-clean.png");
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
  expect(arrivalHtml).toContain("/images/npc/m9b/pim/setup_upside_down.png");
  expect(arrivalHtml).toContain("/images/poses/m9b/bear/casual/wave_empty.png");

  const photoHtml=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={{...initialAvatar,fur:"dark",accessory:"glasses"}} />);
  expect(photoHtml).toContain('data-photo-strip="personalized"');
  expect(photoHtml).toContain("/images/npc/m9b/pim/capture_peace.png");
  expect(photoHtml).toContain('data-layer="fur"');
  expect(photoHtml).toContain("glasses.svg");

  const unsupportedHtml=renderToStaticMarkup(<ZoneConsequence zone="Photobooth" action="ถ่ายภาพกับเพื่อน" complete avatar={{...initialAvatar,expression:"sleepy"}} />);
  expect(unsupportedHtml).toContain("ยังไม่มีภาพถ่ายที่ตรงกับตัวละครที่เลือก");
  expect(unsupportedHtml).not.toContain('data-photo-strip="personalized"');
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
 expect(resolveZoneNpcSrc('Karaoke','setup',null)?.src).toContain('note/offer_mic.png');
 expect(resolveZoneNpcSrc('Karaoke','consequence','ร้องเพลงกับเพื่อน')?.src).toContain('note/sing_cheer.png');
 expect(resolveZoneNpcSrc('Dance Floor','consequence','ฟังเพลงอยู่ข้าง ๆ')?.src).toContain('prae/quiet_listen.png');
 expect(resolveZoneNpcSrc('Game Zone','consequence','ช่วยต่อสะพาน')?.src).toContain('ton/paper_bridge.png');
 expect(resolveZoneNpcSrc('Game Zone','consequence','เชียร์ทีม')?.src).toContain('ton/cheer_build.png');
 expect(resolveZoneNpcSrc('Food Zone','consequence','แบ่งขนมกับเพื่อน')?.src).toContain('khao/share_dessert.png');
});

it('passes narrative pause and speed into zone presentation',()=>{
 const html=renderToStaticMarkup(<ExplorationMap {...props} active="Karaoke" paused speed={1.5}/>);
 expect(html).toContain('data-zone-paused="true"');
 expect(html).toContain('data-zone-speed="1.5"');
});

it('registers the Game Zone characters behind the source-aligned table foreground',()=>{
 const html=renderToStaticMarkup(<ExplorationMap {...props} active="Game Zone" avatar={initialAvatar}/>);
 expect(html).toContain('data-registered-stage="game"');
 expect(html).toContain('game_table_fg.png');
 expect(html.indexOf('data-prepared-outfit')).toBeLessThan(html.indexOf('game_table_fg.png'));
});

it('uses the registered Chill seating only when the exact seated avatar resolves',()=>{
 const seated=renderToStaticMarkup(<ExplorationMap {...props} active="Chill Zone" avatar={initialAvatar}/>);
 expect(seated).toContain('data-registered-stage="chill"');
 expect(seated).toContain('chill_sofa_fg.png');
 const unsupported=renderToStaticMarkup(<ExplorationMap {...props} active="Chill Zone" avatar={{...initialAvatar,expression:'sleepy'}}/>);
 expect(unsupported).not.toContain('data-registered-stage="chill"');
});
