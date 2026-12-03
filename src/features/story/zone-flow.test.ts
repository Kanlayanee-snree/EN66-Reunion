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
