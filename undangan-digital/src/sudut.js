// sudut.js - sudut tambahan: prasmanan, panggung musik, gerobak jajanan, tikar piknik, bangku taman, dan papan bunga. x, z adalah titik tengahnya.
import * as THREE from 'three';
import { squircle } from './engine/core.js';
import * as L from './lukis.js';

const bulat = (B, x, y, z, a, b, c, w, o) => B.taruh(B.mk(squircle(a, b, c, 2.3, 14), typeof w === 'string' ? B.cat(w) : w, { thick: 0.4, ...o }), x, y, z);
const gambar = (B, map, w, h, x, y, z, induk = B.statis, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })); m.position.set(x, y, z); m.rotation.x = rx; m.userData.jangan = true; induk.add(m); return m; };

export function prasmanan(B, x, z) {
  const { kotak, tabung, M, cat, teduh, genang, taruh, mk, pijar, lampion } = B, KAIN = cat('#2b6d68'), EMAS = cat('#d9a336'), PERAK = cat('#dfe3e2');
  kotak(3.7, 0.72, 0.86, KAIN, x, 0.36, z, { r: 0.05 }); kotak(3.82, 0.07, 0.98, M.gading, x, 0.75, z); kotak(3.82, 0.2, 0.02, M.gading, x, 0.62, z + 0.45, { outline: false }); for (let i = 0; i < 9; i++) bulat(B, x - 1.8 + i * 0.45, 0.52, z + 0.46, 0.2, 0.08, 0.03, M.gading, { outline: false }); teduh(x, z + 0.15, 2.4, 0.8); genang(x, z + 1, 2.4, 1.2, 0.45);
  for (const dx of [-1.45, -0.7, 0.95]) { kotak(0.6, 0.14, 0.46, EMAS, x + dx, 0.86, z, { r: 0.03, thick: 0.4 }); bulat(B, x + dx, 0.95, z - 0.02, 0.29, 0.2, 0.22, PERAK); bulat(B, x + dx, 1.16, z - 0.02, 0.05, 0.04, 0.05, EMAS, { outline: false }); }
  // tumpeng di tengah
  tabung(0.48, 0.42, 0.06, cat('#c79a5e'), x + 0.13, 0.82, z, { seg: 22 }); taruh(mk(new THREE.ConeGeometry(0.24, 0.62, 18), cat('#f2c33d')), x + 0.13, 1.14, z - 0.06); taruh(mk(new THREE.ConeGeometry(0.075, 0.17, 10), cat('#4f9a66'), { thick: 0.4 }), x + 0.13, 1.42, z - 0.06); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; bulat(B, x + 0.13 + Math.cos(a) * 0.34, 0.88, z + Math.sin(a) * 0.33, 0.075, 0.05, 0.075, ['#d9583a', '#6fae58', '#a4532c'][i % 3], { outline: false }); }
  for (let i = 0; i < 5; i++) tabung(0.17, 0.14, 0.03, M.gading, x + 1.62, 0.8 + i * 0.035, z + 0.08, { thick: 0.3 }); for (let i = 0; i < 6; i++) bulat(B, x + 1.55 + (i % 3) * 0.12, 0.86 + (i > 2 ? 0.1 : 0), z - 0.27 + (i % 2) * 0.05, 0.075, 0.075, 0.075, ['#f08a3a', '#e8553f', '#f0c04a'][i % 3], { thick: 0.3 });
  for (const s of [-1, 1]) { tabung(0.03, 0.04, 2.5, EMAS, x + s * 1.95, 1.25, z - 0.4, { outline: false }); lampion(x + s * 1.95, 2.45, z - 0.4, 0.9); pijar(x + s * 1.95, 2.45, z - 0.2, 1.5, 0.55); } kotak(3.9, 0.05, 0.05, EMAS, x, 2.72, z - 0.4, { outline: false });
  return [[x - 1.95, x + 1.95, z - 0.5, z + 0.5]];
}

export function panggungMusik(B, x, z) {
  const { kotak, tabung, M, cat, teduh, genang, taruh, mk, statis } = B, KAIN = cat('#2b6d68'), EMAS = cat('#d9a336'), GELAP = cat('#26232b');
  kotak(3.7, 0.24, 2.1, M.gading, x, 0.12, z); kotak(3.74, 0.05, 2.14, EMAS, x, 0.2, z, { outline: false }); kotak(3.56, 0.02, 1.96, KAIN, x, 0.25, z, { outline: false }); teduh(x, z + 0.2, 2.5, 1.4); genang(x, z + 0.3, 2.1, 1.2, 0.55, 0.27);
  for (const s of [-1, 1]) { kotak(0.44, 0.78, 0.4, GELAP, x + s * 1.55, 0.65, z + 0.55, { r: 0.05 }); for (const [y, q] of [[0.5, 0.15], [0.84, 0.09]]) taruh(mk(new THREE.CylinderGeometry(q, q, 0.03, 18), cat('#6d6a75'), { thick: 0.35 }), x + s * 1.55, y, z + 0.76, [Math.PI / 2, 0, 0]); }
  // papan nada di atas kaki silang
  { const g = new THREE.Group(); g.position.set(x + 0.95, 0.25, z - 0.12); g.rotation.y = -0.28; statis.add(g); kotak(1.0, 0.09, 0.32, GELAP, 0, 0.62, 0, { induk: g, rot: [0.16, 0, 0] }); kotak(0.9, 0.03, 0.16, M.gading, 0, 0.67, 0.06, { induk: g, outline: false, rot: [0.16, 0, 0] }); for (const s of [-1, 1]) tabung(0.022, 0.022, 0.86, GELAP, 0, 0.31, 0, { induk: g, outline: false, rot: [0, 0, s * 0.8] }); }
  tabung(0.13, 0.15, 0.04, GELAP, x - 0.02, 0.27, z + 0.55); tabung(0.018, 0.018, 1.0, GELAP, x - 0.02, 0.76, z + 0.55, { outline: false });
  return [[x - 1.87, x + 1.87, z - 1.07, z + 1.07]];
}

export function gerobak(B, x, z) {
  const { kotak, tabung, M, cat, teduh, genang, taruh, mk, lampion, pijar } = B, MERAH = cat('#d9583a'), KRIM = cat('#fff3da');
  kotak(1.9, 0.62, 0.8, M.kayu, x, 0.72, z, { r: 0.04 }); kotak(2.06, 0.07, 0.94, M.kayuT, x, 1.06, z); teduh(x, z + 0.15, 1.5, 0.75); genang(x, z + 1, 1.8, 1.1, 0.55);
  for (const s of [-1, 1]) { taruh(mk(new THREE.TorusGeometry(0.32, 0.055, 8, 22), M.kayuT), x + s * 0.55, 0.36, z + 0.46); for (let k = 0; k < 3; k++) tabung(0.02, 0.02, 0.6, M.kayuT, x + s * 0.55, 0.36, z + 0.46, { rot: [0, 0, k * 1.047], outline: false }); for (const q of [-1, 1]) tabung(0.035, 0.035, 1.35, M.gading, x + s * 0.92, 1.72, z + q * 0.36, { outline: false }); }
  for (let i = 0; i < 8; i++) { kotak(0.262, 0.05, 1.28, i % 2 ? KRIM : MERAH, x - 0.917 + i * 0.262, 2.42, z + 0.05, { rot: [0.2, 0, 0], r: 0.01, outline: false }); bulat(B, x - 0.917 + i * 0.262, 2.28, z + 0.69, 0.13, 0.09, 0.02, i % 2 ? KRIM : MERAH, { outline: false }); }
  gambar(B, L.papanTulis('', 'Jajanan pasar'), 1.5, 0.3, x + 0.02, 0.74, z + 0.415, B.statis, -0.04);
  for (let i = 0; i < 3; i++) { tabung(0.13, 0.13, 0.3, cat(['#f6c65a', '#ef9a8a', '#a8cf8c'][i]), x - 0.72 + i * 0.32, 1.25, z + 0.1, { thick: 0.35 }); tabung(0.1, 0.14, 0.07, MERAH, x - 0.72 + i * 0.32, 1.43, z + 0.1, { outline: false }); } for (let i = 0; i < 7; i++) bulat(B, x + 0.36 + (i % 4) * 0.16, 1.15 + (i > 3 ? 0.09 : 0), z + 0.22 - (i > 3 ? 0.06 : 0), 0.08, 0.06, 0.08, ['#6fae58', '#f3b6c2', '#fff3da', '#d9893a'][i % 4], { thick: 0.3 });
  lampion(x + 0.98, 1.95, z + 0.6, 0.7); pijar(x + 0.98, 1.95, z + 0.75, 1.3, 0.6);
  return [[x - 1.1, x + 1.1, z - 0.5, z + 0.62]];
}

const kotakKotak = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#fff6e4'; k.fillRect(0, 0, 128, 128); k.fillStyle = 'rgba(214,88,62,.55)'; k.fillRect(0, 0, 64, 128); k.fillRect(0, 0, 128, 64); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export function tikar(B, x, z) {
  const { T, kotak, tabung, M, cat, teduh, taruh, mk, genang } = B, peta = kotakKotak(); peta.repeat.set(5, 4); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.3), new THREE.MeshLambertMaterial({ map: peta })); m.rotation.set(-Math.PI / 2, 0, 0.06); m.position.set(x, 0.07, z); m.receiveShadow = true; T.add(m); teduh(x, z + 0.05, 1.95, 1.5); genang(x, z, 1.9, 1.4, 0.4, 0.09);
  kotak(0.62, 0.32, 0.42, M.kayu, x + 0.25, 0.26, z - 0.32, { r: 0.05 }); kotak(0.66, 0.05, 0.46, M.kayuT, x + 0.25, 0.43, z - 0.32, { thick: 0.4 }); taruh(mk(new THREE.TorusGeometry(0.25, 0.028, 6, 18, Math.PI), M.kayuT, { thick: 0.4 }), x + 0.25, 0.43, z - 0.32);
  tabung(0.26, 0.2, 0.05, M.gading, x - 0.35, 0.12, z + 0.12, { thick: 0.4 }); for (const [dx, dz, w] of [[-0.07, 0, '#e8553f'], [0.08, 0.05, '#f0b43a'], [0.02, -0.08, '#6fae58']]) bulat(B, x - 0.35 + dx, 0.2, z + 0.12 + dz, 0.08, 0.075, 0.08, w, { thick: 0.35 }); tabung(0.07, 0.06, 0.2, cat('#9fd0c0'), x + 0.32, 0.18, z + 0.32, { thick: 0.35 }); tabung(0.07, 0.06, 0.2, cat('#f7d38a'), x + 0.1, 0.18, z + 0.45, { thick: 0.35 });
  return [[x - 1.55, x + 1.55, z - 1.15, z + 1.15]];
}

export function bangku(B, x, z) {
  const { kotak, M, teduh } = B; for (const dz of [-0.12, 0.1]) kotak(1.7, 0.06, 0.18, M.kayu, x, 0.46, z + dz, { thick: 0.4 }); for (const y of [0.72, 0.92]) kotak(1.7, 0.13, 0.05, M.kayu, x, y, z - 0.28, { thick: 0.4, rot: [-0.14, 0, 0] }); for (const s of [-1, 1]) { kotak(0.08, 0.95, 0.07, M.kayuT, x + s * 0.72, 0.48, z - 0.26, { rot: [-0.1, 0, 0] }); kotak(0.07, 0.44, 0.07, M.kayuT, x + s * 0.72, 0.22, z + 0.16); } teduh(x, z + 0.05, 1.2, 0.45); return [[x - 0.9, x + 0.9, z - 0.35, z + 0.25]];
}

/** papan bunga ucapan di pintu masuk, seperti di gedung resepsi pada umumnya */
export function papanBunga(B, x, z, baris, warna) {
  const { kotak, tabung, cat, teduh, rumpun, M, statis } = B, g = new THREE.Group(); g.position.set(x, 0.98, z); g.rotation.x = -0.34; statis.add(g); kotak(2.3, 1.34, 0.08, cat('#1d544e'), 0, 0, 0, { induk: g }); gambar(B, L.papanBunga(baris, warna), 2.2, 1.24, 0, 0, 0.05, g); for (const s of [-1, 1]) tabung(0.035, 0.035, 1.1, M.kayuT, x + s * 0.85, 0.5, z - 0.1, { rot: [0.2, 0, 0], outline: false });
  rumpun(x - 1.0, 0.1, z + 0.32, 0.42, 0.34, 9, { u: 0.3 }); rumpun(x + 1.0, 0.1, z + 0.32, 0.42, 0.34, 9, { u: 0.3 }); rumpun(x, 1.62, z - 0.2, 0.62, 0.24, 10, { alas: false, u: 0.28 }); teduh(x, z + 0.1, 1.5, 0.5);
}

/** tiang dan tali pembatas sepanjang lorong karpet */
export function taliLorong(B, xs, z0, z1, n) {
  const { tabung, taruh, mk, cat, teduh } = B, EMAS = cat('#d9a336'), TALI = cat('#2b6d68'); for (const x of xs) for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; tabung(0.17, 0.2, 0.06, EMAS, x, 0.03, z); tabung(0.035, 0.035, 0.86, EMAS, x, 0.46, z, { thick: 0.4 }); bulat(B, x, 0.94, z, 0.075, 0.075, 0.075, EMAS); teduh(x, z, 0.26, 0.18); if (i < n) { const b = (z1 - z0) / n; taruh(mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, k) => { const u = k / 6; return new THREE.Vector3(x, 0.84 - 0.3 * 4 * u * (1 - u), z + b * u); })), 12, 0.035, 6), TALI, { thick: 0.4 }), 0, 0, 0); } }
}

/** tiang lampu taman */
export function tiangLampu(B, x, z, t = 2.0) { const { tabung, M, lampion, pijar, genang, teduh } = B; tabung(0.1, 0.13, 0.12, M.gadingT, x, 0.06, z); tabung(0.04, 0.055, t, M.kayuT, x, t / 2, z); lampion(x, t + 0.12, z, 0.95); pijar(x, t + 0.12, z + 0.15, 1.8, 0.6); genang(x, z + 0.15, 1.3, 0.95, 0.5); teduh(x, z, 0.3, 0.2); }
