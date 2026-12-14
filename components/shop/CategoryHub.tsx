"use client";

import PageIntro, { type Crumb } from "@/components/layout/PageIntro";
import ProductImage from "@/components/ui/ProductImage";
import TransitionLink from "@/components/ui/TransitionLink";
import type { SubCategory } from "@/data/catalog";
import { useCatalog } from "@/components/providers/CatalogProvider";

/** Pagina di una macro-categoria: riquadri delle sottocategorie al posto dei prodotti. */
export default function CategoryHub({ title, intro, crumbs, subs }: { title: string; intro: string; crumbs: Crumb[]; subs: SubCategory[] }) {
  const { productsBySubs } = useCatalog();
  return (
    <div className="container-site pb-section pt-10 md:pt-16">
      <PageIntro crumbs={crumbs} title={title}>
        <p>{intro}</p>
      </PageIntro>

      <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
        {subs.map((s, i) => {
          const items = productsBySubs([s.id]);
          const image = s.image ?? items.find((p) => p.images.length)?.images[0];
          const href = `/categoria/${s.slug}/`;
          return (
            <li key={s.id} className="group flex flex-col">
              <TransitionLink href={href} data-cursor="VEDI" className="relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-graphite">
                <ProductImage
                  src={image}
                  alt={s.name}
                  priority={i < 3}
                  sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
                  className="object-cover transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.05]"
                />
              </TransitionLink>
              <div className="pt-5">
                <h2 className="font-display text-xl font-extrabold uppercase italic leading-none text-white md:text-2xl">
                  <TransitionLink href={href} className="hover:text-red-light">
                    {s.name}
                  </TransitionLink>
                </h2>
                <p className="eyebrow mt-3 text-[0.6rem]">
                  {items.length} {items.length === 1 ? "prodotto" : "prodotti"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
