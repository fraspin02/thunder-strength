"use client";

import Image from "next/image";
import { useRef } from "react";
import Placeholder from "@/components/ui/Placeholder";
import TransitionLink from "@/components/ui/TransitionLink";
import { Arrow } from "@/components/ui/MagneticButton";
import { useCatalog } from "@/components/providers/CatalogProvider";
import type { ProductLine } from "@/data/products";
import { useReveal } from "@/hooks/useReveal";

// Griglia asimmetrica (desktop): 7/5 · 5/7 · 12
const COLS = ["lg:col-span-7", "lg:col-span-5 lg:mt-24", "lg:col-span-5", "lg:col-span-7 lg:-mt-24", "lg:col-span-12"];
const SIZES = [
  "aspect-[4/5] md:aspect-[16/11] lg:aspect-auto lg:h-[44rem]",
  "aspect-[4/5] md:aspect-[16/11] lg:aspect-auto lg:h-[44rem]",
  "aspect-[4/5] md:aspect-[16/11] lg:aspect-auto lg:h-[38rem]",
  "aspect-[4/5] md:aspect-[16/11] lg:aspect-auto lg:h-[38rem]",
  "aspect-[4/5] md:aspect-[16/9] lg:aspect-auto lg:h-[30rem]",
];

function Card({ line, index, total }: { line: ProductLine; index: number; total: number }) {
  const body = (
    <>
      <div className="absolute inset-0 overflow-hidden">
        {line.image ? (
          <Image
            src={line.image}
            alt={line.alt}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-contain p-8 transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.06]"
          />
        ) : (
          // TODO: sostituire con foto ufficiale (linea Cardio)
          <Placeholder label="Linea Cardio" />
        )}
      </div>
      {/* Linea rossa obliqua che attraversa la card */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-[-20%] top-1/2 h-px w-[140%] origin-left -rotate-[12deg] scale-x-0 bg-red transition-transform duration-[900ms] ease-expo-out group-hover:scale-x-100"
      />
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-6 md:p-8">
        <span className="eyebrow text-[0.65rem]">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        {!line.product && <span className="plate">Prossimamente</span>}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-graphite via-graphite/60 to-transparent p-6 pt-20 md:p-8 md:pt-24">
        <h3 className="h-display text-title">{line.name}</h3>
        <span className="mb-1 grid h-12 w-12 shrink-0 -translate-x-3 place-items-center rounded-full border border-white/20 text-white opacity-0 transition-all duration-700 ease-expo-out group-hover:translate-x-0 group-hover:border-red group-hover:bg-red group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
          <Arrow />
        </span>
      </div>
    </>
  );

  const cls = `group relative block overflow-hidden rounded-[4px] bg-graphite ${SIZES[index]}`;
  return (
    <li className={COLS[index]}>
      <div data-reveal="clip" data-reveal-delay={(index % 2) * 0.12}>
        {/* Ogni card apre l'archivio della linea con i prodotti filtrati */}
        <TransitionLink href={`/linee/${line.slug}/`} className={cls} data-cursor="VEDI" aria-label={`Linea ${line.name}: vedi i prodotti`}>
          {body}
        </TransitionLink>
      </div>
    </li>
  );
}

export default function ProductLines() {
  const { lines: productLines } = useCatalog();
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="linee" aria-labelledby="linee-title" className="relative bg-chassis pb-section">
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-6" data-reveal="fade">
              Catalogo
            </p>
            <h2 id="linee-title" className="h-display text-mega" data-reveal="lines">
              Le linee
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed" data-reveal="fade">
            Cinque famiglie, un solo standard costruttivo. Acciaio, saldature e finiture identiche dal rack all&apos;ultimo accessorio.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-12">
          {productLines.map((line, i) => (
            <Card key={line.id} line={line} index={i} total={productLines.length} />
          ))}
        </ul>
      </div>
    </section>
  );
}
