"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { formatPrice } from "@/data/products";
import { gsap } from "@/lib/gsap";
import { cartQuoteMessage, waLink } from "@/lib/whatsapp";

function IconWhatsApp() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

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
              {lines.map(({ product: p, qty }) => (
                <li key={p.id} data-line className="flex gap-4">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[4px] bg-chassis">
                    <Image src={p.images[0]} alt="" fill sizes="96px" className="object-contain p-2" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="eyebrow text-[0.58rem]">{p.category}</p>
                    <p className="mt-1 font-display font-extrabold uppercase italic leading-tight text-white">{p.name}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-white/15">
                        <button type="button" onClick={() => setQty(p.id, qty - 1)} className="h-8 w-8 text-white" aria-label={`Diminuisci quantità di ${p.name}`}>−</button>
                        <span className="w-6 text-center text-white" aria-live="polite">{qty}</span>
                        <button type="button" onClick={() => setQty(p.id, qty + 1)} className="h-8 w-8 text-white" aria-label={`Aumenta quantità di ${p.name}`}>+</button>
                      </div>
                      <p className="font-display font-bold text-white">{p.price && !p.priceOnRequest ? formatPrice(p.price * qty) : <span className="text-xs font-semibold text-steel-light">Su richiesta</span>}</p>
                    </div>
                    <button type="button" onClick={() => remove(p.id)} className="mt-2 self-start text-xs underline-offset-4 hover:text-white hover:underline">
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
          <p className="text-center text-xs">Si apre WhatsApp con il riepilogo già scritto: ti rispondiamo con prezzo finale, disponibilità e tempi di consegna.</p>
        </div>
      </div>
    </div>
  );
}
