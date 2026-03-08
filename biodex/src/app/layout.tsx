import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { MenuButton } from "@/components/MenuButton";
import { LoadingOrb } from "@/components/LoadingOrb";
import { PWAServiceWorker } from "@/components/PWAServiceWorker";
import { ThemeInitializer } from "@/components/ThemeInitializer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BioDex",
  description: "A clean, modern BioDex PWA for real-world species, habitats, and care.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#020617",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeInitializer />
        <PWAServiceWorker />
        <MenuButton />
        <LoadingOrb />
        <div className="biodex-grid-overlay" />
        {children}
      </body>
    </html>
  );
}

