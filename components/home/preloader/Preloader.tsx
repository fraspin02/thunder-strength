"use client";

import { useRef } from "react";
import { BOLT_PATH, starPoints } from "@/components/brand/Bolt";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { gsap, useGSAP } from "@/lib/gsap";
import { markIntroDone } from "@/lib/intro";

const KEY = "ts-intro";

/**
 * Preloader (solo prima visita della sessione, ≤ 2 s): il contorno del fulmine si disegna,
 * si riempie di blu e strisce rosse dall'alto, contatore 0→100, poi taglio diagonale a 12°.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const { lock, unlock } = useSmoothScroll();

  useGSAP(
    () => {
      const el = root.current;
      let seen = false;
      try {
        seen = !!sessionStorage.getItem(KEY);
      } catch {}
      if (!el || seen || getComputedStyle(el).display === "none") {
        markIntroDone();
        return;
      }

      lock();
      const finish = () => {
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {}
        gsap.set(el, { display: "none" });
        unlock();
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const counter = el.querySelector<HTMLElement>("[data-counter]")!;
      if (reduce) {
        counter.textContent = "100";
        gsap.set(el.querySelector("[data-fill]"), { y: 0 });
        gsap.to(el, { autoAlpha: 0, duration: 0.4, delay: 0.5, ease: "none", onStart: markIntroDone, onComplete: finish });
        return;
      }

      const stroke = el.querySelector<SVGPathElement>("[data-stroke]")!;
      const len = stroke.getTotalLength();
      const obj = { v: 0 };
      gsap.set(stroke, { strokeDasharray: len, strokeDashoffset: len });

      gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .to(stroke, { strokeDashoffset: 0, duration: 0.8 }, 0)
        .to(el.querySelector("[data-fill]"), { y: 0, duration: 0.65, ease: "expo.out" }, 0.65)
        .to(obj, {
          v: 100,
          duration: 1.35,
          ease: "power2.inOut",
          onUpdate: () => {
            counter.textContent = String(Math.round(obj.v)).padStart(3, "0");
          },
        }, 0)
        .to(el.querySelector("[data-bolt]"), { scale: 0.92, autoAlpha: 0, duration: 0.4, ease: "power3.in" }, 1.35)
        .add(markIntroDone, 1.45)
        .to(el, {
          clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% -22%)",
          duration: 0.55,
          ease: "expo.inOut",
          onComplete: finish,
        }, 1.4);
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      data-preloader
      aria-hidden
      className="fixed inset-0 z-[120] flex items-center justify-center bg-chassis"
      style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 122%, 0% 100%)" }}
    >
      <svg data-bolt viewBox="-4 -4 108 168" className="h-[34vh] max-h-72 w-auto">
        <defs>
          <clipPath id="pre-bolt">
            <path d={BOLT_PATH} />
          </clipPath>
        </defs>
        <g clipPath="url(#pre-bolt)">
          <g data-fill transform="translate(0 -170)">
            <rect width="100" height="160" fill="#FFFFFF" />
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x="0" y={62 + i * 17} width="100" height="8.5" fill="#B31942" />
            ))}
            <rect width="100" height="62" fill="#0A3161" />
            <polygon points={starPoints(58, 30, 14)} fill="#FFFFFF" />
          </g>
        </g>
        <path data-stroke d={BOLT_PATH} fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
      <div className="absolute bottom-8 right-gutter flex items-end gap-3">
        <span className="eyebrow mb-3 text-[0.6rem]">Caricamento</span>
        <span data-counter className="h-display text-6xl leading-none md:text-8xl">
          000
        </span>
      </div>
      <span className="eyebrow absolute bottom-10 left-gutter text-[0.6rem]">Thunder Strength</span>
    </div>
  );
}
