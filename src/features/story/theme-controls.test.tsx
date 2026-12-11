import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeControls } from './theme-controls';

it('keeps the approved theme suggestion heading and clearly labels sample data',()=>{
 const html=renderToStaticMarkup(<ThemeControls value="" onChange={()=>{}} prompt="ธีม"/>);
 expect(html).toContain('เพื่อน ๆ คุณสนใจสิ่งนี้');
 expect(html).toContain('ข้อมูลตัวอย่าง');
 expect(html).toContain('ไม่ใช่ผลโหวตจริง');
});

it('shows reviewed published themes in ranked selectable controls and marks the frozen publication',async()=>{
 const {aggregateAcceptedResponses}=await import('../server/popularity');
 const popularity=aggregateAcceptedResponses(Array.from({length:5},()=>({answers:{theme:['ธีมที่ตรวจแล้ว']}})),{kind:'themes'},{theme:new Set(['ธีมที่ตรวจแล้ว'])});
 const html=renderToStaticMarkup(<ThemeControls value="" onChange={()=>{}} prompt="ธีม" popularity={popularity}/>);
 expect(html).toContain('aria-label="ธีมที่ตรวจแล้ว"');expect(html).toContain('ชุดสถิติคงที่');
});
