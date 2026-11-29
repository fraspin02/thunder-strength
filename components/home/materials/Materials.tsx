"use client";

import Image from "next/image";
import { useRef } from "react";
import { Star } from "@/components/brand/Bolt";
import Placeholder from "@/components/ui/Placeholder";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

type Macro = { src: string | null; alt: string; label: string; aspect: string };

const COL_A: Macro[] = [
  { src: "/images/details/weld-steel.webp", alt: "Macro di una saldatura robotizzata tra due tubolari 80×80 neri", label: "Saldature", aspect: "aspect-[4/5]" },
  // TODO: sostituire con foto ufficiale (macro verniciatura a polvere)
  { src: null, alt: "Macro della verniciatura a polvere", label: "Verniciatura", aspect: "aspect-square" },
];
const COL_B: Macro[] = [
  // TODO: sostituire con foto ufficiale (macro cuscinetti / pulegge)
  { src: null, alt: "Macro dei cuscinetti delle pulegge", label: "Cuscinetti", aspect: "aspect-square" },
  { src: "/images/details/badge-macro.webp", alt: "Macro della targhetta THUNDER STRENGTH in rilievo", label: "Targhetta", aspect: "aspect-[4/5]" },
  // TODO: sostituire con foto ufficiale (macro imbottiture e cuciture)
  { src: null, alt: "Macro delle imbottiture in similpelle", label: "Imbottiture", aspect: "aspect-[4/3]" },
];

const POINTS = [
  "Tubolari 80×80 mm, spessore 3 mm, tagliati al laser",
  "Saldature robotizzate continue, controllate a campione",
  "Verniciatura a polvere in tre fasi, finitura nera satinata",
  "Cuscinetti sigillati e cavi in acciaio rivestito da 6 mm",
  "Imbottiture ad alta densità, similpelle con cuciture doppie",
];

function MacroImg({ m }: { m: Macro }) {
  return (
    <figure className={`relative overflow-hidden rounded-[4px] bg-graphite ${m.aspect}`} data-reveal="clip">
      {m.src ? <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" /> : <Placeholder label={m.label} />}
      <figcaption className="eyebrow absolute bottom-4 left-4 text-[0.58rem] text-white/80">{m.label}</figcaption>
    </figure>
  );
}

export default function Materials() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  // Parallasse a velocità diverse per le due colonne di macro
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MM.motion} and (min-width: 768px)`, () => {
        const st = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo("[data-col='a']", { y: 80 }, { y: -80, ease: "none", scrollTrigger: st });
        gsap.fromTo("[data-col='b']", { y: 220 }, { y: -220, ease: "none", scrollTrigger: st });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="mat-title" className="relative overflow-clip bg-chassis py-section">
      <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <p className="eyebrow mb-6" data-reveal="fade">
            Materiali & qualità
          </p>
          <h2 id="mat-title" className="h-display text-display" data-reveal="lines">
            Il dettaglio è la differenza.
          </h2>
          <p className="mt-8 max-w-md text-base leading-relaxed md:text-lg" data-reveal="fade">
            Ogni macchina nasce dallo stesso acciaio e dallo stesso processo. Lo vedi nelle saldature, lo senti nel movimento, lo misuri negli anni.
          </p>
          <ul className="mt-10 space-y-4">
            {POINTS.map((p, i) => (
              <li key={p} className="flex gap-4 border-b border-white/10 pb-4 text-sm text-steel-light md:text-base" data-reveal="fade" data-reveal-delay={i * 0.06}>
                <Star className="mt-1 h-3 w-3 shrink-0 text-red" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-6 lg:col-span-7">
          <div data-col="a" className="space-y-3 md:space-y-6">
            {COL_A.map((m) => (
              <MacroImg key={m.label} m={m} />
            ))}
          </div>
          <div data-col="b" className="space-y-3 pt-16 md:space-y-6 md:pt-32">
            {COL_B.map((m) => (
              <MacroImg key={m.label} m={m} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
