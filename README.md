# 🎓 Quiz di Laurea per Amelia

## Far partire tutto

1. **Firebase**: su <https://console.firebase.google.com> crea un progetto, poi **Realtime Database → Crea database** (località `europe-west1`, modalità bloccata).
2. **Regole**: nella scheda **Regole** del database incolla il contenuto di `database.rules.json` e premi **Pubblica**.
3. **Configurazione**: dalla panoramica del progetto aggiungi un'app web (**`</>`**) e copia la configurazione in `firebase-config.js`. Deve esserci anche `databaseURL`, che trovi in cima alla pagina del database.
4. **Contenuti**: in `domande.js` modifica domande, codice segreto, auguri e sticker. Nel campo `corretta` la prima risposta è la numero 0.
5. **Prova in locale**: lancia `python3 -m http.server 8000` e apri <http://localhost:8000>.
6. **Pubblica**: fai il push su GitHub. Al primo push attiva **Settings → Pages → Deploy from a branch**, con branch `master` e cartella `/ (root)`. Il sito sarà su `https://<utente>.github.io/<repo>/`.

## Usarlo alla festa

- **Gli amici** aprono il link e scelgono **"Guardo e basta 👀"**: vedono tutto in diretta.
- **Amelia** sceglie **"Sono Amelia 🎓"**, inserisce il codice segreto e preme **Inizia il quiz!**
- **🔄 Ricomincia** (solo Amelia) riporta il quiz all'inizio per tutti.
- **🚪 Esci** torna alla scelta del ruolo, senza toccare il quiz.
