// musik.js - Canon karya Pachelbel (domain publik) dimainkan sebagai kotak musik, tanpa file audio.
// Jika config.musik berisi file mp3, file itu yang diputar.
const N = (s) => { const m = /^([A-G])(#?)(\d)$/.exec(s); return 440 * 2 ** (({ C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0)) / 12 + (+m[3] - 4)); };
const BAS = [['D3', 'A3', 'F#4'], ['A2', 'E3', 'C#4'], ['B2', 'F#3', 'D4'], ['F#2', 'C#3', 'A3'], ['G2', 'D3', 'B3'], ['D2', 'A2', 'F#3'], ['G2', 'D3', 'B3'], ['A2', 'E3', 'C#4']];
const LAGU = [
  'F#5 - E5 - D5 - C#5 - B4 - A4 - B4 - C#5 -', 'D5 - C#5 - B4 - A4 - G4 - F#4 - G4 - E4 -',
  'D4 F#4 A4 G4 F#4 D4 F#4 E4 D4 B3 D4 A4 G4 B4 A4 G4', 'F#4 D4 E4 C#5 D5 F#5 A5 A4 B4 G4 A4 F#4 D4 D5 D5 C#5',
].map((b) => b.split(' '));
export function buatMusik(file) {
  let ctx, keluar, detak, langkah = 0, waktu = 0, nyala = false, audio;
  const nada = (f, t, v, d) => { for (const [k, a, dd] of [[1, 1, 1], [2, 0.22, 0.6], [4.02, 0.1, 0.25]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d * dd); o.connect(g).connect(keluar); o.start(t); o.stop(t + d * dd + 0.05); } };
  const isi = () => { const L = 0.34; while (waktu < ctx.currentTime + 0.6) { const bar = Math.floor(langkah / 16) % LAGU.length, i = langkah % 16, ak = BAS[(i >> 1) % 8]; if (i % 2 === 0) { nada(N(ak[0]), waktu, 0.09, 1.9); nada(N(ak[1]), waktu + L * 0.5, 0.04, 1.2); } else nada(N(ak[2]), waktu, 0.045, 1.2); const n = LAGU[bar][i]; if (n !== '-') nada(N(n) * 2, waktu, 0.085, 1.7); waktu += L; langkah++; } };
  return {
    get nyala() { return nyala; },
    async mulai() {
      if (nyala) return; nyala = true;
      if (file) { audio ||= Object.assign(new Audio(file), { loop: true, volume: 0.6 }); try { await audio.play(); } catch { nyala = false; } return; }
      ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!keluar) { keluar = ctx.createGain(); keluar.gain.value = 0.75; keluar.connect(ctx.destination); }
      await ctx.resume(); if (!nyala) return; waktu = Math.max(waktu, ctx.currentTime + 0.08); detak = setInterval(isi, 200); isi();
    },
    henti() { nyala = false; clearInterval(detak); audio?.pause(); ctx?.suspend(); },
  };
}
