"use client";

import { useRef } from "react";
import { Star } from "@/components/brand/Bolt";
import { useReveal } from "@/hooks/useReveal";

export const TRUST = [
  { title: "Spedizione e montaggio inclusi", text: "Consegna al piano e installazione da tecnici Thunder." },
  { title: "Pagamento a rate", text: "Fino a 36 mesi, approvazione in pochi minuti." },
  { title: "Garanzia 10 anni", text: "Sul telaio e sulle saldature di ogni macchina." },
  { title: "Reso 30 giorni", text: "Ritiro gratuito se la macchina non ti convince." },
];

export default function TrustBar() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section ref={root} aria-label="Garanzie di acquisto" className="border-y border-white/10 bg-chassis">
      <ul className="container-site grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {TRUST.map((t, i) => (
          <li key={t.title} data-reveal="fade" data-reveal-delay={i * 0.08} className="flex gap-4 py-8 lg:px-8 lg:first:pl-0">
            <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red" />
            <div>
              <p className="font-display text-sm font-bold uppercase tracking-[0.12em] text-white">{t.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed">{t.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
