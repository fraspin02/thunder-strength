"use client";

import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type SmoothScrollCtx = {
  lenis: Lenis | null;
  /** Blocca lo scroll (drawer, overlay, preloader) */
  lock: () => void;
  unlock: () => void;
  scrollTo: (target: string | number | HTMLElement) => void;
};

const Ctx = createContext<SmoothScrollCtx>({ lenis: null, lock: () => {}, unlock: () => {}, scrollTo: () => {} });

export const useSmoothScroll = () => useContext(Ctx);

/**
 * Smooth scroll con Lenis sincronizzato col ticker di GSAP/ScrollTrigger.
 * Con prefers-reduced-motion lo smooth scroll è disattivato (scroll nativo).
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const locks = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      if (reduce.matches) return;
      const instance = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
      instance.on("scroll", ScrollTrigger.update);
      tick = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (locks.current > 0) instance.stop();
      lenisRef.current = instance;
      setLenis(instance);
    };
    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      setLenis(null);
    };

    start();
    const onChange = () => {
      stop();
      start();
      ScrollTrigger.refresh();
    };
    reduce.addEventListener("change", onChange);
    return () => {
      reduce.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  const lock = useCallback(() => {
    locks.current += 1;
    lenisRef.current?.stop();
    document.documentElement.classList.add("is-locked");
  }, []);

  const unlock = useCallback(() => {
    locks.current = Math.max(0, locks.current - 1);
    if (locks.current === 0) {
      lenisRef.current?.start();
      document.documentElement.classList.remove("is-locked");
    }
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    const l = lenisRef.current;
    if (l) {
      l.scrollTo(target as never, { offset: typeof target === "number" ? 0 : -72 });
      return;
    }
    if (typeof target === "number") window.scrollTo(0, target);
    else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView();
  }, []);

  const value = useMemo(() => ({ lenis, lock, unlock, scrollTo }), [lenis, lock, unlock, scrollTo]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
