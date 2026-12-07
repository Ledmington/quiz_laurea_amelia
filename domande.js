// Contenuti del quiz: è l'unico file da modificare.

export const TITOLO = "Il Grande Quiz della Dottoressa Albertini";

export const NOME = "Amelia";

// Codice segreto per entrare come festeggiata (dallo solo ad Amelia!)
export const CODICE_FESTEGGIATA = "1234";

// Frase mostrata alla fine in base alla percentuale di risposte giuste
// (minimo: 1 = tutte giuste, 0.7 = almeno il 70%, …)
export const FRASI_PUNTEGGIO = [
  { minimo: 1, frase: "Punteggio pieno: 110 e lode anche qui! 🏆" },
  { minimo: 0.7, frase: "Ottimo lavoro, Dottoressa! 🌟" },
  { minimo: 0.4, frase: "Promossa! Ma niente lode stavolta 😜" },
  { minimo: 0, frase: "Per fortuna la laurea l'hai già presa! 😂" },
];

// Immagini che scorrono sullo sfondo: mettile nella cartella asset/ e aggiungile qui
export const STICKER = [
  "asset/sticker1.png", "asset/sticker2.png", "asset/sticker3.png",
  "asset/sticker4.png", "asset/sticker5.png", "asset/sticker6.png",
  "asset/sticker7.png", "asset/sticker8.png", "asset/sticker9.png",
];

// Messaggio di auguri mostrato alla fine (puoi andare a capo liberamente)
export const MESSAGGIO_FINALE = `Congratulazioni Dottoressa! 🎓

Tutti quegli esami, quelle notti sui libri e quei caffè
hanno finalmente dato i loro frutti.

Siamo fierissimi di te. Ora si festeggia! 🥂`;

// Il quiz è diviso in parti. Ognuna ha un titolo, una descrizione mostrata prima di
// cominciare e le sue domande. Le parti senza domande vengono saltate.
//
// Ci sono due tipi di domanda:
//
// A SCELTA MULTIPLA (Amelia tocca la risposta):
//   testo     → la domanda
//   risposte  → l'elenco delle risposte possibili (2, 3, 4… quante vuoi)
//   corretta  → la posizione della risposta giusta, CONTANDO DA 0
//               (0 = prima risposta, 1 = seconda, 2 = terza, …)
//   commento  → frase mostrata dopo la risposta (facoltativo)
//
// A VOCE (Amelia risponde ad alta voce, poi sul suo telefono preme ✅ o ❌):
//   immagine  → la foto da mostrare (mettila nella cartella asset/)
//   risposta  → la risposta giusta, mostrata a tutti dopo
//   dettaglio → facoltativo: cosa mostrare PRIMA della risposta, al posto dell'immagine intera.
//               Può essere un'altra immagine ("asset/film/titanic-dettaglio.jpg")
//               oppure uno zoom sull'immagine: { x: 30, y: 60, zoom: 4 }
//               (x e y = punto da ingrandire, in percentuale da sinistra e dall'alto)
//   testo     → facoltativo: se manca si usa la `domanda` della parte
//   commento  → facoltativo
//
// Per aggiungere una domanda copia un blocco { ... }, incollalo
// e ricordati la virgola tra un blocco e l'altro.
export const PARTI = [
  {
    titolo: "Il percorso di studi",
    descrizione: "Domande a scelta multipla: tocca la risposta giusta!",
    domande: [
      {
        testo: "Quanti caffè sono serviti, in totale, per arrivare a questa laurea?",
        risposte: ["Una cinquantina", "Qualche centinaio", "Abbastanza da far salire le azioni di una torrefazione", "Non bevo caffè (bugia)"],
        corretta: 2,
        commento: "Il bar dell'università ti dedicherà una targa. ☕",
      },
      {
        testo: "Qual è la frase pronunciata più spesso durante la sessione d'esami?",
        risposte: ["\"Domani inizio a studiare sul serio\"", "\"Ho tutto sotto controllo\"", "\"Ma questo era nel programma?!\"", "Tutte le precedenti"],
        corretta: 3,
        commento: "Un grande classico, valido in tutte le università del mondo.",
      },
      {
        testo: "Cosa fa un vero studente quando mancano 3 giorni all'esame?",
        risposte: ["Ripassa con calma", "Riordina la scrivania, l'armadio e la cantina", "Scopre che il libro ha altri 6 capitoli"],
        corretta: 1,
        commento: "La procrastinazione produttiva è un'arte. 🧹",
      },
      {
        testo: "Il giorno della discussione, quanti minuti prima dell'inizio è salita l'ansia massima?",
        risposte: ["5 minuti", "30 minuti", "3 mesi", "Quale ansia? Sono una roccia"],
        corretta: 2,
        commento: "Ma alla fine è andata alla grande! 💪",
      },
      {
        testo: "Qual è il vero motivo per cui si fa la tesi?",
        risposte: ["Per amore della conoscenza", "Per la festa di laurea", "Per la corona d'alloro", "Per smettere di sentirsi chiedere \"quando ti laurei?\""],
        corretta: 3,
        commento: "Da oggi la domanda diventa: \"e adesso cosa fai?\" 😅",
      },
      {
        testo: "Cosa succede ora che sei Dottoressa?",
        risposte: ["Tutti dovranno chiamarti \"Dottoressa\"", "Niente più esami… per ora", "Si festeggia fino a domani", "Tutte vere!"],
        corretta: 3,
        commento: "E nessuno può dire il contrario. 🎉",
      },

      // --- Domande stupide di test (cancellale quando hai quelle vere) ---
      {
        testo: "Quanto fa 2 + 2?",
        risposte: ["3", "4", "22", "Dipende dal professore"],
        corretta: 1,
        commento: "Le basi della laurea ci sono. 🧮",
      },
      {
        testo: "Di che colore era il cavallo bianco di Napoleone?",
        risposte: ["Marrone", "Nero", "Bianco", "Pezzato"],
        corretta: 2,
        commento: "La domanda conteneva un piccolo indizio… 🐴",
      },
      {
        testo: "Quante zampe ha una papera?",
        risposte: ["2", "4", "Nessuna, vola sempre", "Dipende da quanto è arrabbiata"],
        corretta: 0,
        commento: "Fonte: lo specchio. 🦆",
      },
      {
        testo: "Se un treno parte da Bologna alle 10:00, a che ora arriva?",
        risposte: ["Alle 11:00", "Alle 12:30", "Con 40 minuti di ritardo", "Il treno è stato soppresso"],
        corretta: 2,
        commento: "Statisticamente la risposta più probabile. 🚆",
      },
      {
        testo: "Quale di questi NON è un formaggio?",
        risposte: ["Parmigiano", "Gorgonzola", "Mozzarella", "Tesi di laurea"],
        corretta: 3,
        commento: "Anche se entrambi richiedono anni di stagionatura. 🧀",
      },
    ],
  },
  {
    titolo: "Chi è?",
    descrizione: "Guarda la faccia e di' il nome ad alta voce!",
    domanda: "Come si chiama?",
    domande: [
      // --- Domanda di test (cancellala quando hai quelle vere) ---
      {
        immagine: "asset/sticker3.png",
        risposta: "Amelia!",
        commento: "Questa era facile. 😏",
      },
    ],
  },
  {
    titolo: "Che film è?",
    descrizione: "Guarda il dettaglio e indovina il film!",
    domanda: "Da che film viene questo dettaglio?",
    domande: [
      // --- Domanda di test (cancellala quando hai quelle vere) ---
      {
        immagine: "asset/amelia.png",
        dettaglio: { x: 55, y: 22, zoom: 4 },
        risposta: "Non è un film: è Amelia, la strega che ammalia! 🧙‍♀️",
      },
    ],
  },
];
