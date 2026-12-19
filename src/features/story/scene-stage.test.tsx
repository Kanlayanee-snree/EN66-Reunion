import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialAvatar } from "../avatar/config";
import { ConcertEnvironment } from "./concert-environment";
import { SceneStage } from "./scene-stage";

describe("scene stage",()=>{
  it("provides a separate grounded character stage with scene-specific composition",()=>{
    const entrance=renderToStaticMarkup(<SceneStage scene={2} name="ตัวอย่าง" avatar={initialAvatar}/>);
    const dining=renderToStaticMarkup(<SceneStage scene={3} name="ตัวอย่าง" avatar={initialAvatar}/>);
    expect(entrance).toContain('data-composition="entrance"');
    expect(dining).toContain('data-composition="dining"');
    expect(entrance).toContain('class="scene-actor"');
    expect(entrance).toContain('class="scene-ground"');
    expect(entrance).not.toContain('class="dream-card"');
  });
});

it("supports every scene with a distinct named composition and avoids a floating actor in the concert and treasurer scenes",()=>{
  const stages=Array.from({length:10},(_,scene)=>renderToStaticMarkup(<SceneStage scene={scene} name="ตัวอย่าง" avatar={initialAvatar}/>));
  const compositions=stages.map(html=>html.match(/data-composition="([^"]+)"/)?.[1]);
  expect(new Set(compositions).size).toBe(10);
  expect(stages[5]).not.toContain('class="scene-actor"');
  expect(stages[7]).not.toContain('class="scene-actor"');
  expect(stages[4]).toContain('class="scene-actor"');
  expect(stages[8]).toContain('class="scene-actor"');
});

it("places narrative captions in the environmental stage",()=>{
  const html=renderToStaticMarkup(<SceneStage scene={4} name="ตัวอย่าง" avatar={initialAvatar}><p>บทบรรยาย</p></SceneStage>);
  expect(html).toContain('class="scene-caption"');
  expect(html).toContain('data-scene-theme="festival-hall"');
  expect(html).toContain('data-layer="atmosphere"');
  expect(html).toContain('data-layer="foreground"');
  expect(html).toContain("บทบรรยาย");
});

it("renders contextual NPC sprites, bear poses, live theme decorations, and world-reactive props", () => {
  const entrance = renderToStaticMarkup(
    <SceneStage
      scene={2}
      name="ตัวอย่าง"
      avatar={initialAvatar}
      pose="wave"
      npcId="friendA"
      npcMood="cheer"
      visualState={{ theme: "คืนดาว" }}
    />
  );
  expect(entrance).toContain('class="scene-cast"');
  expect(entrance).toContain('data-pose="wave"');
  expect(entrance).toContain('data-npc-id="friendA"');
  expect(entrance).toContain('data-theme-visual="starry"');

  const bedroom = renderToStaticMarkup(
    <SceneStage scene={0} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ period: "หลังสอบ", days: ["ศุกร์"] }} />
  );
  expect(bedroom).toContain('data-world-prop="bedroom"');

  const journey = renderToStaticMarkup(
    <SceneStage scene={1} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ transport: "รถสาธารณะ", venue: "ห้องจัดเลี้ยงโรงแรม" }} />
  );
  expect(journey).toContain('data-world-prop="journey"');
  expect(journey).toContain('data-journey-vehicle="shuttle"');
  expect(journey).toContain('data-journey-venue="hotel"');

  const dining = renderToStaticMarkup(
    <SceneStage scene={3} name="ตัวอย่าง" avatar={initialAvatar} pose="drink" visualState={{ food: ["อาหารไทย"], drinks: ["ม็อกเทล"] }} />
  );
  expect(dining).toContain('data-world-prop="drinks"');
  expect(dining).toContain('data-drink-glass="mocktail"');
  expect(dining).toContain('data-dining-dish="อาหารไทย"');

  const concert = renderToStaticMarkup(
    <SceneStage scene={5} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ genres: ["ร็อก"] }} />
  );
  expect(concert).toContain('data-world-prop="concert-lights"');
  expect(concert).toContain('data-concert-beam="rock"');

  const activities = renderToStaticMarkup(
    <SceneStage scene={6} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ energy: ["ภาพหมู่"] }} />
  );
  expect(activities).toContain('data-world-prop="energy-booths"');
  expect(activities).toContain('data-ticket-stub="ภาพหมู่"');

  const farewell = renderToStaticMarkup(
    <SceneStage scene={8} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ visitedZones: ["Photobooth"], endingTitle: "ภาพที่เก็บไว้" }} />
  );
  expect(farewell).toContain('data-world-prop="farewell-memories"');
  expect(farewell).toContain('data-memory-polaroid="Photobooth"');
  expect(farewell).toContain("zone-photo.webp");
});

it("places an interactive scene object in the environment outside the question card",()=>{
  const html=renderToStaticMarkup(<SceneStage scene={0} name="ตัวอย่าง" avatar={initialAvatar} world={<button>เลือกวัน</button>}><section className="dream-card">คำถาม</section></SceneStage>);
  expect(html).toMatch(/data-layer="world-objects"[^]*เลือกวัน[^]*class="scene-caption"/);
  expect(html).not.toMatch(/class="dream-card"[^]*เลือกวัน/);
});

it("renders verified illustrated M9B/V3 human NPCs for the six named friends in SceneStage", () => {
  const pimStage = renderToStaticMarkup(<SceneStage scene={8} name="ตัวอย่าง" avatar={initialAvatar} npcId="pim" npcMood="cheer" />);
  expect(pimStage).toContain('data-npc-renderer="prepared-illustrated"');
  expect(pimStage).toContain('data-npc-id="pim"');
  expect(pimStage).toContain("/images/npc/m9b/pim/capture_peace.webp");

  const noteStage = renderToStaticMarkup(<SceneStage scene={6} name="ตัวอย่าง" avatar={initialAvatar} npcId="note" npcMood="cheer" />);
  expect(noteStage).toContain('data-npc-renderer="prepared-illustrated"');
  expect(noteStage).toContain("/images/npc/m9b-v3/note/sing_cheer.webp");
});

it("suppresses duplicate bedroom corner badge when Scene 1 narrative is active and differentiates concert stage modes", () => {
  const bedroomWithNarrative = renderToStaticMarkup(
    <SceneStage scene={0} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ period: "หลังสอบ" }} narrative={<div>ข้อความใหม่</div>} />
  );
  expect(bedroomWithNarrative).not.toContain('data-world-prop="bedroom"');

  const bandStage = renderToStaticMarkup(<ConcertEnvironment genres={["ร็อก"]} performance="วงดนตรี" />);
  expect(bandStage).toContain('data-concert-mode="band"');
  expect(bandStage).toContain('data-concert-performers="band"');

  const djStage = renderToStaticMarkup(<ConcertEnvironment genres={["อิเล็กทรอนิกส์"]} performance="ดีเจ" />);
  expect(djStage).toContain('data-concert-mode="dj"');
  expect(djStage).toContain('data-concert-equipment="dj-console"');
  expect(djStage).toContain("invite_dance.webp");

  const karaokeStage = renderToStaticMarkup(<ConcertEnvironment genres={["ป๊อป"]} performance="คาราโอเกะ" />);
  expect(karaokeStage).toContain('data-concert-mode="karaoke"');
  expect(karaokeStage).toContain('data-concert-equipment="karaoke-stand"');

  const quietStage = renderToStaticMarkup(<ConcertEnvironment genres={[]} performance="ไม่มีคอนเสิร์ต" />);
  expect(quietStage).toContain('data-concert-mode="quiet"');
  expect(quietStage).not.toContain("data-concert-performers");

  const venueWithFullBackdrop = renderToStaticMarkup(
    <SceneStage scene={1} name="ตัวอย่าง" avatar={initialAvatar} visualState={{ venue: "ห้องจัดเลี้ยงโรงแรม" }} hideWorldProp />
  );
  expect(venueWithFullBackdrop).not.toContain('data-world-prop="journey"');
});

it('propagates the selected atmosphere into the actual entrance stage',()=>{
 const html=renderToStaticMarkup(<SceneStage scene={2} name="ตัวอย่าง" avatar={initialAvatar} visualState={{atmosphere:'คึกคัก'}}/>);
 expect(html).toContain('data-atmosphere-mood="lively"');
});
