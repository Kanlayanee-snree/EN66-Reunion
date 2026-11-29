export type Registration = { name: string; major: string; luckyDraw: boolean; digits: string };
export const initialRegistration: Registration = { name:"", major:"", luckyDraw:false, digits:"" };
export const provisionalMajors = ["วิศวกรรมคอมพิวเตอร์", "วิศวกรรมเคมี", "วิศวกรรมเครื่องกล", "วิศวกรรมไฟฟ้า", "วิศวกรรมโยธา", "วิศวกรรมอุตสาหการ", "Soft-En", "iPEN", "EBM", "Automotive", "TEP-TEPE"] as const;
export function registrationValid(value: Registration): boolean { return Boolean(value.name.trim() && provisionalMajors.some(major => major === value.major) && (!value.luckyDraw || /^[0-9]{4}$/.test(value.digits))); }
export function setLuckyDraw(value: Registration, enabled: boolean): Registration { return { ...value, luckyDraw:enabled, digits:enabled ? value.digits : "" }; }
export function guestPassData(value: Registration): {name:string; major:string} { return { name:value.name.trim(), major:value.major }; }
