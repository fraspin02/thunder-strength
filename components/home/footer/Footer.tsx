"use client";

import Link from "next/link";
import Logo from "@/components/brand/Logo";
import { Star } from "@/components/brand/Bolt";
import { useCatalog } from "@/components/providers/CatalogProvider";
import type { Category } from "@/data/catalog";
import { SITE } from "@/data/site";
import { waLink } from "@/lib/whatsapp";

// TODO: pagine Assistenza (spedizioni, garanzia, manuali…) ancora da creare
const cols = (categories: Category[]): { title: string; links: { label: string; href: string }[] }[] => [
  {
    title: "Prodotti",
    links: [
      ...categories.map((c) => ({ label: c.name, href: `/categoria/${c.slug}/` })),
      { label: "Limited Edition", href: "/limited-edition/" },
      { label: "Tutti i prodotti", href: "/prodotti/" },
    ],
  },
  { title: "Assistenza", links: ["Spedizioni", "Resi", "Garanzia", "Manuali", "Ricambi", "FAQ"].map((l) => ({ label: l, href: "#" })) },
  {
    title: "Azienda",
    links: [
      { label: "Chi siamo", href: "/chi-siamo/" },
      { label: "Realizzazioni", href: "/realizzazioni/" },
      { label: "Prova i nostri prodotti", href: "/prova-i-nostri-prodotti/" },
      { label: "Contatti", href: "/contatti/" },
    ],
  },
];

const PAYMENTS = ["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay", "Bonifico", "Rate"];
const SOCIAL = [
  ...(SITE.instagram ? [{ label: "Instagram", href: SITE.instagram }] : []),
  { label: "WhatsApp", href: waLink("Ciao THUNDER STRENGTH, vorrei informazioni.") },
];

export default function Footer() {
  const COLS = cols(useCatalog().categories);
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-chassis pt-20 text-sm">
      <div className="container-site">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_repeat(3,1fr)_1.3fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs leading-relaxed">Attrezzature professionali per palestre, studi e home gym. Progettate per durare una vita.</p>
          </div>
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="eyebrow mb-5 text-white">{c.title}</h2>
              <ul className="space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="link-line transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div id="contatti">
            <h2 className="eyebrow mb-5 text-white">Contatti</h2>
            <address className="space-y-3 not-italic leading-relaxed">
              {SITE.phones.map((ph) => (
                <p key={ph.tel}>
                  <a href={`tel:${ph.tel}`} className="link-line hover:text-white">{ph.display}</a>
                </p>
              ))}
              <p>
                <a href={`mailto:${SITE.email}`} className="link-line hover:text-white">{SITE.email}</a>
              </p>
              <p>Produzione: {SITE.production.place}<br />Rifinitura: {SITE.production.finishing}</p>
            </address>
          </div>
        </div>

        {/* Riga di trust */}
        <div className="mt-16 flex flex-col gap-6 border-y border-white/10 py-6 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-steel-light">
            {["Spedizione e montaggio inclusi", "Garanzia 10 anni", "Pagamento a rate", "Reso 30 giorni"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Star className="h-2.5 w-2.5 text-red" /> {t}
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-2" aria-label="Pagamenti accettati">
            {PAYMENTS.map((p) => (
              <li key={p} className="rounded-[3px] border border-white/15 px-2.5 py-1 font-display text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-steel-light">
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4 py-8 text-xs md:flex-row md:items-center md:justify-between">
          {/* TODO: ragione sociale e P.IVA reali */}
          <p>© {new Date().getFullYear()} Thunder Strength S.r.l. · P.IVA 00000000000 · <a href="#" className="hover:text-white">Privacy</a> · <a href="#" className="hover:text-white">Cookie</a> · <a href="#" className="hover:text-white">Termini di vendita</a></p>
          <ul className="flex gap-6">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-line eyebrow text-[0.62rem] hover:text-white">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Logotipo a tutta larghezza, tagliato a metà dal bordo pagina */}
      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="h-display translate-y-[42%] whitespace-nowrap text-center text-[11.4vw] leading-[0.8] text-white/[0.06]">
          Thunder <span className="text-red/30">Strength</span>
        </p>
      </div>
    </footer>
  );
}
