// Contenuti del quiz: è l'unico file da modificare.

export const TITOLO = "Il Grande Quiz della Dottoressa Albertini";

export const NOME = "Amelia";

// Codice segreto per entrare come festeggiata (dallo solo ad Amelia!)
export const CODICE_FESTEGGIATA = "110litri";

// Frase mostrata alla fine in base alla percentuale di risposte giuste
// (minimo: 1 = tutte giuste, 0.7 = almeno il 70%, …)
export const FRASI_PUNTEGGIO = [
  { minimo: 1, frase: "Punteggio pieno: 110 e lode anche qui! 🏆" },
  { minimo: 0.7, frase: "Ottimo lavoro, Dottoressa! 🌟" },
  { minimo: 0.4, frase: "Promossa! Ma niente lode stavolta 😜" },
  { minimo: 0, frase: "Per fortuna la laurea l'hai già presa! 😂" },
];

// Immagini che scorrono sullo sfondo: mettile nella cartella asset/sticker/ e aggiungile qui
export const STICKER = [
  "asset/sticker/sticker1.png", "asset/sticker/sticker2.png", "asset/sticker/sticker3.png",
  "asset/sticker/sticker4.png", "asset/sticker/sticker5.png", "asset/sticker/sticker6.png",
  "asset/sticker/sticker7.png", "asset/sticker/sticker8.png", "asset/sticker/sticker9.png",
];

// Soundboard in fondo allo schermo degli spettatori: il suono parte su tutti i telefoni, anche su quello di Amelia.
// I suoni già pronti sono: peto, rutto, campanello, trombetta, tromboneTriste,
// badumTss, vineBoom, applausi.
// Puoi aggiungere i tuoi file audio (mp3) mettendoli nella cartella asset/suoni/, così:
//   { emoji: "🐱", nome: "Miao", file: "asset/suoni/miao.mp3" },
export const SOUNDBOARD = [
  { emoji: "💨", nome: "Peto", file: "asset/suoni/fart.mp3" },
  { emoji: "🛎️", nome: "Ding", file: "asset/suoni/ding.mp3" },
  { emoji: "🤢", nome: "Rutto", file: "asset/suoni/burp.mp3" },
  { emoji: "📯", nome: "Trombetta", file: "asset/suoni/sad_trumpet.mp3" },
  { emoji: "🥁", nome: "Ba-dum-tss", file: "asset/suoni/ba_dum_tss.mp3" },
  { emoji: "💥", nome: "Vine boom", file: "asset/suoni/vine-boom.mp3" },
  { emoji: "😐", nome: "Bruh", file: "asset/suoni/bruh.mp3" },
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
    titolo: "Le domande degli amici",
    descrizione: "Rispondi ad alta voce, poi premi ✅ se hai indovinato o ❌ se hai sbagliato. Niente bugie!",
    domande: [
      {
        testo: "Chi ha inventato il nome Mangoh? E da cosa viene?",
        risposta: "La Dani! All'uscita ragazze dalla Gaia a Bologna, quella sera aveva voglia di mango 🥭",
      },
      {
        testo: "Qual era l'altro soprannome della Dani?",
        risposta: "Susy Boca de Fuego 🔥",
      },
      {
        testo: "Qual è la differenza tra un'interfaccia e una classe astratta in Java?",
        risposta: "Nessuno lo sa! 🤷",
      },
      {
        testo: "Cosa è tecnica per Viroli?",
        risposta: "L'eccellenza!",
      },
      {
        testo: "Quale animale è stato investito da Frank?",
        risposta: "Una lepre 🐇",
      },
      {
        testo: "Nome e cognome di Totti?",
        risposta: "Francesco Totti ⚽",
      },
      {
        testo: "Quanti e quali soprannomi ufficiali ha Emanuele Lamagna?",
        risposta: "Due: Pedoni e Rubba", // da verificare
      },
      {
        testo: "Cosa fa chi si loda?",
        risposta: "S'imbroda!",
      },
      {
        testo: "Qual è la differenza tra un inner join e un outer join?",
        risposta: "L'inner join tiene solo le righe che hanno corrispondenza in entrambe le tabelle; l'outer join tiene anche quelle senza corrispondenza, riempiendo il resto con NULL.",
      },
      {
        testo: "Chi faceva parte del gruppo dei grattini?",
        risposta: "Pippo, Rubba, Davide e Luca",
      },
      {
        testo: "Chi ha inventato il soprannome Capitan Malloc?",
        risposta: "Amelia!", // da verificare
      },
      {
        testo: "Qual è il nome proprio del tipo di Spizzichino?",
        risposta: "Nessuno lo sa! 🤷",
      },
      {
        testo: "Una volta Malloc ti stava accompagnando a casa e siete finiti in un posto un po' particolare. Quale?",
        risposta: "Il cimitero di Rimini 🪦",
      },
      {
        testo: "Indovina la canzone da questo frame del videoclip!",
        immagine: "asset/domande/canzone-run-it.png",
        risposta: "Run It",
      },
      {
        testo: "Indovina la canzone da questo frame del videoclip!",
        immagine: "asset/domande/canzone-divine.png",
        risposta: "Divine",
      },
      {
        testo: "Come si chiamano questi pokémon?",
        immagine: "asset/domande/pokemon-brionne.png",
        risposta: "Brionne, Primarina e Popplio",
      },
      {
        testo: "Come si chiama questo pokémon?",
        immagine: "asset/domande/pokemon-maractus.png",
        risposta: "Maractus 🌵",
      },
    ],
  },
  {
    titolo: "Di chi è il soprannome?",
    descrizione: "Guarda la faccia e di' il soprannome ad alta voce!",
    domanda: "Qual è il suo soprannome?",
    domande: [
      // Per ora si mostra solo il soprannome. Nome e cognome sono nei commenti a fine riga:
      // per mostrarli di nuovo, rimettili nella risposta, es. "Pompea (Angelo Parrinello)".
      { immagine: "asset/facce/pompea.png", risposta: "Pompea" }, // Angelo Parrinello
      { immagine: "asset/facce/otto.png", risposta: "Otto" }, // Marco Natali
      { immagine: "asset/facce/nuotolo.png", risposta: "Nuotolo" }, // Gianluca Pasolini
      { immagine: "asset/facce/uomo-domanda.png", risposta: "L'uomo domanda" }, // Andrea Bianchi
      { immagine: "asset/facce/johnny.png", risposta: "Johnny" }, // Lorenzo Massone
      { immagine: "asset/facce/gibuti.png", risposta: "Gibuti" }, // Davide Carità
      { immagine: "asset/facce/computer.png", risposta: "Computer" }, // Brigo
      { immagine: "asset/facce/fedez.png", risposta: "Fedez" }, // Thomas Baldi
      { immagine: "asset/facce/cinese.png", risposta: "Il cinese" }, // Andrea Giulianelli
      { immagine: "asset/facce/uomo-gomma.png", risposta: "Uomo gomma" }, // Alex Baiardi
      { immagine: "asset/facce/biondo.png", risposta: "Gucci/Biondo" }, // Alex Giorgetti
    ],
  },
  {
    titolo: "Che film è?",
    descrizione: "I tuoi film preferiti: guarda l'immagine e indovina il film!",
    domanda: "Da che film viene questa immagine?",
    domande: [
      {
        immagine: "asset/film/howl.png",
        dettaglio: "asset/film/howl-dettaglio.png",
        risposta: "Il castello errante di Howl",
      },
      {
        immagine: "asset/film/shrek.png",
        dettaglio: "asset/film/shrek-dettaglio.png",
        risposta: "Shrek",
      },
      {
        immagine: "asset/film/follie-imperatore.png",
        dettaglio: "asset/film/follie-imperatore-dettaglio.png",
        risposta: "Le follie dell'imperatore 🦙",
      },
      {
        immagine: "asset/film/kiki.png",
        dettaglio: "asset/film/kiki-dettaglio.png",
        risposta: "Kiki - Consegne a domicilio 🧹",
      },
      {
        immagine: "asset/film/pianeta-tesoro.png",
        dettaglio: "asset/film/pianeta-tesoro-dettaglio.png",
        risposta: "Il pianeta del tesoro",
      },
      {
        immagine: "asset/film/sposa-cadavere.png",
        dettaglio: "asset/film/sposa-cadavere-dettaglio.png",
        risposta: "La sposa cadavere 💐",
      },
      {
        immagine: "asset/film/your-name.png",
        dettaglio: "asset/film/your-name-dettaglio.png",
        risposta: "Your Name",
      },
      {
        immagine: "asset/film/nightmare.png",
        dettaglio: "asset/film/nightmare-dettaglio.png",
        risposta: "Nightmare Before Christmas 🎃",
      },
    ],
  },
];
