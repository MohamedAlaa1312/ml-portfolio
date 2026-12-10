import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#080B11",
  width: "device-width",
  initialScale: 1,
};

import { CmsService } from "@/services/cms.service";
import { ThemeService } from "@/themes";
import { buildSiteMetadata } from "@/lib/site-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await CmsService.getSiteSettings().catch(() => null);
  return buildSiteMetadata(settings);
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = await ThemeService.getActiveTheme().catch(() => null);
  const siteTheme = theme?.id?.toLowerCase() === 'monochrome' ? 'mono' : 'ember';

  return (
    <html
      data-site-theme={siteTheme}
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[var(--f-bg)] text-[var(--f-text)]">{children}</body>
    </html>
  );
}
