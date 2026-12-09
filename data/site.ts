// Dati aziendali e contatti. Modificabili qui (in futuro dalla dashboard).

export const SITE = {
  name: "THUNDER STRENGTH",
  domain: "www.thunderstrength.com",
  email: "info@thunderstrength.com",
  phones: [
    { display: "+39 328 320 4028", tel: "+393283204028" },
    { display: "+39 351 762 1508", tel: "+393517621508" },
  ],
  /** Numero WhatsApp per i preventivi: solo cifre, con prefisso internazionale, senza + né spazi */
  whatsapp: "393283204028",
  /** URL del profilo Instagram. null finché la pagina non esiste: il link resta nascosto. */
  instagram: null as string | null,
  production: { place: "Sofia (Bulgaria)", finishing: "Italia" },
};
