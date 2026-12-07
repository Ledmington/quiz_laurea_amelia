import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase, ref, set, push, remove, onValue, onDisconnect, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const CAMPI_OBBLIGATORI = ["apiKey", "projectId", "appId", "databaseURL"];

export function erroreConfigurazione(config) {
  const mancanti = CAMPI_OBBLIGATORI.filter((k) => !config[k] || String(config[k]).includes("INSERISCI_QUI"));
  return mancanti.length
    ? `Configura Firebase in firebase-config.js: manca ${mancanti.join(", ")} (vedi README.md).`
    : null;
}

export function connetti(config) {
  const db = getDatabase(initializeApp(config));
  const refStato = ref(db, "quiz/stato");
  const refSpettatori = ref(db, "quiz/spettatori");

  return {
    ascoltaStato(callback, onErrore) {
      return onValue(refStato, (snap) => callback(snap.val()), onErrore);
    },

    scriviStato(stato) {
      const { rispostaScelta, ...resto } = stato;
      const dati = { ...resto, aggiornato: serverTimestamp() };
      if (rispostaScelta != null) dati.rispostaScelta = rispostaScelta;
      return set(refStato, dati);
    },

    ascoltaNumeroSpettatori(callback) {
      return onValue(refSpettatori, (snap) => callback(snap.size));
    },

    // Ci si ri-registra a ogni riconnessione; il nodo sparisce alla disconnessione.
    // Restituisce la funzione per smettere di essere spettatore.
    registraSpettatore() {
      const mioRef = push(refSpettatori);
      const smetti = onValue(ref(db, ".info/connected"), (snap) => {
        if (snap.val() !== true) return;
        onDisconnect(mioRef).remove().then(() => set(mioRef, serverTimestamp()));
      });
      return () => {
        smetti();
        onDisconnect(mioRef).cancel();
        remove(mioRef);
      };
    },
  };
}
