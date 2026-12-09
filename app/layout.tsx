import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { InlineScript } from "./_components/inline-script";
import { SmoothScroll } from "./_components/smooth-scroll";
import { BIZ } from "./_lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["opsz", "wdth"] });

export const metadata: Metadata = {
  title: `${BIZ.name} | ${BIZ.city} OH Lawn Care and Snow Removal`,
  description: `Family-run lawn, landscaping and snow business in ${BIZ.city}, ${BIZ.state}. Residential and commercial mowing, trimming, edging, mulch and landscaping, plus snow plowing and salting across Nelsonville, Athens and Logan. Call ${BIZ.phone}.`,
};

export const viewport: Viewport = {
  themeColor: "#0f2a1c",
};

const START_AT_TOP = `history.scrollRestoration="manual";if(location.hash)history.replaceState(null,"",location.pathname+location.search);scrollTo(0,0);addEventListener("beforeunload",function(){scrollTo(0,0)});`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${bricolage.variable}`}>
      <body className="grain bg-forest text-ink">
        {/* every load starts at the top: no restored position, no jump to a #section */}
        <InlineScript html={START_AT_TOP} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
