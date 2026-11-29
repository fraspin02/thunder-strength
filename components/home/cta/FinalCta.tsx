"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { BoltOutline } from "@/components/brand/Bolt";
import { useReveal } from "@/hooks/useReveal";
import { gsap, MM, useGSAP } from "@/lib/gsap";

export default function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const id = useId();
  const [status, setStatus] = useState<"idle" | "error" | "ok">("idle");
  useReveal(root);

  // Il fulmine gigante in outline si disegna entrando
  useGSAP(
    () => {
      const path = root.current!.querySelector<SVGPathElement>("[data-bolt-stroke]");
      if (!path) return;
      const mm = gsap.matchMedia();
      mm.add(MM.motion, () => {
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "center center", scrub: 1 } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email")?.toString() ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }
    // TODO: collegare al servizio newsletter (Klaviyo / Mailchimp / backend e-commerce)
    setStatus("ok");
    e.currentTarget.reset();
  };

  return (
    <section ref={root} aria-labelledby="cta-title" className="relative flex min-h-[100svh] items-center overflow-hidden bg-chassis py-section">
      <BoltOutline aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] -translate-x-1/2 -translate-y-1/2 text-white/[0.07]" strokeWidth={0.35} />
      <div className="container-site relative text-center">
        <p className="eyebrow mb-8" data-reveal="fade">
          Newsletter
        </p>
        <h2 id="cta-title" className="h-display mx-auto max-w-[14ch] text-mega" data-reveal="lines">
          Pronto a alzare il livello<span className="text-red">?</span>
        </h2>
        <form onSubmit={submit} noValidate className="mx-auto mt-14 flex max-w-xl flex-col items-stretch gap-6 sm:flex-row sm:items-end" data-reveal="fade">
          <div className="relative flex-1 text-left">
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder=" "
              required
              aria-invalid={status === "error"}
              aria-describedby={`${id}-msg`}
              onChange={() => status !== "idle" && setStatus("idle")}
              className="peer w-full border-0 border-b border-white/30 bg-transparent px-0 pb-3 pt-6 text-lg text-white outline-none transition-colors focus:border-red focus-visible:outline-none"
            />
            <label
              htmlFor={`${id}-email`}
              className="pointer-events-none absolute left-0 top-6 origin-left text-lg text-steel transition-all duration-500 ease-expo-out peer-focus:top-0 peer-focus:text-xs peer-focus:tracking-[0.2em] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:tracking-[0.2em]"
            >
              LA TUA EMAIL
            </label>
          </div>
          <button type="submit" className="btn btn-red shrink-0">
            Iscriviti
          </button>
        </form>
        <p id={`${id}-msg`} className={`mt-5 text-sm ${status === "error" ? "text-red-light" : status === "ok" ? "text-white" : "text-steel"}`} role="status">
          {status === "error" ? "Inserisci un indirizzo email valido." : status === "ok" ? "Iscrizione confermata. A presto." : "Novità, lanci e offerte riservate. Niente spam."}
        </p>
      </div>
    </section>
  );
}
