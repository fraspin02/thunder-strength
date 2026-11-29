import Preloader from "@/components/home/preloader/Preloader";
import Header from "@/components/home/header/Header";
import Hero from "@/components/home/hero/Hero";
import Manifesto from "@/components/home/manifesto/Manifesto";
import ProductLines from "@/components/home/lines/ProductLines";
import Flagship from "@/components/home/flagship/Flagship";
import BestSellers from "@/components/home/bestsellers/BestSellers";
import TrustBar from "@/components/home/trust/TrustBar";
import B2B from "@/components/home/b2b/B2B";
import Materials from "@/components/home/materials/Materials";
import Testimonials from "@/components/home/testimonials/Testimonials";
import Gallery from "@/components/home/gallery/Gallery";
import FinalCta from "@/components/home/cta/FinalCta";
import Footer from "@/components/home/footer/Footer";
import CartDrawer from "@/components/shop/CartDrawer";
import SearchOverlay from "@/components/shop/SearchOverlay";
import MobileStickyBar from "@/components/shop/MobileStickyBar";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Header />
      <main id="main">
        <Hero />
        <Manifesto />
        <ProductLines />
        <Flagship />
        <BestSellers />
        <TrustBar />
        <B2B />
        <Materials />
        <Testimonials />
        <Gallery />
        <FinalCta />
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <MobileStickyBar />
    </>
  );
}
