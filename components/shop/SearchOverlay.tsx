"use client";

import ProductImage from "@/components/ui/ProductImage";
import { useEffect, useMemo, useRef, useState } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import TransitionLink from "@/components/ui/TransitionLink";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { formatPrice } from "@/data/products";
import { gsap } from "@/lib/gsap";

const POPULAR = ["Power rack", "Panca regolabile", "Cable crossover", "Chest press", "Manubri"];

/** Ricerca a overlay fullscreen con suggerimenti. */
export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useShop();
  const { lock, unlock } = useSmoothScroll();
  const [q, setQ] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const { products } = useCatalog();
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return products.slice(0, 3);
    return products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(t.split(" ")[0]));
  }, [q, products]);

  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (searchOpen) {
      lock();
      gsap.set(w, { display: "block" });
      gsap.fromTo(w, { clipPath: reduce ? "inset(0)" : "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)", autoAlpha: reduce ? 0 : 1 }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", autoAlpha: 1, duration: reduce ? 0.3 : 0.8, ease: "expo.inOut" });
      setTimeout(() => input.current?.focus(), 100);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        unlock();
      };
    } else if (w.style.display === "block") {
      gsap.to(w, { clipPath: reduce ? "inset(0)" : "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)", autoAlpha: reduce ? 0 : 1, duration: reduce ? 0.2 : 0.6, ease: "expo.inOut", onComplete: () => void gsap.set(w, { display: "none" }) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchOpen]);

  return (
    <div ref={wrap} className="stripes fixed inset-0 z-[85] hidden overflow-y-auto bg-chassis" role="dialog" aria-modal="true" aria-label="Ricerca" data-lenis-prevent>
      <div className="container-site py-8">
        <div className="flex justify-end">
          <button type="button" onClick={() => setSearchOpen(false)} className="grid h-11 w-11 place-items-center rounded-full text-3xl text-white hover:bg-white/10" aria-label="Chiudi ricerca">
            ×
          </button>
        </div>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-10">
          <label htmlFor="site-search" className="eyebrow">
            Cerca nel catalogo
          </label>
          <input
            ref={input}
            id="site-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rack, panche, cavi…"
            className="mt-4 w-full border-0 border-b border-white/20 bg-transparent pb-4 font-display text-[clamp(2.2rem,7vw,6rem)] font-black uppercase italic leading-none text-white outline-none placeholder:text-white/15 focus:border-red"
          />
        </form>
        <div className="mt-8 flex flex-wrap gap-2">
          {POPULAR.map((p) => (
            <button key={p} type="button" onClick={() => setQ(p)} className="rounded-full border border-white/15 px-4 py-2 text-sm text-steel-light transition-colors hover:border-red hover:text-white">
              {p}
            </button>
          ))}
        </div>
        <p className="eyebrow mb-6 mt-14">{q ? `${results.length} risultati` : "Suggeriti"}</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <li key={p.id}>
              <TransitionLink href={`/prodotti/${p.slug}`} onClick={() => setSearchOpen(false)} className="group flex items-center gap-4 rounded-[4px] bg-graphite p-3 transition-colors hover:bg-graphite-2">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[3px] bg-chassis">
                  <ProductImage src={p.images[0]} alt={p.name} sizes="80px" className="object-contain p-1.5" />
                </span>
                <span>
                  <span className="block font-display font-extrabold uppercase italic text-white">{p.name}</span>
                  <span className="text-sm">{p.price ? formatPrice(p.price) : "Prezzo su richiesta"}</span>
                </span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
