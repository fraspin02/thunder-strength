"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import { gsap } from "@/lib/gsap";

// TODO: sostituire con loghi ufficiali delle palestre partner (SVG). Per ora wordmark tipografici.
const PARTNERS = [
  { name: "Ferro Club", style: "font-black italic" },
  { name: "Officina Fitness", style: "font-semibold tracking-[0.2em]" },
  { name: "ATLAS GYM", style: "font-extrabold" },
  { name: "Studio Nove", style: "font-normal tracking-[0.3em]" },
  { name: "Forge Milano", style: "font-black italic" },
  { name: "Kinetic Lab", style: "font-bold" },
  { name: "Palestra Centrale", style: "font-semibold italic" },
  { name: "IRON HOUSE", style: "font-extrabold tracking-[0.15em]" },
];

const QUOTES = [
  {
    text: "Abbiamo rifatto tutta la sala pesi in tre settimane. Dopo due anni le macchine sembrano appena installate.",
    name: "Marco R.",
    role: "Titolare, Ferro Club — Milano",
    img: "/images/ambient/gym-floor.webp",
  },
  {
    text: "Il rack X1 non si muove di un millimetro, nemmeno con 300 kg. I clienti lo notano subito.",
    name: "Giulia T.",
    role: "Head coach, Kinetic Lab — Torino",
    img: "/images/hero/hero-rack.webp",
  },
  {
    text: "Progetto 3D, consegna e montaggio senza sorprese. È il livello che ci aspettavamo da un fornitore premium.",
    name: "Andrea F.",
    role: "Direttore tecnico, Forge — Bologna",
    img: "/images/ambient/gym-floor.webp",
  },
];

export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useReveal(root);

  useEffect(() => {
    const el = quoteRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(el.querySelectorAll("[data-q]"), { y: reduce ? 0 : 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: reduce ? 0.4 : 1, ease: "expo.out", stagger: 0.08 });
  }, [i]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((v) => (v + 1) % QUOTES.length), 7000);
    return () => clearInterval(id);
  }, [paused]);

  const q = QUOTES[i];
  const row = [...PARTNERS, ...PARTNERS];

  return (
    <section ref={root} aria-labelledby="test-title" className="relative overflow-hidden bg-chassis py-section">
      <div className="container-site mb-12">
        <p className="eyebrow" id="test-title" data-reveal="fade">
          Scelti da oltre 350 palestre
        </p>
      </div>

      {/* Marquee infinito dei partner: scala di grigi, colore all'hover */}
      <div className="group/marquee relative border-y border-white/10 py-8 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <ul className="flex w-max animate-marquee gap-16 group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none md:gap-24" aria-label="Palestre partner">
          {row.map((p, k) => (
            <li key={k} aria-hidden={k >= PARTNERS.length} className={`shrink-0 font-display text-2xl uppercase text-steel/60 transition-colors duration-500 hover:text-white md:text-3xl ${p.style}`}>
              {p.name}
              {k % 3 === 0 && <span className="text-red-light/0 transition-colors duration-500 group-hover/marquee:text-red-light"> ★</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-site mt-20 grid gap-10 lg:grid-cols-12 lg:items-center" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div ref={quoteRef} className="lg:col-span-8" aria-live="polite">
          <blockquote key={i}>
            <p data-q className="h-display text-[clamp(1.9rem,4.2vw,4rem)] leading-[0.98]">
              <span className="text-red">“</span>
              {q.text}
              <span className="text-red">”</span>
            </p>
            <footer data-q className="mt-8 flex items-center gap-4">
              <span className="h-px w-10 bg-red" aria-hidden />
              <span>
                <span className="block font-display text-base font-bold uppercase tracking-[0.12em] text-white">{q.name}</span>
                <span className="text-sm">{q.role}</span>
              </span>
            </footer>
          </blockquote>
        </div>
        <div className="lg:col-span-4">
          <div key={i} data-q className="relative aspect-[4/3] overflow-hidden rounded-card bg-graphite">
            {/* TODO: sostituire con foto ufficiale della palestra citata */}
            <Image src={q.img} alt={`La palestra di ${q.name}`} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover grayscale" />
          </div>
          <div className="mt-6 flex items-center justify-between">
            <span className="eyebrow text-[0.62rem]">
              {String(i + 1).padStart(2, "0")} / {String(QUOTES.length).padStart(2, "0")}
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => setI((v) => (v - 1 + QUOTES.length) % QUOTES.length)} className="grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-red hover:bg-red" aria-label="Testimonianza precedente">
                ←
              </button>
              <button type="button" onClick={() => setI((v) => (v + 1) % QUOTES.length)} className="grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-red hover:bg-red" aria-label="Testimonianza successiva">
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
