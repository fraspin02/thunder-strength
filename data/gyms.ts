// Palestre: dove provare i prodotti e realizzazioni. Modificabili qui (in futuro dalla dashboard).
// ESEMPIO: tutte le voci qui sotto sono segnaposto da sostituire con le palestre reali.

export type Gym = { name: string; city: string; province: string; soon?: boolean };

/** Experience center ufficiali THUNDER STRENGTH */
export const experienceCenters: Gym[] = [
  { name: "Iron Temple", city: "Milano", province: "MI" },
  { name: "Golden Era Gym", city: "Roma", province: "RM" },
  { name: "Olympia Club", city: "Napoli", province: "NA" },
  { name: "Steel House", city: "Bologna", province: "BO" },
  { name: "Muscle Factory", city: "Bari", province: "BA", soon: true },
];

/** Rete dei partner, divisa per regione */
export const partnersByRegion: { region: string; gyms: Gym[] }[] = [
  { region: "Campania", gyms: [{ name: "Body Lab", city: "Salerno", province: "SA" }, { name: "Power Zone", city: "Caserta", province: "CE" }] },
  { region: "Emilia-Romagna", gyms: [{ name: "Fit Line", city: "Modena", province: "MO" }] },
  { region: "Lazio", gyms: [{ name: "Spartan Gym", city: "Latina", province: "LT" }] },
  { region: "Lombardia", gyms: [{ name: "Forge Fitness", city: "Bergamo", province: "BG" }, { name: "Atlas Gym", city: "Brescia", province: "BS" }] },
  { region: "Puglia", gyms: [{ name: "Old School Gym", city: "Lecce", province: "LE" }] },
];

export type Realization = {
  name: string;
  city: string;
  year: number;
  /** null = foto in arrivo (segnaposto) */
  image: string | null;
  machines: string[];
};

/** Realizzazioni: palestre dove sono installati i macchinari THUNDER STRENGTH */
export const realizations: Realization[] = [
  { name: "Iron Temple", city: "Milano", year: 2026, image: "/images/ambient/gym-floor.webp", machines: ["Power Rack X1", "Chest Press Iso-Lateral", "Cable Crossover"] },
  { name: "Golden Era Gym", city: "Roma", year: 2026, image: null, machines: ["Pullover Machine Limited", "Panca FID Regolabile"] },
  { name: "Olympia Club", city: "Napoli", year: 2026, image: null, machines: ["Power Rack X1 — Linea Club", "Rastrelliera Manubri"] },
];
