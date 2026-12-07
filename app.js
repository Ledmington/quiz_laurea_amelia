import { firebaseConfig } from "./firebase-config.js";
import {
  TITOLO, NOME, CODICE_FESTEGGIATA, MESSAGGIO_FINALE, FRASI_PUNTEGGIO, DOMANDE, STICKER,
} from "./domande.js";
import * as quiz from "./quiz.js";
import { connetti, erroreConfigurazione } from "./sync.js";
import { lanciaCoriandoli } from "./coriandoli.js";
import { creaSfondo } from "./sfondo.js";

const $ = (id) => document.getElementById(id);
const SCHERMATE = ["errore", "ruolo", "codice", "attesa", "domanda", "finale"];

const mostra = (nome) => {
  for (const s of SCHERMATE) $(`schermata-${s}`).classList.toggle("nascosto", s !== nome);
};
const visibile = (el, si) => el.classList.toggle("nascosto", !si);
const errore = (testo) => {
  $("testo-errore").textContent = testo;
  mostra("errore");
};

document.title = `${TITOLO} 🎓`;
$("titolo").textContent = TITOLO;
for (const el of document.querySelectorAll(".nome")) el.textContent = NOME;
$("foto").alt = NOME;
creaSfondo($("sfondo"), STICKER);

const problemaConfig = erroreConfigurazione(firebaseConfig);
if (problemaConfig) {
  errore(problemaConfig);
  throw new Error(problemaConfig);
}
const sync = connetti(firebaseConfig);

let ruolo = null; // "festeggiata" | "spettatore"
let stato = quiz.STATO_INIZIALE;
let ultimaFase = null; // i coriandoli partono solo entrando nel finale
let ascolti = []; // funzioni per smettere di ascoltare il database all'uscita

const isFesteggiata = () => ruolo === "festeggiata";

function avviaAscolto() {
  return sync.ascoltaStato(
    (dati) => {
      stato = quiz.normalizza(dati, DOMANDE);
      render();
    },
    (e) => {
      console.error(e);
      errore("Impossibile leggere i dati da Firebase. Controlla le regole e il databaseURL (vedi README.md).");
    },
  );
}

function esegui(azione, ...argomenti) {
  if (!isFesteggiata()) return;
  const nuovo = azione(stato, ...argomenti);
  if (!nuovo) return;
  sync.scriviStato(nuovo).catch((e) => {
    console.error(e);
    alert("Errore di connessione a Firebase: riprova.");
  });
}

function entra(nuovoRuolo) {
  ruolo = nuovoRuolo;
  sessionStorage.setItem("ruolo", ruolo);
  visibile($("badge-spettatore"), !isFesteggiata());
  visibile($("comandi"), true);
  visibile($("btn-reset"), isFesteggiata());

  if (isFesteggiata()) {
    ascolti.push(sync.ascoltaNumeroSpettatori((n) => {
      const badge = $("badge-spettatori");
      badge.textContent = n === 1 ? "👀 1 amico ti sta guardando" : `👀 ${n} amici ti stanno guardando`;
      visibile(badge, n > 0);
    }));
  } else {
    ascolti.push(sync.registraSpettatore());
  }
  ascolti.push(avviaAscolto());
}

function esci() {
  ascolti.forEach((smetti) => smetti());
  ascolti = [];
  ruolo = null;
  stato = quiz.STATO_INIZIALE;
  ultimaFase = null;
  sessionStorage.removeItem("ruolo");
  for (const id of ["badge-spettatore", "badge-spettatori", "comandi"]) visibile($(id), false);
  mostra("ruolo");
}


$("btn-festeggiata").addEventListener("click", () => {
  $("input-codice").value = "";
  visibile($("errore-codice"), false);
  mostra("codice");
  $("input-codice").focus();
});

$("btn-spettatore").addEventListener("click", () => entra("spettatore"));

$("btn-indietro").addEventListener("click", () => mostra("ruolo"));

$("form-codice").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("input-codice").value.trim() === String(CODICE_FESTEGGIATA)) {
    entra("festeggiata");
  } else {
    visibile($("errore-codice"), true);
    $("input-codice").select();
  }
});

$("btn-inizia").addEventListener("click", () => esegui(quiz.inizia));

$("risposte").addEventListener("click", (e) => {
  const bottone = e.target.closest("button[data-indice]");
  if (bottone) esegui(quiz.rispondi, Number(bottone.dataset.indice), DOMANDE);
});

$("btn-avanti").addEventListener("click", () => esegui(quiz.avanti, DOMANDE));

const chiediRicomincia = () => {
  if (confirm("Vuoi davvero ricominciare il quiz da capo?")) esegui(() => quiz.STATO_INIZIALE);
};
$("btn-ricomincia").addEventListener("click", chiediRicomincia);
$("btn-reset").addEventListener("click", chiediRicomincia);

$("btn-esci").addEventListener("click", esci);

const RENDER = {
  attesa: renderAttesa,
  domanda: renderDomanda,
  finale: renderFinale,
};

function render() {
  RENDER[stato.fase]?.();
  mostra(stato.fase);
  if (stato.fase === "finale" && ultimaFase !== "finale") lanciaCoriandoli($("coriandoli"));
  ultimaFase = stato.fase;
}

function renderAttesa() {
  visibile($("attesa-festeggiata"), isFesteggiata());
  visibile($("attesa-spettatore"), !isFesteggiata());
}

function renderDomanda() {
  const d = DOMANDE[stato.indice];
  const risposto = quiz.haRisposto(stato);
  const completate = stato.indice + (risposto ? 1 : 0);

  $("barra").style.width = `${(completate / DOMANDE.length) * 100}%`;
  $("contatore").textContent = `Domanda ${stato.indice + 1} di ${DOMANDE.length} · Punti: ${stato.punteggio}`;
  $("testo-domanda").textContent = d.testo;

  $("risposte").replaceChildren(...d.risposte.map((testo, i) => bottoneRisposta(testo, i, d, risposto)));

  const commento = $("commento");
  if (risposto) {
    const giusta = stato.rispostaScelta === d.corretta;
    commento.textContent = `${giusta ? "✅ Giusto!" : "❌ Sbagliato!"} ${d.commento ?? ""}`;
  }
  visibile(commento, risposto);

  $("btn-avanti").textContent = quiz.eUltima(stato, DOMANDE) ? "Vedi il risultato 🎉" : "Avanti →";
  visibile($("btn-avanti"), isFesteggiata() && risposto);

  $("attesa-risposta").textContent = risposto
    ? "In attesa della prossima domanda… ⏳"
    : `${NOME} sta pensando… 🤔`;
  visibile($("attesa-risposta"), !isFesteggiata());
}

function bottoneRisposta(testo, i, domanda, risposto) {
  const b = document.createElement("button");
  b.className = "risposta";
  b.textContent = testo;
  b.dataset.indice = i;
  b.disabled = !isFesteggiata() || risposto;
  if (risposto) {
    const scelta = i === stato.rispostaScelta;
    b.classList.add(i === domanda.corretta ? "giusta" : scelta ? "sbagliata" : "spenta");
    b.classList.toggle("scelta", scelta);
  }
  return b;
}

function renderFinale() {
  $("punteggio").textContent = `${stato.punteggio} / ${DOMANDE.length}`;
  $("frase-punteggio").textContent = quiz.fraseFinale(stato.punteggio, DOMANDE.length, FRASI_PUNTEGGIO);
  $("messaggio-finale").textContent = MESSAGGIO_FINALE;
  visibile($("btn-ricomincia"), isFesteggiata());
}

const ruoloSalvato = sessionStorage.getItem("ruolo");
if (ruoloSalvato === "festeggiata" || ruoloSalvato === "spettatore") entra(ruoloSalvato);
else mostra("ruolo");
