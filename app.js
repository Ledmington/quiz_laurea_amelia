import { firebaseConfig } from "./firebase-config.js";
import {
  TITOLO, NOME, CODICE_FESTEGGIATA, MESSAGGIO_FINALE, FRASI_PUNTEGGIO, PARTI as TUTTE_LE_PARTI, STICKER, SOUNDBOARD,
} from "./domande.js";
import * as quiz from "./quiz.js";
import { connetti, erroreConfigurazione } from "./sync.js";
import { lanciaCoriandoli } from "./coriandoli.js";
import { creaSfondo } from "./sfondo.js";
import { riproduci, riproduciRemoto, preparaAudio, precarica, silenzia } from "./suoni.js";

const $ = (id) => document.getElementById(id);
const SCHERMATE = ["errore", "ruolo", "codice", "attesa", "intro", "domanda", "finale"];
const PARTI = TUTTE_LE_PARTI.filter((p) => p.domande?.length);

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
creaSoundboard();

function creaSoundboard() {
  precarica(SOUNDBOARD);
  $("soundboard").replaceChildren(...SOUNDBOARD.map((voce, i) => {
    const b = document.createElement("button");
    b.className = "tasto-suono";
    const emoji = document.createElement("span");
    emoji.textContent = voce.emoji;
    b.append(emoji, voce.nome);
    b.addEventListener("click", () => {
      riproduci(voce);
      sync.inviaSuono(i).catch((e) => console.error(e));
      b.classList.remove("suona");
      b.offsetWidth;
      b.classList.add("suona");
    });
    return b;
  }));
}

const problemaConfig = erroreConfigurazione(firebaseConfig);
if (problemaConfig) {
  errore(problemaConfig);
  throw new Error(problemaConfig);
}
const sync = connetti(firebaseConfig);

// Il ruolo vive in data-ruolo sul body: il CSS mostra .solo-festeggiata / .solo-spettatore / .solo-dentro.
const isFesteggiata = () => document.body.dataset.ruolo === "festeggiata";

let diretta = quiz.STATO_INIZIALE; // lo stato nel database
let vista = null; // { parte, indice } della domanda che lo spettatore sfoglia, null se segue la diretta
let stato = diretta; // quello che si disegna: la diretta o la domanda sfogliata
let muto = false; // la festeggiata ha zittito il soundboard per tutti
let ultimaFase = null; // i coriandoli partono solo entrando nel finale
let ascolti = []; // funzioni per smettere di ascoltare il database all'uscita

function entra(ruolo) {
  document.body.dataset.ruolo = ruolo;
  sessionStorage.setItem("ruolo", ruolo);

  ascolti.push(isFesteggiata()
    ? sync.ascoltaNumeroSpettatori(mostraSpettatori)
    : sync.registraSpettatore());

  ascolti.push(sync.ascoltaMuto(mostraMuto));
  if (isFesteggiata()) sync.inizializzaMuto().catch((e) => console.error(e));
  ascolti.push(sync.ascoltaSuoni((i) => riproduciRemoto(SOUNDBOARD[i])));

  ascolti.push(sync.ascoltaStato(
    (dati) => {
      diretta = quiz.normalizza(dati, PARTI);
      aggiorna();
    },
    (e) => {
      console.error(e);
      errore("Impossibile leggere i dati da Firebase. Controlla le regole e il databaseURL (vedi README.md).");
    },
  ));
}

// Attesa e finale riportano tutti in diretta, come anche raggiungere la domanda in corso.
function aggiorna() {
  const raggiunta = diretta.fase === "domanda" && vista?.parte === diretta.parte && vista.indice === diretta.indice;
  if (raggiunta || diretta.fase === "attesa" || diretta.fase === "finale") vista = null;
  stato = vista ? { fase: "domanda", ...vista, punteggio: diretta.punteggio } : diretta;
  render();
}

function sfoglia(passo) {
  vista = quiz.domandaVicina(stato, passo, PARTI) ?? vista;
  aggiorna();
}

function esci() {
  ascolti.forEach((smetti) => smetti());
  ascolti = [];
  stato = diretta = quiz.STATO_INIZIALE;
  vista = null;
  ultimaFase = null;
  delete document.body.dataset.ruolo;
  delete document.body.dataset.fase;
  sessionStorage.removeItem("ruolo");
  mostra("ruolo");
}

function mostraSpettatori(n) {
  const badge = $("badge-spettatori");
  badge.textContent = n === 1 ? "👀 1 amico ti sta guardando" : `👀 ${n} amici ti stanno guardando`;
  visibile(badge, n > 0);
}

function mostraMuto(si) {
  muto = si;
  silenzia(muto);
  $("soundboard").inert = muto;
  document.body.classList.toggle("muto", muto);
  $("stato-suoni").textContent = muto ? "🔇 TUTTI SILENZIATI" : "🔊 Suoni attivi";
  $("btn-muto").textContent = muto ? "🔊 Riattiva i suoni" : "🔇 Silenzia tutti";
}

const erroreScrittura = (e) => {
  console.error(e);
  alert("Errore di connessione a Firebase: riprova.");
};

function esegui(azione, ...argomenti) {
  if (!isFesteggiata()) return;
  const nuovo = azione(stato, ...argomenti);
  if (!nuovo) return;
  sync.scriviStato(nuovo).catch(erroreScrittura);
}

document.addEventListener("click", preparaAudio);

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

$("btn-esci").addEventListener("click", esci);

$("btn-ricomincia").addEventListener("click", () => $("conferma-ricomincia").showModal());
$("btn-conferma-ricomincia").addEventListener("click", () => esegui(quiz.ricomincia));

$("btn-muto").addEventListener("click", () => sync.scriviMuto(!muto).catch(erroreScrittura));

$("btn-inizia").addEventListener("click", () => esegui(quiz.inizia, PARTI));

$("btn-via").addEventListener("click", () => esegui(quiz.via));

$("risposte").addEventListener("click", (e) => {
  const bottone = e.target.closest("button[data-indice]");
  if (bottone) esegui(quiz.rispondi, Number(bottone.dataset.indice), PARTI);
});

$("btn-indovinato").addEventListener("click", () => esegui(quiz.giudica, true, PARTI));
$("btn-sbagliato").addEventListener("click", () => esegui(quiz.giudica, false, PARTI));

$("btn-avanti").addEventListener("click", () => esegui(quiz.avanti, PARTI));

$("btn-precedente").addEventListener("click", () => sfoglia(-1));
$("btn-successiva").addEventListener("click", () => sfoglia(1));
$("btn-diretta").addEventListener("click", () => {
  vista = null;
  aggiorna();
});

function render() {
  document.body.dataset.fase = stato.fase;
  if (stato.fase === "intro") renderIntro();
  if (stato.fase === "domanda") renderDomanda();
  if (stato.fase === "finale") renderFinale();
  mostra(stato.fase);
  if (stato.fase === "finale" && ultimaFase !== "finale") lanciaCoriandoli($("coriandoli"));
  ultimaFase = stato.fase;
}

function renderIntro() {
  const parte = PARTI[stato.parte];
  $("intro-numero").textContent = `Parte ${stato.parte + 1} di ${PARTI.length}`;
  $("intro-titolo").textContent = parte.titolo ?? "";
  $("intro-descrizione").textContent = parte.descrizione ?? "";
}

function renderDomanda() {
  const parte = PARTI[stato.parte];
  const d = quiz.domandaCorrente(stato, PARTI);
  const aScelta = quiz.aScelta(d);
  const risposto = quiz.haRisposto(stato);
  const completate = stato.indice + (risposto ? 1 : 0);

  $("barra").style.width = `${(completate / parte.domande.length) * 100}%`;
  $("contatore").textContent =
    `Parte ${stato.parte + 1} · Domanda ${stato.indice + 1} di ${parte.domande.length} · Punti: ${stato.punteggio}`;
  $("testo-domanda").textContent = d.testo ?? parte.domanda ?? "";

  renderFigura(d, risposto);
  $("risposte").replaceChildren(...(aScelta ? d.risposte.map((testo, i) => bottoneRisposta(testo, i, d, risposto)) : []));
  visibile($("giudizio"), !aScelta && !risposto);

  $("rivelazione").textContent = aScelta ? "" : d.risposta ?? "";
  visibile($("rivelazione"), !aScelta && risposto);

  // Si richiude a ogni nuova domanda, per non svelarne subito la risposta.
  const soluzione = (aScelta ? d.risposte[d.corretta] : d.risposta) ?? "";
  const chiave = `${stato.parte}-${stato.indice}`;
  if (risposto || $("sbircia").dataset.chiave !== chiave) $("sbircia").open = false;
  $("sbircia").dataset.chiave = chiave;
  $("soluzione").textContent = soluzione;
  visibile($("sbircia"), !risposto);

  const commento = $("commento");
  if (risposto) {
    const esito = quiz.eGiusta(stato, d)
      ? (aScelta ? "✅ Giusto!" : "✅ Indovinato!")
      : "❌ Devi bere! 🍺";
    commento.textContent = `${esito} ${d.commento ?? ""}`;
  }
  visibile(commento, risposto);

  $("btn-avanti").textContent = !quiz.eUltimaDellaParte(stato, PARTI) ? "Avanti →"
    : !quiz.eUltimaParte(stato, PARTI) ? "Alla prossima parte →"
    : "Vedi il risultato 🎉";
  visibile($("btn-avanti"), risposto);

  $("attesa-risposta").textContent = risposto
    ? "In attesa della prossima domanda… ⏳"
    : `${NOME} sta pensando… 🤔`;
  visibile($("attesa-risposta"), !vista);
  visibile($("btn-diretta"), Boolean(vista));
  $("btn-precedente").disabled = !quiz.domandaVicina(stato, -1, PARTI);
  $("btn-successiva").disabled = !quiz.domandaVicina(stato, 1, PARTI);
}

// Prima della risposta mostra il dettaglio (un'altra immagine o uno zoom), dopo l'immagine intera.
// Cambiando domanda niente transizione, altrimenti lo zoom-out svelerebbe la nuova immagine.
function renderFigura(d, risposto) {
  const figura = $("figura");
  const img = $("figura-img");
  visibile(figura, Boolean(d.immagine));
  if (!d.immagine) return;

  const chiave = `${stato.parte}-${stato.indice}`;
  const nuova = figura.dataset.chiave !== chiave;
  figura.dataset.chiave = chiave;

  const { dettaglio } = d;
  const zoom = !risposto && dettaglio && typeof dettaglio === "object";
  const src = !risposto && typeof dettaglio === "string" ? dettaglio : d.immagine;

  img.classList.toggle("senza-transizione", nuova);
  if (img.getAttribute("src") !== src) img.src = src;
  if (zoom) img.style.transformOrigin = `${dettaglio.x}% ${dettaglio.y}%`;
  img.style.transform = zoom ? `scale(${dettaglio.zoom})` : "none";
  if (nuova) {
    img.getBoundingClientRect();
    img.classList.remove("senza-transizione");
  }
  if (typeof dettaglio === "string") new Image().src = d.immagine;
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
  const totale = quiz.totaleDomande(PARTI);
  $("punteggio").textContent = `${stato.punteggio} / ${totale}`;
  $("frase-punteggio").textContent = quiz.fraseFinale(stato.punteggio, totale, FRASI_PUNTEGGIO);
  $("messaggio-finale").textContent = MESSAGGIO_FINALE;
}

const ruoloSalvato = sessionStorage.getItem("ruolo");
if (ruoloSalvato === "festeggiata" || ruoloSalvato === "spettatore") entra(ruoloSalvato);
else mostra("ruolo");
