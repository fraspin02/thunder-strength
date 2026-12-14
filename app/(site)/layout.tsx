import type { ReactNode } from "react";
import CatalogProvider from "@/components/providers/CatalogProvider";
import ShopProvider from "@/components/providers/ShopProvider";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import TransitionProvider from "@/components/providers/TransitionProvider";
import Cursor from "@/components/ui/Cursor";

/** Sito pubblico: catalogo, scroll fluido, carrello, transizioni. Il pannello /admin ha il suo layout. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only z-[200] rounded bg-red px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Vai al contenuto
      </a>
      <CatalogProvider>
        <SmoothScrollProvider>
          <ShopProvider>
            <TransitionProvider>{children}</TransitionProvider>
          </ShopProvider>
        </SmoothScrollProvider>
      </CatalogProvider>
      <Cursor />
      <div className="grain" aria-hidden />
    </>
  );
}
