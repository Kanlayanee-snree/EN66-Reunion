import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ModularBear } from "./modular-bear";
import { initialAvatar } from "../avatar/config";

describe("experimental modular bear",()=>{
  it("uses independent jointed parts and keeps clothing attached to moving limbs",()=>{
    const html=renderToStaticMarkup(<ModularBear config={{...initialAvatar,outfit:"formal",fur:"cream",accessory:"crown"}} pose="wave" debug />);
    for(const part of ["head","torso","upper-arm-left","upper-arm-right","forearm-left","forearm-right","paw-left","paw-right","thigh-left","thigh-right","lower-leg-left","lower-leg-right","foot-left","foot-right"]) expect(html).toContain(`data-part="${part}"`);
    expect(html).toContain('data-garment="formal"');
    expect(html).toContain('data-debug="joints"');
    expect(html).not.toContain("bear-base.webp");
  });
  it("marks unsupported outfits without substituting a different outfit",()=>{
    const html=renderToStaticMarkup(<ModularBear config={{...initialAvatar,outfit:"glam"}} pose="sit" />);
    expect(html).toContain("ยังไม่รองรับชุดนี้");
    expect(html).not.toContain('data-garment="casual"');
  });
});
