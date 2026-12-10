import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import ProductTile from "@/components/shop/ProductTile";
import { LIMITED_INTRO, PREORDER_NOTE, limitedItems } from "@/data/limited";
import { getProduct, type Product } from "@/data/products";

export const metadata = {
  title: "Limited Edition Line — THUNDER STRENGTH",
  description: "Rivisitazione in serie limitata dei macchinari più ricercati della golden era del bodybuilding.",
};

export default function LimitedEditionPage() {
  const items = limitedItems.map((l) => getProduct(l.slug)).filter((p): p is Product => !!p);
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Limited Edition" }]} title={<>Limited Edition <span className="text-red">Line</span></>}>
          {LIMITED_INTRO.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <p className="text-white">{PREORDER_NOTE}</p>
        </PageIntro>

        <div className="mt-section grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p, i) => (
            <ProductTile key={p.id} p={p} priority={i < 3} />
          ))}
        </div>
      </div>
    </PageChrome>
  );
}
