"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import TransitionLink from "@/components/ui/TransitionLink";
import { bestSellers, formatPrice, type Product } from "@/data/products";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

function ProductCard({ p }: { p: Product }) {
  const { add } = useShop();
  const { scrollTo } = useSmoothScroll();
  return (
    <article className="group relative flex w-[78vw] shrink-0 snap-start flex-col sm:w-[44vw] lg:w-[30vw] xl:w-[26vw]">
      <TransitionLink href={`/prodotti/${p.slug}`} data-cursor="VEDI" className="relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-graphite">
        <Image
          src={p.images[0]}
          alt={`${p.name} — ${p.category}`}
          fill
          sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 30vw, (min-width: 640px) 44vw, 78vw"
          className="object-contain p-6 transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.05]"
        />
        <span className="absolute left-4 top-4 flex flex-wrap gap-2">
          {p.badges.map((b) => (
            <span key={b} className={b === "Nuovo" ? "plate plate--red" : "plate"}>
              {b}
            </span>
          ))}
        </span>
        <span className="sr-only">Vedi scheda {p.name}</span>
      </TransitionLink>
      <div className="flex items-start justify-between gap-4 pt-5">
        <div>
          <p className="eyebrow text-[0.6rem]">{p.category}</p>
          <h3 className="mt-2 font-display text-xl font-extrabold uppercase italic leading-none text-white md:text-2xl">{p.name}</h3>
        </div>
        <p className="shrink-0 pt-5 font-display text-lg font-bold text-white">
          {p.priceOnRequest || p.price === null ? <span className="text-sm font-semibold tracking-wide text-steel-light">Prezzo su richiesta</span> : formatPrice(p.price)}
        </p>
      </div>
      {/* Pulsante rapido: visibile su hover (desktop), sempre su touch */}
      <div className="mt-4 transition-all duration-500 ease-expo-out [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
        {p.priceOnRequest ? (
          <button type="button" onClick={() => scrollTo("#b2b")} className="btn btn-outline w-full !py-3 text-xs">
            Richiedi preventivo
          </button>
        ) : (
          <button type="button" onClick={() => add(p)} className="btn btn-red w-full !py-3 text-xs" aria-label={`Aggiungi ${p.name} al carrello`}>
            Aggiungi al carrello
          </button>
        )}
      </div>
    </article>
  );
}

/** Best seller: scroll orizzontale guidato dallo scroll verticale su desktop, swipe nativo su mobile. */
export default function BestSellers() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const items = bestSellers();
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MM.desktop} and ${MM.motion}`, () => {
        const t = track.current!;
        const distance = () => t.scrollWidth - (viewport.current?.clientWidth ?? window.innerWidth);
        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
          },
        });

        // Trascinamento col mouse: converte il drag orizzontale in scroll verticale della pagina
        const v = viewport.current!;
        let startX = 0;
        let startY = 0;
        let dragging = false;
        const down = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          dragging = true;
          startX = e.clientX;
          startY = window.scrollY;
        };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - startX;
          if (Math.abs(dx) > 4) {
            e.preventDefault();
            window.scrollTo(0, startY - dx * 1.4);
          }
        };
        const up = () => (dragging = false);
        const noDragImg = (e: DragEvent) => e.preventDefault();
        v.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        v.addEventListener("dragstart", noDragImg);
        return () => {
          v.removeEventListener("pointerdown", down);
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
          v.removeEventListener("dragstart", noDragImg);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Barra di avanzamento anche con lo swipe nativo (mobile / reduced-motion)
  useEffect(() => {
    const v = viewport.current;
    if (!v) return;
    const onScroll = () => {
      const max = v.scrollWidth - v.clientWidth;
      if (max > 0 && bar.current) bar.current.style.transform = `scaleX(${v.scrollLeft / max})`;
    };
    v.addEventListener("scroll", onScroll, { passive: true });
    return () => v.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={root} id="piu-scelti" aria-labelledby="best-title" className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-chassis py-section lg:py-0">
      <div className="container-site mb-10 flex items-end justify-between gap-6 md:mb-14">
        <div>
          <p className="eyebrow mb-5" data-reveal="fade">
            Best seller
          </p>
          <h2 id="best-title" className="h-display text-mega" data-reveal="lines">
            I più scelti
          </h2>
        </div>
        <p className="eyebrow hidden text-[0.62rem] md:block">
          {String(items.length).padStart(2, "0")} prodotti · IVA inclusa
        </p>
      </div>

      <div
        ref={viewport}
        data-cursor="TRASCINA"
        className="no-scrollbar scroll-px-gutter overflow-x-auto overscroll-x-contain [scroll-snap-type:x_mandatory] lg:overflow-visible lg:[scroll-snap-type:none] motion-reduce:lg:overflow-x-auto"
        tabIndex={0}
        aria-label="Carosello prodotti più scelti"
      >
        <div ref={track} className="flex w-max gap-4 px-gutter will-change-transform md:gap-8">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>

      <div className="container-site mt-10">
        <div className="relative h-px w-full bg-white/10">
          <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-red" />
        </div>
      </div>
    </section>
  );
}
