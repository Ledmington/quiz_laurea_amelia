# 🎓 Quiz di Laurea per Amelia

Un sito quiz per festeggiare la laurea di Amelia.
Quando si apre il sito si sceglie un ruolo:

- **Sono Amelia 🎓**: si entra con un codice segreto e si risponde alle domande.
- **Guardo e basta 👀**: gli spettatori non possono toccare nulla e vedono **in diretta** dal loro telefono la domanda, la risposta che sceglie Amelia, il punteggio e il gran finale con i coriandoli.

La sincronizzazione tra i telefoni passa da Firebase Realtime Database, che è gratuito.

## File

| File | A cosa serve |
|---|---|
| `domande.js` | **Nome, domande, codice segreto, frasi finali e auguri: è il file da modificare** |
| `amelia.png` | La foto in cima alla pagina |
| `firebase-config.js` | Configurazione di Firebase, da incollare una volta sola |
| `database.rules.json` | Regole del database, da copiare nella console Firebase |
| `index.html`, `style.css` | Struttura e grafica della pagina |
| `app.js` | Interfaccia: ruoli, schermate, collegamento tra logica e database |
| `quiz.js` | Logica del quiz (rispondi, avanti, punteggio), senza grafica né database |
| `sync.js` | Sincronizzazione in diretta con Firebase |
| `coriandoli.js` | Animazione dei coriandoli |

## 1. Creare il database Firebase (5 minuti)

1. Vai su <https://console.firebase.google.com> e crea un nuovo progetto (Google Analytics non serve).
2. Nel menu a sinistra apri **Build → Realtime Database → Crea database**. Scegli una località (es. `europe-west1`) e avvia in **modalità bloccata**.
3. Apri la scheda **Regole**, sostituisci il contenuto con quello di `database.rules.json` e premi **Pubblica**.
4. Torna alla panoramica del progetto, premi l'icona **`</>`** (aggiungi app web), dai un nome qualsiasi e registra l'app. Firebase Hosting non serve.
5. Copia l'oggetto `firebaseConfig` che ti viene mostrato e incollalo al posto di quello in `firebase-config.js`. Controlla che ci sia anche la riga `databaseURL`: se manca, la trovi in cima alla pagina del Realtime Database.

## 2. Personalizzare il quiz

Apri `domande.js` e modifica:
- `TITOLO`
- `CODICE_FESTEGGIATA`: il codice che darai solo ad Amelia
- `MESSAGGIO_FINALE`: gli auguri
- `DOMANDE`: ogni domanda ha `testo`, `risposte`, `corretta` (la posizione della risposta giusta, **contando da 0**) e un `commento`

## 3. Provare in locale

```bash
python3 -m http.server 8000
```

Apri <http://localhost:8000> in due finestre: in una entra come Amelia, nell'altra come spettatore.
Il sito va aperto attraverso il server: facendo doppio clic su `index.html` non funziona.

## 4. Pubblicare su GitHub Pages

1. Crea un repository su GitHub e fai il push dei file.
2. Nel repository apri **Settings → Pages**, poi in *Source* scegli **Deploy from a branch**, il branch principale e la cartella `/ (root)`.
3. Dopo un minuto il sito è online su `https://<tuo-utente>.github.io/<nome-repo>/`: condividi quel link con gli amici.

## Durante la festa

- Gli spettatori aprono il link e scelgono "Guardo e basta 👀". Possono entrare anche a quiz iniziato e si allineano subito.
- Amelia entra con il codice e vede quanti amici la stanno guardando. Quando è pronta preme **Inizia il quiz!**
- Se una pagina viene ricaricata, si torna nello stesso ruolo e allo stesso punto del quiz.
- Alla fine Amelia può premere **Ricomincia** per ripartire da capo.

## Nota sulla sicurezza

Il codice segreto viene controllato direttamente nel browser, quindi chi va a leggere il sorgente della pagina lo può scoprire.
Per una festa tra amici va benissimo. Una protezione vera richiederebbe Firebase Authentication, che per questo uso è eccessiva.
