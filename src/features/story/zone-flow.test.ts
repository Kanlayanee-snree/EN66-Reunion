import { describe, expect, it } from "vitest";
import { beginZone, nextZoneBeat, selectZoneAction } from "./zone-flow";
import { zoneActions } from "./dream";

describe("zone encounter progression",()=>{
  for (const [zone,actions] of Object.entries(zoneActions)) it(`${zone} requires a valid choice and reaches its own resolution`,()=>{
    let s=beginZone(zone);
    expect(s.beat).toBe("arrival");
    s=nextZoneBeat(s);expect(s.beat).toBe("setup");
    s=nextZoneBeat(s);expect(s.beat).toBe("choice");
    expect(nextZoneBeat(s)).toEqual(s);
    expect(selectZoneAction(s,"not offered")).toEqual(s);
    s=selectZoneAction(s,actions[0]);expect(s.beat).toBe("consequence");
    s=nextZoneBeat(s);expect(s.beat).toBe("resolution");
    expect(s.action).toBe(actions[0]);
  });
});

it('maps karaoke and dance choices to distinct grounded presentations',async()=>{
 const {zonePresentation}=await import('./zone-flow');
 expect(zonePresentation('Karaoke','ร้องเพลงกับเพื่อน')).toMatchObject({mode:'sing',pose:'mic_cheer'});
 expect(zonePresentation('Karaoke','นั่งฟังเพลง')).toMatchObject({mode:'listen',pose:'sit_chairfree'});
 expect(zonePresentation('Dance Floor','เต้นกับเพื่อน')).toMatchObject({mode:'dance',pose:'dance'});
 expect(zonePresentation('Dance Floor','ฟังเพลงอยู่ข้าง ๆ')).toMatchObject({mode:'listen',pose:'stand'});
 expect(zonePresentation('Karaoke','invalid')).toBeNull();
});

it('keeps Game and Chill choices distinct without changing their actions',async()=>{
 const {zonePresentation}=await import('./zone-flow');
 expect(zonePresentation('Game Zone','ช่วยต่อสะพาน')).toMatchObject({mode:'build',pose:'stand'});
 expect(zonePresentation('Game Zone','เชียร์ทีม')).toMatchObject({mode:'cheer',pose:'stand'});
 expect(zonePresentation('Chill Zone','นั่งพักเงียบ ๆ')).toMatchObject({mode:'rest',pose:'stand'});
 expect(zonePresentation('Chill Zone','คุยเบา ๆ กับเพื่อน')).toMatchObject({mode:'chat',pose:'stand'});
 expect(zonePresentation('Chill Zone','unknown')).toBeNull();
});

it('gives each Game and Chill choice its own later resolution',async()=>{
 const {zoneResolution}=await import('./zone-flow');
 expect(zoneResolution('Game Zone','ช่วยต่อสะพาน')).not.toEqual(zoneResolution('Game Zone','เชียร์ทีม'));
 expect(zoneResolution('Chill Zone','นั่งพักเงียบ ๆ')).not.toEqual(zoneResolution('Chill Zone','คุยเบา ๆ กับเพื่อน'));
 expect(zoneResolution('Game Zone','invalid')).toBeNull();
});

it('keeps dining choices distinct and independent of planning answers',async()=>{
 const {zonePresentation,zoneResolution}=await import('./zone-flow');
 expect(zonePresentation('Food Zone','แบ่งขนมกับเพื่อน')).toMatchObject({mode:'share-food',pose:'stand'});
 expect(zonePresentation('Food Zone','ดูเมนูก่อน')).toMatchObject({mode:'browse-food',pose:'stand'});
 expect(zoneResolution('Food Zone','แบ่งขนมกับเพื่อน')).not.toEqual(zoneResolution('Food Zone','ดูเมนูก่อน'));
 expect(zonePresentation('Food Zone','unknown')).toBeNull();
});
