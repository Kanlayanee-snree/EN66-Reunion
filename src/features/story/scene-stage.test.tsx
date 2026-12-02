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
  expect(html).toContain("บทบรรยาย");
});
