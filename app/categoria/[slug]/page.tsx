import { notFound } from "next/navigation";
import PageChrome from "@/components/layout/PageChrome";
import Archive from "@/components/shop/Archive";
import CategoryHub from "@/components/shop/CategoryHub";
import { allCategorySlugs, findCategory } from "@/data/catalog";
import { productsBySubs } from "@/data/products";

export function generateStaticParams() {
  return allCategorySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = findCategory(slug);
  const name = f?.sub?.name ?? f?.category.name ?? "Categoria";
  return { title: `${name} — THUNDER STRENGTH`, description: f?.sub?.intro ?? f?.category.intro };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = findCategory(slug);
  if (!f) notFound();
  const { category, sub } = f;
  const catHref = `/categoria/${category.slug}/`;

  if (!sub) {
    return (
      <PageChrome>
        <CategoryHub title={category.name} intro={category.intro} crumbs={[{ label: category.name }]} subs={category.subs} />
      </PageChrome>
    );
  }

  const items = productsBySubs([sub.id]);

  return (
    <PageChrome>
      <Archive
        title={sub.name}
        intro={sub.intro}
        crumbs={[{ label: category.name, href: catHref }, { label: sub.name }]}
        filters={category.subs.map((s) => ({ label: s.name, href: `/categoria/${s.slug}/`, active: sub.id === s.id }))}
        items={items}
      />
    </PageChrome>
  );
}
