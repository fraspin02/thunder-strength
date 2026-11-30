import PageChrome from "@/components/layout/PageChrome";
import Archive from "@/components/shop/Archive";
import { products } from "@/data/products";

export const metadata = { title: "Prodotti — THUNDER STRENGTH" };

export default function ProductsPage() {
  return (
    <PageChrome>
      <Archive line={null} items={products} />
    </PageChrome>
  );
}
