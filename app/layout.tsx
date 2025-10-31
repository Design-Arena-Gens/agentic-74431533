import type { Metadata, Viewport } from "next";
import { Press_Start_2P, Orbitron, Inter } from "next/font/google";
import "./globals.css";
import { ServiceWorkerProvider } from "../components/service-worker-provider";

const pressStart = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-start"
});

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron"
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://agentic-74431533.vercel.app"),
  title: "Neon Crates | Retro Streaming",
  description: "Retro-inspired music streaming with offline crates and synthwave vibes.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon.svg"
  },
  openGraph: {
    title: "Neon Crates",
    description: "Stream retro synth music and sync offline crates.",
    url: "https://agentic-74431533.vercel.app",
    siteName: "Neon Crates",
    images: [
      {
        url: "/art/retro-groove.svg",
        width: 1200,
        height: 630,
        alt: "Neon Crates"
      }
    ]
  }
};

export const viewport: Viewport = {
  themeColor: "#ff71ce"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pressStart.variable} ${orbitron.variable} ${inter.variable}`}>
      <body className="antialiased">
        <ServiceWorkerProvider>{children}</ServiceWorkerProvider>
      </body>
    </html>
  );
}
