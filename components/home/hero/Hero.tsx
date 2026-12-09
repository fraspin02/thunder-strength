"use client";

import Image from "next/image";
import { useRef } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import { gsap, MM, SplitText, useGSAP, BOLT_ANGLE, padMasks } from "@/lib/gsap";

// TODO: sostituire con video ufficiale (loop B/N: macro acciaio, dischi, cavi, atleta in penombra).
// Quando il file esiste, impostare il percorso (es. "/video/hero.mp4"): su desktop verrà usato
// con l'immagine hero come poster; su mobile e con connessione lenta resta l'immagine statica.
const HERO_VIDEO: string | null = null;
// Sottotitoli del visual (file WebVTT, es. "/video/hero.it.vtt"), da preparare col videomaker
const HERO_CAPTIONS: string | null = null;

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const title = el.querySelectorAll<HTMLElement>("[data-hero-line]");
      const mm = gsap.matchMedia();

      mm.add(MM.motion, () => {
        const split = SplitText.create(title, { type: "words,chars", mask: "chars" });
        padMasks(split.masks);
        gsap.set(split.chars, { yPercent: 120, rotation: BOLT_ANGLE, transformOrigin: "0% 100%" });
        gsap.set(el.querySelectorAll("[data-hero-fade]"), { y: 30, autoAlpha: 0 });
        gsap.set(el.querySelector("[data-hero-media]"), { scale: 1.12 });

        const intro = gsap.timeline({ delay: 0.15 });
        intro
          .set(el.querySelectorAll("[data-hero-in]"), { visibility: "visible" })
          .to(el.querySelector("[data-hero-media]"), { scale: 1, duration: 2.4, ease: "expo.out" }, 0)
          .to(split.chars, { yPercent: 0, rotation: 0, duration: 1.2, ease: "expo.out", stagger: 0.028 }, 0.1)
          // a fine ingresso ripristina il testo intero (torna la crenatura A·T persa dallo split)
          .add(() => split.revert())
          .to(el.querySelectorAll("[data-hero-fade]"), { y: 0, autoAlpha: 1, duration: 1, stagger: 0.1 }, 0.6);

        // Allo scroll: il media si scala e si arrotonda (card 24px), il testo sale in parallasse
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .to(el.querySelector("[data-hero-frame]"), { scale: 0.86, borderRadius: 24, ease: "none" }, 0)
          .to(el.querySelector("[data-hero-content]"), { yPercent: -35, autoAlpha: 0.2, ease: "none" }, 0);

        return () => {
          intro.kill();
          split.revert();
        };
      });

      mm.add(MM.reduce, () => {
        gsap.set(el.querySelectorAll("[data-hero-in]"), { visibility: "visible", autoAlpha: 0 });
        gsap.to(el.querySelectorAll("[data-hero-in]"), { autoAlpha: 1, duration: 0.6, ease: "none" });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative h-[100svh] min-h-[600px] overflow-hidden bg-chassis">
      <div data-hero-frame className="absolute inset-0 origin-center overflow-hidden will-change-transform">
        <div data-hero-media className="absolute inset-0">
          <Image
            src="/images/hero/hero-rack.webp"
            alt="Power rack THUNDER nero opaco in una sala buia, luce laterale da una finestra alta"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_50%] contrast-125 grayscale"
          />
          {HERO_VIDEO && (
            <video
              className="absolute inset-0 hidden h-full w-full object-cover contrast-125 grayscale md:block"
              src={HERO_VIDEO}
              poster="/images/hero/hero-rack.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="none"
            >
              {HERO_CAPTIONS && <track kind="subtitles" src={HERO_CAPTIONS} srcLang="it" label="Italiano" default />}
            </video>
          )}
        </div>
        {/* Overlay scuro: più denso a sinistra dove sta il titolo */}
        <div className="absolute inset-0 bg-gradient-to-r from-chassis via-chassis/70 to-chassis/10" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-chassis via-transparent to-chassis/40" aria-hidden />
      </div>

      <div data-hero-content className="container-site relative flex h-full flex-col justify-end pb-32 md:justify-center md:pb-0">
        <p data-hero-in data-hero-fade className="eyebrow mb-6 text-steel-light">
          Thunder Strength · Attrezzature professionali
        </p>
        <h1 id="hero-title" className="h-display text-hero">
          <span data-hero-in data-hero-line className="block pr-[0.1em]">Forgiati per</span>
          <span data-hero-in data-hero-line className="block pr-[0.1em]">
            la forza<span className="text-red">.</span>
          </span>
        </h1>
        <p data-hero-in data-hero-fade className="mt-7 max-w-md text-base leading-relaxed text-steel-light md:text-lg">
          Attrezzature professionali progettate per durare una vita. Per palestre, studi e home gym senza compromessi.
        </p>
        <div data-hero-in data-hero-fade className="mt-9 flex flex-wrap gap-3 md:gap-4">
          <MagneticButton href="#limited" variant="red" arrow>
            Limited Edition
          </MagneticButton>
          <MagneticButton href="#b2b" variant="outline">
            Configura la tua palestra
          </MagneticButton>
        </div>
      </div>

      <div data-hero-in data-hero-fade className="pointer-events-none absolute inset-x-0 bottom-0">
        <div className="container-site flex items-end justify-between pb-7">
          <p className="eyebrow hidden text-[0.65rem] text-steel-light md:block">
            Acciaio 3 mm <span className="mx-2 text-red">·</span> Carico 500 kg <span className="mx-2 text-red">·</span> Garanzia 10 anni
          </p>
          <p className="eyebrow text-[0.6rem] text-steel-light md:hidden">3 mm · 500 kg · 10 anni</p>
          <div className="flex flex-col items-center gap-3" aria-hidden>
            <span className="eyebrow text-[0.55rem] [writing-mode:vertical-rl]">Scroll</span>
            <span className="relative block h-16 w-px overflow-hidden bg-white/15">
              <span className="absolute inset-0 origin-top animate-[scrollLine_2.2s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-white" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
