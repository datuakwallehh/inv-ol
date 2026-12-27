// rambut.js - model rambut pilihan untuk kedua mempelai. Kuncinya sama dengan daftar-karakter.mjs.
import * as THREE from 'three';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';
import { mk } from './core.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.PI / 180;
export const TUTUP_TELINGA = new Set(['terurai', 'gelombang', 'bob', 'gondrong']);
/** bentuk tudung dasar: panjang ke belakang, garis dahi, tebal */
export const TUDUNG = { cepak: [0.6, 0.3, 1.05], klimis: [0.62, 0.27, 1.07], jambul: [0.62, 0.27, 1.07], ikal: [0.62, 0.3, 1.07] };

function satukan(daftar) {
  const pos = [], idx = []; let n = 0;
  for (const g of daftar) { const p = g.attributes.position, i = g.index; for (let k = 0; k < p.count; k++) pos.push(p.getX(k), p.getY(k), p.getZ(k)); if (i) for (const k of i.array) idx.push(k + n); else for (let k = 0; k < p.count; k++) idx.push(k + n); n += p.count; }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); return g;
}
// helai gemuk yang mengikuti garis, menipis di kedua ujung
function helai(titik, jari, ujung = 0.4, S = 22, R = 9) {
  const c = new THREE.CatmullRomCurve3(titik), g = new THREE.TubeGeometry(c, S, 1, R), p = g.attributes.position; g.deleteAttribute('uv'); g.deleteAttribute('normal');
  for (let i = 0; i <= S; i++) { const t = i / S, o = c.getPointAt(t), r = jari * Math.max(0.02, Math.min(1, (t / 0.16) ** 0.5) * Math.min(1, ((1 - t) / ujung) ** 0.6)); for (let j = 0; j <= R; j++) { const k = i * (R + 1) + j; p.setXYZ(k, o.x + (p.getX(k) - o.x) * r, o.y + (p.getY(k) - o.y) * r, o.z + (p.getZ(k) - o.z) * r); } }
  return g;
}
const bulat = (r, x, y, z, sy = 1) => { const g = new THREE.SphereGeometry(r, 14, 11); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.scale(1, sy, 1); g.translate(x, y, z); return g; };

export function buatRambut(headG, gaya, hm, H, bertopi) {
  const tambah = (daftar, bahan = hm) => { const m = mk(satukan(daftar), bahan, { thick: 0.85 }); headG.add(m); return m; };
  const kulit = (az, el, k = 1.06) => V(Math.sin(az * D) * Math.cos(el * D) * H.w * k, Math.sin(el * D) * H.h * k, Math.cos(az * D) * Math.cos(el * D) * H.d * k);
  const sisir = (u, t, k = 1.06) => { const r = Math.sqrt(Math.max(0, 1 - u * u)); return V(u * H.w * k, Math.sin(t * D) * r * H.h * k, Math.cos(t * D) * r * H.d * k); };   // jalur dari dahi ke tengkuk
  // tirai rambut mengelilingi kepala, terbuka di wajah. buka: sudut bukaan [atas, bawah]
  const tirai = (bawah, { buka = [58, 100], k = 1.13, bawahK = 0.92, ombak = 0, helaiN = 13 } = {}) => {
    const U = 72, L = 26, pos = [], idx = [], atas = 0.26;
    for (let j = 0; j <= L; j++) { const s = j / L, y = atas + (bawah - atas) * s, b = Math.max(0, -y) / Math.max(0.01, -bawah), a0 = buka[0] + (buka[1] - buka[0]) * b ** 0.8, ry = y > 0 ? Math.sqrt(Math.max(0, 1 - (y / (H.h * k)) ** 2)) : 1, r = ry * (k + (bawahK * k - k) * b) * (s > 0.93 ? 1 - (s - 0.93) * 2.2 : 1);
      for (let i = 0; i <= U; i++) { const q = i / U, a = (a0 + (360 - 2 * a0) * q) * D, lekuk = 1 + 0.018 * Math.cos(q * helaiN * 6.283) * Math.min(1, s * 2) + ombak * Math.sin(s * 15 + Math.cos(q * 12.57) * 0.6) * Math.min(1, s * 1.6); pos.push(Math.sin(a) * H.w * r * lekuk, y + (j === L ? 0.03 * Math.cos(q * helaiN * 6.283) : 0), Math.cos(a) * H.d * r * lekuk); if (i < U && j < L) { const v = j * (U + 1) + i; idx.push(v, v + U + 1, v + 1, v + 1, v + U + 1, v + U + 2); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const dua = hm.clone(); dua.side = THREE.DoubleSide; tambah([g], dua);
    // tepi depan yang tebal supaya tirai tidak terlihat seperti lembaran
    const sisi = (q) => { const p = []; for (let j = 0; j <= L; j += 2) { const v = (j * (U + 1) + (q ? U : 0)) * 3; p.push(V(pos[v], pos[v + 1], pos[v + 2])); } return helai(p, 0.06, 0.25, 30); }; tambah([sisi(0), sisi(1)]);
  };
  const bingkai = (el = 4, belah = 0) => bertopi ? 0 : tambah([-1, 1].flatMap((s) => [[0, 1.08, 0.085], [14, 1.07, 0.08], [28, 1.06, 0.075]].map(([n, k, r]) => helai([kulit(belah, 62 + n, k), kulit(belah + s * (26 - belah * s * 0.3), 47 + n * 0.8, k), kulit(s * 52, 30 + n * 0.8, k), kulit(s * 72, el + n, k)], r, 0.5))));
  const poniKecil = () => bertopi ? 0 : tambah([[-34, 46, -62, 16], [-14, 50, -44, 27], [8, 50, -20, 31], [28, 46, 22, 30], [44, 42, 52, 20]].map(([a, e, a2, e2]) => helai([kulit(a, e + 14, 1.08), kulit((a + a2) / 2, (e + e2) / 2 + 4, 1.12), kulit(a2, e2, 1.1)], 0.075, 0.6)));

  if (gaya === 'belah') { if (!bertopi) tambah([[58, 20, 0.1], [66, 34, 0.1], [76, 46, 0.1], [84, 60, 0.09]].map(([a, e, r]) => helai([kulit(-26, a, 1.06), kulit(14, a - 6, 1.13), kulit(44, (a + e) / 2 + 2, 1.12), kulit(74, e - 8, 1.07)], r, 0.5)).concat([[52, 14], [66, 30], [80, 46]].map(([a, e]) => helai([kulit(-27, a, 1.06), kulit(-46, (a + e) / 2 + 8, 1.09), kulit(-72, e - 4, 1.06)], 0.07, 0.5)))); }
  if (gaya === 'klimis') { if (!bertopi) tambah([-0.9, -0.75, -0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((u) => helai([[40, 1.0], [54, 1.03], [76, 1.05], [105, 1.05], [150, 1.0]].map(([t, k]) => sisir(u, t + Math.abs(u) * 4, k)), 0.058, 0.3, 28))); }
  if (gaya === 'jambul') { if (!bertopi) tambah([[-0.6, 0.1], [-0.36, 0.13], [-0.1, 0.15], [0.16, 0.15], [0.4, 0.13], [0.62, 0.1]].map(([u, r]) => { const n = 1 - Math.abs(u) * 0.8, a = sisir(u, 34, 0.98), b = sisir(u + 0.06, 60, 1.08), c = sisir(u * 0.95 + 0.1, 92, 1.1); return helai([a, V(a.x + 0.02, a.y + 0.13, a.z + 0.05 * n), V(b.x + 0.03, b.y + 0.11 * n, b.z + 0.02), V(c.x, c.y + 0.03 * n, c.z), sisir(u * 0.8, 135, 1.02)], r, 0.5, 28, 11); })); }
  if (gaya === 'ikal') { const o = []; for (let i = 0; i < 64; i++) { const y = 1 - (i / 63) * 1.35, r = Math.sqrt(1 - y * y), a = i * 2.39996, p = [Math.sin(a) * r, y, Math.cos(a) * r]; if ((p[2] > 0.05 && y < 0.56 - Math.max(0, Math.abs(p[0]) - 0.6)) || (bertopi && y > 0.2)) continue; o.push(bulat(0.105 + 0.022 * Math.sin(i * 2.1), p[0] * H.w * 1.1, p[1] * H.h * 1.1, p[2] * H.d * 1.1)); } tambah(o); }
  if (gaya === 'gondrong') { tirai(-0.52, { buka: [64, 88], bawahK: 0.98, ombak: 0.012 }); bingkai(2, -12); }
  if (gaya === 'terurai') { tirai(-1.0, { bawahK: 0.9 }); bingkai(); }
  if (gaya === 'gelombang') { tirai(-0.98, { bawahK: 1, ombak: 0.05, helaiN: 9 }); bingkai(4, -16); }
  if (gaya === 'bob') { tirai(-0.4, { buka: [56, 62], bawahK: 1.05, helaiN: 11 }); poniKecil(); }
  if (gaya === 'sanggul') { if (bertopi) tambah([bulat(0.24, 0, 0.1, -0.62)]); else { tambah([bulat(0.23, 0, H.h + 0.17, -0.08, 0.92)]); bingkai(16); } }
  if (gaya === 'samping') { bingkai(12, -20); tambah([bulat(0.24, 0.5, -0.28, -0.2, 0.92), bulat(0.13, 0.38, -0.12, -0.28), ...[0, 1, 2].map((i) => helai([0, 1, 2, 3, 4].map((j) => { const a = (j * 40 - 80) * D, b = (i - 1) * 0.7; return V(0.5 + 0.245 * Math.cos(a) * Math.sin(b + 0.5), -0.28 + 0.225 * Math.sin(a), -0.2 + 0.245 * Math.cos(a) * Math.cos(b + 0.5)); }), 0.04, 0.3, 14, 7))]); }
  if (gaya === 'kepang') { bingkai(8, -18); const c = new THREE.CatmullRomCurve3([V(0.42, -0.1, -0.2), V(0.55, -0.26, 0.04), V(0.47, -0.42, 0.36), V(0.36, -0.62, 0.47), V(0.31, -0.86, 0.47)]), o = [helai([0, 0.25, 0.5, 0.75, 1].map((t) => c.getPointAt(t)), 0.085, 0.2)]; for (let i = 0; i < 13; i++) { const p = c.getPointAt(i / 12), s = i % 2 ? 1 : -1, r = 0.1 - i * 0.002; o.push(bulat(r, p.x + s * 0.045, p.y, p.z + 0.015, 0.8)); } o.push(helai([c.getPointAt(1), V(0.3, -0.98, 0.47), V(0.31, -1.1, 0.45)], 0.085, 0.7)); tambah(o); }
  if (gaya === 'kuda') { bingkai(14); const y = bertopi ? 0.1 : 0.4, z = bertopi ? -0.48 : -0.36; tambah([bulat(0.13, 0.14, y, z), ...[[0, 0.17, 0], [-0.1, 0.13, 0.08], [0.09, 0.12, 0.2]].map(([q, r, n]) => helai([V(0.12, y, z), V(0.36, y + 0.1 + q * 0.3, z - 0.1), V(0.6 + q * 0.5, y - 0.12, z - 0.06), V(0.66 + q, y - 0.5, z + 0.04), V(0.6 + q * 0.6, y - 1.0 + n, z + 0.12)], r, 0.75, 30, 12))]); }
}
