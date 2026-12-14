import PageChrome from "@/components/layout/PageChrome";
import PageIntro from "@/components/layout/PageIntro";
import { ExperienceCenters, PartnerRegions } from "@/components/views/GymLists";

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
          <ExperienceCenters />
        </section>

        <section aria-labelledby="partner-title" className="mt-section">
          <h2 id="partner-title" className="h-display text-display">La rete dei partner</h2>
          <p className="mt-4 max-w-xl text-steel-light">Seleziona la tua regione.</p>
          <PartnerRegions />
        </section>
      </div>
    </PageChrome>
  );
}
