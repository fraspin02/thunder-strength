"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import { Bolt } from "@/components/brand/Bolt";
import { gsap } from "@/lib/gsap";

type Ctx = { navigate: (href: string) => void };
const TransitionCtx = createContext<Ctx>({ navigate: () => {} });
export const usePageTransition = () => useContext(TransitionCtx);

// Sipario blu obliquo (12°) con il fulmine al centro, verso le schede prodotto.
const IN_FROM = "polygon(0% 100%, 100% 121%, 100% 121%, 0% 100%)";
const COVER = "polygon(0% -25%, 100% 0%, 100% 125%, 0% 100%)";
const OUT_TO = "polygon(0% -25%, 100% 0%, 100% 0%, 0% -25%)";

export default function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const first = useRef(true);

  const navigate = useCallback(
    (href: string) => {
      const el = curtain.current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!el || reduce) {
        router.push(href);
        return;
      }
      pending.current = true;
      gsap.set(el, { display: "flex", clipPath: IN_FROM });
      gsap
        .timeline()
        .to(el, { clipPath: COVER, duration: 0.75, ease: "expo.inOut" })
        .fromTo(el.querySelector("svg"), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.4 }, "-=0.35")
        .add(() => router.push(href));
    },
    [router],
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = curtain.current;
    if (!el || !pending.current) return;
    pending.current = false;
    window.scrollTo(0, 0);
    gsap
      .timeline({ delay: 0.15 })
      .to(el.querySelector("svg"), { autoAlpha: 0, duration: 0.3 })
      .to(el, { clipPath: OUT_TO, duration: 0.8, ease: "expo.inOut" }, "<")
      .set(el, { display: "none" });
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ navigate }}>
      {children}
      <div ref={curtain} aria-hidden className="stripes fixed inset-0 z-[95] hidden items-center justify-center bg-blue" style={{ ["--stripe-opacity" as string]: "0.05" }}>
        <Bolt outlined className="h-28 w-auto overflow-visible" />
      </div>
    </TransitionCtx.Provider>
  );
}
