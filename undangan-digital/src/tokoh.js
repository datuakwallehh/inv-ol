// tokoh.js - tokoh taman lentera, dibuat dengan mesin chibi dari skill chibi-3d-story-video
import * as THREE from 'three';
import { buildChar, EXPR } from './engine/chibi.js';
import { mk, clay, squircle } from './engine/core.js';
import { SUDUT } from './alat3d.js';
import { DI_GEDUNG, ADAT } from './venue.js';
import { busanaAdat, KAIN_KEPALA } from './adat.js';

const GADING = '#f6edd8', TOSKA = '#246a63', KUNYIT = '#efae34', DAUN = '#3f8a63';
// kanvas depan baju: 256 x 288, leher di atas
const bentuk = (c, w, t) => { c.fillStyle = w; c.beginPath(); t.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); };
const titik = (c, w, x, y, r) => { c.fillStyle = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const bunga = (c, x, y, w = KUNYIT, u = 1) => { for (let i = 0; i < 5; i++) titik(c, w, x + Math.cos(i * 1.257) * 11 * u, y + Math.sin(i * 1.257) * 11 * u, 9 * u); titik(c, '#7a4b12', x, y, 5 * u); };
const jas = (c, w, h) => { bentuk(c, TOSKA, [[74, 0], [182, 0], [150, h], [106, h]]); bentuk(c, '#fffaf0', [[94, 0], [162, 0], [128, 84]]); c.strokeStyle = '#d3c5a4'; c.lineWidth = 6; c.beginPath(); c.moveTo(74, 0); c.lineTo(106, h); c.moveTo(182, 0); c.lineTo(150, h); c.stroke(); for (let i = 0; i < 3; i++) titik(c, KUNYIT, 128, 128 + i * 44, 6); bentuk(c, DAUN, [[196, 92], [216, 124], [184, 114]]); bunga(c, 200, 90); };
const gaun = (c, w, h) => { c.strokeStyle = '#d8c8a4'; c.lineWidth = 5; for (const d of [0, 16]) { c.beginPath(); c.moveTo(48, 6 + d); c.quadraticCurveTo(128, 104 + d, 208, 6 + d); c.stroke(); } c.fillStyle = TOSKA; c.fillRect(0, 206, w, 26); bunga(c, 128, 219, KUNYIT, 1.05); };
const celemek = (c, w, h) => { c.fillStyle = TOSKA; c.beginPath(); c.roundRect(58, 78, 140, h, 18); c.fill(); c.strokeStyle = TOSKA; c.lineWidth = 16; c.beginPath(); c.moveTo(70, 90); c.lineTo(52, 0); c.moveTo(186, 90); c.lineTo(204, 0); c.stroke(); c.strokeStyle = '#8fc0b4'; c.lineWidth = 5; c.strokeRect(92, 176, 72, 58); };
const blazer = (c, w, h) => { bentuk(c, GADING, [[84, 0], [172, 0], [128, 168]]); c.strokeStyle = '#173f3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 0); c.lineTo(128, 176); c.lineTo(176, 0); c.moveTo(128, 176); c.lineTo(128, h); c.stroke(); titik(c, KUNYIT, 142, 214, 7); };
const kemeja = (c, w, h) => { bentuk(c, '#fff6e0', [[92, 0], [164, 0], [128, 50]]); c.strokeStyle = '#a9730f'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 50); c.lineTo(128, h); c.stroke(); for (let i = 0; i < 4; i++) titik(c, '#fff6e0', 128, 80 + i * 50, 6); };
const blus = (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.ellipse(128, -6, 62, 52, 0, 0, 7); c.fill(); c.fillStyle = '#b87c14'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { c.beginPath(); c.arc(24 + i * 26, 82 + j * 42, 4.5, 0, 7); c.fill(); } };
const tunik = (c, w, h) => { c.strokeStyle = '#a9730f'; c.lineWidth = 5; c.beginPath(); c.moveTo(128, 60); c.lineTo(128, h); c.stroke(); for (let i = 0; i < 4; i++) titik(c, '#fff6e0', 128, 92 + i * 46, 6); };

const beskap = (c, w, h) => { bentuk(c, '#fff6e0', [[100, 0], [156, 0], [128, 58]]); c.strokeStyle = '#8fb8ad'; c.lineWidth = 6; c.beginPath(); c.moveTo(96, 0); c.lineTo(128, 64); c.lineTo(160, 0); c.moveTo(128, 64); c.lineTo(128, h); c.stroke(); for (let i = 0; i < 4; i++) titik(c, KUNYIT, 140, 96 + i * 46, 7); bunga(c, 196, 84); };

const HITAM = '#241f26';
const SPEK = {
  pria: { skin: '#e4b48c', hair: { style: 'rapi', color: HITAM }, expr: 'neutral', face: { blush: true, eyeScale: 0.92 }, top: { color: GADING, sleeves: 'long', gambar: jas }, bottom: { type: 'pants', color: GADING }, shoes: '#6b4630' },
  wanita: { skin: '#ecc19c', hair: { style: 'long', color: '#3a2620' }, expr: 'neutral', face: { blush: true }, top: { color: '#fffaf0', sleeves: 'short', gambar: gaun }, bottom: { type: 'dress', color: '#fffaf0' }, shoes: '#ecdcc0' },
  surya: { skin: '#d9a57c', hair: { style: 'gray', color: '#c9c6bd' }, topi: { jerami: true }, expr: 'neutral', face: { mustache: '#b9b5aa', eyeScale: 0.88 }, top: { color: '#efe3c8', sleeves: 'short', gambar: celemek }, bottom: { type: 'pants', color: '#4a5d58' }, shoes: '#3b2f28', phase: 1 },
  rani: { skin: '#e2b189', hair: { style: 'long', color: HITAM }, expr: 'neutral', face: { blush: true, glasses: true }, top: { color: TOSKA, sleeves: 'long', gambar: blazer }, bottom: { type: 'skirt', color: '#efe3c8' }, shoes: '#2a211d', phase: 2 },
  tamu1: { skin: '#e6b58d', hair: { style: 'messy', color: HITAM }, expr: 'neutral', face: { eyeScale: 0.95 }, top: { color: KUNYIT, sleeves: 'long', gambar: kemeja }, bottom: { type: 'pants', color: '#2b4744' }, shoes: '#2a211d', phase: 3 },
  tamu2: { skin: '#e3b088', hair: { style: 'bun', color: '#3a2620' }, expr: 'neutral', face: { blush: true }, top: { color: KUNYIT, sleeves: 'short', gambar: blus }, bottom: { type: 'dress', color: KUNYIT }, shoes: '#6b4630', phase: 3 },
  tamu3: { skin: '#e6b58d', hijab: '#e9dcc0', expr: 'neutral', face: { blush: true }, top: { color: KUNYIT, sleeves: 'long', gambar: tunik }, bottom: { type: 'dress', color: KUNYIT }, shoes: '#6b4630', phase: 3 },
};
// hiasan tambahan di kepala
const HIAS = {
  wanita(A) { for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283, g = squircle(i % 3 ? 0.075 : 0.1, i % 3 ? 0.06 : 0.085, i % 3 ? 0.075 : 0.1, 2.2, 12), m = mk(g, clay(i % 3 === 0 ? '#fff6e2' : i % 3 === 1 ? DAUN : KUNYIT), { thick: 0.5 }); m.position.set(Math.sin(a) * 0.5, 0.31 + Math.cos(a) * 0.03, Math.cos(a) * 0.46); A.headG.add(m); } },
  surya(A) { const g = new THREE.Group(), j = clay('#dfc07a'); const t = mk(new THREE.CylinderGeometry(0.7, 0.76, 0.05, 36), j); const k = mk(squircle(0.45, 0.27, 0.43, 2.6, 28), j); k.position.y = 0.13; const p = mk(new THREE.CylinderGeometry(0.468, 0.475, 0.09, 32), clay(TOSKA), { outline: false }); p.position.y = 0.07; g.add(t, k, p); g.position.set(0, 0.3, -0.05); g.rotation.x = -0.24; A.headG.add(g); },
};
// di gedung Pak Surya berpakaian resmi; peci hanya dipakai bila bacaannya berhuruf Arab
if (DI_GEDUNG) {
  Object.assign(SPEK.surya, { topi: window.UNDANGAN.bacaan.some((b) => b?.arab) ? { color: '#1c2a2a' } : undefined, top: { color: '#1d4f4a', sleeves: 'long', gambar: beskap }, bottom: { type: 'pants', color: '#e3d5b2' } }); HIAS.surya = null;
}
/** badan mempelai menurut adat dan karakter yang dipilih; dipakai undangan dan pratinjau di admin */
export function badanMempelai(nama, adat, karakter) {
  const w = nama === 'wanita', r = { ...karakter?.[nama] }, s = { ...SPEK[nama] }, b = busanaAdat(adat)?.find(([n]) => n === nama); let hias = HIAS[nama];
  if (b) { Object.assign(s, b[1]); hias = b[2]; if (w) Object.assign(s, { hair: { style: 'bun', color: '#1d1a1c' }, topi: ['melayu', 'aceh', 'banjar', 'dayak', 'batak', 'toraja'].includes(adat) ? undefined : { jerami: true } }); }
  if (!w && ['aceh', 'bali', 'betawi'].includes(adat)) s.topi = { jerami: true };   // poni tidak menembus penutup kepala
  if (r.kulit) s.skin = r.kulit;
  const kain = w && r.kerudung ? r.warna || KAIN_KEPALA[adat] || KAIN_KEPALA[''] : '';
  if (r.rambut) s.hair = { ...s.hair, gaya: r.rambut };
  if (kain) { s.hijab = kain; delete s.hair; }
  const gambar = s.top.gambar; s.top = { ...s.top, ...(kain && { sleeves: 'long' }), gambar: (c, x, y) => gambar(c, x, y, kain || s.skin) };
  const A = buildChar(s); hias?.(A);
  if (kain) A.headG.traverse((m) => { if (m.isMesh && m.material.color?.getHexString() === '1d1a1c') m.material.color.set(kain); });   // sanggul ikut tertutup kain
  return A;
}
const DIAM = { armL: [0.14, 0], armR: [0.14, 0], legL: 0, legR: 0, head: [0, 0, 0], torso: 0, rootY: 0 };
const DOA = { armL: [-0.3, 1.25], armR: [-0.3, 1.25], head: [0.12, 0, 0] }; // tangan di depan dada, kepala sedikit menunduk
const POSE = { wanita: { armL: [-0.28, 0.75], armR: [-0.28, 0.75] }, rani: { armL: [-0.28, 0.7], armR: [-0.28, 0.7] } };

export function buatTokoh(nama) {
  const mempelai = nama === 'pria' || nama === 'wanita', A = mempelai ? badanMempelai(nama, ADAT, window.UNDANGAN.karakter) : buildChar(SPEK[nama]); if (!mempelai) HIAS[nama]?.(A);
  A.root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  const luar = new THREE.Group(), badan = new THREE.Group(); luar.scale.setScalar(0.72); luar.add(badan); badan.add(A.root);
  badan.rotation.x = -SUDUT * 0.5;                       // condong ke kamera supaya wajah terlihat
  let kedip = 1 + Math.random() * 3, tatap = 0, sasaranYaw = 0, bicara = 0, fase = 0;
  const T = {
    nama, luar, A, jalan: false, melambai: 0, berdoa: false,
    hadap(y, langsung) { sasaranYaw = y; if (langsung) tatap = y; },
    bicara(d) { bicara = d; },
    tatapan() { return tatap; },
    maju(t, dt, tenang) {
      let d = sasaranYaw - tatap; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; tatap += d * Math.min(1, dt * 10); A.root.rotation.y = tatap;
      const j = { ...DIAM, ...(T.berdoa ? DOA : POSE[nama] || {}) };
      if (T.jalan) { fase += dt * 11; const s = Math.sin(fase); Object.assign(j, { armL: [0.16, 0.6 * s], armR: [0.16, -0.6 * s], legL: 0.62 * s, legR: -0.62 * s }); badan.position.y = Math.abs(Math.cos(fase)) * 0.06; } else badan.position.y *= 0.7;
      if (T.melambai > 0) { T.melambai -= dt; j.armR = [2.4 + Math.sin(t * 9) * 0.22, 0.25]; j.head = [0, 0, 0.05]; }
      bicara -= dt; kedip -= dt; if (kedip < -0.13) kedip = 2.6 + Math.random() * 2.4;
      const f = { ...EXPR.neutral, blink: kedip < 0 ? 1 : 0 };
      if (bicara > 0) f.mouth = Math.sin(t * 13) > 0 ? 'laugh' : 'smile_small';
      const k = f.mouth + f.blink; if (k !== T._k) { T._k = k; A.setFace(f); A.drawIfNeeded(); }
      A.apply(j, tenang ? 0 : t);
    },
  };
  A.drawIfNeeded();
  return T;
}
