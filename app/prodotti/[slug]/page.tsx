import Link from "next/link";
import { notFound } from "next/navigation";
import PageChrome from "@/components/layout/PageChrome";
import ProductActions from "@/components/shop/ProductActions";
import ProductGallery from "@/components/shop/ProductGallery";
import ProductTile from "@/components/shop/ProductTile";
import { formatPrice, getProduct, lineOf, products } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? `${p.name} — THUNDER STRENGTH` : "Prodotto — THUNDER STRENGTH", description: p?.description };
}

const PERKS = ["Spedizione e montaggio inclusi", "Garanzia 10 anni sul telaio", "Pagamento a rate", "Consulenza gratuita"];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const line = lineOf(p);
  const sameLine = products.filter((x) => x.id !== p.id && x.line === p.line);
  const related = [...sameLine, ...products.filter((x) => x.id !== p.id && x.line !== p.line)].slice(0, 3);
  const onRequest = p.priceOnRequest || p.price === null;

  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <nav aria-label="Percorso" className="eyebrow text-[0.62rem]">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/prodotti/" className="hover:text-white">Prodotti</Link></li>
            {line && (
              <>
                <li aria-hidden>/</li>
                <li><Link href={`/linee/${line.slug}/`} className="hover:text-white">{line.name}</Link></li>
              </>
            )}
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-white">{p.name}</li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProductGallery images={p.images} name={p.name} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="flex flex-wrap gap-2">
                {p.badges.map((b) => (
                  <span key={b} className={b === "Nuovo" ? "plate plate--red" : "plate"}>{b}</span>
                ))}
              </div>
              <p className="eyebrow mt-6">{p.category}</p>
              <h1 className="h-display mt-3 text-[clamp(2.4rem,5vw,4.25rem)] leading-[0.92]">{p.name}</h1>

              <div className="mt-6 flex items-baseline gap-3">
                <p className="font-display text-3xl font-bold text-white">{onRequest ? "Prezzo su richiesta" : formatPrice(p.price!)}</p>
                {!onRequest && <p className="text-xs text-steel-light">IVA inclusa</p>}
              </div>

              <p className="mt-6 leading-relaxed text-steel-light">{p.description}</p>

              <div className="mt-8">
                <ProductActions p={p} />
                <p className="mt-3 text-xs text-steel">Dal carrello invii la richiesta di preventivo su WhatsApp: ti rispondiamo con prezzo finale e tempi di consegna.</p>
              </div>

              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-steel-light">
                {PERKS.map((t) => (
                  <li key={t} className="flex gap-2"><span className="text-red-light">★</span>{t}</li>
                ))}
              </ul>

              <h2 className="eyebrow mt-10">Specifiche tecniche</h2>
              <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
                {[
                  ["Peso", p.specs.peso],
                  ["Ingombro (L × P × H)", p.specs.ingombro],
                  ["Carico max", p.specs.caricoMax],
                  ["Materiale", p.specs.materiale],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-4">
                    <dt className="eyebrow text-[0.62rem]">{k}</dt>
                    <dd className="text-right text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-section">
            <div className="flex items-end justify-between gap-6">
              <h2 id="related-title" className="h-display text-title">{sameLine.length ? "Dalla stessa linea" : "Potrebbe interessarti"}</h2>
              <Link href={line ? `/linee/${line.slug}/` : "/prodotti/"} className="link-line eyebrow shrink-0 text-white">Vedi tutti</Link>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {related.map((r) => (
                <ProductTile key={r.id} p={r} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PageChrome>
  );
}
