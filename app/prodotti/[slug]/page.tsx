import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Logo from "@/components/brand/Logo";
import { formatPrice, getProduct, products } from "@/data/products";

// Scheda prodotto minimale: serve come destinazione della transizione di pagina dalla home.
// TODO: sviluppare la scheda prodotto completa (galleria, varianti, configuratore, recensioni).

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? `${p.name} — THUNDER STRENGTH` : "Prodotto — THUNDER STRENGTH" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  return (
    <main id="main" className="min-h-screen bg-chassis">
      <header className="container-site flex h-20 items-center justify-between">
        <Link href="/" aria-label="Torna alla home">
          <Logo />
        </Link>
        <Link href="/#piu-scelti" className="link-line eyebrow text-white">
          ← Torna alla home
        </Link>
      </header>
      <div className="container-site grid gap-12 py-12 lg:grid-cols-2 lg:items-center">
        <div className="relative aspect-square overflow-hidden rounded-[4px] bg-graphite">
          <Image src={p.images[0]} alt={p.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-8" />
        </div>
        <div>
          <p className="eyebrow">{p.category}</p>
          <h1 className="h-display mt-4 text-display">{p.name}</h1>
          <p className="mt-6 font-display text-3xl font-bold text-white">{p.price ? formatPrice(p.price) : "Prezzo su richiesta"}</p>
          <dl className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {[
              ["Peso", p.specs.peso],
              ["Ingombro", p.specs.ingombro],
              ["Carico max", p.specs.caricoMax],
              ["Materiale", p.specs.materiale],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-4">
                <dt className="eyebrow">{k}</dt>
                <dd className="text-white">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm">Scheda prodotto completa in arrivo.</p>
        </div>
      </div>
    </main>
  );
}
