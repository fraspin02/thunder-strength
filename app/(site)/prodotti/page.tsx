import PageChrome from "@/components/layout/PageChrome";
import ProductsView from "@/components/views/ProductsView";

export const metadata = { title: "Prodotti — THUNDER STRENGTH" };

export default function ProductsPage() {
  return (
    <PageChrome>
      <ProductsView />
    </PageChrome>
  );
}
