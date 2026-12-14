"use client";

import { useCatalog } from "@/components/providers/CatalogProvider";
import Archive from "@/components/shop/Archive";

export default function ProductsView() {
  const { categories, products } = useCatalog();
  return (
    <Archive
      title="Tutti i prodotti"
      intro="Attrezzature professionali THUNDER per palestre, studi e home gym. Aggiungi al carrello e richiedi un preventivo su WhatsApp."
      crumbs={[{ label: "Prodotti" }]}
      filters={[
        { label: "Tutti", href: "/prodotti/", active: true },
        ...categories.map((c) => ({ label: c.name, href: `/categoria/${c.slug}/`, active: false })),
        { label: "Limited Edition", href: "/limited-edition/", active: false },
      ]}
      items={products}
    />
  );
}
