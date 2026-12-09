import { notFound } from "next/navigation";
import PageChrome from "@/components/layout/PageChrome";
import Archive from "@/components/shop/Archive";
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
  const items = productsBySubs(sub ? [sub.id] : category.subs.map((s) => s.id));
  const catHref = `/categoria/${category.slug}/`;

  return (
    <PageChrome>
      <Archive
        title={sub ? sub.name : category.name}
        intro={sub ? sub.intro : category.intro}
        crumbs={sub ? [{ label: category.name, href: catHref }, { label: sub.name }] : [{ label: category.name }]}
        filters={[
          { label: "Tutti", href: catHref, active: !sub },
          ...category.subs.map((s) => ({ label: s.name, href: `/categoria/${s.slug}/`, active: sub?.id === s.id })),
        ]}
        items={items}
      />
    </PageChrome>
  );
}
