"use client";

import Image from "next/image";
import { useRef } from "react";
import { B2B_MESSAGE, waLink } from "@/lib/whatsapp";
import MagneticButton from "@/components/ui/MagneticButton";
import { useCountUp } from "@/hooks/useCountUp";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

const IconCube = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" className="h-11 w-11" aria-hidden>
    <path d="M24 5 41 14v20L24 43 7 34V14L24 5Z" />
    <path d="M7 14l17 9 17-9M24 23v20" />
  </svg>
);
const IconTruck = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" className="h-11 w-11" aria-hidden>
    <path d="M4 12h26v20H4zM30 19h8l6 7v6H30" />
    <circle cx="12" cy="35" r="3.5" />
    <circle cx="36" cy="35" r="3.5" />
  </svg>
);
const IconWrench = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" className="h-11 w-11" aria-hidden>
    <path d="M30 6a10 10 0 0 0-9.4 13.4L6 34l8 8 14.6-14.6A10 10 0 0 0 42 18l-6 6-6-2-2-6 6-6c-1.3-.6-2.6-1-4-1Z" />
  </svg>
);

const STEPS = [
  { n: "01", title: "Consulenza e progetto 3D", text: "Sopralluogo, analisi dei flussi e layout 3D della sala con le macchine reali.", Icon: IconCube },
  { n: "02", title: "Fornitura e installazione", text: "Consegna programmata e montaggio a regola d'arte, in tempi certi.", Icon: IconTruck },
  { n: "03", title: "Assistenza e manutenzione", text: "Piani di manutenzione e intervento tecnico entro 48 ore lavorative.", Icon: IconWrench },
];

export default function B2B() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  useCountUp(root);

  // Ingresso con taglio obliquo (clip-path a 12°)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MM.motion, () => {
        gsap.fromTo(
          root.current,
          { clipPath: "polygon(0% 22vw, 100% 0%, 100% 100%, 0% 100%)" },
          {
            clipPath: "polygon(0% 0vw, 100% 0%, 100% 100%, 0% 100%)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 25%", scrub: true },
          },
        );
        gsap.fromTo(
          root.current!.querySelector("[data-b2b-img]"),
          { yPercent: -8 },
          { yPercent: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="b2b"
      aria-labelledby="b2b-title"
      className="stripes relative overflow-hidden bg-blue py-section text-white"
      style={{ ["--stripe-opacity" as string]: "0.045", ["--stripe-gap" as string]: "10px" }}
    >
      <div className="container-site relative">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-6 text-white/70" data-reveal="fade">
              Palestre & B2B
            </p>
            <h2 id="b2b-title" className="h-display text-mega" data-reveal="lines">
              La tua palestra, chiavi in mano.
            </h2>
            <p className="mt-8 max-w-lg text-base leading-relaxed text-white/75 md:text-lg" data-reveal="fade">
              Dal progetto alla manutenzione, un solo interlocutore. Listini dedicati per club, studi di personal training, hotel e centri sportivi.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-card lg:col-span-5 lg:mt-24" data-reveal="clip">
            <div data-b2b-img className="absolute -inset-y-[10%] inset-x-0">
              <Image src="/images/ambient/gym-floor.webp" alt="Sala attrezzi di fascia alta allestita con macchine THUNDER nere" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>

        <ol className="mt-20 grid gap-px overflow-hidden rounded-[4px] bg-white/15 md:grid-cols-3">
          {STEPS.map(({ n, title, text, Icon }, i) => (
            <li key={n} className="relative bg-blue p-8 md:p-10" data-reveal="fade" data-reveal-delay={i * 0.12}>
              <div className="flex items-start justify-between">
                <Icon />
                <span className="h-display text-5xl text-white/15">{n}</span>
              </div>
              <h3 className="mt-10 font-display text-2xl font-extrabold uppercase italic leading-none">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/70">{text}</p>
              {i < STEPS.length - 1 && <span aria-hidden className="absolute right-6 top-1/2 hidden text-red-light md:block">→</span>}
            </li>
          ))}
        </ol>

        <div className="mt-20 flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <dl className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-14">
            <div className="flex flex-col-reverse">
              <dt className="eyebrow mt-2 text-white/70">Palestre allestite</dt>
              <dd className="h-display text-6xl md:text-7xl">
                +<span data-count="350">350</span>
              </dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="eyebrow mt-2 text-white/70">Anni di garanzia</dt>
              <dd className="h-display text-6xl md:text-7xl">
                <span data-count="10">10</span>
              </dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="eyebrow mt-2 text-white/70">Assistenza</dt>
              <dd className="h-display text-6xl md:text-7xl">
                <span data-count="48">48</span>h
              </dd>
            </div>
          </dl>
          <MagneticButton href={waLink(B2B_MESSAGE)} variant="ghost-blue" arrow>
            Richiedi un preventivo
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
