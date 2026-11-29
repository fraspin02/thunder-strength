"use client";

import { type RefObject } from "react";
import { gsap, MM, SplitText, useGSAP, CLIP, BOLT_ANGLE, padMasks } from "@/lib/gsap";

/**
 * Reveal dichiarativi dentro uno scope. Basta marcare gli elementi:
 *  - data-reveal="lines"  → SplitText per righe con maschera e inclinazione coerente col fulmine
 *  - data-reveal="words"  → SplitText per parole con maschera
 *  - data-reveal="fade"   → salita + dissolvenza
 *  - data-reveal="clip"   → maschera diagonale a 12° dal basso
 *  - data-reveal-delay="0.2" (opzionale)
 * Con prefers-reduced-motion resta solo una dissolvenza.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(MM.motion, () => {
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          const kind = el.dataset.reveal;
          const delay = parseFloat(el.dataset.revealDelay ?? "0");
          const trigger = { trigger: el, start: "top 88%", once: true };

          if (kind === "lines" || kind === "words") {
            SplitText.create(el, {
              type: kind === "lines" ? "lines" : "words,lines",
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                padMasks(self.masks);
                const targets = kind === "lines" ? self.lines : self.words;
                return gsap.from(targets, {
                  yPercent: 115,
                  rotation: kind === "lines" ? BOLT_ANGLE / 4 : BOLT_ANGLE / 2,
                  transformOrigin: "0% 100%",
                  duration: 1.1,
                  ease: "expo.out",
                  stagger: kind === "lines" ? 0.09 : 0.03,
                  delay,
                  scrollTrigger: trigger,
                });
              },
            });
          } else if (kind === "clip") {
            gsap.fromTo(
              el,
              { clipPath: CLIP.hiddenBottom },
              { clipPath: CLIP.shown, duration: 1.2, ease: "expo.out", delay, scrollTrigger: trigger },
            );
          } else {
            gsap.from(el, { y: 48, autoAlpha: 0, duration: 1, delay, scrollTrigger: trigger });
          }
        });
      });

      mm.add(MM.reduce, () => {
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            duration: 0.6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          });
        });
      });

      return () => mm.revert();
    },
    { scope },
  );
}
