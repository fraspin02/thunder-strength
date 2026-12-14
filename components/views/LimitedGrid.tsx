"use client";

import { useCatalog } from "@/components/providers/CatalogProvider";
import ProductTile from "@/components/shop/ProductTile";

export default function LimitedGrid() {
  const items = useCatalog().limitedProducts();
  return (
    <div className="mt-section grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ product }, i) => (
        <ProductTile key={product.id} p={product} priority={i < 3} />
      ))}
    </div>
  );
}
