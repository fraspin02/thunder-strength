// LIMITED EDITION LINE. Stato, pezzi ed epoca si gestiscono dal pannello /admin; testi e colori qui.
// I macchinari sono anche prodotti normali del catalogo (stesso slug), così finiscono in carrello e ricerca.

export type LimitedStatus = "disponibile" | "in-arrivo" | "esaurito";

export const STATUS_LABEL: Record<LimitedStatus, string> = {
  disponibile: "Disponibile",
  "in-arrivo": "In arrivo",
  esaurito: "Esaurito",
};

export type Swatch = { name: string; hex: string };

export type LimitedItem = {
  /** slug del prodotto */
  slug: string;
  status: LimitedStatus;
  /** pezzi prodotti in questa serie */
  pieces: number;
  /** epoca a cui si ispira il macchinario */
  era: string;
  details: string[];
};

export const LIMITED_INTRO = [
  "La Limited Edition Line THUNDER STRENGTH nasce soprattutto per i nostalgici e gli appassionati del bodybuilding della golden era. Questa rivisitazione in numero limitato di determinati macchinari permetterà di rivivere sensazioni muscolari ormai dimenticate.",
  "La selezione dei macchinari prodotti in numero limitato si basa su un'indagine di mercato su scala internazionale: sono i più ricercati e introvabili del periodo che abbraccia la fine degli anni '90 e l'inizio del secondo millennio.",
  "La produzione è interamente artigianale, con materiali di altissima qualità e la massima cura nei dettagli e nelle rifiniture.",
];

export const PREORDER_NOTE = "In preordine puoi scegliere il colore del telaio e delle sedute.";

export const FRAME_COLORS: Swatch[] = [
  { name: "Nero opaco", hex: "#141414" },
  { name: "Bianco", hex: "#ECECEA" },
  { name: "Rosso Thunder", hex: "#B31942" },
  { name: "Blu navy", hex: "#0A3161" },
  { name: "Grigio antracite", hex: "#3A3D42" },
];

export const SEAT_COLORS: Swatch[] = [
  { name: "Nero", hex: "#101010" },
  { name: "Rosso", hex: "#A3121F" },
  { name: "Blu navy", hex: "#1E2D50" },
  { name: "Cuoio vintage", hex: "#7A4A2A" },
];
