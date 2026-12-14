"use client";

import StatusBadge from "@/components/limited/StatusBadge";
import ProductImage from "@/components/ui/ProductImage";
import { useShop } from "@/components/providers/ShopProvider";
import TransitionLink from "@/components/ui/TransitionLink";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { formatPrice, type Product } from "@/data/products";

/** Card prodotto per archivio e "potrebbe interessarti". */
export default function ProductTile({ p, priority = false }: { p: Product; priority?: boolean }) {
  const { add } = useShop();
  const limited = useCatalog().limitedOf(p.slug);
  return (
    <article className="group flex flex-col">
      <TransitionLink href={`/prodotti/${p.slug}`} data-cursor="VEDI" className="relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-graphite">
        <ProductImage
          src={p.images[0]}
          alt={`${p.name} — ${p.category}`}
          priority={priority}
          sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
          className="object-cover transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.05]"
        />
        <span className="absolute left-4 top-4 flex flex-wrap gap-2">
          {limited ? (
            <StatusBadge status={limited.status} />
          ) : (
            p.badges.map((b) => (
              <span key={b} className={b === "Nuovo" ? "plate plate--red" : "plate"}>
                {b}
              </span>
            ))
          )}
        </span>
      </TransitionLink>
      <div className="flex items-start justify-between gap-4 pt-5">
        <div>
          <p className="eyebrow text-[0.6rem]">{limited ? `${p.category} · ${limited.era}` : p.category}</p>
          <h3 className="mt-2 font-display text-xl font-extrabold uppercase italic leading-none text-white md:text-2xl">
            <TransitionLink href={`/prodotti/${p.slug}`} className="hover:text-red-light">
              {p.name}
            </TransitionLink>
          </h3>
        </div>
        <p className="shrink-0 pt-5 font-display text-lg font-bold text-white">
          {p.priceOnRequest || p.price === null ? <span className="text-sm font-semibold tracking-wide text-steel-light">Su richiesta</span> : formatPrice(p.price)}
        </p>
      </div>
      {limited ? (
        <TransitionLink href={`/prodotti/${p.slug}`} className="btn btn-outline mt-4 w-full !py-3 text-xs">
          {limited.status === "in-arrivo" ? "Preordina" : "Vedi prodotto"}
        </TransitionLink>
      ) : (
        <button type="button" onClick={() => add(p)} className="btn btn-outline mt-4 w-full !py-3 text-xs" aria-label={`Aggiungi ${p.name} al carrello`}>
          Aggiungi al carrello
        </button>
      )}
    </article>
  );
}
