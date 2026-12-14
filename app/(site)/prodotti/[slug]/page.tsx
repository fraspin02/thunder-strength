import PageChrome from "@/components/layout/PageChrome";
import ProductView from "@/components/views/ProductView";
import { seedCatalog, withShell } from "@/lib/catalog";

export function generateStaticParams() {
  return withShell(seedCatalog.products.map((p) => p.slug));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = seedCatalog.getProduct(slug);
  return { title: p ? `${p.name} — THUNDER STRENGTH` : "Prodotto — THUNDER STRENGTH", description: p?.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <PageChrome>
      <ProductView slug={slug} />
    </PageChrome>
  );
}
