const COLORI = ["#d4a537", "#f3e1a8", "#8b1a1a", "#ffffff", "#2e8b57", "#e74c3c"];
const NUMERO = 180;
const DURATA_MS = 6000;
const CODA_MS = 2000; // negli ultimi istanti i pezzi smettono di ricadere dall'alto

const casuale = (min, max) => min + Math.random() * (max - min);

function nuovoPezzo(larghezza, altezza) {
  return {
    x: casuale(0, larghezza),
    y: casuale(-altezza, 0) - 20,
    w: casuale(6, 12),
    h: casuale(8, 16),
    vx: casuale(-1.5, 1.5),
    vy: casuale(2, 5),
    rot: casuale(0, Math.PI),
    vr: casuale(-0.2, 0.2),
    colore: COLORI[Math.floor(Math.random() * COLORI.length)],
  };
}

export function lanciaCoriandoli(canvas) {
  const ctx = canvas.getContext("2d");
  const { innerWidth: L, innerHeight: A, devicePixelRatio: dpr = 1 } = window;
  canvas.width = L * dpr;
  canvas.height = A * dpr;
  ctx.scale(dpr, dpr);

  const pezzi = Array.from({ length: NUMERO }, () => nuovoPezzo(L, A));
  const fine = performance.now() + DURATA_MS;

  function frame(t) {
    ctx.clearRect(0, 0, L, A);
    if (t >= fine) return;
    for (const p of pezzi) {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > A + 20 && t < fine - CODA_MS) p.y = -20;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.colore;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
