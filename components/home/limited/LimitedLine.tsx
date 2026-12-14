"use client";

import Link from "next/link";
import { useRef } from "react";
import StatusBadge from "@/components/limited/StatusBadge";
import ProductImage from "@/components/ui/ProductImage";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { useReveal } from "@/hooks/useReveal";

/** Home: LIMITED EDITION LINE, i tre macchinari subito sotto il visual. */
export default function LimitedLine() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  const { limited: limitedItems, getProduct } = useCatalog();

  return (
    <section ref={root} id="limited" aria-labelledby="limited-title" className="relative bg-chassis py-section">
      <div className="container-site">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-4" data-reveal="fade">
              <span className="h-px w-10 bg-red" aria-hidden /> Serie numerata
            </p>
            <h2 id="limited-title" className="h-display text-[clamp(2.5rem,5vw,4.75rem)] leading-[0.92]" data-reveal="lines">
              Limited Edition <span className="text-red">Line</span>
            </h2>
            <p className="mt-6 max-w-xl leading-relaxed text-steel-light" data-reveal="fade">
              Rivisitazione di attrezzi ormai introvabili della golden era del bodybuilding, prodotti in numero limitato.
            </p>
          </div>
          <Link href="/limited-edition/" className="link-line eyebrow shrink-0 text-white" data-reveal="fade">
            Scopri la collezione
          </Link>
        </div>

        <div className="mt-14 grid gap-x-6 gap-y-14 md:grid-cols-3">
          {limitedItems.map((item) => {
            const p = getProduct(item.slug);
            if (!p) return null;
            return (
              <article key={item.slug} className="group flex flex-col" data-reveal="fade">
                <Link href={`/limited-edition/#${item.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-graphite">
                  <ProductImage
                    src={p.images[0]}
                    alt={`${p.name} Limited Edition`}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.05]"
                  />
                  <span className="absolute left-4 top-4">
                    <StatusBadge status={item.status} />
                  </span>
                </Link>
                <p className="eyebrow mt-5 text-[0.6rem]">
                  {item.era} · {item.pieces} pezzi
                </p>
                <h3 className="mt-2 font-display text-2xl font-extrabold uppercase italic leading-none text-white">
                  <Link href={`/limited-edition/#${item.slug}`} className="hover:text-red-light">
                    {p.name}
                  </Link>
                </h3>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
