import type { Metadata, Viewport } from "next";
import { Manrope, Instrument_Serif, IBM_Plex_Mono } from "next/font/google";

import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ayoub — AI Engineer & Product Builder | AIDrops",
  description:
    "Independent AI engineer and full-stack developer building intelligent applications, SaaS platforms, and automation systems.",
  keywords: [
    "Ayoub",
    "AIDrops",
    "AI Engineer",
    "Full Stack Developer",
    "Product Engineer",
    "SaaS Development",
    "AI Automation",
    "Morocco",
  ],
  authors: [{ name: "Ayoub — AIDrops" }],
  openGraph: {
    title: "AIDrops — I build things that think.",
    description: "From ambitious ideas to intelligent digital products.",
    type: "website",
    siteName: "AIDrops",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ayoub — AIDrops",
    description: "AI engineering. Full-stack development. Product thinking.",
    creator: "@buildwithme_ai",
  },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
