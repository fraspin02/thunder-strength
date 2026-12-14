// Modifiche non salvate nel modulo aperto: chiede conferma prima di uscire.
let dirty = false;

export const setUnsaved = (v: boolean) => {
  dirty = v;
};

/** true se si può uscire (nessuna modifica o l'utente conferma). */
export const confirmLeave = () => !dirty || window.confirm("Ci sono modifiche non salvate. Uscire senza salvare?");

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", (e) => {
    if (dirty) e.preventDefault();
  });
}
