import Image from "next/image";
import Link from "next/link";
import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import { SITE } from "@/data/site";

export const metadata = {
  title: "Chi siamo — THUNDER STRENGTH",
  description: "Thunder Strength gym equipment: produzione a Sofia, rifinitura in Italia, oltre 30 anni di esperienza nel bodybuilding.",
};

const VALUES = ["Biomeccanica", "Affidabilità", "Resistenza", "Esclusività", "Rapporto qualità prezzo"];

export default function AboutPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Chi siamo" }]} title={<>Thunder Strength <span className="text-red">gym equipment</span></>}>
          <p>
            Thunder Strength nasce dall&apos;incontro di due professionisti con oltre 30 anni di esperienza nel bodybuilding e nella
            vendita internazionale di attrezzature per il bodybuilding e il fitness.
          </p>
        </PageIntro>

        <div className="mt-section grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-graphite lg:col-span-6">
            <Image src="/images/details/weld-steel.webp" alt="Saldatura di un telaio THUNDER in acciaio nero" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="lg:col-span-6">
            <h2 className="h-display text-title">Dove nascono le nostre macchine</h2>
            <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-white/10 py-8">
              <div>
                <dt className="eyebrow text-[0.6rem]">Produzione e assemblaggio</dt>
                <dd className="h-display mt-2 text-[clamp(1.5rem,3vw,2.4rem)]">{SITE.production.place}</dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.6rem]">Rifinitura e design</dt>
                <dd className="h-display mt-2 text-[clamp(1.5rem,3vw,2.4rem)]">{SITE.production.finishing}</dd>
              </div>
            </dl>
            <div className="mt-8 space-y-4 leading-relaxed text-steel-light">
              <p>
                I nostri macchinari sono prodotti e assemblati a Sofia, in Bulgaria, e rifiniti in Italia, per dare quel tocco di design
                esclusivo che solo il made in Italy può offrire.
              </p>
              <p>
                I materiali sono scelti con la massima cura dai nostri tecnici: è questo che garantisce la massima qualità e la massima
                durata nel tempo.
              </p>
            </div>
          </div>
        </div>

        <section aria-labelledby="values-title" className="mt-section">
          <h2 id="values-title" className="h-display text-title">Scegliere Thunder Strength vuol dire avere il massimo in</h2>
          <ul className="mt-10 flex flex-wrap gap-3">
            {VALUES.map((v) => (
              <li key={v} className="rounded-full border border-white/15 px-5 py-2.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-white">
                {v}
              </li>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/realizzazioni/" className="btn btn-red">Realizzazioni</Link>
            <Link href="/limited-edition/" className="btn btn-outline">Limited Edition</Link>
          </div>
        </section>
      </div>
    </PageChrome>
  );
}
