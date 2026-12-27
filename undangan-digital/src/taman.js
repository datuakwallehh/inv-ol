// taman.js - taman lentera di telaga teratai, waktu senja. x ke kanan, z ke arah kamera, satu tamu tingginya sekitar 1,5.
import * as THREE from 'three';
import { squircle, rng } from './engine/core.js';
import * as L from './lukis.js';
import { bengkel, HIJAU } from './alat3d.js';
import { hiasAdat } from './adat.js';
import { susunBunga, temaBunga, pasangLorong } from './bunga.js';
import { buatRombongan, buatAnak } from './tamu.js';
import { buatKejutan } from './kejutan.js';
import { gerobak, tikar, bangku, tiangLampu } from './sudut.js';

import { jalanBatu, papanArah, tanamPohon, galeriTali, photobox, pohonHarapan, papanPengumuman } from './halaman.js';
import { palet, WAKTU } from './suasana.js';

// ---- peta taman: telaga, pulau, jembatan, dan jalan batu
const TX = 5, TZ = 5.6, PZ = -0.7, PRX = 2.7, PRZ = 2.6, J0 = 1.35, J1 = 6.15;
const lingkar = (x, z, a, b) => Math.hypot(x / a, z / b);
const diTelaga = (x, z, m = 0) => lingkar(x, z, TX + m, TZ + m) < 1;
const diPulau = (x, z, m = 0) => lingkar(x, z - PZ, PRX + m, PRZ + m) < 1;
const diJembatan = (x, z, m = 0) => Math.abs(x) < 0.75 + m && z > J0 - 0.2 && z < J1 + 0.2;
const lengkung = (z) => 0.1 + 0.62 * Math.sin(Math.PI * THREE.MathUtils.clamp((z - J0) / (J1 - J0), 0, 1));
function diJalan(x, z, m = 0) {
  if (Math.abs(lingkar(x, z, 6.3, 6.9) - 1) * 6.6 < 0.82 + m) return true;
  if (Math.abs(x) < 0.95 + m && z > 6.5 && z < 19.5) return true;
  if (Math.abs(x) < 0.85 + m && z < -6.5 && z > -8.6) return true;
  return [[0, 10.5, 1.75], [0, -8.3, 1.7], [-8.4, 1.35, 1.35], [8.4, 0.95, 1.35], [-2.2, 9.1, 1.0]].some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m);
}

const TAMU = [
  ['gadis', 8.12, 0.0, 0.12, 'salam', { y: 0.46, inti: 1, muka: 'grin' }], ['mas', 8.74, 0.0, -0.1, 'duduk', { y: 0.46, inti: 1, muka: 'happy' }], ['pemuda', 9.6, 1.85, -2.6, 'main', { inti: 1 }],
  ['hijabB', -7.75, -3.95, 1.0, 'obrol', { inti: 1, muka: 'happy' }], ['jas', -6.8, -4.2, -0.75, 'minum', { inti: 1, bawa: 'gelas', muka: 'grin' }], ['ibu', 6.5, -5.55, 0.35, 'dudukObrol', { y: 0.46, inti: 1, muka: 'happy' }], ['om', 7.25, -5.55, -0.3, 'dudukTawa', { y: 0.46, muka: 'grin' }],
  ['penjual', 8.75, 8.45, -0.35, 'obrol', { inti: 1, muka: 'grin' }], ['hijabA', 6.0, 9.4, 2.3, 'bawa', { inti: 1, bawa: 'piring', muka: 'happy' }], ['adik', 8.4, 9.45, -2.6, 'damai', { inti: 1, u: 0.7, muka: 'grin' }], ['kakek', 9.1, 9.5, -0.6, 'bawa', { bawa: 'piring', muka: 'happy' }],
  ['tante', -8.3, 9.55, 0.75, 'dudukObrol', { y: 0.1, inti: 1, muka: 'happy' }], ['bapak', -7.45, 9.1, 0.1, 'selonjor', { y: 0.1, inti: 1, muka: 'grin' }], ['hijabC', -6.45, 9.6, -0.8, 'dudukTawa', { y: 0.1, inti: 1, muka: 'happy' }], ['adik', -6.75, 10.5, -2.2, 'duduk', { y: 0.1, u: 0.68, muka: 'grin' }],
  ['pemuda', 5.6, -1.7, 1.9, 'foto', { bawa: 'hp', muka: 'happy' }], ['nenek', -3.0, 7.2, 0.5, 'damai', { muka: 'happy' }], ['kakek', -3.75, 7.2, 0.3, 'diam', { muka: 'happy' }],
];

export function buatTaman({ hemat = false, papan = [], acara = null, adat = '', bunga = '', waktu = '' } = {}) {
  const S = WAKTU[waktu], KABUT = S.kabut || '#14373a', alat = bengkel({ hemat, tema: temaBunga(bunga), warna: palet(bunga, adat).taman, suasana: S }), P = susunBunga(alat, bunga), { T, statis, HADAP, r, cat, M, mk, taruh, kotak, tabung, tempel, pilih, N, teduh, tajuk, rumpun, lembar, oval, pijar, genang, lampion, lentera, pasangLentera, selesai, hidup, nyalakan, untaian } = alat;
  const TUA = ['#235a4c', '#2b6853', '#1f5149', '#34705a'], JAUH = ['#1c4c45', '#22574c', '#1a4640'];

  // ---- tanah
  const tRumput = L.texRumput(S.rumput); tRumput.wrapS = tRumput.wrapT = THREE.RepeatWrapping; tRumput.repeat.set(14, 12); tRumput.anisotropy = 8;
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(84, 72), new THREE.MeshLambertMaterial({ map: tRumput })); tanah.rotation.x = -Math.PI / 2; tanah.receiveShadow = true; T.add(tanah);

  // ---- jalan batu: petak Voronoi yang dipotong satu per satu, jadi tepinya alami
  jalanBatu(alat, diJalan);

  // ---- telaga
  lembar(oval(TX + 0.3, TZ + 0.3, 0, 0.012), cat('#1d4a40'), 0.014);
  const air = lembar(oval(TX, TZ, 0, 0.015), new THREE.MeshBasicMaterial({ map: L.texAir(S.air, waktu !== 'siang') }), 0.03); { const p = air.geometry.attributes.position, uv = air.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2.05 * TX) + 0.5, 0.5 - p.getZ(i) / (2.05 * TZ)); }
  const BATU = ['#8fa39a', '#7b9089', '#a4b3a6', '#6c827c'];
  for (let i = 0; i < 74; i++) { const t = (i / 74) * 6.2832, x = Math.cos(t) * (TX + 0.1), z = Math.sin(t) * (TZ + 0.1), b = 0.11 + r() * 0.13; if (diJembatan(x, z, 0.15) || (x > 2.8 && x < 4.2 && z > 3 && z < 4.8)) continue; taruh(mk(squircle(b * 1.3, b * 0.72, b, 2.5, 10), cat(pilih(BATU))), x, b * 0.38, z, [r() * 0.4, r() * 3, r() * 0.4]); }
  for (const [x, z, u, bunga] of [[-3.7, 1.5, 0.42, 1], [-3.2, 2.2, 0.34, 0], [-4.1, 0.6, 0.3, 0], [-2.4, 3.8, 0.4, 1], [-1.8, 4.5, 0.3, 0], [-3.0, 3.2, 0.28, 1], [3.9, 0.9, 0.42, 1], [3.4, 0.2, 0.3, 0], [4.2, -0.3, 0.32, 1], [1.7, 4.6, 0.36, 1], [1.3, 3.9, 0.26, 0], [-3.4, -2.6, 0.4, 1], [-2.6, -3.6, 0.32, 0], [-3.9, -1.7, 0.28, 0], [1.2, -4.4, 0.42, 1], [0.4, -4.9, 0.3, 0], [2.0, -4.6, 0.28, 0], [-1.0, -4.5, 0.34, 1]]) {
    const g = new THREE.CircleGeometry(u, 20, r() * 6, 5.75); g.rotateX(-Math.PI / 2); taruh(mk(g, cat(pilih(['#4f9464', '#438558', '#66a66c'])), { outline: false, cast: false }), x, 0.055 + r() * 0.01, z); if (bunga) tempel('teratai', x, 0.24, z - 0.02, 0.62, '#fff', 0, 1.04);
  }
  for (let i = 0; i < 46; i++) { const t = r() * 6.28, x = Math.cos(t) * (TX + 0.22), z = Math.sin(t) * (TZ + 0.22); if (Math.abs(x) < 1.6 && z > 0 || (x > 2.4 && z > 2.4)) continue; const u = 0.6 + r() * 0.6; tempel('rumput', x, u * 0.42, z, u, pilih(HIJAU), 0, 0.95); }

  // ---- pulau dan paviliun kayu segi delapan
  { const g = new THREE.CylinderGeometry(1, 1.05, 0.3, 48); const m = mk(g, cat('#3b7a5e'), { cast: false }); m.scale.set(PRX, 1, PRZ); taruh(m, 0, -0.03, PZ); }
  for (let i = 0; i < 40; i++) { const t = (i / 40) * 6.2832, x = Math.cos(t) * PRX, z = PZ + Math.sin(t) * PRZ, b = 0.1 + r() * 0.1; if (diJembatan(x, z, 0.2)) continue; taruh(mk(squircle(b * 1.3, b * 0.8, b, 2.5, 10), cat(pilih(BATU))), x, 0.08, z, [0, r() * 3, 0]); }
  const vz = -1.15, delapan = (a, b, h, buka = false) => new THREE.CylinderGeometry(a, b, h, 8, 1, buka, Math.PI / 8);
  taruh(mk(delapan(1.95, 2.02, 0.26), M.gadingT), 0, 0.25, vz); taruh(mk(delapan(1.86, 1.86, 0.08), M.kayu), 0, 0.41, vz); kotak(1.5, 0.13, 0.34, M.gading, 0, 0.19, vz + 1.98); kotak(1.7, 0.08, 0.3, M.gadingT, 0, 0.14, vz + 2.2);
  const LT = 0.45, sudut8 = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5].map((k) => k * Math.PI / 4);
  if (!adat) {
  for (const a of sudut8) { const x = Math.sin(a) * 1.72, z = vz + Math.cos(a) * 1.72; tabung(0.075, 0.095, 2.75, M.kayu, x, LT + 1.37, z); tabung(0.13, 0.15, 0.16, M.gading, x, LT + 0.08, z); kotak(0.34, 0.1, 0.34, M.kayuT, x, LT + 2.68, z); }
  for (let i = 0; i < 5; i++) { const a = (sudut8[i] + sudut8[i + 1]) / 2, x = Math.sin(a) * 1.59, z = vz + Math.cos(a) * 1.59; for (const y of [0.24, 0.62]) kotak(1.26, 0.06, 0.06, M.kayu, x, LT + y, z, { rot: [0, a, 0] }); for (let k = -2; k <= 2; k++) kotak(0.045, 0.4, 0.045, M.kayu, x + Math.cos(a) * k * 0.24, LT + 0.42, z - Math.sin(a) * k * 0.24, { outline: false }); }
  taruh(mk(delapan(1.98, 1.98, 0.14), M.kayuT), 0, 3.24, vz); taruh(mk(delapan(1.02, 2.62, 0.86), M.atap), 0, 3.7, vz); taruh(mk(delapan(2.66, 2.62, 0.09), M.gading), 0, 3.27, vz); taruh(mk(delapan(0.84, 0.9, 0.32), M.kayu), 0, 4.26, vz); taruh(mk(delapan(0.05, 1.3, 0.82), M.atap), 0, 4.78, vz); taruh(mk(delapan(1.33, 1.3, 0.07), M.gading), 0, 4.39, vz);
  tabung(0.03, 0.06, 0.3, M.gading, 0, 5.24, vz); taruh(mk(new THREE.SphereGeometry(0.11, 14, 10), cat('#f0b43a')), 0, 5.44, vz);
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4, g = new THREE.CylinderGeometry(0.035, 0.035, 1.82, 6); const m = mk(g, M.gading, { thick: 0.35 }); const p0 = new THREE.Vector3(Math.sin(a) * 1.02, 4.13, vz + Math.cos(a) * 1.02), p1 = new THREE.Vector3(Math.sin(a) * 2.62, 3.27, vz + Math.cos(a) * 2.62); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); m.position.copy(p0).add(p1).multiplyScalar(0.5); statis.add(m); }
  // latar bulan di belakang mempelai
  taruh(mk(new THREE.CylinderGeometry(1.02, 1.02, 0.07, 44), cat('#fff0cf', { emissive: '#c98a34', emissiveIntensity: 0.42 })), 0, LT + 1.22, vz - 0.72, [Math.PI / 2 - 0.16, 0, 0]);
  if (P) P.bulan(0, LT + 1.22, vz - 0.56, 1.02, 0.16); else for (let i = 0; i < 62; i++) { const a = (i / 62) * 6.2832, q = 1.02 + (r() - 0.5) * 0.14, x = Math.cos(a) * q, y = LT + 1.22 + Math.sin(a) * q; tempel(i % 2 ? 'daun1' : 'daun2', x, y, vz - 0.66 + Math.sin(a) * -0.16, 0.34, pilih(HIJAU), r() * 6, 0.95); if (i % 2) tempel(i % 4 === 1 ? 'mawar' : 'lili', x, y, vz - 0.52 + Math.sin(a) * -0.16, 0.3 + r() * 0.12, '#fff', r() * 6, 1); }
  }
  if (P) { for (const s of [-1, 1]) { P.sisi(s * 1.4, LT - 0.02, vz + 0.75, s, 0.6); P.kaki(s * 2.05, 0.1, 0.4, s, 0.62); } if (!adat) P.paviliun(3.2, vz); teduh(0, vz + 0.7, 2.5, 2.2); }
  else { rumpun(-1.32, LT - 0.1, vz + 1.0, 0.34, 0.5, 9, { alas: false }); rumpun(1.32, LT - 0.1, vz + 1.0, 0.34, 0.5, 9, { alas: false }); rumpun(-2.05, 0.1, 0.35, 0.42, 0.4, 9, { alas: false }); rumpun(2.05, 0.1, 0.35, 0.42, 0.4, 9, { alas: false }); teduh(0, vz + 0.7, 2.5, 2.2); }

  // ---- jembatan lengkung
  { const n = 19, pj = J1 - J0; for (let i = 0; i < n; i++) { const z = J0 + (i + 0.5) * pj / n; kotak(1.5, 0.08, pj / n - 0.015, M.kayu, 0, lengkung(z) - 0.03, z, { rot: [Math.atan(-0.62 * Math.PI / pj * Math.cos(Math.PI * (z - J0) / pj)), 0, 0], r: 0.015, thick: 0.4 }); }
    for (const s of [-1, 1]) { const kur = (h) => new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const z = J0 + (i / 11) * pj; return new THREE.Vector3(s * 0.78, lengkung(z) + h, z); })); for (const [h, t] of [[0.58, 0.045], [0.32, 0.028], [-0.08, 0.07]]) taruh(mk(new THREE.TubeGeometry(kur(h), 26, t, 7), h > 0.5 ? M.kayuT : M.kayu), 0, 0, 0); for (let i = 0; i < 7; i++) { const z = J0 + (i / 6) * pj; kotak(0.08, 0.68, 0.08, M.kayuT, s * 0.78, lengkung(z) + 0.28, z, { r: 0.02 }); } } }
  if (P) P.jembatan((s, k) => { const z = J0 + k * (J1 - J0); return [s * 0.78, lengkung(z) + 0.6, z]; });


  // ---- pancaran cahaya
  if (!adat) for (const k of [0, 1, 2, 5, 6, 7]) { const a = (k + 0.5) * Math.PI / 4, x = Math.sin(a) * 2.42, z = vz + Math.cos(a) * 2.42; tabung(0.012, 0.012, 0.3, M.gelap, x, 3.1, z, { outline: false }); lampion(x, 2.8, z, 0.8); pijar(x, 2.8, z + 0.1, 1.0, 0.5); }
  for (const s of [-1, 1]) { lampion(s * 0.78, lengkung(J1) + 0.86, J1, 0.75); pijar(s * 0.78, lengkung(J1) + 0.86, J1 + 0.1, 1.1, 0.55); }
  pijar(0, 1.8, vz + 0.3, 5.4, 0.42); genang(0, 0.4, 3.0, 2.4, 0.75, 0.16); genang(0, J1 + 0.2, 1.7, 1.3, 0.5);

  // ---- lentera misi
  const POS_LENTERA = { mempelai: [-1.72, 1.0, 0.12], acara: [4.4, 7.75, 0], rundown: [-3.85, 8.75, 0], galeri: [-9.75, 1.75, 0], photobox: [9.75, 1.5, 0], ucapan: [-1.95, -7.6, 0], hadiah: [4.2, 3.3, 0] };
  pasangLentera(POS_LENTERA);

  // ---- penunjuk arah: tiga acara pertama
  papanArah(alat, papan, -2.35, 7.95);

  // ---- pohon
  const pohon = (...p) => tanamPohon(alat, ...p);

  // ---- galeri: foto dijepit pada tali di antara dua pohon
  const bidangFoto = galeriTali(alat, -8.75, 0.1);

  // ---- photobox: lengkung bunga dan kamera di tripod
  photobox(alat, P, 8.4, -0.45);

  // ---- pohon harapan untuk ucapan
  pohonHarapan(alat, 0, -9.75);

  // ---- dermaga dan perahu hadiah
  { const a = Math.atan2(-0.76, -0.65), dx = Math.sin(a), dz = Math.cos(a); for (let i = 0; i < 6; i++) kotak(1.0, 0.07, 0.24, M.kayu, 4.12 + dx * i * 0.25, 0.13, 4.45 + dz * i * 0.25, { rot: [0, a, 0], r: 0.015, thick: 0.4 }); for (const s of [-1, 1]) tabung(0.06, 0.07, 0.62, M.kayuT, 4.12 + dx * 1.25 + dz * s * 0.54, 0.24, 4.45 + dz * 1.25 - dx * s * 0.54);
    const g = new THREE.Group(); g.position.set(2.62, 0.02, 2.95); g.rotation.y = a + Math.PI / 2 + 0.15; statis.add(g); const n = 18, m = 8, pos = [], id = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = -1 + 2 * i / n, v = -1 + 2 * j / m, w = 0.5 * (1 - Math.abs(u) ** 2.6) + 0.012, s = 0.2 * Math.abs(u) ** 2.4; pos.push(u * 1.22, (0.4 + s) * Math.abs(v) ** 2.2 + s * 0.4, v * w); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = i * (m + 1) + j; id.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setIndex(id); h.computeVertexNormals(); taruh(mk(h, cat('#f3e9d2', { side: THREE.DoubleSide }), { outline: false }), 0, 0, 0, null, g);
    for (const s of [-1, 1]) taruh(mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return new THREE.Vector3(u * 1.22, 0.4 + 0.28 * Math.abs(u) ** 2.4, s * (0.5 * (1 - Math.abs(u) ** 2.6) + 0.012)); })), 24, 0.035, 6), cat('#2b6d68')), 0, 0, 0, null, g); kotak(1.7, 0.05, 0.62, M.kayu, 0, 0.2, 0, { induk: g, outline: false });
    const kado = (x, w, t, d, c, pita, z = 0, y = 0.22) => { kotak(w, t, d, cat(c), x, y + t / 2, z, { induk: g }); kotak(w * 0.16, t + 0.02, d + 0.02, cat(pita), x, y + t / 2, z, { induk: g, outline: false }); kotak(w + 0.02, t + 0.02, d * 0.16, cat(pita), x, y + t / 2, z, { induk: g, outline: false }); for (const s of [-1, 1]) taruh(mk(new THREE.TorusGeometry(0.065, 0.022, 6, 12), cat(pita), { thick: 0.35 }), x + s * 0.065, y + t + 0.05, z, [0.3, 0, s * 0.5], g); };
    kado(-0.55, 0.42, 0.36, 0.4, '#2b6d68', '#f3e9d2'); kado(0.02, 0.5, 0.46, 0.46, '#fbf3df', '#f0b43a'); kado(0.55, 0.38, 0.3, 0.38, '#f0b43a', '#17403f'); kado(0.0, 0.28, 0.2, 0.26, '#2b6d68', '#f3e9d2', 0, 0.68); }

  // ---- kebun bunga Pak Surya dan meja penyambut
  for (const [x, z] of [[-6.6, 5.7], [-6.9, 6.7], [-6.2, 7.4], [-7.6, 6.1], [-7.4, 7.3]]) rumpun(x, 0, z, 0.42, 0.42, 9, { bunga: ['mawar', 'hortensia'] });
  { const x = -5.0, z = 6.95; tabung(0.13, 0.15, 0.26, cat('#2b6d68'), x, 0.13, z); taruh(mk(new THREE.TorusGeometry(0.11, 0.02, 6, 14), M.gading, { outline: false }), x + 0.02, 0.3, z); tabung(0.02, 0.035, 0.3, cat('#2b6d68'), x + 0.2, 0.2, z, { rot: [0, 0, -0.9] }); }
  { const x = 2.45, z = 8.9; tabung(0.3, 0.36, 0.72, M.gading, x, 0.36, z, { seg: 8 }); tabung(0.44, 0.44, 0.06, M.kayu, x, 0.75, z, { seg: 8 }); rumpun(x, 0.72, z, 0.3, 0.42, 9, { alas: false, u: 0.28 }); teduh(x, z, 0.6, 0.4); }

  // ---- tepi taman
  for (let i = -8; i <= 8; i++) { if (Math.abs(i) < 2) continue; pohon(i * 2.45 + (r() - 0.5), -12 - r() * 1.4, 2.5 + r() * 0.6, 1.1, TUA, N(40)); } for (let i = -10; i <= 10; i++) pohon(i * 2.5 + 0.9, -15.4 - r(), 2.9, 1.3, JAUH, N(34), false); for (let i = -12; i <= 12; i++) tajuk(i * 2.3, 2.2, -19, 2, 2.4, 0.8, N(24), JAUH, 1.9);
  for (const s of [-1, 1]) for (let b = 0; b < 4; b++) for (let k = 0; k < 9; k++) { const x = s * (12.2 + b * 2.7 + (k % 2) * 1.1), z = -9.5 + k * 3 + r(); if (z < 13.5) pohon(x, z, 2.2 + r() * 0.6, 0.85 + r() * 0.25, b > 1 ? JAUH : TUA, N(30)); }
  // bagian depan: jalan batu berlanjut keluar, dua baris bunga rendah, dan tiang lampu. Semak gelap baru mulai jauh di luar layar
  for (let i = -8; i <= 8; i++) { const x = i * 1.85; if (Math.abs(x) < 1.4) continue; const z = 13.95 + Math.abs(i % 2) * 0.35; tajuk(x, 0.18, z - 0.25, 0.85, 0.3, 0.28, N(10), HIJAU, 0.55); if (P) P.depan(x, z, i + 8, false); else rumpun(x, 0, z, 0.78, 0.55, 12, { bunga: [['mawar', 'lili'], ['hortensia', 'mawar'], ['lili', 'hortensia']][(i + 9) % 3] }); if (i % 2) rumpun(x + 0.5, 0, 16.9, 0.9, 0.5, 12, { bunga: ['hortensia', 'mawar'] }); tajuk(i * 2.2, 0.6, 19.4 + r() * 0.5, 1.5, 0.7, 0.5, N(14), TUA, 1.15); tajuk(i * 3, 0.8, 21.6, 2, 1, 0.6, N(12), JAUH, 1.6); }
  for (const x of [-6.7, -2.1, 2.1, 6.7]) tiangLampu(alat, x, 13.4, 1.75); genang(0, 13.9, 2.6, 1.8, 0.4);
  // sudut baru: gerobak jajanan, tikar piknik, dan bangku taman
  const petakSudut = [...gerobak(alat, 7.2, 8.5), ...tikar(alat, -7.4, 9.95), ...bangku(alat, 6.9, -5.6)];
  const PETAK = [[-9.3, 4.6, 0.6], [-10, 6.6, 0.6], [8.6, 4.2, 0.55], [9.7, 7.2, 0.7], [5.2, 9.4, 0.65], [-9.6, -3.3, 0.6], [-8.2, -5.8, 0.6], [-5.6, -8.2, 0.65], [8.6, -4.3, 0.6], [5.7, -8.0, 0.65], [9.8, -6.6, 0.6], [3.9, 11.2, 0.5], [-4, 11.3, 0.5]];
  if (P) PETAK.forEach(([x, z, u], i) => P.petak(x, z, u, i)); const penanda = P ? pasangLorong(P, 'taman') : [];
  if (!P) for (const [x, z, u] of PETAK) { tajuk(x, 0.45 * u + 0.1, z, 0.95 * u, 0.6 * u, 0.4, N(14), HIJAU, 0.75); rumpun(x + 0.1, 0, z + 0.3, 0.75 * u, 0.55 * u, 8, { bunga: ['mawar', 'hortensia', 'lili'] }); }
  for (const [x, z] of [[-10.4, -5.6], [10.5, -2.8], [10.6, 4.8], [-10.6, 8.4], [10.4, 10.2]]) pohon(x, z, 2.3, 0.85, HIJAU, N(38));
  for (let i = 0; i < 150; i++) { const x = (r() * 2 - 1) * 11, z = -10 + r() * 22; if (diJalan(x, z, 0.12) || diTelaga(x, z, 0.4) || (x > -9.1 && x < -5.6 && z > 8.6 && z < 11.3) || (x > 5.9 && x < 8.5 && z > 7.7 && z < 9.3)) continue; const u = 0.26 + r() * 0.24; tempel(r() > 0.86 ? 'mawar' : 'rumput', x, u * 0.4, z, r() > 0.86 ? u * 0.6 : u, r() > 0.86 ? '#fff' : pilih(HIJAU), 0, 1); }

  // ---- papan pengumuman: tanggal dan lokasi, tempat pertama yang dilewati tamu
  if (acara) papanPengumuman(alat, acara, 2.72, 7.55);
  // pelaminan adat menggantikan paviliun, pasangan hiasannya di mulut jembatan dan di sisi pelaminan
  if (adat) { kotak(4.3, 0.42, 0.7, M.gadingT, 0, 0.22, -2.3); hiasAdat(alat, adat, { latar: [0, LT, -2.35, 0.62], pasangan: [[1.62, 0, 6.72, 0.86], [2.12, 0.1, -0.55, 0.72]] }); }
  const riuh = buatRombongan(alat, TAMU, { hemat }); selesai(); const { gerak: hidupkan, lepas } = hidup({ nK: S.kunang });

  // ---- lampu untaian: menyala sebagai kejutan lentera acara. Pada malam hari ada tambahan dari paviliun ke pepohonan
  const lampuAcara = untaian([[[3.72, 2.75, 7.5], [10.4, 3.7, 10.2], 0.35], [[-2.35, 2.85, 7.95], [-10.6, 3.5, 8.4], 0.45], [[10.4, 3.7, 10.2], [10.6, 3.5, 4.8], 0.5], [[-10.6, 3.5, 8.4], [-10.15, 3.2, 0.1], 0.7], [[2.1, 1.85, 13.4], [6.7, 1.85, 13.4], 0.4], [[-2.1, 1.85, 13.4], [-6.7, 1.85, 13.4], 0.4], ...[-1, 1].map((s) => [[s * 0.78, lengkung(J0) + 0.66, J0 + 0.1], [s * 0.78, lengkung(J1) + 0.66, J1 - 0.1], -0.62])], 0);
  if (waktu === 'malam') untaian([...(adat ? [] : [[[-2.4, 3.35, -1.1], [-10.15, 3.1, 0.1], 0.6], [[2.4, 3.35, -1.1], [10.5, 3.1, -2.8], 0.6], [[-1, 3.35, -3.4], [-10.4, 3.3, -5.6], 0.7]]), [[-10.4, 3.3, -5.6], [-10.15, 3.1, 0.1], 0.5], [[10.5, 3.1, -2.8], [10.6, 3.4, 4.8], 0.6]]);
  const kejutan = buatKejutan(alat, { mempelai: [0, 0.12, 0], rundown: [-2.35, 2.8, 7.95], galeri: [-8.7, 1.6, 0.1], photobox: [8.4, 1.4, 0.1], ucapan: [0.2, 2.2, -8.5], hadiah: [2.62, 0.6, 3.1] }, lampuAcara, alat.warnaBunga);
  const anak = buatAnak(alat, 'bocah', [[-4.8, 12.7], [-1.6, 12.35], [1.6, 12.35], [4.8, 12.7], [4.9, 13.1], [1.4, 12.95], [-1.4, 12.95], [-4.9, 13.1]]);
  const gerak = (t, dt, tenang, tt, tamu) => { hidupkan(t, dt, tenang, tt); riuh(t, tenang); anak.gerak(t, dt, tenang, tamu); kejutan.gerak(dt); };

  // ---- batas jalan kaki
  const bulat = [...TAMU.filter((d) => !d[5].y && !/duduk|selonjor/.test(d[4]) && (!hemat || d[5].inti)).map(([, x, z]) => [x, z, 0.24]), ...Object.values(POS_LENTERA).map(([x, z]) => [x, z, 0.12]), ...PETAK.map(([x, z, u]) => [x, z + 0.1, u * 0.95]), [-10.15, 0.1, 0.35], [2.45, 8.9, 0.45], [-5, 6.95, 0.2], [0, -9.75, 0.85], [9.18, 1.15, 0.3], [-6.6, 5.7, 0.45], [-6.9, 6.7, 0.5], [-6.2, 7.4, 0.45], [-7.6, 6.1, 0.5], [-7.4, 7.3, 0.5], [-5.7, 6.25, 0.3], [1.6, 9.0, 0.3], [-10.4, -5.6, 0.3], [10.5, -2.8, 0.3], [10.6, 4.8, 0.3], [-10.6, 8.4, 0.3]];
  bulat.push(...penanda); if (adat) bulat.push([-1.62, 6.72, 0.3], [1.62, 6.72, 0.3]);
  const petak = [...petakSudut, [1.55, 3.9, 7.35, 7.8], [-10.4, -7.1, -0.7, 0.45], [6.95, 9.85, -0.75, 0.0], [-3.6, -1.25, 7.8, 8.3], [1.1, 2.35, -8.7, -8.0], [-10.8, -2.2, -12, -9.6], [2.2, 10.8, -12, -9.6]];
  const BATAS = { x0: -10.7, x1: 10.7, z0: -9.6, z1: 11.9 };
  function halang(x, z, j = 0.24) {
    if (x < BATAS.x0 || x > BATAS.x1 || z < BATAS.z0 || z > BATAS.z1) return true;
    if (diTelaga(x, z, j)) return !(diJembatan(x, z, -j) || (diPulau(x, z, -j) && z > 1.02 + j * 0.6 && Math.hypot(x + 1.72, z - 1) > 0.12 + j));
    return bulat.some(([a, b, u]) => (x - a) ** 2 + (z - b) ** 2 < (u + j) ** 2) || petak.some(([a, b, d, e]) => x > a - j && x < b + j && z > d - j && z < e + j);
  }
  const tinggiTanah = (x, z) => (Math.abs(x) < 1.9 && z > vz - 1.7 && z < vz + 1.75 ? LT : diJembatan(x, z, 0.05) && z > J0 && z < J1 ? Math.max(lengkung(z), diPulau(x, z) ? 0.12 : 0) : diPulau(x, z) ? 0.12 : 0);

  return { grup: T, gerak, halang, tinggiTanah, bidangFoto, HADAP, BATAS, lentera, KABUT, nyalakan, kejut: kejutan.kejut, anak, lepas };
}
