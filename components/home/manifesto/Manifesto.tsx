"use client";

import { useRef } from "react";
import { Bolt } from "@/components/brand/Bolt";
import { gsap, MM, SplitText, useGSAP } from "@/lib/gsap";

/** Frase gigante che si colora parola per parola durante lo scroll; parola chiave in rosso. */
export default function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MM.motion, () => {
        const split = SplitText.create(el.querySelector("[data-manifesto]"), { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.2 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el.querySelector("[data-manifesto]"), start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
        gsap.to(el.querySelector("[data-bolt-rotate]"), {
          rotation: 360,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="manifesto" aria-label="Manifesto" className="relative bg-chassis py-section">
      <div className="container-site grid gap-12 lg:grid-cols-[1fr_auto] lg:items-start">
        <div>
          <p className="eyebrow mb-10 flex items-center gap-4">
            <span className="h-px w-10 bg-red" aria-hidden /> Manifesto
          </p>
          <p data-manifesto className="h-display max-w-[16ch] text-display">
            Non costruiamo attrezzi. Costruiamo <span className="text-red">la struttura</span> su cui si allena la forza.
          </p>
        </div>
        <div className="flex items-center gap-6 lg:flex-col lg:pt-24">
          <div data-bolt-rotate className="grid h-24 w-24 place-items-center rounded-full border border-white/10 md:h-32 md:w-32">
            <Bolt className="h-12 w-auto md:h-16" />
          </div>
          <p className="max-w-[22ch] text-sm leading-relaxed lg:text-center">
            Progettati e collaudati per vent&apos;anni di utilizzo intensivo in sala.
          </p>
        </div>
      </div>
    </section>
  );
}
