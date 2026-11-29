"use client";

import Image from "next/image";
import { useRef } from "react";
import Placeholder from "@/components/ui/Placeholder";
import { useReveal } from "@/hooks/useReveal";

type Shot = { src: string | null; alt: string; location: string; aspect: string };

// TODO: sostituire i segnaposto con foto ufficiali delle installazioni (palestre reali)
const SHOTS: Shot[] = [
  { src: "/images/ambient/gym-floor.webp", alt: "Sala pesi con file ordinate di macchine THUNDER", location: "Ferro Club · Milano", aspect: "aspect-[4/3]" },
  { src: null, alt: "Zona rack di un club", location: "Kinetic Lab · Torino", aspect: "aspect-[3/4]" },
  { src: "/images/hero/hero-rack.webp", alt: "Power rack THUNDER in uno spazio industriale", location: "Studio privato · Como", aspect: "aspect-[3/4]" },
  { src: null, alt: "Area cavi di un hotel", location: "Hotel Gym · Roma", aspect: "aspect-square" },
  { src: null, alt: "Sala isotoniche di un centro sportivo", location: "Forge · Bologna", aspect: "aspect-[4/3]" },
  { src: null, alt: "Home gym con rack e panca", location: "Home gym · Verona", aspect: "aspect-[4/5]" },
];

export default function Gallery() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="showroom" aria-labelledby="gal-title" className="relative bg-chassis pb-section">
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="gal-title" className="h-display text-mega" data-reveal="lines">
            In azione
          </h2>
          <p className="max-w-sm text-base leading-relaxed" data-reveal="fade">
            Club, studi, hotel e home gym. Le macchine Thunder dove lavorano ogni giorno.
          </p>
        </div>
        {/* Masonry con colonne CSS */}
        <ul className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3">
          {SHOTS.map((s, i) => (
            <li key={i} className="mb-4 break-inside-avoid md:mb-6">
              <figure data-reveal="clip" data-reveal-delay={(i % 3) * 0.1} className={`group relative overflow-hidden rounded-[4px] bg-graphite ${s.aspect}`}>
                {s.src ? (
                  <Image src={s.src} alt={s.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-expo-out group-hover:scale-[1.05]" />
                ) : (
                  <Placeholder label={s.location} />
                )}
                <figcaption className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between bg-gradient-to-t from-chassis/90 to-transparent p-5 pt-16 opacity-0 transition-all duration-700 ease-expo-out group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
                  <span className="font-display text-lg font-extrabold uppercase italic text-white">{s.location}</span>
                  <span className="h-px w-8 bg-red" aria-hidden />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
