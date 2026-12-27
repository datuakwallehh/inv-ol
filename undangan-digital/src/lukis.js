// lukis.js - gambar daun, bunga, batu, air, dan cahaya. Semua digambar dengan kode, tanpa file gambar.
import * as THREE from 'three';
import { canvasTex, rng } from './engine/core.js';

const TAU = Math.PI * 2;
function daun(ctx, x, y, p, l, a, warna, tulang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(p * 0.4, -l, p, 0); ctx.quadraticCurveTo(p * 0.4, l, 0, 0); ctx.fill();
  if (tulang) { ctx.strokeStyle = tulang; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p * 0.9, 0); ctx.stroke(); }
  ctx.restore();
}
// Rumpun daun berwarna netral terang; warna akhirnya dari instanceColor.
export function rumpunDaun(biji = 1) {
  return canvasTex(256, 256, (ctx) => {
    const r = rng(biji);
    for (let lapis = 0; lapis < 3; lapis++) {
      const n = [44, 40, 30][lapis], L = [92, 82, 66][lapis];
      for (let i = 0; i < n; i++) {
        const a = r() * TAU, d = Math.sqrt(r()) * L;
        const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d - lapis * 7;
        const v = Math.round([96, 164, 232][lapis] + (r() - 0.5) * 34 - (y - 128) * 0.22);
        daun(ctx, x, y, 25 + r() * 13, 9 + r() * 4, r() * TAU, `rgb(${v},${v},${Math.round(v * 0.86)})`);
      }
    }
  });
}
export function rumput(biji = 3) {
  return canvasTex(256, 256, (ctx) => {
    const r = rng(biji);
    for (let i = 0; i < 34; i++) {
      const t = i / 33, v = Math.round(110 + r() * 130), x = 128 + (r() - 0.5) * 60, ar = (r() - 0.5) * 2.1, p = 130 + r() * 105;
      ctx.strokeStyle = `rgb(${v},${v},${Math.round(v * 0.7)})`; ctx.lineWidth = 9 - t * 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, 252); ctx.quadraticCurveTo(x + ar * 20, 252 - p * 0.75, 128 + ar * 110, 252 - p + Math.abs(ar) * 40); ctx.stroke();
    }
  });
}
function kelopak(ctx, x, y, r, n, w1, w2, rot = 0, lebar = 0.62) {
  for (let k = 0; k < n; k++) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + (k / n) * TAU);
    const g = ctx.createLinearGradient(0, 0, r, 0); g.addColorStop(0, w2); g.addColorStop(0.65, w1); g.addColorStop(1, w1);
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(150,132,96,.45)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(r * 0.3, -r * lebar, r * 0.95, -r * lebar * 0.8, r, 0); ctx.bezierCurveTo(r * 0.95, r * lebar * 0.8, r * 0.3, r * lebar, 0, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
export const mawar = () => canvasTex(128, 128, (ctx) => {
  kelopak(ctx, 64, 64, 56, 7, '#fffbe9', '#e9dfae', 0.2, 0.66); kelopak(ctx, 64, 64, 40, 6, '#fffdf6', '#e2d2a8', 0.7, 0.7); kelopak(ctx, 64, 64, 24, 5, '#fff8e4', '#d6bf88', 0.1, 0.7);
  ctx.fillStyle = '#e0c98c'; ctx.beginPath(); ctx.arc(64, 64, 7, 0, 7); ctx.fill();
});
export const lili = () => canvasTex(160, 160, (ctx) => {
  kelopak(ctx, 80, 80, 76, 3, '#fffdf5', '#cfd29a', 0.35, 0.36); kelopak(ctx, 80, 80, 74, 3, '#ffffff', '#dcd9a4', 0.35 + Math.PI / 3, 0.34);
  ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const a = 0.6 + k * TAU / 6; ctx.strokeStyle = '#b9b56a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(80, 80); ctx.lineTo(80 + Math.cos(a) * 26, 80 + Math.sin(a) * 26); ctx.stroke(); ctx.fillStyle = '#c0702a'; ctx.beginPath(); ctx.arc(80 + Math.cos(a) * 28, 80 + Math.sin(a) * 28, 4, 0, 7); ctx.fill(); }
});
export const hortensia = () => canvasTex(192, 192, (ctx) => {
  const r = rng(8);
  ctx.fillStyle = '#d9d2a6'; ctx.beginPath(); ctx.arc(96, 98, 76, 0, 7); ctx.fill();
  for (let i = 0; i < 74; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 76, x = 96 + Math.cos(a) * d, y = 96 + Math.sin(a) * d, gelap = (y - 96) / 76;
    const c = Math.round(252 - Math.max(0, gelap) * 34);
    for (let k = 0; k < 4; k++) { ctx.fillStyle = `rgb(${c},${c - 3},${c - 22})`; ctx.strokeStyle = 'rgba(160,150,100,.35)'; ctx.beginPath(); ctx.ellipse(x + Math.cos(i + k * 1.57) * 7, y + Math.sin(i + k * 1.57) * 7, 7, 6, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#c9c07a'; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
  }
});
export const bayang = () => canvasTex(128, 128, (ctx) => {
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(6,22,22,.62)'); g.addColorStop(0.6, 'rgba(6,22,22,.36)'); g.addColorStop(1, 'rgba(6,22,22,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
});

export function texKayu(w1 = '#9c6238', w2 = '#7a4a2c', terang = '#b98250') {
  return canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = w1; ctx.fillRect(0, 0, 256, 256); const r = rng(4);
    for (let i = 0; i < 70; i++) { ctx.strokeStyle = r() > 0.5 ? w2 : terang; ctx.globalAlpha = 0.35; ctx.lineWidth = 1 + r() * 2; const y = r() * 256; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(80, y + r() * 9, 170, y - r() * 9, 256, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
  });
}

// ubin: gambar yang bersambung di keempat sisi
const ulang = (ctx, n, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { ctx.save(); ctx.translate(dx, dy); f(); ctx.restore(); } };
const RUMPUT = ['#2f6a58', 'rgba(24,74,66,.30)', 'rgba(92,140,96,.22)', 'rgba(134,178,120,.34)', 'rgba(52,110,88,.5)', 'rgba(22,66,58,.4)'];
export function texRumput(W = RUMPUT) {
  return canvasTex(512, 512, (ctx) => {
    const r = rng(21); ctx.fillStyle = W[0]; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, a = 40 + r() * 90, b = 12 + r() * 30, c = r() > 0.5 ? W[1] : W[2]; ulang(ctx, 512, () => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); }); }
    for (let i = 0; i < 3200; i++) { const x = r() * 512, y = r() * 512, v = r(); ctx.strokeStyle = v > 0.7 ? W[3] : v > 0.35 ? W[4] : W[5]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 6, y - 5 - r() * 8); ctx.stroke(); }
  });
}
export const texAir = (W = ['#1d5f66', '#164f59', '#1f6766', '#3a8577'], bulan = true) => canvasTex(1024, 1024, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * 0.52); g.addColorStop(0, W[0]); g.addColorStop(0.62, W[1]); g.addColorStop(0.9, W[2]); g.addColorStop(1, W[3]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const r = rng(2); ctx.lineCap = 'round';
  for (let i = 0; i < 190; i++) { ctx.strokeStyle = `rgba(178,226,212,${0.05 + r() * 0.15})`; ctx.lineWidth = 1.5 + r() * 3; const x = r() * w, y = r() * h, l = 16 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 6, x + l, y); ctx.stroke(); }
  if (!bulan) return; ctx.fillStyle = 'rgba(250,238,204,.9)'; ctx.beginPath(); ctx.ellipse(w * 0.79, h * 0.25, 44, 40, 0, 0, 7); ctx.fill(); for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(250,238,204,${0.5 - i * 0.045})`; const l = 46 - Math.abs(i - 2) * 4; ctx.beginPath(); ctx.ellipse(w * 0.79 + (r() - 0.5) * 16, h * 0.25 + 52 + i * 15, l, 3.4, 0, 0, 7); ctx.fill(); }
});
export const teratai = () => canvasTex(192, 160, (ctx) => {
  const kel = (a, p, l, w) => { ctx.save(); ctx.translate(96, 132); ctx.rotate(a); ctx.fillStyle = w; ctx.strokeStyle = 'rgba(150,132,96,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-l, -p * 0.55, 0, -p); ctx.quadraticCurveTo(l, -p * 0.55, 0, 0); ctx.fill(); ctx.stroke(); ctx.restore(); };
  for (const a of [-1.3, 1.3, -1.0, 1.0]) kel(a, 84, 30, '#e9dfc4'); for (const a of [-0.66, 0.66, -0.33, 0.33]) kel(a, 104, 32, '#f7efdb'); kel(0, 112, 34, '#fffaf0'); for (const a of [-0.45, 0.45]) kel(a, 74, 30, '#fffdf6'); kel(0, 66, 30, '#ffffff');
});
export const cahaya = () => canvasTex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 1, 64, 64, 64); q.addColorStop(0, 'rgba(255,226,150,.95)'); q.addColorStop(0.18, 'rgba(255,206,112,.5)'); q.addColorStop(0.5, 'rgba(255,184,84,.14)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
export const genangan = () => canvasTex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 1, 64, 64, 64); q.addColorStop(0, 'rgba(255,206,120,.62)'); q.addColorStop(0.5, 'rgba(255,186,90,.24)'); q.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
// papan pengumuman: [hari, tanggal, bulan dan tahun, jam, tempat]
export const papanAcara = ([hari, angka, bulan, jam, tempat]) => canvasTex(930, 780, (c, w, h) => {
  c.fillStyle = '#efe4ca'; c.fillRect(0, 0, w, h); const r = rng(41); c.strokeStyle = 'rgba(150,120,80,.22)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + 9, 620, y - 9, w, y); c.stroke(); }
  c.fillStyle = '#12393a'; c.textBaseline = 'alphabetic'; const L = w - 100, tulis = (t, x, y, u, min, huruf, lebar = L) => { do c.font = huruf.replace('$', u); while (c.measureText(t).width > lebar && (u -= 2) >= min); while (c.measureText(t).width > lebar && t.length > 3) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; c.fillText(t, x, y); };
  c.textAlign = 'left'; const J = '400 $px "Young Serif", serif', F = '700 $px Figtree, sans-serif'; tulis(angka, 50, 320, 330, 200, J); const x = 50 + c.measureText(angka).width + 44, s = w - x - 50;
  tulis(hari, x, 162, 98, 60, J, s); tulis(bulan, x, 240, 64, 40, F, s); tulis(jam, x, 316, 64, 40, F, s);
  c.fillRect(50, 392, L, 5);
  // nama tempat paling banyak dua baris
  let u = 100, b; const bagi = () => { c.font = J.replace('$', u); b = ['']; for (const k of tempat.split(/\s+/)) { const t = (b.at(-1) + ' ' + k).trim(); if (b.at(-1) && c.measureText(t).width > L) b.push(k); else b[b.length - 1] = t; } return b.length < 3 && b.every((t) => c.measureText(t).width <= L); };
  while (!bagi() && u > 60) u -= 4; b = [b[0], b.slice(1).join(' ')].filter(Boolean);
  b.forEach((t, i) => tulis(t, 50, (b.length > 1 ? 526 : 580) + i * 130, u, 60, J));
});
// papan kayu bertulisan untuk penunjuk arah
export const papanTulis = (kiri, kanan) => canvasTex(640, 128, (c, w, h) => {
  c.fillStyle = '#efe4ca'; c.fillRect(0, 0, w, h); const r = rng(kanan.length + 3); c.strokeStyle = 'rgba(150,120,80,.28)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(200, y + 8, 420, y - 8, w, y); c.stroke(); }
  c.fillStyle = '#12393a'; c.textBaseline = 'middle'; c.font = '700 54px Figtree, sans-serif'; c.fillText(kiri, 26, 67); const x = kiri ? 196 : 26; let t = kanan, u = 54; const muat = () => { c.font = `600 ${u}px Figtree, sans-serif`; return c.measureText(t).width <= w - x - 22; }; while (!muat() && u > 38) u -= 2; while (!muat() && t.length > 3) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; c.fillText(t, x, 67);
});

// ---- khusus gedung: lantai marmer, dinding berpanel, karpet, dan nama di latar pelaminan
export const texMarmer = ([R, G, B] = [228, 218, 194], wajik = '#2b6d68') => canvasTex(1024, 1024, (c) => {
  const r = rng(12), n = 4, u = 1024 / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const v = 1 + (r() - 0.5) * 0.07, x = i * u, y = j * u; c.save(); c.beginPath(); c.rect(x, y, u, u); c.clip(); c.fillStyle = `rgb(${R * v | 0},${G * v | 0},${B * v | 0})`; c.fillRect(x, y, u, u);
    for (let k = 0; k < 5; k++) { c.strokeStyle = r() > 0.4 ? 'rgba(246,236,210,.5)' : 'rgba(140,122,88,.28)'; c.lineWidth = 1 + r() * 3; const a = r() * 6.28, px = x + r() * u, py = y + r() * u; c.beginPath(); c.moveTo(px - Math.cos(a) * 200, py - Math.sin(a) * 200); c.bezierCurveTo(px + r() * 60, py - r() * 60, px - r() * 60, py + r() * 60, px + Math.cos(a) * 200, py + Math.sin(a) * 200); c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(120,104,74,.55)'; c.lineWidth = 3; c.strokeRect(x, y, u, u);
  }
  c.fillStyle = wajik; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i * u, y = j * u, s = 26; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); c.fill(); }
});
export const texKarpet = (dasar = '#1f5b55', bunga = '#286a63') => canvasTex(256, 256, (c) => {
  c.fillStyle = dasar; c.fillRect(0, 0, 256, 256); c.fillStyle = bunga;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = 64 + i * 128, y = 64 + j * 128; for (let k = 0; k < 4; k++) { c.save(); c.translate(x, y); c.rotate(k * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(20, 22, 0, 50); c.quadraticCurveTo(-20, 22, 0, 0); c.fill(); c.restore(); } }
});
const redup = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${(n >> 16) * k | 0},${(n >> 8 & 255) * k | 0},${(n & 255) * k | 0})`; };
/** P: warna ruangan dari palet(); S: waktu dari WAKTU, menentukan langit di balik jendela. */
export const texDinding = (jendela, P, S) => canvasTex(512, 1024, (c, w, h) => {
  const bingkai = (x, y, a, b) => { c.strokeStyle = redup(P.lis, 0.97); c.lineWidth = 9; c.strokeRect(x, y, a, b); c.strokeStyle = 'rgba(20,20,20,.32)'; c.lineWidth = 3; c.strokeRect(x + 8, y + 8, a - 16, b - 16); };
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, P.dinding[0]); g.addColorStop(1, P.dinding[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (P.papan) { const r = rng(31); for (let i = 0; i < 8; i++) { const x = i * 64; c.fillStyle = `rgba(${r() > 0.5 ? '255,220,170' : '40,20,8'},${0.05 + r() * 0.09})`; c.fillRect(x, 0, 64, h); c.fillStyle = 'rgba(40,22,10,.55)'; c.fillRect(x, 0, 4, h); c.strokeStyle = 'rgba(50,28,14,.20)'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = x + 12 + r() * 46; c.beginPath(); c.moveTo(a, 0); c.bezierCurveTo(a + r() * 12 - 6, 330, a + r() * 12 - 6, 660, a, h); c.stroke(); } } }
  c.fillStyle = P.lis; c.fillRect(0, h - 132, w, 132); c.fillStyle = redup(P.lis, 0.86); c.fillRect(0, h - 138, w, 8); c.fillRect(0, h - 22, w, 22); c.strokeStyle = redup(P.lis, 0.8); c.lineWidth = 5; c.strokeRect(46, h - 112, 190, 74); c.strokeRect(276, h - 112, 190, 74);
  c.fillStyle = P.lis; c.fillRect(0, 0, w, 40); c.fillStyle = redup(P.lis, 0.8); c.fillRect(0, 40, w, 7);
  if (!jendela) { bingkai(70, 110, 372, 700); return; }
  const lubang = (d) => { c.beginPath(); c.moveTo(116 - d, 838 + d); c.lineTo(116 - d, 330); c.arc(256, 330, 140 + d, Math.PI, 0); c.lineTo(396 + d, 838 + d); c.closePath(); };
  lubang(20); c.fillStyle = P.lis; c.fill(); c.save(); lubang(0); c.clip(); const l = c.createLinearGradient(0, 190, 0, 838); S.langit.forEach((q, i) => l.addColorStop([0, 0.62, 1][i], q)); c.fillStyle = l; c.fillRect(90, 180, 340, 680);
  if (S.bulan) { const b = rng(8); c.fillStyle = '#eef3ff'; for (let i = 0; i < 46; i++) { c.globalAlpha = 0.35 + b() * 0.6; c.beginPath(); c.arc(112 + b() * 288, 200 + b() * 440, 0.9 + b() * 1.7, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#fbf0cf'; c.beginPath(); c.arc(312, 330, 27, 0, 7); c.fill(); c.fillStyle = S.langit[0]; c.beginPath(); c.arc(323, 322, 23, 0, 7); c.fill(); }
  c.fillStyle = S.semak; const r = rng(5); for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(110 + i * 20, 838 - r() * 46, 26 + r() * 22, 0, 7); c.fill(); } c.restore();
  c.strokeStyle = P.lis; c.lineWidth = 9; c.beginPath(); c.moveTo(256, 190); c.lineTo(256, 838); for (const y of [330, 500, 670]) { c.moveTo(116, y); c.lineTo(396, y); } c.stroke();
  for (const s of [-1, 1]) { c.save(); c.translate(256, 0); c.scale(s, 1); c.fillStyle = P.lis; c.beginPath(); c.moveTo(196, 150); c.lineTo(20, 150); c.quadraticCurveTo(150, 330, 128, 640); c.lineTo(150, 878); c.lineTo(206, 878); c.closePath(); c.fill(); c.strokeStyle = 'rgba(150,128,84,.5)'; c.lineWidth = 4; for (const q of [0.2, 0.45, 0.7]) { c.beginPath(); c.moveTo(40 + q * 150, 150); c.quadraticCurveTo(160 + q * 30, 330, 134 + q * 60, 640); c.lineTo(156 + q * 42, 878); c.stroke(); } c.fillStyle = P.emas; c.fillRect(122, 632, 84, 16); c.restore(); }
  c.fillStyle = P.emas; c.fillRect(44, 138, 424, 12);
});
export const papanNama = (nama) => canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#f6ecd4'; c.textAlign = 'center'; c.textBaseline = 'middle'; let u = 170; do c.font = `400 ${u}px "Young Serif", serif`; while (c.measureText(nama).width > w - 40 && (u -= 4) > 40); c.fillText(nama, w / 2, h / 2, w - 40); });

// ---- bunga dan daun tambahan untuk tema bunga. Yang digambar netral diwarnai lewat instanceColor.
const abu = (v) => `rgb(${v},${v},${v})`;
export const peoni = () => canvasTex(160, 160, (ctx) => { // mawar kebun berlapis, netral
  const lapis = [[74, 9, 236], [62, 8, 250], [48, 7, 226], [35, 6, 246], [23, 5, 206], [12, 4, 226]];
  lapis.forEach(([q, n, v], i) => { for (let k = 0; k < n; k++) { const a = i * 0.45 + k / n * TAU, x = 80 + Math.cos(a) * q * 0.48, y = 80 + Math.sin(a) * q * 0.48, g = ctx.createRadialGradient(80, 80, q * 0.1, 80, 80, q); g.addColorStop(0, abu(v - 74)); g.addColorStop(0.7, abu(v - 8)); g.addColorStop(1, abu(v)); ctx.fillStyle = g; ctx.strokeStyle = 'rgba(60,40,40,.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, q * 0.52, q * 0.46, a, 0, 7); ctx.fill(); ctx.stroke(); } });
  ctx.fillStyle = abu(150); ctx.beginPath(); ctx.arc(80, 80, 5, 0, 7); ctx.fill();
});
export const matahari = () => canvasTex(160, 160, (ctx) => {
  kelopak(ctx, 80, 80, 76, 15, '#f7bb35', '#d87f14', 0, 0.2); kelopak(ctx, 80, 80, 68, 15, '#ffd05a', '#e39320', 0.21, 0.2);
  ctx.fillStyle = '#4a2d18'; ctx.beginPath(); ctx.arc(80, 80, 27, 0, 7); ctx.fill(); const r = rng(5);
  for (let i = 0; i < 90; i++) { const a = i * 2.4, d = Math.sqrt(i / 90) * 25; ctx.fillStyle = r() > 0.5 ? '#7a4a22' : '#2f1b0f'; ctx.beginPath(); ctx.arc(80 + Math.cos(a) * d, 80 + Math.sin(a) * d, 2, 0, 7); ctx.fill(); }
});
export const kosmos = () => canvasTex(128, 128, (ctx) => { kelopak(ctx, 64, 64, 60, 8, '#ffffff', '#cfcfcf', 0.1, 0.34); ctx.fillStyle = '#f2b630'; ctx.beginPath(); ctx.arc(64, 64, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#b87414'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(64 + Math.cos(i * 0.7) * 7, 64 + Math.sin(i * 0.7) * 7, 1.8, 0, 7); ctx.fill(); } });
export const pampas = () => canvasTex(256, 256, (ctx) => {
  const r = rng(12); ctx.lineCap = 'round';
  for (const [x1, y1, p] of [[128, 14, 1], [66, 44, 0.86], [190, 38, 0.88]]) {
    ctx.strokeStyle = '#b79a68'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(128, 254); ctx.quadraticCurveTo(128 + (x1 - 128) * 0.3, 150, x1, y1 + 30); ctx.stroke();
    for (let i = 0; i < 150; i++) { const t = r(), lebar = 23 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.13)) * p, u = t * 0.5, cx = x1 + (128 - x1) * u * 0.62, cy = y1 + t * 128 * p, s = r() > 0.5 ? 1 : -1, v = Math.round(200 + r() * 50); ctx.strokeStyle = `rgb(${v},${v - 14},${v - 44})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + s * lebar * 0.6, cy - 8, cx + s * lebar, cy + 6 + r() * 10); ctx.stroke(); }
  }
});
export const gandum = () => canvasTex(256, 256, (ctx) => {
  const r = rng(6); for (let i = 0; i < 9; i++) { const x = 30 + i * 24.5, y = 30 + Math.abs(i - 4) * 12 + r() * 18; ctx.strokeStyle = '#b58a3e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(128 + (i - 4) * 5, 254); ctx.quadraticCurveTo(128 + (i - 4) * 9, 150, x, y); ctx.stroke(); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) daun(ctx, x - (x - 128) * k * 0.012, y + k * 9, 19, 5, -Math.PI / 2 + s * 0.55, k % 2 ? '#e2b65c' : '#cf9c43'); }
});
export const ekaliptus = () => canvasTex(256, 256, (ctx) => {
  const r = rng(21); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3, bengkok = (r() - 0.5) * 0.7; for (let i = 0; i < 7; i++) { const q = 14 + i * 16, b = a + bengkok * i / 7, x = 128 + Math.cos(b) * q, y = 128 + Math.sin(b) * q; for (const s of [-1, 1]) { const v = Math.round(178 + r() * 70); ctx.fillStyle = `rgb(${v},${v},${v - 6})`; ctx.strokeStyle = 'rgba(40,60,50,.35)'; ctx.beginPath(); ctx.ellipse(x - Math.sin(b) * s * 11, y + Math.cos(b) * s * 11, 13 - i * 0.7, 10 - i * 0.6, b, 0, 7); ctx.fill(); ctx.stroke(); } } }
});
export const monstera = () => canvasTex(256, 256, (ctx) => { // tangkai di bawah, ujung daun di atas
  ctx.strokeStyle = abu(150); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(128, 254); ctx.lineTo(128, 170); ctx.stroke();
  const g = ctx.createLinearGradient(20, 0, 236, 0); g.addColorStop(0, abu(205)); g.addColorStop(0.5, abu(250)); g.addColorStop(0.51, abu(178)); g.addColorStop(1, abu(225)); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(128, 182); ctx.bezierCurveTo(90, 232, 12, 196, 16, 120); ctx.bezierCurveTo(20, 50, 84, 16, 128, 6); ctx.bezierCurveTo(172, 16, 236, 50, 240, 120); ctx.bezierCurveTo(244, 196, 166, 232, 128, 182); ctx.fill();
  ctx.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(128 + s * 126, 62 + i * 33); ctx.rotate(s * (0.5 - i * 0.24)); ctx.beginPath(); ctx.ellipse(-s * 22, 0, 50, 6.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = abu(140); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(128, 182); ctx.lineTo(128, 14); ctx.stroke();
});
export const palem = () => canvasTex(256, 256, (ctx) => {
  ctx.strokeStyle = abu(150); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(128, 254); ctx.lineTo(128, 20); ctx.stroke(); const r = rng(14);
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const v = Math.round(s > 0 ? 176 + r() * 30 : 220 + r() * 34); daun(ctx, 128, 218 - i * 12, 116 * Math.sin(Math.PI * (0.2 + i / 17 * 0.74)) + 8, 8, -Math.PI / 2 + s * (1.12 - i * 0.045), `rgb(${v},${v},${v - 10})`, abu(150)); }
});
export const anturium = () => canvasTex(160, 160, (ctx) => {
  const g = ctx.createRadialGradient(66, 56, 8, 80, 80, 80); g.addColorStop(0, '#ff7a62'); g.addColorStop(0.5, '#e2382f'); g.addColorStop(1, '#a81c22'); ctx.fillStyle = g; ctx.strokeStyle = '#7d1219'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(80, 40); ctx.bezierCurveTo(56, -6, 0, 20, 8, 74); ctx.bezierCurveTo(14, 118, 56, 134, 80, 156); ctx.bezierCurveTo(104, 134, 146, 118, 152, 74); ctx.bezierCurveTo(160, 20, 104, -6, 80, 40); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffd566'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, 58); ctx.quadraticCurveTo(94, 78, 88, 108); ctx.stroke();
});
export const helikonia = () => canvasTex(256, 256, (ctx) => {
  ctx.strokeStyle = '#4d8a4a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(128, 254); ctx.lineTo(128, 180); ctx.stroke(); ctx.strokeStyle = '#c23a22'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(128, 190); ctx.lineTo(128, 24); ctx.stroke();
  for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1; daun(ctx, 128, 184 - i * 25, 92 - i * 8, 19, -Math.PI / 2 + s * 0.85, i % 3 ? '#f0622d' : '#e2432b'); daun(ctx, 128, 182 - i * 25, 70 - i * 6, 7, -Math.PI / 2 + s * 0.8, '#ffc04a'); }
});
export const wisteria = () => canvasTex(256, 256, (ctx) => { // menjuntai: pangkal di atas
  const r = rng(17); for (let i = 0; i < 190; i++) { const t = r() ** 0.85, l = 66 * (1 - t) ** 0.7 + 5, x = 128 + (r() * 2 - 1) * l, y = 12 + t * 236, v = Math.round(255 - t * 66 - r() * 30); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.strokeStyle = 'rgba(50,40,80,.22)'; ctx.beginPath(); ctx.ellipse(x, y, 11 - t * 4, 8.5 - t * 3, r() * 3, 0, 7); ctx.fill(); ctx.stroke(); }
});
export const lavender = () => canvasTex(256, 256, (ctx) => {
  const r = rng(23); for (let k = 0; k < 9; k++) { const x = 34 + k * 23.5 + (r() - 0.5) * 8, y = 22 + r() * 46; ctx.strokeStyle = '#6d9a68'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(128 + (k - 4) * 14, 254); ctx.quadraticCurveTo(x, 190, x, y + 30); ctx.stroke(); for (let i = 0; i < 11; i++) for (const s of [-1, 0, 1]) { ctx.fillStyle = ['#a384dd', '#8a66cc', '#bfa4ee'][Math.floor(r() * 3)]; ctx.beginPath(); ctx.ellipse(x + s * (5 + i * 0.35), y + i * 9, 6, 7, s * 0.5, 0, 7); ctx.fill(); } }
});
export const tulip = (w1 = '#f0627c', w2 = '#c93a5b', w3 = '#ff9aa8') => canvasTex(256, 256, (ctx) => {
  for (const [x, y, m] of [[128, 20, 0], [62, 58, -0.16], [196, 50, 0.16]]) { ctx.strokeStyle = '#5f9b58'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(128 + (x - 128) * 0.35, 254); ctx.quadraticCurveTo(x, 190, x, y + 66); ctx.stroke(); daun(ctx, 128 + (x - 128) * 0.4, 250, 120, 15, -Math.PI / 2 + m * 2.4 + 0.12, '#79b065');
    ctx.save(); ctx.translate(x, y + 38); ctx.rotate(m); ctx.fillStyle = w2; ctx.beginPath(); ctx.moveTo(-31, -28); ctx.quadraticCurveTo(0, 6, 31, -28); ctx.quadraticCurveTo(38, 34, 0, 38); ctx.quadraticCurveTo(-38, 34, -31, -28); ctx.fill(); ctx.fillStyle = w1; ctx.beginPath(); ctx.ellipse(0, 3, 20, 35, 0, 0, 7); ctx.fill(); ctx.fillStyle = w3; ctx.beginPath(); ctx.ellipse(-6, -2, 7, 24, 0.1, 0, 7); ctx.fill(); ctx.restore(); }
});
export const helai = () => canvasTex(160, 160, (ctx) => { const r = rng(9); for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(20 + (i % 3) * 58 + r() * 14, 22 + Math.floor(i / 3) * 56 + r() * 14); ctx.rotate(r() * 6.28); const v = Math.round(205 + r() * 50); ctx.fillStyle = abu(v); ctx.beginPath(); ctx.ellipse(0, 0, 15, 9.5, 0, 0, 7); ctx.fill(); ctx.restore(); } });
// papan bunga ucapan: tulisan di tengah, bunga styrofoam bulat di tepi
export const papanBunga = (baris, [latar, tulis, bunga]) => canvasTex(704, 400, (c, w, h) => {
  c.fillStyle = latar; c.fillRect(0, 0, w, h); const R = rng(8), B2 = (x, y, q, k) => { for (let i = 0; i < 6; i++) { const a = i * 1.047; c.fillStyle = k; c.beginPath(); c.arc(x + Math.cos(a) * q * 0.55, y + Math.sin(a) * q * 0.55, q * 0.52, 0, 7); c.fill(); } c.fillStyle = '#f0b43a'; c.beginPath(); c.arc(x, y, q * 0.32, 0, 7); c.fill(); };
  for (let i = 0; i <= 13; i++) for (const y of [24, h - 24]) B2(24 + i * (w - 48) / 13, y, 21 + R() * 4, bunga[i % bunga.length]); for (let i = 1; i < 7; i++) for (const x of [24, w - 24]) B2(x, 24 + i * (h - 48) / 7, 21 + R() * 4, bunga[(i + 1) % bunga.length]);
  c.fillStyle = tulis; c.textAlign = 'center'; c.textBaseline = 'middle'; baris.forEach((t, i) => { let u = i ? 78 : 50; do c.font = `400 ${u}px "Young Serif", serif`; while (c.measureText(t).width > w - 130 && (u -= 2) > 20); c.fillText(t, w / 2, h / 2 + (i - (baris.length - 1) / 2) * 84 + 4); });
});
