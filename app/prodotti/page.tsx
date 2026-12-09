import PageChrome from "@/components/layout/PageChrome";
import Archive from "@/components/shop/Archive";
import { categories } from "@/data/catalog";
import { products } from "@/data/products";

export const metadata = { title: "Prodotti — THUNDER STRENGTH" };

export default function ProductsPage() {
  return (
    <PageChrome>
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
    </PageChrome>
  );
}
