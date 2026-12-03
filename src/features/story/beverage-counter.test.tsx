import {describe,expect,it} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {BeverageCounter, beverageAppearance} from "./beverage-counter";
describe("beverage presentation",()=>{
 it("maps every approved answer to a distinct truthful visual",()=>{
  const options=["น้ำเปล่าและน้ำอัดลม","ชาและกาแฟ","ม็อกเทล","แอลกอฮอล์จ่ายแยกเมื่อกฎหมายอนุญาต","ไม่แน่ใจ"];
  expect(new Set(options.map(option=>beverageAppearance(option).kind)).size).toBe(5);
 });
 it("renders the selected drink as a counter glass rather than answer text",()=>{
  const html=renderToStaticMarkup(<BeverageCounter selected={["ม็อกเทล"]}/>);
  expect(html).toContain('data-drink-kind="mocktail"');expect(html).toContain('data-liquid="true"');expect(html).toContain('data-garnish="citrus"');
 });
});
