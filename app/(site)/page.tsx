import Header from "@/components/home/header/Header";
import Hero from "@/components/home/hero/Hero";
import LimitedLine from "@/components/home/limited/LimitedLine";
import Manifesto from "@/components/home/manifesto/Manifesto";
import FinalCta from "@/components/home/cta/FinalCta";
import Footer from "@/components/home/footer/Footer";
import CartDrawer from "@/components/shop/CartDrawer";
import SearchOverlay from "@/components/shop/SearchOverlay";

// Home: visual, Limited Edition, chi siamo, newsletter.
// Le altre sezioni (linee, flagship, bestseller, B2B, materiali, testimonianze, galleria) restano in components/home se servissero di nuovo.
export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <LimitedLine />
        <Manifesto />
        <FinalCta />
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
    </>
  );
}
