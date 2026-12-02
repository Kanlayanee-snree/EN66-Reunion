import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ResultSharePreview } from "./result-share";
import { initialAvatar } from "../avatar/config";
import { deriveResult, initialDream } from "./dream";
import { exportCardText } from "./result-export";

describe("local share preview",()=>{
  it("builds allowlisted text for two distinct image exports",()=>{
    expect(exportCardText("personality","แมวคอแตก")).toContain("แมวคอแตก");
    expect(exportCardText("poster","แมวคอแตก").join(" ")).toContain("Dream Party");
    expect(exportCardText("poster",null)).not.toContain("0012");
  });
  it("renders the avatar and fictional persona without accepting private fields",()=>{
    const state={...initialDream(),planning:{theme:["private-theme"],attendance:["private-attendance"],studentId:["0012"]}};
    const html=renderToStaticMarkup(<ResultSharePreview avatar={initialAvatar} persona={deriveResult(state).personaCard.persona} />);
    expect(html).toContain("ตัวอย่างสำหรับแชร์");
    expect(html).toContain("ตัวอย่างหมีแต่งตัว");
    for (const value of ["private-theme","private-attendance","0012"]) expect(html).not.toContain(value);
  });
});
