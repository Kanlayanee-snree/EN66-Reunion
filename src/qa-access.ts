/** /preview is the normal opening reached from the homepage, not a QA-only route. */
const qaRoutes = new Set(["/character-playground", "/concert-preview", "/food-preview", "/planning-preview", "/result-preview", "/theme-preview", "/travel-preview", "/treasurer-preview", "/zone-preview"]);
export function isQaRoute(pathname: string): boolean { return qaRoutes.has(pathname.replace(/\/$/, "")); }
export function qaAccessEnabled(value: string | undefined): boolean { return value === "1"; }
