"use client";

import { IconBag } from "@/components/home/header/Header";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";

/** Sticky bar mobile: Carrello (privati) e Preventivo (palestre). */
export default function MobileStickyBar() {
  const { count, setCartOpen } = useShop();
  const { scrollTo } = useSmoothScroll();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-chassis/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setCartOpen(true)} className="btn btn-outline !px-4 !py-3.5 text-xs">
          <IconBag /> Carrello{count ? ` (${count})` : ""}
        </button>
        <button type="button" onClick={() => scrollTo("#b2b")} className="btn btn-red !px-4 !py-3.5 text-xs">
          Preventivo
        </button>
      </div>
    </div>
  );
}
