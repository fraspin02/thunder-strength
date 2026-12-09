import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import { experienceCenters, partnersByRegion } from "@/data/gyms";

export const metadata = {
  title: "Prova i nostri prodotti — THUNDER STRENGTH",
  description: "Le palestre dove puoi provare le attrezzature THUNDER STRENGTH prima dell'acquisto.",
};

const STEPS = ["Trova la palestra più vicina a te nell'elenco.", "Contatta la palestra per verificare le modalità di accesso."];

export default function TryPage() {
  return (
    <PageChrome>
      <div className="container-site pb-section pt-10 md:pt-16">
        <PageIntro crumbs={[{ label: "Prova i nostri prodotti" }]} title={<>Prova i nostri <span className="text-red">prodotti</span></>}>
          <p>Prima di scegliere, prova le nostre macchine dal vivo nelle palestre che le utilizzano ogni giorno.</p>
        </PageIntro>

        <section aria-labelledby="how-title" className="mt-16 border-y border-white/10 py-10">
          <h2 id="how-title" className="eyebrow">Come funziona</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-baseline gap-5">
                <span className="h-display text-4xl text-red">{i + 1}</span>
                <span className="text-white">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="exp-title" className="mt-section">
          <p className="eyebrow mb-4">Thunder Strength</p>
          <h2 id="exp-title" className="h-display text-display">Experience Center</h2>
          <p className="mt-4 max-w-xl text-steel-light">Le palestre ufficiali con la gamma THUNDER STRENGTH.</p>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-[4px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {experienceCenters.map((g) => (
              <li key={g.name} className="flex flex-col gap-2 bg-chassis p-6">
                <span className="eyebrow text-[0.6rem] text-red-light">Thunder Official</span>
                <span className="font-display text-2xl font-extrabold uppercase italic leading-none text-white">{g.name}</span>
                <span className="text-sm text-steel-light">
                  {g.city} ({g.province})
                </span>
                {g.soon && <span className="plate plate--red mt-2 self-start">Prossima apertura</span>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="partner-title" className="mt-section">
          <h2 id="partner-title" className="h-display text-display">La rete dei partner</h2>
          <p className="mt-4 max-w-xl text-steel-light">Seleziona la tua regione.</p>
          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {partnersByRegion.map((r) => (
              <details key={r.region} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-display text-xl font-bold uppercase tracking-wide text-white [&::-webkit-details-marker]:hidden">
                  {r.region}
                  <span className="text-2xl text-red-light transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <ul className="space-y-2 pb-6 text-steel-light">
                  {r.gyms.map((g) => (
                    <li key={g.name}>
                      <span className="text-white">{g.name}</span> – {g.city} ({g.province})
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      </div>
    </PageChrome>
  );
}
