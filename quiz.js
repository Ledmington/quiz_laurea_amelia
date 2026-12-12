// Funzioni pure: ogni azione restituisce il nuovo stato, o null se non è permessa.
// Una domanda con l'elenco `risposte` è a scelta multipla; senza, è a voce e la festeggiata
// dice se ha indovinato.

export const STATO_INIZIALE = Object.freeze({ fase: "attesa", parte: 0, indice: 0, punteggio: 0 });

export const aScelta = (domanda) => Array.isArray(domanda.risposte);

export const domandaCorrente = (stato, parti) => parti[stato.parte]?.domande[stato.indice];

export const totaleDomande = (parti) => parti.reduce((n, p) => n + p.domande.length, 0);

// La posizione della domanda precedente (passo -1) o successiva (passo 1), anche in un'altra parte.
export function domandaVicina({ parte, indice }, passo, parti) {
  const posizioni = parti.flatMap((p, i) => p.domande.map((_, j) => ({ parte: i, indice: j })));
  const attuale = posizioni.findIndex((p) => p.parte === parte && p.indice === indice);
  return posizioni[attuale + passo] ?? null;
}

export function normalizza(stato, parti) {
  if (!stato) return STATO_INIZIALE;
  const s = { parte: 0, ...stato };
  if (s.fase === "intro" && !parti[s.parte]) return STATO_INIZIALE;
  if (s.fase === "domanda" && !domandaCorrente(s, parti)) return STATO_INIZIALE;
  return s;
}

export const haRisposto = (stato) => stato.rispostaScelta != null || stato.indovinato != null;

export function eGiusta(stato, domanda) {
  return aScelta(domanda) ? stato.rispostaScelta === domanda.corretta : stato.indovinato === true;
}

export const eUltimaDellaParte = (stato, parti) => stato.indice + 1 >= parti[stato.parte].domande.length;

export const eUltimaParte = (stato, parti) => stato.parte + 1 >= parti.length;

export const ricomincia = () => STATO_INIZIALE;

export function inizia(_stato, parti) {
  if (!parti.length) return null;
  return { fase: "intro", parte: 0, indice: 0, punteggio: 0 };
}

export function via(stato) {
  if (stato.fase !== "intro") return null;
  return { fase: "domanda", parte: stato.parte, indice: 0, punteggio: stato.punteggio };
}

function conRisposta(stato, parti, campi) {
  const nuovo = { ...stato, ...campi };
  const giusta = eGiusta(nuovo, domandaCorrente(stato, parti));
  return { ...nuovo, punteggio: stato.punteggio + (giusta ? 1 : 0) };
}

export function rispondi(stato, scelta, parti) {
  const d = domandaCorrente(stato, parti);
  if (stato.fase !== "domanda" || haRisposto(stato) || !aScelta(d)) return null;
  return conRisposta(stato, parti, { rispostaScelta: scelta });
}

export function giudica(stato, indovinato, parti) {
  const d = domandaCorrente(stato, parti);
  if (stato.fase !== "domanda" || haRisposto(stato) || aScelta(d)) return null;
  return conRisposta(stato, parti, { indovinato });
}

export function avanti(stato, parti) {
  if (stato.fase !== "domanda" || !haRisposto(stato)) return null;
  const { parte, indice, punteggio } = stato;
  if (!eUltimaDellaParte(stato, parti)) return { fase: "domanda", parte, indice: indice + 1, punteggio };
  if (!eUltimaParte(stato, parti)) return { fase: "intro", parte: parte + 1, indice: 0, punteggio };
  return { fase: "finale", parte, indice, punteggio };
}

export function fraseFinale(punteggio, totale, fasce) {
  const percentuale = totale ? punteggio / totale : 0;
  const ordinate = [...fasce].sort((a, b) => b.minimo - a.minimo);
  return (ordinate.find((f) => percentuale >= f.minimo) ?? ordinate.at(-1))?.frase ?? "";
}
