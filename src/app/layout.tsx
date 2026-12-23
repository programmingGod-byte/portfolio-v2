import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { profile } from "@/data/portfolio";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

const title = `${profile.name} — ${profile.title}`;
const description = profile.metaDescription;

// Absolute origin for link-preview images, e.g. https://example.com.
// On Vercel, Next.js infers it when this is unset.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title,
  description,
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  keywords: ["C++20", "Go", "low latency", "io_uring", "eBPF", "AF_XDP", "HFT", "systems engineer"],
  openGraph: { type: "website", locale: "en_US", siteName: profile.name, title, description },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#090b0f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Browser extensions such as LanguageTool add attributes to <html> before React loads.
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable} antialiased`} suppressHydrationWarning>
      <body className="font-sans">{children}</body>
    </html>
  );
}
