export type Registration = { name: string; major: string; luckyDraw: boolean; digits: string };
export const initialRegistration: Registration = { name:"", major:"", luckyDraw:false, digits:"" };
export const provisionalMajors = ["วิศวกรรมคอมพิวเตอร์", "วิศวกรรมเคมี", "วิศวกรรมเครื่องกล", "วิศวกรรมไฟฟ้า", "วิศวกรรมโยธา", "วิศวกรรมอุตสาหการ", "Soft-En", "iPEN", "EBM", "Automotive", "TEP-TEPE"] as const;
export function displayNameValid(name: string): boolean {
  const trimmed = name.trim();
  return Boolean(trimmed && /[\p{L}\p{N}\p{P}\p{S}]/u.test(trimmed) && Array.from(trimmed).length <= 80 && !/[\p{Cc}\p{Cs}\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/u.test(name));
}
export type PlayerSession = { readonly registration: Readonly<Registration> };
export function createPlayerSession(value: Registration): PlayerSession {
  if (!registrationValid(value)) throw new Error("Invalid registration");
  return { registration: { ...value, name: value.name.trim(), digits: value.luckyDraw ? value.digits : "" } };
}
/** The authenticated server deliberately withholds the draw suffix on recovery. */
export function createRestoredPlayerSession(value: Pick<Registration,"name"|"major"|"luckyDraw">): PlayerSession {
  if(!displayNameValid(value.name) || !provisionalMajors.some(major=>major===value.major) || typeof value.luckyDraw!=="boolean") throw new Error("Invalid restored profile");
  return {registration:{name:value.name.trim(),major:value.major,luckyDraw:value.luckyDraw,digits:""}};
}
export function registrationValid(value: Registration): boolean { return Boolean(displayNameValid(value.name) && provisionalMajors.some(major => major === value.major) && (!value.luckyDraw || /^[0-9]{4}$/.test(value.digits))); }
export function setLuckyDraw(value: Registration, enabled: boolean): Registration { return { ...value, luckyDraw:enabled, digits:enabled ? value.digits : "" }; }
export function guestPassData(value: Registration): {name:string; major:string} { return { name:value.name.trim(), major:value.major }; }
