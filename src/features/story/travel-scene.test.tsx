import {describe,expect,it} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {TravelEnvironment,VenueEnvironment,resolveVenueEnvironment,resolveTravelEnvironment} from "./travel-scene";
import {initialAvatar} from "../avatar/config";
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
 it("renders a compatible seated bear in public transport and omits incompatible customizations",()=>{
  const html=renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ" avatar={{...initialAvatar,fur:"cream",accessory:"glasses"}}/>);
  expect(html).toContain("/images/poses/m9b/bear/casual/sit_chairfree.png");
  expect(html).toContain('data-layer="fur"');
  const unsupported=renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ" avatar={{...initialAvatar,expression:"smile"}}/>);
  expect(unsupported).not.toContain("sit_chairfree.png");
 });
});

it('registers the matching shuttle foreground with a supported seated avatar',()=>{
 const html=renderToStaticMarkup(<TravelEnvironment choice="รถสาธารณะ" avatar={initialAvatar}/>);
 expect(html).toContain('data-registered-stage="shuttle"');
 expect(html).toContain('shuttle_seat_fg.png');
 expect(html.indexOf('data-prepared-outfit')).toBeLessThan(html.indexOf('shuttle_seat_fg.png'));
});
