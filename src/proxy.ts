import { NextResponse, type NextRequest } from "next/server";
import { isQaRoute, qaAccessEnabled } from "./qa-access";
import { isDemoBlockedPath, isDemoServer } from "./features/server/demo-mode";

/** Runtime gate: QA must be explicitly enabled in the server process. */
export function proxy(request: NextRequest) {
  if (isDemoServer(process.env) && isDemoBlockedPath(request.nextUrl.pathname)) {
    return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  if (isQaRoute(request.nextUrl.pathname) && !qaAccessEnabled(process.env.EN66_ENABLE_QA)) {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.next();
}
export const config = { matcher: ["/api/:path*", "/organizer/:path*", "/privacy/:path*", "/character-playground/:path*", "/concert-preview/:path*", "/food-preview/:path*", "/planning-preview/:path*", "/result-preview/:path*", "/theme-preview/:path*", "/travel-preview/:path*", "/treasurer-preview/:path*", "/zone-preview/:path*"] };
