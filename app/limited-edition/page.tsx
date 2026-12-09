import Link from "next/link";
import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import LimitedActions from "@/components/limited/LimitedActions";
import StatusBadge from "@/components/limited/StatusBadge";
import ProductImage from "@/components/ui/ProductImage";
import { LIMITED_INTRO, PREORDER_NOTE, limitedItems } from "@/data/limited";
import { getProduct } from "@/data/products";

export const metadata = {
  title: "Limited Edition Line — THUNDER STRENGTH",
  description: "Rivisitazione in serie limitata dei macchinari più ricercati della golden era del bodybuilding.",
};

export default function LimitedEditionPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Limited Edition" }]} title={<>Limited Edition <span className="text-red">Line</span></>}>
          {LIMITED_INTRO.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <p className="text-white">{PREORDER_NOTE}</p>
        </PageIntro>

        <div className="mt-section space-y-section">
          {limitedItems.map((item, i) => {
            const p = getProduct(item.slug);
            if (!p) return null;
            return (
              <article key={item.slug} id={item.slug} className="grid scroll-mt-28 gap-10 lg:grid-cols-12 lg:gap-16">
                <div className={`relative aspect-[4/5] overflow-hidden rounded-[4px] bg-graphite lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
                  <ProductImage src={p.images[0]} alt={`${p.name} Limited Edition`} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                  <span className="absolute left-5 top-5">
                    <StatusBadge status={item.status} />
                  </span>
                </div>
                <div className="flex flex-col justify-center lg:col-span-5">
                  <p className="eyebrow">
                    {String(i + 1).padStart(2, "0")} · {item.era}
                  </p>
                  <h2 className="h-display mt-3 text-[clamp(2.4rem,5vw,4.25rem)] leading-[0.92]">{p.name}</h2>
                  <p className="eyebrow mt-4 text-red-light">Serie limitata · {item.pieces} pezzi</p>
                  <p className="mt-6 leading-relaxed text-steel-light">{p.description}</p>
                  <ul className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
                    {item.details.map((d) => (
                      <li key={d} className="flex gap-3 py-3 text-white">
                        <span className="text-red-light" aria-hidden>★</span>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    <LimitedActions p={p} item={item} />
                  </div>
                  <Link href={`/prodotti/${p.slug}/`} className="link-line eyebrow mt-6 self-start text-white">
                    Scheda tecnica
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </PageChrome>
  );
}
