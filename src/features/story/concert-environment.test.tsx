import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {ConcertEnvironment} from "./concert-environment";
describe("concert environment",()=>{
 it("renders music and ranked artist choices as scene state",()=>{
  const html=renderToStaticMarkup(<ConcertEnvironment genres={["ร็อก"]} performance="ดีเจ" artists={["A","B"]}/>);
  expect(html).toContain('data-genre="ร็อก"');
  expect(html).toContain('data-performance="ดีเจ"');
  expect(html).toContain('data-artist-rank="1"');
  expect(html).toContain('data-artist-rank="2"');
  expect(html).toContain('รายชื่อศิลปินในฝันคืนนี้');
 });
});
