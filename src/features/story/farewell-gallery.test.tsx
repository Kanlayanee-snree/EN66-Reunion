import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {initialDream,visitZone,chooseZoneAction} from './dream';
import {FarewellGallery,collectFarewellMemories} from './farewell-gallery';
describe('farewell memories',()=>{
 it('distinguishes visits from completed activity and deduplicates',()=>{
  let state=visitZone(initialDream(),'Photobooth');state=visitZone(state,'Photobooth');
  expect(collectFarewellMemories(state).filter(item=>item.id.startsWith("zone-")).map(item=>item.kind)).toEqual(['visit']);
  state=chooseZoneAction(state,'Photobooth','ถ่ายภาพกับเพื่อน');
  expect(collectFarewellMemories(state).filter(item=>item.id.startsWith("zone-")).map(item=>item.kind)).toEqual(['activity']);
 });
 it('renders a truthful empty state',()=>expect(renderToStaticMarkup(<FarewellGallery state={initialDream()} paused={false}/>)).toContain('ยังไม่มีความทรงจำ'));
 it('shows recorded memories immediately when narration is paused or skipped',()=>{
  const state=visitZone(initialDream(),'Photobooth');
  expect(renderToStaticMarkup(<FarewellGallery state={state} paused={true}/>)).toContain('data-reveal-all="true"');
  expect(renderToStaticMarkup(<FarewellGallery state={state} paused={false} instant/>)).toContain('data-reveal-all="true"');
 });
});
