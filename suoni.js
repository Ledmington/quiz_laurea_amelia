// Suoni sintetizzati con la Web Audio API: nessun file da scaricare.
// Ogni sintesi riceve il contesto audio, l'istante di partenza e il nodo di uscita.

const caso = (min, max) => min + Math.random() * (max - min);

function rumore(c, durata, marrone = false) {
  const lunghezza = Math.ceil(c.sampleRate * durata);
  const buffer = c.createBuffer(1, lunghezza, c.sampleRate);
  const dati = buffer.getChannelData(0);
  let ultimo = 0;
  for (let i = 0; i < lunghezza; i++) {
    const bianco = Math.random() * 2 - 1;
    ultimo = (ultimo + 0.02 * bianco) / 1.02;
    dati[i] = marrone ? ultimo * 3.5 : bianco;
  }
  const sorgente = c.createBufferSource();
  sorgente.buffer = buffer;
  return sorgente;
}

function inviluppo(c, t, attacco, durata, picco = 1) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(picco, t + attacco);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  return g;
}

function filtro(c, tipo, frequenza, q = 1) {
  const f = c.createBiquadFilter();
  f.type = tipo;
  f.frequency.value = frequenza;
  f.Q.value = q;
  return f;
}

function distorsione(c, quantita) {
  const ws = c.createWaveShaper();
  const curva = new Float32Array(1024);
  for (let i = 0; i < curva.length; i++) curva[i] = Math.tanh(quantita * ((i / 1023) * 2 - 1));
  ws.curve = curva;
  return ws;
}

function oscillatore(c, tipo, frequenza) {
  const o = c.createOscillator();
  o.type = tipo;
  o.frequency.value = frequenza;
  return o;
}

const suona = (nodi, t, durata) => nodi.forEach((n) => { n.start(t); n.stop(t + durata); });

// Una nota "tremolante": sega con ampiezza modulata a scatti, base di peto e rutto.
function vibrazione(c, t, uscita, { f0, f1, durata, colpi0, colpi1, taglio, q, picco, rumoreG }) {
  const osc = oscillatore(c, "sawtooth", f0);
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.linearRampToValueAtTime(f1, t + durata);

  const lfo = oscillatore(c, "square", colpi0);
  lfo.frequency.setValueAtTime(colpi0, t);
  lfo.frequency.linearRampToValueAtTime(colpi1, t + durata);
  const profondita = c.createGain();
  profondita.gain.value = 0.5;
  const am = c.createGain();
  am.gain.value = 0.5;
  lfo.connect(profondita).connect(am.gain);

  const f = filtro(c, "lowpass", taglio, q);
  const env = inviluppo(c, t, 0.03, durata, picco);
  osc.connect(am).connect(f).connect(env).connect(uscita);

  const r = rumore(c, durata, true);
  const g = c.createGain();
  g.gain.value = rumoreG;
  r.connect(g).connect(am);

  suona([osc, lfo, r], t, durata);
  return f;
}

export const SINTESI = {
  peto(c, t, uscita) {
    const durata = caso(0.5, 1.1);
    const f0 = caso(70, 110);
    vibrazione(c, t, uscita, {
      f0, f1: f0 * caso(0.55, 0.8), durata,
      colpi0: caso(18, 30), colpi1: caso(8, 14),
      taglio: caso(350, 600), q: 6, picco: 1.8, rumoreG: 0.5,
    });
  },

  rutto(c, t, uscita) {
    const durata = caso(0.6, 1.0);
    const f = vibrazione(c, t, uscita, {
      f0: caso(65, 85), f1: caso(50, 60), durata,
      colpi0: caso(35, 45), colpi1: caso(25, 32),
      taglio: 300, q: 8, picco: 1, rumoreG: 0.3,
    });
    f.frequency.setValueAtTime(300, t);
    f.frequency.linearRampToValueAtTime(750, t + durata * 0.3);
    f.frequency.linearRampToValueAtTime(380, t + durata);
  },

  campanello(c, t, uscita) {
    const base = 1320;
    [[1, 1.8, 0.5], [2.4, 1.2, 0.25], [3.9, 0.8, 0.15], [5.4, 0.5, 0.08], [6.8, 0.35, 0.05]]
      .forEach(([multiplo, durata, picco]) => {
        const o = oscillatore(c, "sine", base * multiplo);
        o.connect(inviluppo(c, t, 0.002, durata, picco)).connect(uscita);
        suona([o], t, durata);
      });
  },

  corvo(c, t, uscita) {
    for (let k = 0; k < 3; k++) {
      const tt = t + k * 0.38;
      const durata = 0.28;
      const banda = filtro(c, "bandpass", 1100, 1.5);
      const env = inviluppo(c, tt, 0.02, durata, 0.7);
      banda.connect(env).connect(uscita);
      const dist = distorsione(c, 8);
      dist.connect(banda);
      for (const [tipo, scarto] of [["sawtooth", 1], ["square", 1.02]]) {
        const o = oscillatore(c, tipo, 620 * scarto);
        o.frequency.setValueAtTime(620 * scarto, tt);
        o.frequency.exponentialRampToValueAtTime(420 * scarto, tt + durata);
        o.connect(dist);
        suona([o], tt, durata);
      }
      const r = rumore(c, durata);
      const g = c.createGain();
      g.gain.value = 0.3;
      r.connect(g).connect(banda);
      suona([r], tt, durata);
    }
  },

  trombetta(c, t, uscita) {
    for (const [inizio, durata] of [[0, 0.13], [0.2, 0.13], [0.4, 0.8]]) {
      const tt = t + inizio;
      const env = inviluppo(c, tt, 0.01, durata, 0.5);
      const f = filtro(c, "lowpass", 3200, 1);
      const dist = distorsione(c, 3);
      dist.connect(f).connect(env).connect(uscita);
      for (const nota of [440, 443, 554, 659]) {
        const o = oscillatore(c, "sawtooth", nota);
        o.frequency.setValueAtTime(nota * 0.85, tt);
        o.frequency.exponentialRampToValueAtTime(nota, tt + 0.05);
        o.connect(dist);
        suona([o], tt, durata);
      }
    }
  },

  tromboneTriste(c, t, uscita) {
    const note = [[293.66, 0.45], [277.18, 0.45], [261.63, 0.45], [246.94, 1.4]];
    let tt = t;
    note.forEach(([nota, durata], i) => {
      const o = oscillatore(c, "sawtooth", nota);
      const f = filtro(c, "lowpass", 400, 4);
      f.frequency.setValueAtTime(400, tt);
      f.frequency.linearRampToValueAtTime(1400, tt + 0.12);
      f.frequency.linearRampToValueAtTime(600, tt + durata);
      o.connect(f).connect(inviluppo(c, tt, 0.04, durata, 0.6)).connect(uscita);
      if (i === note.length - 1) {
        const lfo = oscillatore(c, "sine", 6);
        const profondita = c.createGain();
        profondita.gain.value = 7;
        lfo.connect(profondita).connect(o.frequency);
        suona([lfo], tt, durata);
      }
      suona([o], tt, durata);
      tt += durata + 0.05;
    });
  },

  badumTss(c, t, uscita) {
    for (const [inizio, da, a] of [[0, 200, 90], [0.18, 140, 65]]) {
      const tt = t + inizio;
      const o = oscillatore(c, "sine", da);
      o.frequency.setValueAtTime(da, tt);
      o.frequency.exponentialRampToValueAtTime(a, tt + 0.25);
      o.connect(inviluppo(c, tt, 0.003, 0.3, 0.9)).connect(uscita);
      suona([o], tt, 0.3);
    }
    const tt = t + 0.42;
    const r = rumore(c, 1.1);
    r.connect(filtro(c, "highpass", 6000, 0.7)).connect(inviluppo(c, tt, 0.004, 1.1, 0.5)).connect(uscita);
    suona([r], tt, 1.1);
  },

  vineBoom(c, t, uscita) {
    const dist = distorsione(c, 4);
    dist.connect(inviluppo(c, t, 0.005, 1.6, 1)).connect(uscita);
    for (const [tipo, da, a] of [["sine", 150, 45], ["triangle", 80, 40]]) {
      const o = oscillatore(c, tipo, da);
      o.frequency.setValueAtTime(da, t);
      o.frequency.exponentialRampToValueAtTime(a, t + 0.4);
      o.connect(dist);
      suona([o], t, 1.6);
    }
    const r = rumore(c, 0.15);
    r.connect(filtro(c, "lowpass", 300)).connect(inviluppo(c, t, 0.002, 0.15, 0.8)).connect(uscita);
    suona([r], t, 0.15);
  },

  applausi(c, t, uscita) {
    const durata = 2.5;
    const lunghezza = Math.ceil(c.sampleRate * durata);
    const buffer = c.createBuffer(1, lunghezza, c.sampleRate);
    const dati = buffer.getChannelData(0);
    const lunghezzaColpo = Math.ceil(c.sampleRate * 0.03);
    for (let k = 0; k < 160; k++) {
      const inizio = Math.floor(Math.random() * (lunghezza - lunghezzaColpo));
      const volume = caso(0.2, 0.6);
      for (let i = 0; i < lunghezzaColpo; i++) {
        dati[inizio + i] += (Math.random() * 2 - 1) * volume * Math.exp(-i / (lunghezzaColpo / 5));
      }
    }
    const sorgente = c.createBufferSource();
    sorgente.buffer = buffer;
    const volume = c.createGain();
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(2.5, t + 0.25);
    volume.gain.setValueAtTime(2.5, t + durata - 0.7);
    volume.gain.linearRampToValueAtTime(0, t + durata);
    sorgente.connect(filtro(c, "bandpass", 2000, 0.7)).connect(volume).connect(uscita);
    suona([sorgente], t, durata);
  },
};

let contesto = null;
let uscita = null;

// L'audio si può avviare solo dopo un tocco dell'utente: va chiamata a ogni tocco, perché
// il telefono può sospenderlo di nuovo (es. schermo bloccato).
export function preparaAudio() {
  if (!contesto) {
    // Su iPhone fa suonare anche con l'interruttore del silenzioso attivo.
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    contesto = new (window.AudioContext || window.webkitAudioContext)();
    uscita = contesto.createGain();
    uscita.gain.value = 0.9;
    uscita.connect(contesto.createDynamicsCompressor()).connect(contesto.destination);
  }
  if (contesto.state !== "running") contesto.resume();
  return contesto;
}

// I file audio si scaricano subito e si decodificano al primo tocco: così suonano senza ritardo
// e passano dallo stesso compressore dei suoni sintetizzati.
const scaricati = new Map();
const decodificati = new Map();

export function precarica(voci) {
  for (const { file } of voci) {
    if (file && !scaricati.has(file)) {
      scaricati.set(file, fetch(file).then((r) => {
        if (!r.ok) throw new Error(`${file}: ${r.status}`);
        return r.arrayBuffer();
      }));
    }
  }
}

async function suonaFile(file) {
  const c = preparaAudio();
  if (!decodificati.has(file)) {
    precarica([{ file }]);
    decodificati.set(file, scaricati.get(file).then((dati) => c.decodeAudioData(dati)));
  }
  const sorgente = c.createBufferSource();
  try {
    sorgente.buffer = await decodificati.get(file);
  } catch (e) {
    scaricati.delete(file);
    decodificati.delete(file);
    throw e;
  }
  sorgente.connect(uscita);
  sorgente.start();
}

// Per i suoni degli altri: ad audio bloccato si scartano, o partirebbero tutti insieme al primo tocco.
export function riproduciRemoto(voce) {
  if (voce && contesto?.state === "running") riproduci(voce);
}

export function riproduci(voce) {
  if (voce.file) {
    suonaFile(voce.file).catch((e) => console.error(e));
    return;
  }
  const sintesi = SINTESI[voce.suono];
  if (!sintesi) return console.error(`Suono sconosciuto: ${voce.suono}`);
  const c = preparaAudio();
  sintesi(c, c.currentTime + 0.01, uscita);
}
