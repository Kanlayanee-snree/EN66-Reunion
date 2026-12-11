import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "EN66: คืนนี้มีเรื่อง", description: "A local Phase 0 invitation preview for EN66." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
