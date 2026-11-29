"use client";

import Image from "next/image";
import { useRef } from "react";
import { Star } from "@/components/brand/Bolt";
import TransitionLink from "@/components/ui/TransitionLink";
import { Arrow } from "@/components/ui/MagneticButton";
import { gsap, MM, useGSAP, CLIP } from "@/lib/gsap";

type Spec = { x: number; y: number; label: string; value: React.ReactNode; note: string };

const N = ({ v }: { v: number }) => <span data-num={v}>{v}</span>;

// Punti sul prodotto (in % dello stage) collegati ai callout a destra
const SPECS: Spec[] = [
  { x: 30, y: 18, label: "Telaio", value: <><N v={80} />×<N v={80} /> mm · <N v={3} /> mm</>, note: "Tubolare in acciaio, spessore 3 mm" },
  { x: 44, y: 40, label: "Carico max", value: <><N v={500} /> kg</>, note: "Testato su ganci e braccetti di sicurezza" },
  { x: 62, y: 62, label: "Verniciatura a polvere", value: <><N v={200} /> °C</>, note: "Cottura in forno, finitura nera satinata" },
  { x: 40, y: 84, label: "Saldature robotizzate", value: <><N v={100} />%</>, note: "Giunzioni continue, controllo a campione" },
];

const fmt = (v: number) => Math.round(v).toLocaleString("it-IT");

/**
 * Prodotto di punta — sezione pinnata (~3 schermate) su desktop.
 * Viste front → side con dissolvenza mascherata in diagonale, poi la "camera" entra sul badge.
 * TODO: se arriva una sequenza di frame del prodotto, sostituire lo stage con una rotazione 360° su canvas
 * (lo stage è isolato in [data-stage] proprio per questo).
 */
export default function Flagship() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();

      mm.add(`${MM.desktop} and ${MM.motion}`, () => {
        const specs = q("[data-spec]");
        const lines = q("[data-spec-line]");
        const dots = q("[data-spec-dot]");
        gsap.set(specs, { autoAlpha: 0, y: 30 });
        gsap.set(lines, { scaleX: 0 });
        gsap.set(dots, { scale: 0 });
        gsap.set(q("[data-view='side']"), { clipPath: CLIP.hiddenLeft });
        gsap.set(q("[data-view='badge']"), { clipPath: CLIP.hiddenLeft, scale: 1.35 });
        gsap.set(q("[data-flag-cta]"), { autoAlpha: 0, y: 30 });
        q("[data-num]").forEach((n) => (n.textContent = "0"));

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: el, start: "top top", end: "+=300%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });

        const showSpec = (i: number, at: number) => {
          tl.to(dots[i], { scale: 1, duration: 0.15 }, at)
            .to(lines[i], { scaleX: 1, duration: 0.3 }, at + 0.05)
            .to(specs[i], { autoAlpha: 1, y: 0, duration: 0.3 }, at + 0.15);
          specs[i].querySelectorAll<HTMLElement>("[data-num]").forEach((n) => {
            const end = parseFloat(n.dataset.num!);
            const o = { v: 0 };
            tl.to(o, { v: end, duration: 0.4, ease: "power1.out", onUpdate: () => void (n.textContent = fmt(o.v)) }, at + 0.15);
          });
        };

        tl.to(q("[data-view='front'] img"), { scale: 1.06, duration: 1.2, ease: "none" }, 0)
          .fromTo(q("[data-light]"), { xPercent: -120 }, { xPercent: 120, duration: 2.4, ease: "none" }, 0);
        showSpec(0, 0.1);
        showSpec(1, 0.6);
        tl.to(q("[data-view='side']"), { clipPath: CLIP.shownLeft, duration: 0.7 }, 1.0)
          .fromTo(q("[data-view='side'] img"), { scale: 1.1 }, { scale: 1, duration: 1, ease: "none" }, 1.0);
        showSpec(2, 1.35);
        // La camera "entra" sul dettaglio della targhetta
        tl.to(q("[data-view='badge']"), { clipPath: CLIP.shownLeft, scale: 1, duration: 0.8 }, 1.85)
          .to(q("[data-stage-inner]"), { scale: 1.04, duration: 0.8 }, 1.85);
        showSpec(3, 2.05);
        tl.to(q("[data-flag-cta]"), { autoAlpha: 1, y: 0, duration: 0.3 }, 2.5).to({}, { duration: 0.3 });

        return () => q("[data-num]").forEach((n) => (n.textContent = n.dataset.num!));
      });

      // Mobile (e tablet): niente pin, specifiche che entrano allo scroll con contatori
      mm.add(`${MM.mobile} and ${MM.motion}`, () => {
        q("[data-spec-m]").forEach((s) => {
          const nums = s.querySelectorAll<HTMLElement>("[data-num]");
          gsap.from(s, {
            y: 40,
            autoAlpha: 0,
            duration: 1,
            scrollTrigger: { trigger: s, start: "top 90%", once: true },
            onStart: () =>
              nums.forEach((n) => {
                const o = { v: 0 };
                gsap.to(o, { v: parseFloat(n.dataset.num!), duration: 1.6, onUpdate: () => void (n.textContent = fmt(o.v)) });
              }),
          });
        });
        q("[data-view-m]").forEach((v) =>
          gsap.fromTo(v, { clipPath: CLIP.hiddenBottom }, { clipPath: CLIP.shown, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: v, start: "top 85%", once: true } }),
        );
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const views = [
    { key: "front", src: "/images/products/power-rack-x1-front.webp", alt: "Thunder Power Rack X1, vista frontale tre quarti" },
    { key: "side", src: "/images/products/power-rack-x1-side.webp", alt: "Thunder Power Rack X1, vista laterale" },
    { key: "badge", src: "/images/details/badge-macro.webp", alt: "Dettaglio macro della targhetta THUNDER STRENGTH in rilievo sul montante" },
  ];

  return (
    <section ref={root} aria-labelledby="flag-title" className="relative overflow-hidden bg-chassis">
      {/* Desktop: stage pinnato */}
      <div className="hidden h-screen lg:flex lg:flex-col lg:justify-center">
        <div className="container-site">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="eyebrow mb-4 flex items-center gap-3">
                <Star className="h-3 w-3 text-red" /> Prodotto di punta
              </p>
              <h2 id="flag-title" className="h-display text-[clamp(2.5rem,4.2vw,5rem)] leading-[0.9]">
                Thunder Power Rack <span className="text-red">X1</span>
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <span className="plate">Pro · Serie Club</span>
              <div data-flag-cta>
                <TransitionLink href="/prodotti/power-rack-x1" className="btn btn-red" data-cursor="VEDI">
                  Scopri X1 — da € 3.490 <Arrow />
                </TransitionLink>
              </div>
            </div>
          </div>

          <div className="relative grid grid-cols-2">
            <div data-stage className="relative aspect-square max-h-[68vh] w-full overflow-hidden rounded-[4px] bg-graphite">
              <div data-stage-inner className="absolute inset-0">
                {views.map((v, i) => (
                  <div key={v.key} data-view={v.key} className="absolute inset-0 overflow-hidden" style={{ zIndex: i }}>
                    <Image src={v.src} alt={v.alt} fill sizes="50vw" className={v.key === "badge" ? "object-cover" : "object-contain"} />
                  </div>
                ))}
              </div>
              {/* spostamento di luce */}
              <div data-light aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(102deg,transparent_30%,rgba(255,255,255,0.07)_50%,transparent_70%)]" />
              {SPECS.map((s, i) => (
                <span
                  key={i}
                  data-spec-dot
                  aria-hidden
                  className="absolute z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-red shadow-[0_0_0_6px_rgba(179,25,66,0.25)]"
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                />
              ))}
            </div>

            {/* Linee di collegamento punto → callout */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2">
              {SPECS.map((s, i) => (
                <span
                  key={i}
                  data-spec-line
                  className="absolute h-px origin-left bg-gradient-to-r from-red to-white/40"
                  style={{ left: `calc(${s.x}% + 8px)`, top: `${s.y}%`, width: `calc(${100 - s.x}% + 2.5rem)` }}
                />
              ))}
            </div>

            <div className="relative max-h-[68vh]">
              <ul>
                {SPECS.map((s, i) => (
                  <li key={i} data-spec className="absolute left-14 -translate-y-1/2" style={{ top: `${s.y}%` }}>
                    <p className="eyebrow text-[0.62rem]">{s.label}</p>
                    <p className="h-display mt-1 text-4xl xl:text-5xl">{s.value}</p>
                    <p className="mt-1 text-sm">{s.note}</p>
                  </li>
                ))}
              </ul>

            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: versione semplificata senza pin */}
      <div className="container-site py-section lg:hidden">
        <p className="eyebrow mb-4 flex items-center gap-3">
          <Star className="h-3 w-3 text-red" /> Prodotto di punta
        </p>
        <h2 className="h-display text-display">
          Thunder Power Rack <span className="text-red">X1</span>
        </h2>
        <div className="mt-10 grid gap-3 md:grid-cols-2">
          {views.slice(0, 2).map((v) => (
            <div key={v.key} data-view-m className="relative aspect-square overflow-hidden rounded-[4px] bg-graphite">
              <Image src={v.src} alt={v.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain" />
            </div>
          ))}
        </div>
        <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {SPECS.map((s, i) => (
            <li key={i} data-spec-m className="flex items-baseline justify-between gap-4 py-5">
              <div>
                <p className="eyebrow text-[0.6rem]">{s.label}</p>
                <p className="mt-1 text-sm">{s.note}</p>
              </div>
              <p className="h-display shrink-0 text-2xl">{s.value}</p>
            </li>
          ))}
        </ul>
        <div data-view-m className="relative mt-10 aspect-[4/3] overflow-hidden rounded-[4px] bg-graphite">
          <Image src={views[2].src} alt={views[2].alt} fill sizes="100vw" className="object-cover" />
        </div>
        <div className="mt-10">
          <TransitionLink href="/prodotti/power-rack-x1" className="btn btn-red w-full sm:w-auto">
            Scopri X1 — da € 3.490 <Arrow />
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
