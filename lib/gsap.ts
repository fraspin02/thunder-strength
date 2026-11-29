"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

/** Condizioni condivise per gsap.matchMedia() */
export const MM = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 1024px)",
  mobile: "(max-width: 1023px)",
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

/** Inclinazione del fulmine: motivo guida di tutte le diagonali */
export const BOLT_ANGLE = 12;

/** Poligoni clip-path diagonali a 12° (tan 12° ≈ 0.2126 → ~21% su un quadrato) */
export const CLIP = {
  hiddenBottom: "polygon(0% 100%, 100% 121%, 100% 121%, 0% 100%)",
  shown: "polygon(0% -21%, 100% 0%, 100% 121%, 0% 100%)",
  full: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
  hiddenLeft: "polygon(0% 0%, 0% 0%, -21% 100%, -21% 100%)",
  shownLeft: "polygon(0% 0%, 121% 0%, 100% 100%, -21% 100%)",
};

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Le maschere di SplitText tagliano le lettere in corsivo: aggiungiamo margine "invisibile". */
export function padMasks(masks: Element[]) {
  masks.forEach((m) => {
    const el = m as HTMLElement;
    el.style.padding = "0.08em 0.12em";
    el.style.margin = "-0.08em -0.12em";
  });
}
