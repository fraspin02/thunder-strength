// Tipi di palestre (experience center, partner) e realizzazioni. Dati gestiti dal pannello /admin.

export type Gym = { id: string; name: string; city: string; province: string; soon: boolean };

export type Partner = { id: string; region: string; name: string; city: string; province: string };

export type Realization = {
  id: string;
  name: string;
  city: string;
  year: number;
  /** null = foto in arrivo (segnaposto) */
  image: string | null;
  machines: string[];
};
