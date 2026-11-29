"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MM } from "@/lib/gsap";

/**
 * Cursore personalizzato (solo desktop con puntatore fine, niente reduced-motion):
 * cerchio bianco in mix-blend difference, si espande con un'etichetta sugli elementi [data-cursor="VEDI"].
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`${MM.finePointer} and ${MM.motion}`);
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || !dot.current) return;
    const el = dot.current;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let current = "";
    let visible = false;

    const move = (e: PointerEvent) => {
      if (!visible) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        visible = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
      const next = target?.dataset.cursor ?? "";
      const interactive = !next && (e.target as HTMLElement | null)?.closest("a, button, input, label, [role='button']");
      if (next !== current) {
        current = next;
        setLabel(next);
        gsap.to(el, { scale: next ? 1 : 0.18, duration: 0.6, ease: "expo.out" });
      } else if (!next) {
        gsap.to(el, { scale: interactive ? 0.32 : 0.18, duration: 0.4, ease: "expo.out", overwrite: "auto" });
      }
    };
    const leave = () => {
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
      visible = false;
    };
    gsap.set(el, { scale: 0.18, autoAlpha: 0, xPercent: -50, yPercent: -50 });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.classList.add("has-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dot}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[100] flex h-24 w-24 items-center justify-center rounded-full bg-white mix-blend-difference"
    >
      <span className="font-display text-[0.7rem] font-bold tracking-[0.22em] text-black">{label}</span>
    </div>
  );
}
