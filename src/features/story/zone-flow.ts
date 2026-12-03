import { zoneActions } from "./dream";
export type ZoneBeat = "arrival" | "setup" | "choice" | "consequence" | "resolution";
export type ZoneFlow = {zone:string;beat:ZoneBeat;action:string|null};
export function beginZone(zone:string):ZoneFlow { return {zone,beat:"arrival",action:null}; }
export function nextZoneBeat(state:ZoneFlow):ZoneFlow {
  if(state.beat === "arrival") return {...state,beat:"setup"};
  if(state.beat === "setup") return {...state,beat:"choice"};
  if(state.beat === "consequence" && state.action) return {...state,beat:"resolution"};
  return state;
}
export function selectZoneAction(state:ZoneFlow,action:string):ZoneFlow {
  return state.beat === "choice" && (zoneActions[state.zone] ?? []).includes(action) ? {...state,beat:"consequence",action} : state;
}
