import type { Metadata, Viewport } from "next";
import "./globals.css";
import { GameMusicProvider } from "@/features/story/game-music";

export const metadata: Metadata = { title: "ENGR66: คืนนี้มีเรื่อง", description: "A local Phase 0 invitation preview for ENGR66." };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <head>
        <link rel="preload" as="image" href="/images/prom-scene-mobile.webp" media="(max-width: 600px)" fetchPriority="high" />
        <link rel="preload" as="image" href="/images/prom-scene-desktop.webp" media="(min-width: 601px)" fetchPriority="high" />
      </head>
      <body><GameMusicProvider>{children}</GameMusicProvider></body>
    </html>
  );
}
