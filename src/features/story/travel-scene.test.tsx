import {describe,expect,it} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {TravelEnvironment,VenueEnvironment,resolveVenueEnvironment,resolveTravelEnvironment} from "./travel-scene";
describe("travel and venue environments",()=>{
 it("maps all actual venue types and keeps unsure uncommitted",()=>{
  const options=["ห้องจัดเลี้ยงโรงแรม","ร้านอาหารเหมาทั้งร้าน","สถานที่แสดงดนตรี","พื้นที่จัดงานกลางแจ้ง"];
  expect(new Set(options.map(resolveVenueEnvironment)).size).toBe(4);
  expect(resolveVenueEnvironment("ยังไม่แน่ใจ")).toBeNull();
 });
 it("keeps the venue environment independent from question controls",()=>{
  const html=renderToStaticMarkup(<VenueEnvironment choice="ห้องจัดเลี้ยงโรงแรม"/>);
  expect(html).toContain("venue-hotel-v1.png");expect(html).not.toContain("dream-card");
 });
 it("distinguishes transport choices without inventing an option for unsure",()=>{
  expect(resolveTravelEnvironment("รถสาธารณะ")).toBe("public");
  expect(resolveTravelEnvironment("รถส่วนตัว")).toBe("private");
  expect(resolveTravelEnvironment("ไปกับเพื่อน")).toBe("friends");
  expect(resolveTravelEnvironment("ยังไม่แน่ใจ")).toBe("undecided");
 });
 it("uses the reviewed friends van as a static arrival view",()=>{
  const html=renderToStaticMarkup(<TravelEnvironment choice="ไปกับเพื่อน"/>);
  expect(html).toContain('data-arrival-view="friends"');
  expect(html).not.toContain('travel-route-scene');
 });
});
