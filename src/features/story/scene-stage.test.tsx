import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { initialAvatar } from "../avatar/config";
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
  expect(farewell).toContain("zone-photo.png");
});

it("places an interactive scene object in the environment outside the question card",()=>{
  const html=renderToStaticMarkup(<SceneStage scene={0} name="ตัวอย่าง" avatar={initialAvatar} world={<button>เลือกวัน</button>}><section className="dream-card">คำถาม</section></SceneStage>);
  expect(html).toMatch(/data-layer="world-objects"[^]*เลือกวัน[^]*class="scene-caption"/);
  expect(html).not.toMatch(/class="dream-card"[^]*เลือกวัน/);
});
