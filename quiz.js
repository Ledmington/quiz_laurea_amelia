// Funzioni pure: ogni azione restituisce il nuovo stato, o null se non è permessa.

export const STATO_INIZIALE = Object.freeze({ fase: "attesa", indice: 0, punteggio: 0 });

export function normalizza(stato, domande) {
  if (!stato) return STATO_INIZIALE;
  if (stato.fase === "domanda" && !domande[stato.indice]) return STATO_INIZIALE;
  return stato;
}

export const haRisposto = (stato) => stato.rispostaScelta != null;

export const eUltima = (stato, domande) => stato.indice + 1 >= domande.length;

export const ricomincia = () => STATO_INIZIALE;

export function inizia() {
  return { fase: "domanda", indice: 0, punteggio: 0 };
}

export function rispondi(stato, scelta, domande) {
  if (stato.fase !== "domanda" || haRisposto(stato)) return null;
  const giusta = scelta === domande[stato.indice].corretta;
  return { ...stato, rispostaScelta: scelta, punteggio: stato.punteggio + (giusta ? 1 : 0) };
}

export function avanti(stato, domande) {
  if (stato.fase !== "domanda" || !haRisposto(stato)) return null;
  const { indice, punteggio } = stato;
  return eUltima(stato, domande)
    ? { fase: "finale", indice, punteggio }
    : { fase: "domanda", indice: indice + 1, punteggio };
}

export function fraseFinale(punteggio, totale, fasce) {
  const percentuale = totale ? punteggio / totale : 0;
  const ordinate = [...fasce].sort((a, b) => b.minimo - a.minimo);
  return (ordinate.find((f) => percentuale >= f.minimo) ?? ordinate.at(-1))?.frase ?? "";
}
