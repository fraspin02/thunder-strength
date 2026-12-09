"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useCountUp } from "@/hooks/useCountUp";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

// count: numero animato; senza count il valore è testo fisso
const STATS = [
  { value: "30", suffix: "+", label: "Anni di esperienza", count: true },
  { value: "Sofia", suffix: "", label: "Produzione e assemblaggio" },
  { value: "Italia", suffix: "", label: "Rifinitura e design" },
];

/** Chi siamo: foto in parallasse, testo sull'azienda e tre numeri. */
export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useCountUp(root);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MM.motion, () => {
        gsap.fromTo(
          el.querySelector("[data-about-img]"),
          { yPercent: -8 },
          { yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="manifesto" aria-labelledby="about-title" className="relative bg-chassis py-section">
      <div className="container-site grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <div data-reveal="clip" className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-graphite lg:col-span-6 lg:aspect-[4/5]">
          <div data-about-img className="absolute -inset-y-[10%] inset-x-0">
            <Image
              src="/images/details/weld-steel.webp"
              alt="Saldatura tra due tubolari in acciaio nero di un telaio THUNDER"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="eyebrow mb-6 flex items-center gap-4" data-reveal="fade">
            <span className="h-px w-10 bg-red" aria-hidden /> Chi siamo
          </p>
          <h2 id="about-title" className="h-display text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.92]" data-reveal="lines">
            Thunder Strength <span className="text-red">gym equipment</span>
          </h2>
          <div className="mt-8 max-w-xl space-y-4 leading-relaxed text-steel-light" data-reveal="fade">
            <p>
              Nasce dall&apos;incontro di due professionisti con oltre 30 anni di esperienza nel bodybuilding e nella vendita
              internazionale di attrezzature per il bodybuilding e il fitness.
            </p>
            <p>
              I nostri macchinari sono prodotti e assemblati a Sofia, in Bulgaria, e rifiniti in Italia, per dare quel tocco di design
              esclusivo che solo il made in Italy può offrire.
            </p>
            <div className="pt-4">
              <Link href="/chi-siamo/" className="btn btn-outline">
                Scopri chi siamo
              </Link>
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse gap-2">
                <dt className="eyebrow text-[0.6rem] leading-snug">{s.label}</dt>
                <dd className={`h-display whitespace-nowrap leading-none ${s.count ? "text-[clamp(2rem,4vw,3.5rem)]" : "text-[clamp(1.5rem,3vw,2.6rem)]"}`}>
                  <span data-count={s.count ? s.value : undefined}>{s.value}</span>
                  <span className="text-red">{s.suffix}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
