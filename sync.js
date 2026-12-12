import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase, ref, get, set, push, remove, onValue, onDisconnect, serverTimestamp,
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
  const refSuono = ref(db, "quiz/suono");
  const refMuto = ref(db, "quiz/muto");
  let mioSuono = null;

  return {
    ascoltaStato(callback, onErrore) {
      return onValue(refStato, (snap) => callback(snap.val()), onErrore);
    },

    scriviStato(stato) {
      const dati = Object.fromEntries(Object.entries(stato).filter(([, v]) => v != null));
      return set(refStato, { ...dati, aggiornato: serverTimestamp() });
    },

    // Nel database resta solo l'ultimo suono; l'id distingue due pressioni uguali di fila.
    inviaSuono(indice) {
      mioSuono = Math.random();
      return set(refSuono, { indice, id: mioSuono });
    },

    // Salta il primo valore, che è un suono vecchio, e i propri, già partiti al tocco.
    ascoltaSuoni(callback) {
      let primo = true;
      return onValue(refSuono, (snap) => {
        const suono = snap.val();
        if (!primo && suono && suono.id !== mioSuono) callback(suono.indice);
        primo = false;
      }, (e) => console.error(e));
    },

    scriviMuto(muto) {
      return set(refMuto, muto);
    },

    // Nel database nuovo il valore manca: si parte con i suoni attivi.
    async inizializzaMuto() {
      if (!(await get(refMuto)).exists()) await set(refMuto, false);
    },

    ascoltaMuto(callback) {
      return onValue(refMuto, (snap) => callback(snap.val() === true), (e) => console.error(e));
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
