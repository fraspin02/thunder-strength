"use client";

import ProductImage from "@/components/ui/ProductImage";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { formatPrice } from "@/data/products";
import { gsap } from "@/lib/gsap";
import IconWhatsApp from "@/components/ui/IconWhatsApp";
import { cartQuoteMessage, waLink } from "@/lib/whatsapp";


/** Mini-carrello laterale: al posto del checkout invia la richiesta di preventivo su WhatsApp. */
export default function CartDrawer() {
  const { lines, subtotal, count, setQty, remove, cartOpen, setCartOpen } = useShop();
  const { lock, unlock } = useSmoothScroll();
  const panel = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const w = wrap.current;
    const p = panel.current;
    if (!w || !p) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (cartOpen) {
      opener.current = document.activeElement as HTMLElement;
      lock();
      gsap.set(w, { display: "block" });
      gsap.fromTo(w.querySelector("[data-scrim]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
      gsap.fromTo(p, { xPercent: reduce ? 0 : 100, autoAlpha: reduce ? 0 : 1 }, { xPercent: 0, autoAlpha: 1, duration: reduce ? 0.3 : 0.8, ease: "expo.out" });
      gsap.fromTo(p.querySelectorAll("[data-line]"), { x: reduce ? 0 : 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.06, duration: 0.7, delay: 0.2 });
      p.querySelector<HTMLElement>("button")?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        unlock();
      };
    } else if (w.style.display === "block") {
      gsap.to(w.querySelector("[data-scrim]"), { autoAlpha: 0, duration: 0.4 });
      gsap.to(p, { xPercent: reduce ? 0 : 100, autoAlpha: reduce ? 0 : 1, duration: reduce ? 0.2 : 0.6, ease: "expo.in", onComplete: () => void gsap.set(w, { display: "none" }) });
      opener.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  return (
    <div ref={wrap} className="fixed inset-0 z-[80] hidden" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div data-scrim className="absolute inset-0 bg-chassis/70 backdrop-blur-sm" onClick={() => setCartOpen(false)} />
      <div ref={panel} className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-white/10 bg-graphite">
        <div className="flex items-center justify-between border-b border-white/10 p-6">
          <h2 id="cart-title" className="h-display text-2xl">
            Carrello <span className="text-steel">({count})</span>
          </h2>
          <button type="button" onClick={() => setCartOpen(false)} className="grid h-11 w-11 place-items-center rounded-full text-2xl text-white hover:bg-white/10" aria-label="Chiudi carrello">
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6" data-lenis-prevent>
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="h-display text-3xl">Il carrello è vuoto</p>
              <p className="mt-3 max-w-xs">Aggiungi le macchine che ti interessano e richiedi un preventivo su WhatsApp.</p>
            </div>
          ) : (
            <ul className="space-y-6">
              {lines.map(({ key, product: p, qty, option }) => (
                <li key={key} data-line className="flex gap-4">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[4px] bg-chassis">
                    <ProductImage src={p.images[0]} alt={p.name} sizes="96px" className="object-contain p-2" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="eyebrow text-[0.58rem]">{p.category}</p>
                    <p className="mt-1 font-display font-extrabold uppercase italic leading-tight text-white">{p.name}</p>
                    {option && <p className="mt-1 text-xs text-steel-light">{option}</p>}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-white/15">
                        <button type="button" onClick={() => setQty(key, qty - 1)} className="h-8 w-8 text-white" aria-label={`Diminuisci quantità di ${p.name}`}>−</button>
                        <span className="w-6 text-center text-white" aria-live="polite">{qty}</span>
                        <button type="button" onClick={() => setQty(key, qty + 1)} className="h-8 w-8 text-white" aria-label={`Aumenta quantità di ${p.name}`}>+</button>
                      </div>
                      <p className="font-display font-bold text-white">{p.price && !p.priceOnRequest ? formatPrice(p.price * qty) : <span className="text-xs font-semibold text-steel-light">Su richiesta</span>}</p>
                    </div>
                    <button type="button" onClick={() => remove(key)} className="mt-2 self-start text-xs underline-offset-4 hover:text-white hover:underline">
                      Rimuovi
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4 border-t border-white/10 p-6">
          <ul className="grid grid-cols-2 gap-2 text-xs text-steel-light">
            <li>★ Spedizione e montaggio inclusi</li>
            <li>★ Garanzia 10 anni</li>
            <li>★ Pagamento a rate</li>
            <li>★ Consulenza gratuita</li>
          </ul>
          <div className="flex items-baseline justify-between">
            <span className="eyebrow">Totale indicativo</span>
            <span className="h-display text-3xl">{formatPrice(subtotal)}</span>
          </div>
          {lines.length ? (
            <a href={waLink(cartQuoteMessage(lines, subtotal))} target="_blank" rel="noopener noreferrer" className="btn btn-red w-full">
              <IconWhatsApp /> Richiedi preventivo
            </a>
          ) : (
            <button type="button" disabled className="btn btn-red w-full cursor-not-allowed opacity-40">
              <IconWhatsApp /> Richiedi preventivo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
