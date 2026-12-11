import { expect,it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ZonePreview } from "./zone-preview";
it("exposes a local zone preview without loading registration or planning state",()=>{
  const html=renderToStaticMarkup(<ZonePreview/>);
  expect(html).toContain("สำรวจ Photobooth");
  expect(html).toContain("สำรวจ Dance Floor");
  expect(html).not.toContain("เลขท้ายรหัส");
});
