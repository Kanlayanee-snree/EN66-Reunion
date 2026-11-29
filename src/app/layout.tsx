import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "EN66: คืนนี้มีเรื่อง", description: "A local Phase 0 invitation preview for EN66." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="th"><body>{children}</body></html>;
}
