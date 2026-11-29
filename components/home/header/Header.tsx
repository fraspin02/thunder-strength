"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export const NAV = [
  { label: "Prodotti", href: "#piu-scelti" },
  { label: "Linee", href: "#linee" },
  { label: "Palestre & B2B", href: "#b2b" },
  { label: "Showroom", href: "#showroom" },
  { label: "Chi siamo", href: "#manifesto" },
];

export function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
    </svg>
  );
}
function IconUser() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </svg>
  );
}
export function IconBag() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M5 8h14l-1 13H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const showRef = useRef<gsap.core.Tween | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, setCartOpen, setSearchOpen } = useShop();
  const { lock, unlock, scrollTo } = useSmoothScroll();

  // Trasparente sopra l'hero → nero con blur; si nasconde scendendo, riappare salendo.
  useGSAP(
    () => {
      const el = ref.current!;
      const showAnim = gsap.from(el, { yPercent: -110, paused: true, duration: 0.5, ease: "power3.out" }).progress(1);
      showRef.current = showAnim;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onRefresh: (self) => setScrolled(self.scroll() > 40),
        onUpdate: (self) => {
          const y = self.scroll();
          setScrolled(y > 40);
          if (y < 160 || self.direction === -1 || document.documentElement.classList.contains("is-locked")) showAnim.play();
          else showAnim.reverse();
        },
      });
    },
    { scope: ref },
  );

  // Menu mobile fullscreen con voci che entrano sfalsate
  useEffect(() => {
    const m = menuRef.current;
    if (!m) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (menuOpen) {
      showRef.current?.play();
      lock();
      gsap.set(m, { display: "flex" });
      gsap.fromTo(m, { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: reduce ? 0 : 0.7, ease: "expo.inOut" });
      gsap.fromTo(
        m.querySelectorAll("[data-menu-item]"),
        { yPercent: reduce ? 0 : 110, rotation: reduce ? 0 : 6, autoAlpha: reduce ? 0 : 1 },
        { yPercent: 0, rotation: 0, autoAlpha: 1, duration: reduce ? 0.3 : 0.9, ease: "expo.out", stagger: 0.07, delay: reduce ? 0 : 0.25 },
      );
      m.querySelector<HTMLElement>("a")?.focus();
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("keydown", onKey);
        unlock();
      };
    } else if (m.style.display === "flex") {
      gsap.to(m, { clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)", duration: reduce ? 0 : 0.6, ease: "expo.inOut", onComplete: () => { gsap.set(m, { display: "none" }); } });
    }
  }, [menuOpen, lock, unlock]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    setTimeout(() => scrollTo(href), menuOpen ? 350 : 0);
  };

  return (
    <>
      <header
        ref={ref}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${menuOpen ? "!transform-none" : ""} ${
          scrolled ? "border-b border-white/5 bg-chassis/80 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="container-site flex h-[72px] items-center justify-between gap-6 md:h-20">
          <Link href="/" aria-label="Thunder Strength — home" className="shrink-0">
            <Logo />
          </Link>

          <nav aria-label="Principale" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {NAV.map((n) => (
                <li key={n.label}>
                  <a href={n.href} onClick={go(n.href)} className="link-line font-display text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-white/85 transition-colors hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 text-white md:gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10" aria-label="Cerca">
              <IconSearch />
            </button>
            <a href="#" className="hidden h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10 md:grid" aria-label="Account">
              <IconUser />
            </a>
            <button type="button" onClick={() => setCartOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10" aria-label={`Carrello, ${count} articoli`}>
              <IconBag />
              <span className={`absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red px-1 font-display text-[0.65rem] font-bold leading-none transition-transform duration-500 ease-expo-out ${count ? "scale-100" : "scale-0"}`}>
                {count}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
              className="relative z-[60] grid h-11 w-11 place-items-center lg:hidden"
            >
              <span className={`absolute h-px w-6 bg-white transition-transform duration-500 ease-expo-out ${menuOpen ? "rotate-[45deg]" : "-translate-y-[4px]"}`} />
              <span className={`absolute h-px w-6 bg-white transition-transform duration-500 ease-expo-out ${menuOpen ? "-rotate-[45deg]" : "translate-y-[4px]"}`} />
            </button>
          </div>
        </div>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="stripes fixed inset-0 z-[45] hidden flex-col justify-between bg-chassis px-gutter pb-28 pt-28 lg:!hidden"
      >
        <nav aria-label="Menu mobile">
          <ul className="space-y-1">
            {NAV.map((n, i) => (
              <li key={n.label} className="overflow-hidden">
                <a data-menu-item href={n.href} onClick={go(n.href)} className="flex items-baseline gap-4 py-1 font-display text-[clamp(2.6rem,12vw,5rem)] font-black uppercase italic leading-[0.95] text-white">
                  <span className="eyebrow not-italic text-red-light">0{i + 1}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div data-menu-item className="flex items-center justify-between text-white/70">
          <a href="#" className="eyebrow">Account</a>
          <a href="#b2b" onClick={go("#b2b")} className="eyebrow text-red-light">Richiedi un preventivo</a>
        </div>
      </div>
    </>
  );
}
