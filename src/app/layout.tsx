import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Settle } from "@/components/Settle";
import { Shell } from "@/components/Shell";
import { Veil } from "@/components/Veil";
import { SITE } from "@/content/profile";
import { monthCss } from "@/sky/months";
import { Sky, skyBoot } from "@/sky/Sky";
import "./globals.css";

const anek = localFont({
  src: "../fonts/AnekLatin-var.woff2",
  variable: "--font-anek",
  weight: "100 800",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});
const climate = localFont({ src: "../fonts/ClimateCrisis-caps.woff2", variable: "--font-climate", weight: "400", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s, by Himanshu Chandela" },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name, url: `${SITE.url}/` }],
  creator: SITE.name,
  keywords: ["Himanshu Chandela", "software developer", "New Delhi", "NSUT", "computer vision", "Next.js", "Three.js", "C++", "open source"],
  formatDetection: { telephone: false, address: false, email: false },
};
export const viewport: Viewport = { themeColor: "#03001F", colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${climate.variable}`} data-month="12" data-motion="on" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: monthCss }} />
        <script dangerouslySetInnerHTML={{ __html: skyBoot }} />
      </head>
      <body>
        <Sky />
        <a href="#main" className="skip">Skip to content</a>
        <Nav />
        <Shell />
        <Settle />
        {children}
        <Footer />
        <Cursor />
        <Veil />
      </body>
    </html>
  );
}
