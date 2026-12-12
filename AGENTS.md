# AGENTS.md

Sito-quiz per festeggiare la laurea di Amelia. La festeggiata risponde alle domande dal suo telefono, gli spettatori seguono in diretta dai loro. Il sito è statico su GitHub Pages; la sincronizzazione passa da Firebase Realtime Database.

## Vincoli

- **Niente build, framework o dipendenze npm.** Solo HTML, CSS e moduli ES caricati direttamente dal browser. L'SDK Firebase si importa dalla CDN `gstatic.com` con la versione fissata in `sync.js`.
- **Tutto in italiano**: testi dell'interfaccia, nomi di variabili e funzioni, commenti, messaggi di commit.
- **Pensato per il telefono**: va verificato a 375–390 px di larghezza, bottoni grandi.
- **Commenti solo dove spiegano qualcosa di non ovvio.** Niente separatori decorativi né commenti che ripetono il codice.
- Il testo dinamico va inserito con `textContent`, mai con `innerHTML`.

## Struttura

| File | Ruolo |
|---|---|
| `domande.js` | Tutti i contenuti: titolo, `NOME`, `CODICE_FESTEGGIATA`, `FRASI_PUNTEGGIO`, `STICKER`, `SOUNDBOARD`, `MESSAGGIO_FINALE`, `PARTI` (ognuna con titolo, descrizione e domande). È il file che modifica una persona non tecnica: mantienilo semplice e ben commentato. |
| `quiz.js` | Logica pura: ogni azione (`inizia`, `via`, `rispondi`, `giudica`, `avanti`, `ricomincia`) riceve lo stato e restituisce il nuovo stato, o `null` se non è permessa. Niente DOM né Firebase. |
| `sync.js` | Unico punto che parla con Firebase: stato condiviso, presenza degli spettatori, controllo della configurazione. |
| `app.js` | Interfaccia: ruoli, schermate, eventi. `render()` è l'unico punto che disegna la pagina, per entrambi i ruoli, a partire dallo stato ricevuto dal database. |
| `asset/` | Immagini: la foto in cima, gli sticker del carosello (`asset/sticker/`), le facce e gli screenshot delle domande. |
| `coriandoli.js`, `sfondo.js` | Effetti grafici: coriandoli su canvas, carosello di sticker sullo sfondo. |
| `suoni.js` | Soundboard degli spettatori: suoni sintetizzati con la Web Audio API (`SINTESI`) o file audio da `asset/suoni/`. Suonano subito sul telefono di chi preme e, tramite `quiz/suono`, su tutti gli altri. |
| `firebase-config.js` | Configurazione del progetto Firebase. Non è segreta e **deve** restare nel repository, altrimenti il sito pubblicato non si collega. |
| `database.rules.json` | Regole del Realtime Database. Si pubblicano a mano dalla console Firebase: non vengono applicate dal deploy. |

## Flusso dei dati

- La festeggiata non modifica mai il DOM direttamente. `esegui(azione)` calcola il nuovo stato con `quiz.js` e lo scrive su `quiz/stato`; lo ridisegna `onValue`, come per gli spettatori.
- Gli spettatori non scrivono mai lo stato del quiz. Scrivono solo `quiz/suono` (`{ indice, id }`: l'ultimo suono premuto, posizione in `SOUNDBOARD`) e si registrano in `quiz/spettatori/{id}` con `onDisconnect().remove()`, così la festeggiata vede quanti sono.
- `quiz/muto` (booleano) lo scrive solo la festeggiata: finché è `true` il soundboard tace su tutti i telefoni. "Ricomincia" non lo tocca.
- Il ruolo sta in `data-ruolo` sul `<body>` (e in `sessionStorage`, per sopravvivere ai ricaricamenti). La visibilità legata al ruolo la gestisce il CSS: marca gli elementi con `solo-festeggiata`, `solo-spettatore` o `solo-dentro` invece di mostrarli e nasconderli da JS. "Esci" cancella il ruolo e smette di ascoltare il database, ma non tocca mai il quiz.

## Parti e domande

Il quiz è diviso in parti (`PARTI` in `domande.js`); quelle senza domande vengono saltate. Prima di ogni parte c'è la fase `intro`, da cui la festeggiata parte con "Via!". Il punteggio è unico su tutto il quiz.

Il tipo di domanda si deduce dalla forma, non da un campo:
- **a scelta multipla**: ha `risposte` e `corretta` → la festeggiata tocca una risposta (`rispondi`);
- **a voce**: ha `risposta` (testo) e di solito `immagine` → la festeggiata risponde ad alta voce e preme ✅/❌ (`giudica`). `dettaglio` facoltativo: un'altra immagine, o `{ x, y, zoom }` per ingrandire `immagine`; dopo la risposta si mostra l'immagine intera.

Prima che la festeggiata risponda, gli spettatori possono aprire il menu "Sbircia la risposta" (`#sbircia`); dopo, la risposta compare a tutti.

Durante le domande gli spettatori possono sfogliare tutto il quiz: la posizione sta solo in `vista` (`app.js`), mai nel database. `diretta` è lo stato del database, `stato` quello disegnato.

Forma di `quiz/stato`:

```js
{ fase: "attesa" | "intro" | "domanda" | "finale", parte, indice, punteggio, rispostaScelta?, indovinato?, aggiornato }
```

**Se cambi questa forma, aggiorna anche `database.rules.json`** (rifiuta i campi sconosciuti) e ricorda all'utente di ripubblicare le regole nella console.

## Provare

```bash
python3 -m http.server 8000   # poi http://localhost:8000, in due finestre: festeggiata + spettatore
```

Il sito va aperto da un server: con `file://` i moduli ES non si caricano. Per i test automatici senza toccare il database vero, si può sostituire Firebase con un modulo finto in memoria usando un `<script type="importmap">` che rimappa i due URL `gstatic.com`. `quiz.js` si può testare direttamente con Node. I suoni si verificano renderizzandoli con un `OfflineAudioContext` (picco sotto 1, niente silenzio).

Non scrivere sul database reale per fare prove: è lo stesso usato alla festa.

## Sicurezza

Il codice segreto si controlla nel browser e si legge nel sorgente: è una scelta voluta per una festa tra amici. Non spostare la configurazione Firebase fuori dal repository per "nasconderla", perché non serve. Quello che protegge il database sono le regole.

## Deploy

GitHub Pages con "Deploy from a branch" dal branch `master`, cartella `/ (root)`. Ogni push su `master` pubblica il sito dopo 1–2 minuti. `.github/workflows/pubblica.yml` serve solo a richiedere a mano una nuova pubblicazione.
