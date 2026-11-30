import type { ReactNode } from "react";
import Footer from "@/components/home/footer/Footer";
import Header from "@/components/home/header/Header";
import CartDrawer from "@/components/shop/CartDrawer";
import SearchOverlay from "@/components/shop/SearchOverlay";

/** Header, footer, carrello e ricerca per le pagine interne (archivio, scheda prodotto). */
export default function PageChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="min-h-screen bg-chassis pt-[72px] md:pt-20">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
    </>
  );
}
