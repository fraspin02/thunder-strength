"use client";

import { useCatalog, useDocumentTitle, useRouteSlug } from "@/components/providers/CatalogProvider";
import Archive from "@/components/shop/Archive";
import CategoryHub from "@/components/shop/CategoryHub";
import MissingItem from "./MissingItem";

export default function CategoryView({ slug: param }: { slug: string }) {
  const { findCategory, productsBySubs } = useCatalog();
  const slug = useRouteSlug(param);
  const f = slug === null ? null : findCategory(slug);
  useDocumentTitle(f?.sub?.name ?? f?.category.name);
  if (slug === null) return null;
  if (!f) return <MissingItem />;
  const { category, sub } = f;
  const catHref = `/categoria/${category.slug}/`;

  if (!sub) {
    return <CategoryHub title={category.name} intro={category.intro} crumbs={[{ label: category.name }]} subs={category.subs} />;
  }

  return (
    <Archive
      title={sub.name}
      intro={sub.intro}
      crumbs={[{ label: category.name, href: catHref }, { label: sub.name }]}
      filters={category.subs.map((s) => ({ label: s.name, href: `/categoria/${s.slug}/`, active: sub.id === s.id }))}
      items={productsBySubs([sub.id])}
    />
  );
}
