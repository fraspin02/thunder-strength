import Link from "next/link";
import { productLines, type Product, type ProductLine } from "@/data/products";
import { waLink } from "@/lib/whatsapp";
import ProductTile from "./ProductTile";

const chip = "inline-flex h-10 items-center whitespace-nowrap rounded-full border px-5 font-display text-xs font-bold uppercase tracking-[0.14em] transition-colors";

/** Archivio prodotti: tutti o filtrati per linea, con filtri a pillola. */
export default function Archive({ line, items }: { line: ProductLine | null; items: Product[] }) {
  return (
    <div className="container-site pb-section pt-10 md:pt-16">
      <nav aria-label="Percorso" className="eyebrow text-[0.62rem]">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-white">Home</Link></li>
          <li aria-hidden>/</li>
          {line ? (
            <>
              <li><Link href="/prodotti/" className="hover:text-white">Prodotti</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-white">{line.name}</li>
            </>
          ) : (
            <li aria-current="page" className="text-white">Prodotti</li>
          )}
        </ol>
      </nav>

      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="h-display text-mega">{line ? line.name : "Tutti i prodotti"}</h1>
          <p className="mt-5 max-w-xl leading-relaxed text-steel-light">
            {line ? line.intro : "Attrezzature professionali THUNDER per palestre, studi e home gym. Aggiungi al carrello e richiedi un preventivo su WhatsApp."}
          </p>
        </div>
        <p className="eyebrow shrink-0 text-[0.62rem]">
          {String(items.length).padStart(2, "0")} {items.length === 1 ? "prodotto" : "prodotti"}
        </p>
      </div>

      <nav aria-label="Filtra per linea" className="no-scrollbar -mx-gutter mt-10 overflow-x-auto px-gutter">
        <ul className="flex gap-2">
          <li>
            <Link href="/prodotti/" aria-current={!line ? "page" : undefined} className={`${chip} ${!line ? "border-red bg-red text-white" : "border-white/15 text-white/80 hover:border-white/50 hover:text-white"}`}>
              Tutti
            </Link>
          </li>
          {productLines.map((l) => {
            const active = line?.id === l.id;
            return (
              <li key={l.id}>
                <Link href={`/linee/${l.slug}/`} aria-current={active ? "page" : undefined} className={`${chip} ${active ? "border-red bg-red text-white" : "border-white/15 text-white/80 hover:border-white/50 hover:text-white"}`}>
                  {l.name}
                </Link>
              </li>
            );
          })}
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
          <p className="h-display text-title">Linea in arrivo</p>
          <p className="max-w-lg text-steel-light">Stiamo completando questa linea. Scrivici su WhatsApp per sapere tempi e anteprime.</p>
          <a href={waLink(`Ciao THUNDER STRENGTH, vorrei informazioni sulla linea ${line?.name ?? ""}.`)} target="_blank" rel="noopener noreferrer" className="btn btn-red">
            Chiedi informazioni
          </a>
        </div>
      )}
    </div>
  );
}
