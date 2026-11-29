import type { Metadata, Viewport } from "next";
import { Barlow, Inter } from "next/font/google";
import type { ReactNode } from "react";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import ShopProvider from "@/components/providers/ShopProvider";
import TransitionProvider from "@/components/providers/TransitionProvider";
import Cursor from "@/components/ui/Cursor";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-barlow",
  display: "swap",
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "THUNDER STRENGTH — Attrezzature professionali per palestre",
  description:
    "Rack, panche, macchine isotoniche, cavi e cardio. Attrezzature professionali progettate per durare una vita. Per palestre, studi e home gym senza compromessi.",
};

export const viewport: Viewport = {
  themeColor: "#0B0D12",
  width: "device-width",
  initialScale: 1,
};

// Prima dell'hydration: se il preloader è già stato visto in questa sessione lo nascondiamo subito.
// La classe "js" nasconde i titoli hero finché GSAP non li anima (niente flash senza JS: restano visibili).
const introScript = `document.documentElement.classList.add("js");try{if(sessionStorage.getItem("ts-intro"))document.documentElement.classList.add("intro-seen")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="it" className={`${barlow.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only z-[200] rounded bg-red px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Vai al contenuto
        </a>
        <SmoothScrollProvider>
          <ShopProvider>
            <TransitionProvider>{children}</TransitionProvider>
          </ShopProvider>
        </SmoothScrollProvider>
        <Cursor />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
