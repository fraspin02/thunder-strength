"use client";

import Image from "next/image";
import { useRef } from "react";
import { useCountUp } from "@/hooks/useCountUp";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

// TODO: sostituire testo e numeri con i dati reali dell'azienda
const STATS = [
  { value: "15", suffix: "+", label: "Anni di esperienza" },
  { value: "3", suffix: " mm", label: "Spessore acciaio" },
  { value: "500", suffix: " kg", label: "Carico massimo" },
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
            Acciaio progettato <span className="text-red">per durare</span>
          </h2>
          <div className="mt-8 max-w-xl space-y-4 leading-relaxed text-steel-light" data-reveal="fade">
            <p>
              THUNDER STRENGTH progetta e costruisce attrezzature per l&apos;allenamento della forza: rack, panche, macchine isotoniche e
              stazioni cavi pensate per l&apos;uso intensivo di palestre e studi.
            </p>
            <p>Telai in acciaio da 3 mm, saldature robotizzate e verniciatura a polvere: ogni macchina è collaudata per anni di carichi pesanti.</p>
          </div>

          <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col-reverse gap-2">
                <dt className="eyebrow text-[0.6rem] leading-snug">{s.label}</dt>
                <dd className="h-display whitespace-nowrap text-[clamp(2rem,4vw,3.5rem)] leading-none">
                  <span data-count={s.value}>{s.value}</span>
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
