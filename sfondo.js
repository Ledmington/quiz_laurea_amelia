const ALTEZZA_RIGA = 150;
const LARGHEZZA_STICKER = 130;
const SECONDI_PER_STICKER = 4;

const ruota = (lista, n) => [...lista.slice(n), ...lista.slice(0, n)];

function riga(immagini, indice) {
  const r = document.createElement("div");
  r.className = "sfondo-riga";

  // Ogni riga parte da uno sticker diverso, e la sequenza si ripete finché supera
  // la larghezza dello schermo: così, duplicata, scorre senza stacchi.
  const sequenza = ruota(immagini, (indice * 4) % immagini.length);
  const ripetizioni = Math.max(1, Math.ceil(innerWidth / (sequenza.length * LARGHEZZA_STICKER)));
  const giro = Array.from({ length: ripetizioni }, () => sequenza).flat();

  const binario = document.createElement("div");
  binario.className = "sfondo-binario";
  binario.style.animationDuration = `${giro.length * SECONDI_PER_STICKER}s`;
  binario.style.animationDirection = indice % 2 ? "reverse" : "normal";

  [...giro, ...giro].forEach((src, i) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.style.setProperty("--rotazione", `${((i * 37) % 21) - 10}deg`);
    binario.appendChild(img);
  });

  r.appendChild(binario);
  return r;
}

export function creaSfondo(contenitore, immagini) {
  if (!immagini.length) return;
  const righe = Math.ceil(innerHeight / ALTEZZA_RIGA) + 1;
  contenitore.replaceChildren(...Array.from({ length: righe }, (_, i) => riga(immagini, i)));
}
