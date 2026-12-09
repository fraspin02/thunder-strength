import Link from "next/link";
import PageIntro, { type Crumb } from "@/components/layout/PageIntro";
import type { Product } from "@/data/products";
import { waLink } from "@/lib/whatsapp";
import ProductTile from "./ProductTile";

const chip = "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-5 font-display text-xs font-bold uppercase tracking-[0.14em] transition-colors";

export type Filter = { label: string; href: string; active: boolean };

/** Archivio prodotti con filtri a pillola (categorie del menù o linee). */
export default function Archive({ title, intro, crumbs, filters, items }: { title: string; intro: string; crumbs: Crumb[]; filters: Filter[]; items: Product[] }) {
  return (
    <div className="container-site pb-section pt-10 md:pt-16">
      <PageIntro
        crumbs={crumbs}
        title={title}
        aside={
          <p className="eyebrow shrink-0 text-[0.62rem]">
            {String(items.length).padStart(2, "0")} {items.length === 1 ? "prodotto" : "prodotti"}
          </p>
        }
      >
        <p>{intro}</p>
      </PageIntro>

      <nav aria-label="Filtra" className="no-scrollbar -mx-gutter mt-10 overflow-x-auto px-gutter">
        <ul className="flex gap-2">
          {filters.map((f) => (
            <li key={f.href}>
              <Link href={f.href} aria-current={f.active ? "page" : undefined} className={`${chip} ${f.active ? "border-red bg-red text-white" : "border-white/15 text-white/80 hover:border-white/50 hover:text-white"}`}>
                {f.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {items.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <ProductTile key={p.id} p={p} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-12 flex flex-col items-start gap-6 rounded-[4px] border border-white/10 bg-graphite p-8 md:p-12">
          <span className="plate">Prossimamente</span>
          <p className="h-display text-title">In arrivo</p>
          <a href={waLink(`Ciao THUNDER STRENGTH, vorrei informazioni su: ${title}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-red">
            Chiedi informazioni
          </a>
        </div>
      )}
    </div>
  );
}
