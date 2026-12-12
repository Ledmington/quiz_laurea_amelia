# 🎓 Quiz di Laurea per Amelia

## Far partire tutto

1. **Firebase**: su <https://console.firebase.google.com> crea un progetto, poi **Realtime Database → Crea database** (località `europe-west1`, modalità bloccata).
2. **Regole**: nella scheda **Regole** del database incolla il contenuto di `database.rules.json` e premi **Pubblica**.
3. **Configurazione**: dalla panoramica del progetto aggiungi un'app web (**`</>`**) e copia la configurazione in `firebase-config.js`. Deve esserci anche `databaseURL`, che trovi in cima alla pagina del database.
4. **Contenuti**: in `domande.js` modifica codice segreto, auguri, sticker e le domande delle tre parti (le istruzioni sono nel file). Metti le immagini nella cartella `asset/`.
5. **Prova in locale**: lancia `python3 -m http.server 8000` e apri <http://localhost:8000>.
6. **Pubblica**: fai il push su GitHub. Al primo push attiva **Settings → Pages → Deploy from a branch**, con branch `master` e cartella `/ (root)`. Il sito sarà su `https://<utente>.github.io/<repo>/`.

## Usarlo alla festa

- **Gli amici** aprono il link e scelgono **"Guardo e basta 👀"**: vedono tutto in diretta e hanno in fondo allo schermo un soundboard per fare casino: i suoni partono su tutti i telefoni, anche su quello di Amelia. Chi ricarica la pagina deve toccare lo schermo una volta per risentirli.
- **Amelia** sceglie **"Sono Amelia 🎓"**, inserisce il codice segreto e preme **Inizia il quiz!** Prima di ogni parte preme **Via!**
- Nelle parti 2 e 3 Amelia risponde **ad alta voce**, poi preme **✅ Indovinato** o **❌ Sbagliato** sul suo telefono: a quel punto tutti vedono la risposta giusta.
- **🔇 Silenzia tutti** (solo Amelia) zittisce il soundboard su tutti i telefoni, finché non lo ripreme.
- **🔄 Ricomincia** (solo Amelia) riporta il quiz all'inizio per tutti.
- **🚪 Esci** torna alla scelta del ruolo, senza toccare il quiz.
