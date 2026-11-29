"use client";

import { type RefObject } from "react";
import { gsap, MM, useGSAP } from "@/lib/gsap";

const fmt = (v: number, decimals: number) =>
  v.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * Contatori animati: ogni [data-count="350"] dentro lo scope conta da 0 al valore
 * quando entra in vista. Con reduced-motion resta il valore finale (già nel markup).
 * Gli elementi con data-count-manual vengono ignorati (animati da timeline dedicate).
 */
export function useCountUp(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(MM.motion, () => {
        root.querySelectorAll<HTMLElement>("[data-count]:not([data-count-manual])").forEach((el) => {
          const raw = el.dataset.count ?? "0";
          const end = parseFloat(raw);
          const decimals = raw.split(".")[1]?.length ?? 0;
          const obj = { v: 0 };
          el.textContent = fmt(0, decimals);
          gsap.to(obj, {
            v: end,
            duration: 2,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = fmt(obj.v, decimals);
            },
          });
        });
        return () => {
          root.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const raw = el.dataset.count ?? "0";
            el.textContent = fmt(parseFloat(raw), raw.split(".")[1]?.length ?? 0);
          });
        };
      });
      return () => mm.revert();
    },
    { scope },
  );
}
