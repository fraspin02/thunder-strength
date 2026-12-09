"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/brand/Logo";
import { categories } from "@/data/catalog";
import { SITE } from "@/data/site";
import { useShop } from "@/components/providers/ShopProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { B2B_MESSAGE, waLink } from "@/lib/whatsapp";

type NavItem = { label: string; short?: string; href: string; children?: { label: string; href: string }[] };

// Menù principale (struttura come gymleco.it): categorie con tendina + pagine istituzionali
export const NAV: NavItem[] = [
  ...categories.map((c) => ({
    label: c.name,
    short: c.short,
    href: `/categoria/${c.slug}/`,
    children: c.subs.map((s) => ({ label: s.name, href: `/categoria/${s.slug}/` })),
  })),
  { label: "Limited Edition", href: "/limited-edition/" },
  { label: "Prova i nostri prodotti", short: "Prova i prodotti", href: "/prova-i-nostri-prodotti/" },
  { label: "Chi siamo", href: "/chi-siamo/", children: [{ label: "Realizzazioni", href: "/realizzazioni/" }] },
  { label: "Contatti", href: "/contatti/" },
];

export function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 21 21" />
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
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, setCartOpen, setSearchOpen } = useShop();
  const { lock, unlock, scrollTo } = useSmoothScroll();

  // Header sempre visibile (sticky): trasparente sopra l'hero, nero con blur dopo i primi 40px.
  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onRefresh: (self) => setScrolled(self.scroll() > 40),
        onUpdate: (self) => setScrolled(self.scroll() > 40),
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

  const pathname = usePathname();
  const onHome = pathname === "/";
  // Ancore (#linee…): in home scroll morbido, nelle altre pagine si torna alla home sull'ancora.
  const target = (href: string) => (href.startsWith("#") && !onHome ? `/${href}` : href);
  const go = (href: string) => (e: React.MouseEvent) => {
    setMenuOpen(false);
    if (!href.startsWith("#") || !onHome) return;
    e.preventDefault();
    setTimeout(() => scrollTo(href), menuOpen ? 350 : 0);
  };

  return (
    <>
      <header
        ref={ref}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
          scrolled ? "border-b border-white/5 bg-chassis/80 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        }`}
      >
        {/* Mobile: menu a sinistra, logo al centro, cerca e carrello a destra. Desktop: logo, nav, icone. */}
        <div className="container-site grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-4 md:h-20 xl:flex xl:justify-between xl:gap-6">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Chiudi menu" : "Apri menu"}
            className="relative z-[60] -ml-2.5 grid h-11 w-11 place-items-center justify-self-start text-white xl:hidden"
          >
            <span className={`absolute h-px w-6 bg-white transition-transform duration-500 ease-expo-out ${menuOpen ? "rotate-[45deg]" : "-translate-y-[4px]"}`} />
            <span className={`absolute h-px w-6 bg-white transition-transform duration-500 ease-expo-out ${menuOpen ? "-rotate-[45deg]" : "translate-y-[4px]"}`} />
          </button>

          <Link href="/" aria-label="Thunder Strength — home" className="shrink-0 justify-self-center">
            <Logo />
          </Link>

          <nav aria-label="Principale" className="hidden xl:block">
            <ul className="flex items-center gap-6 2xl:gap-8">
              {NAV.map((n) => (
                <li key={n.label} className="group relative">
                  <Link href={target(n.href)} onClick={go(n.href)} aria-current={pathname === n.href ? "page" : undefined} className="link-line flex items-center gap-1.5 whitespace-nowrap py-3 font-display text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-white/85 transition-colors hover:text-white">
                    {n.short ?? n.label}
                    {n.children && (
                      <svg viewBox="0 0 10 6" className="h-1.5 w-2.5 opacity-60 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                        <path d="m1 1 4 4 4-4" />
                      </svg>
                    )}
                  </Link>
                  {n.children && (
                    <div className="invisible absolute left-1/2 top-full -translate-x-1/2 pt-2 opacity-0 transition-[opacity,visibility] duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <ul className="min-w-[15rem] border border-white/10 bg-chassis/95 py-2 backdrop-blur-md">
                        {n.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="block whitespace-nowrap px-5 py-2.5 text-[0.82rem] text-white/75 transition-colors hover:bg-white/5 hover:text-white">
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="-mr-2.5 flex items-center gap-0.5 justify-self-end text-white md:gap-2 xl:mr-0">
            <button type="button" onClick={() => setSearchOpen(true)} className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10" aria-label="Cerca">
              <IconSearch />
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-white/10" aria-label={`Carrello, ${count} articoli`}>
              <IconBag />
              <span className={`absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red px-1 font-display text-[0.65rem] font-bold leading-none transition-transform duration-500 ease-expo-out ${count ? "scale-100" : "scale-0"}`}>
                {count}
              </span>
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
        className="stripes fixed inset-0 z-[45] hidden flex-col justify-between gap-10 overflow-y-auto bg-chassis px-gutter pb-16 pt-28 xl:!hidden" data-lenis-prevent
      >
        <nav aria-label="Menu mobile">
          <ul className="space-y-4">
            {NAV.map((n, i) => (
              <li key={n.label} className="overflow-hidden">
                <Link data-menu-item href={target(n.href)} onClick={go(n.href)} className="flex items-baseline gap-4 py-0.5 font-display text-[clamp(1.5rem,6.5vw,3rem)] font-black uppercase italic leading-[0.95] text-white">
                  <span className="eyebrow not-italic text-red-light">0{i + 1}</span>
                  {n.label}
                </Link>
                {n.children && (
                  <ul data-menu-item className="mt-2 flex flex-wrap gap-x-5 gap-y-1 pl-10">
                    {n.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={() => setMenuOpen(false)} className="text-sm text-white/65 hover:text-white">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div data-menu-item className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-white/70">
          <a href={`tel:${SITE.phones[0].tel}`} className="eyebrow whitespace-nowrap">{SITE.phones[0].display}</a>
          <a href={waLink(B2B_MESSAGE)} target="_blank" rel="noopener noreferrer" className="eyebrow whitespace-nowrap text-red-light">Preventivo WhatsApp</a>
        </div>
      </div>
    </>
  );
}
