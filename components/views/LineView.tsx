"use client";

import { useCatalog, useDocumentTitle, useRouteSlug } from "@/components/providers/CatalogProvider";
import Archive from "@/components/shop/Archive";
import MissingItem from "./MissingItem";

export default function LineView({ slug: param }: { slug: string }) {
  const { getLine, lines, productsByLine } = useCatalog();
  const slug = useRouteSlug(param);
  const line = slug === null ? undefined : getLine(slug);
  useDocumentTitle(line?.name);
  if (slug === null) return null;
  if (!line) return <MissingItem />;
  return (
    <Archive
      title={line.name}
      intro={line.intro}
      crumbs={[{ label: "Prodotti", href: "/prodotti/" }, { label: line.name }]}
      filters={[
        { label: "Tutti", href: "/prodotti/", active: false },
        ...lines.map((l) => ({ label: l.name, href: `/linee/${l.slug}/`, active: l.id === line.id })),
      ]}
      items={productsByLine(line.id)}
    />
  );
}
