// gedung.js - ruang resepsi di dalam gedung: pelaminan, lorong karpet, meja tamu. Sumbu dan ukuran tamu sama dengan taman.js.
import * as THREE from 'three';
import * as L from './lukis.js';
import { bengkel, HIJAU } from './alat3d.js';
import { hiasAdat } from './adat.js';
import { palet, WAKTU } from './suasana.js';
import { susunBunga, temaBunga, pasangLorong } from './bunga.js';
import { buatRombongan, buatAnak } from './tamu.js';
import { buatKejutan } from './kejutan.js';
import { prasmanan, panggungMusik, papanBunga, taliLorong } from './sudut.js';
import { squircle } from './engine/core.js';

const LT = 0.42, XD = 11.3, ZB = -10.2, TD = 8.4; // tinggi panggung, dinding samping, dinding belakang, tinggi dinding
const MEJA = [[-4.6, 4.4], [4.6, 4.4], [-4.4, 0], [4.4, 0], [-7.7, -3.3], [7.7, -3.3]];
const TIANG = [6, 3, 0, -3].flatMap((z) => [[-1.6, z], [1.6, z]]);
const POT = [[-10.4, -9.3], [10.4, -9.3], [-10.4, 4.1], [10.4, 4.1], [-10.3, 10.6], [10.3, 10.6], [-6.3, 10.9], [6.6, 10.9]];
// tempat duduk: nomor meja, nomor kursi (2 dan 3 di sisi belakang meja, menghadap kamera)
const kursi = (m, i) => { const a = i / 6 * 6.283 + 0.52; return [MEJA[m][0] + Math.sin(a) * 1.22, MEJA[m][1] + Math.cos(a) * 1.22, a + Math.PI]; };
const D = { y: 0.45, inti: 1 }, D2 = { y: 0.45 }, TAMU = [
  ['ibu', ...kursi(0, 3), 'dudukObrol', { ...D, muka: 'happy' }], ['bapak', ...kursi(0, 2), 'dudukTawa', { ...D, muka: 'grin' }], ['hijabA', ...kursi(1, 2), 'duduk', { ...D, muka: 'happy' }], ['pemuda', ...kursi(1, 3), 'dudukObrol', { ...D2, muka: 'grin' }], ['tante', ...kursi(2, 2), 'dudukTawa', { ...D, muka: 'happy' }], ['om', ...kursi(2, 4), 'duduk', { ...D2, muka: 'happy' }],
  ['nenek', ...kursi(3, 3), 'duduk', { ...D, muka: 'happy' }], ['adik', ...kursi(3, 2), 'salam', { ...D, y: 0.5, u: 0.7, muka: 'grin' }], ['hijabC', ...kursi(4, 2), 'dudukObrol', { ...D2, muka: 'happy' }], ['jas', ...kursi(5, 3), 'dudukTawa', { ...D2, muka: 'grin' }],
  ['gadis', 8.36, 0.72, 0.12, 'salam', { y: 0.48, inti: 1, muka: 'grin' }], ['mas', 8.98, 0.74, -0.1, 'duduk', { y: 0.48, inti: 1, muka: 'happy' }], ['pemuda', 9.9, 2.95, -2.6, 'main', { inti: 1 }],
  ['hijabB', -4.75, -3.35, 1.0, 'obrol', { inti: 1, muka: 'happy' }], ['jas', -3.75, -3.55, -0.75, 'minum', { inti: 1, bawa: 'gelas', muka: 'grin' }],
  ['pelayan', -8.05, 5.5, 0, 'diam', { inti: 1, muka: 'happy' }], ['tante', -8.85, 7.35, 2.7, 'bawa', { inti: 1, bawa: 'piring', muka: 'happy' }], ['om', -7.65, 7.5, 2.05, 'bawa', { bawa: 'piring', muka: 'grin' }], ['kakek', -6.55, 7.65, -0.35, 'bawa', { bawa: 'piring', muka: 'happy' }],
  ['penyanyi', 8.28, 6.75, 0, 'nyanyi', { y: 0.27, inti: 1, bawa: 'mik', muka: 'happy', ayun: 0.05 }], ['mas', 7.25, 6.35, 0.25, 'gitar', { y: 0.27, inti: 1, bawa: 'gitar', muka: 'grin', ayun: 0.035 }], ['bapak', 9.4, 5.85, -0.3, 'main', { y: 0.27, muka: 'happy', ayun: 0.035 }],
  ['kakek', 6.05, 8.95, 1.35, 'obrol', { muka: 'happy' }], ['nenek', 6.95, 9.1, -0.8, 'diam', { muka: 'grin' }],
];
const POS_LENTERA = { mempelai: [-2.3, -5.55, 0], acara: [5.0, 7.95, 0], rundown: [-5.15, 8.3, 0], galeri: [-10.5, 1.95, 0], photobox: [10.5, 1.95, 0], ucapan: [-9.75, -7.5, 0], hadiah: [9.75, -7.5, 0] };

export function buatGedung({ hemat = false, papan = [], acara = null, nama = '', adat = '', bunga = '', waktu = '' } = {}) {
  const S = WAKTU[waktu], W = palet(bunga, adat), KABUT = W.dasar, warna = W.karpet, alat = bengkel({ hemat, biji: 31, tema: temaBunga(bunga), warna: W.gedung, suasana: S }), P = susunBunga(alat, bunga), { T, statis, HADAP, r, cat, M, mk, taruh, kotak, tabung, tempel, pilih, teduh, tajuk, rumpun, pijar, genang, lampion, lentera, pasangLentera, selesai, hidup, nyalakan, untaian } = alat;
  const TOSKA = cat('#2b6d68'), TUA = cat('#1d544e'), EMAS = cat('#d9a336'), BUNGA = ['mawar', 'lili', 'hortensia'];

  // ---- lantai, lorong karpet, dan teras masuk
  const ubin = (peta, w, d, nu, nv, x, y, z) => { peta.wrapS = peta.wrapT = THREE.RepeatWrapping; peta.repeat.set(nu, nv); peta.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: peta })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; T.add(m); };
  const dasar = new THREE.Mesh(new THREE.PlaneGeometry(90, 80), cat('#12322f')); dasar.rotation.x = -Math.PI / 2; dasar.position.y = -0.06; T.add(dasar);
  ubin(L.texMarmer(W.lantai, W.kain), XD * 2, 22.8, 4, 4.03, 0, 0, 1.2); ubin(L.texKarpet(...warna), 60, 18, 46, 14, 0, -0.03, 21.6); ubin(L.texKarpet(...warna), 2.2, 30, 2, 27, 0, 0.012, 9.1);
  for (const s of [-1, 1]) kotak(0.07, 0.02, 30, EMAS, s * 1.12, 0.012, 9.1, { outline: false, r: 0.005 });

  // ---- dinding berpanel, jendela lengkung, pilar, dan lampu dinding
  const DJ = new THREE.MeshLambertMaterial({ map: L.texDinding(true, W, S) }), DP = new THREE.MeshLambertMaterial({ map: L.texDinding(false, W, S) }), LEBAR = 4.2;
  const bidang = (m, x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(LEBAR, TD), m); taruh(p, x, TD / 2, z, [0, ry, 0]); };
  for (const [x, m] of [[-10.5, DP], [-6.3, DJ], [-2.1, DP], [2.1, DP], [6.3, DJ], [10.5, DP]]) bidang(m, x, ZB, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) bidang(DJ, s * XD, -8.1 + i * LEBAR, -s * Math.PI / 2);
  const pilar = (x, z, dx, dz) => { kotak(dx, TD, dz, M.gading, x, TD / 2, z); kotak(dx + 0.12, 0.5, dz + 0.12, M.gadingT, x, 0.25, z); kotak(dx + 0.14, 0.22, dz + 0.14, EMAS, x, 5.6, z, { outline: false }); };
  for (const x of [-8.4, -4.2, 4.2, 8.4]) pilar(x, ZB + 0.12, 0.46, 0.3);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) pilar(s * (XD - 0.1), -6 + i * LEBAR, 0.3, 0.46);
  for (const x of [-8.4, 8.4]) { lampion(x, 3.3, ZB + 0.55, 1.1); pijar(x, 3.3, ZB + 0.8, 2, 0.6); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -6 + i * LEBAR; lampion(s * (XD - 0.5), 3.1, z, 1); pijar(s * (XD - 0.55), 3.1, z + 0.1, 1.7, 0.5); }

  // ---- pelaminan: panggung, tangga, latar lengkung, bangku, dan bunga
  kotak(8.2, LT, 3.3, M.gading, 0, LT / 2, -8.15); kotak(8.24, 0.07, 3.34, EMAS, 0, LT - 0.1, -8.15, { outline: false }); kotak(8.0, 0.03, 3.1, cat(warna[0]), 0, LT + 0.01, -8.15, { outline: false });
  kotak(3.2, 0.28, 0.34, M.gading, 0, 0.14, -6.35); kotak(3.4, 0.14, 0.34, M.gadingT, 0, 0.07, -6.04); kotak(2.2, 0.02, 0.36, cat(warna[0]), 0, 0.285, -6.35, { outline: false }); kotak(2.2, 0.02, 0.36, cat(warna[0]), 0, 0.145, -6.04, { outline: false });
  const gerbang = (w, h, d, m, x, z) => { const s = new THREE.Shape(), q = h - w / 2; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, q); s.absarc(0, q, w / 2, 0, Math.PI); s.lineTo(-w / 2, 0); taruh(mk(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 22 }), m), x, LT, z); };
  if (adat) hiasAdat(alat, adat, { nama, latar: [0, LT, -9.6, 1], pasangan: [[3.55, LT, -7.35, 1], [1.6, 0, 6, 0.86]] });
  else if (P) {
    if (bunga === 'padang') for (const s of [-1, 1]) { gerbang(1.9, 3.5, 0.12, M.gading, s * 2.85, -9.75); gerbang(1.3, 2.8, 0.12, M.gadingT, s * 2.85, -9.71); }
    P.latar(LT, (y, z) => { if (!nama) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), new THREE.MeshBasicMaterial({ map: L.papanNama(nama), transparent: true })); m.position.set(0, y, z); m.userData.jangan = true; statis.add(m); });
  } else {
  for (const s of [-1, 1]) { gerbang(2.1, 3.7, 0.1, EMAS, s * 2.75, -9.75); gerbang(1.94, 3.6, 0.12, M.gading, s * 2.75, -9.72); gerbang(1.3, 2.9, 0.12, M.gadingT, s * 2.75, -9.68); }
  gerbang(3.5, 5.0, 0.12, EMAS, 0, -9.6); gerbang(3.32, 4.9, 0.12, TUA, 0, -9.56);
  if (nama) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), new THREE.MeshBasicMaterial({ map: L.papanNama(nama), transparent: true })); m.position.set(0, LT + 2.75, -9.4); m.userData.jangan = true; statis.add(m); }
  for (let i = 0; i < 74; i++) { const a = Math.PI * (0.02 + 0.98 * i / 73), q = 1.7 + (r() - 0.5) * 0.24, x = Math.cos(a) * q, y = LT + 3.25 + Math.sin(a) * q; tempel(i % 2 ? 'daun1' : 'daun2', x, y, -9.38, 0.5, pilih(HIJAU), r() * 6, 0.8 + r() * 0.3); if (i % 2) tempel(pilih(BUNGA), x, y, -9.24, 0.42 + r() * 0.16, '#fff', r() * 6, 1); }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const y = LT + 3.2 - i * 0.12, x = s * (1.72 + (r() - 0.5) * 0.2); tempel('daun1', x, y, -9.36, 0.44, pilih(HIJAU), r() * 6, 0.8); if (i % 2) tempel(pilih(BUNGA), x, y, -9.22, 0.38, '#fff', r() * 6, 1); }
  }
  if (P) for (const s of [-1, 1]) { if (adat) rumpun(s * 1.9, LT, -9.0, 0.62, 0.95, 20, { u: 0.36, alas: false }); else { P.sisi(s * 2.15, LT, -8.9, s, 0.95); P.sisi(s * 3.45, LT, -8.35, s, 0.8); } P.kaki(s * 3.0, 0, -6.15, s, 1.15); }
  else for (const s of [-1, 1]) { rumpun(s * 1.9, LT, -9.0, 0.62, 0.95, 20, { bunga: BUNGA, u: 0.36, alas: false }); rumpun(s * 3.35, LT, -8.7, 0.6, 0.72, 16, { bunga: BUNGA, u: 0.36, alas: false }); rumpun(s * 2.6, 0, -6.2, 0.62, 0.42, 14, { bunga: BUNGA, u: 0.32 }); rumpun(s * 3.65, 0, -6.2, 0.55, 0.36, 12, { bunga: BUNGA, u: 0.32 }); }
  kotak(2.3, 0.3, 0.7, M.gading, 0, LT + 0.32, -8.75, { r: 0.08 }); kotak(2.14, 0.12, 0.62, TOSKA, 0, LT + 0.51, -8.73, { r: 0.05 }); kotak(2.3, 0.7, 0.16, M.gading, 0, LT + 0.82, -9.02, { r: 0.07 }); for (const s of [-1, 1]) { kotak(0.18, 0.42, 0.66, M.gading, s * 1.1, LT + 0.62, -8.74, { r: 0.06 }); tabung(0.05, 0.05, 0.18, EMAS, s * 1.0, LT + 0.09, -8.5); }
  pijar(0, 2.3, -8.0, 3.6, 0.36); genang(0, -7.4, 3.8, 1.7, 0.6, LT + 0.05); genang(0, -5.1, 2.6, 1.2, 0.4);

  // ---- lampu gantung di depan dinding belakang
  for (const x of [-5.6, 5.6]) { const y = 6.3, z = -8.1; tabung(0.02, 0.02, 2.4, EMAS, x, y + 1.4, z, { outline: false }); for (const [q, dy, n] of [[0.95, 0, 9], [0.52, 0.5, 6]]) { taruh(mk(new THREE.TorusGeometry(q, 0.045, 7, 30), EMAS), x, y + dy, z, [Math.PI / 2, 0, 0]); for (let i = 0; i < n; i++) { const a = i / n * 6.283; lampion(x + Math.cos(a) * q, y + dy + 0.16, z + Math.sin(a) * q, 0.62); } } taruh(mk(squircle(0.16, 0.24, 0.16, 2.2, 14), EMAS), x, y - 0.1, z); pijar(x, y + 0.2, z + 1, 4.2, 0.6); }
  statis.traverse((o) => { if (o.isMesh && o.position.y > 5.7) o.castShadow = false; }); // bayangan lampu gantung jatuh ke latar pelaminan dan tampak seperti noda

  // ---- meja tamu bundar dengan enam kursi
  for (const [x, z] of MEJA) {
    tabung(0.86, 0.96, 0.72, TOSKA, x, 0.36, z, { seg: 26 }); tabung(0.9, 0.9, 0.05, M.gading, x, 0.75, z, { seg: 30 }); teduh(x, z + 0.1, 1.75, 1.4); genang(x, z, 1.9, 1.5, 0.3);
    if (P) P.meja(x, 0.78, z); else { rumpun(x, 0.78, z, 0.3, 0.44, 9, { bunga: BUNGA, alas: false, u: 0.27 }); tabung(0.12, 0.09, 0.16, EMAS, x, 0.84, z, { outline: false }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.52, g = new THREE.Group(); g.position.set(x + Math.sin(a) * 1.24, 0, z + Math.cos(a) * 1.24); g.rotation.y = a; statis.add(g);
      kotak(0.42, 0.07, 0.4, TOSKA, 0, 0.46, 0, { induk: g, r: 0.03, thick: 0.4 }); kotak(0.44, 0.09, 0.42, M.gading, 0, 0.39, 0, { induk: g, r: 0.03, thick: 0.4 }); kotak(0.42, 0.46, 0.05, M.gading, 0, 0.76, 0.2, { induk: g, r: 0.03, thick: 0.4 }); for (const p of [-1, 1]) for (const q of [-1, 1]) kotak(0.045, 0.38, 0.045, M.gading, p * 0.17, 0.19, q * 0.16, { induk: g, outline: false });
      taruh(mk(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 16), TOSKA, { thick: 0.35 }), x + Math.sin(a) * 0.64, 0.785, z + Math.cos(a) * 0.64); }
  }
  // ---- meja prasmanan dan panggung musik
  const petakSudut = [...prasmanan(alat, -8, 6.4), ...panggungMusik(alat, 8.3, 6.5)];

  for (const x of [6.5, 10.1]) { tabung(0.035, 0.045, 3.0, EMAS, x, 1.5, 5.5, { outline: false }); taruh(mk(new THREE.SphereGeometry(0.08, 12, 9), EMAS, { thick: 0.4 }), x, 3.03, 5.5); }
  // ---- halaman depan: tali pembatas, papan bunga, dan pot, supaya bagian bawah layar tidak kosong
  { const w = alat.warnaBunga; taliLorong(alat, [-1.5, 1.5], 13.3, 18.1, 3); for (const s of [-1, 1]) { papanBunga(alat, s * 3.5, 13.25, ['Selamat', 'Menempuh Hidup Baru'], s < 0 ? ['#fff6e4', '#1d544e', w] : ['#1d544e', '#fff3da', w]); for (const [x, z] of [[7.4, 14.3], [9.8, 14.9], [5.6, 15.4], [2.5, 16.4]]) { tabung(0.4, 0.3, 0.5, M.gading, s * x, 0.25, z, { seg: 18 }); tabung(0.42, 0.42, 0.06, EMAS, s * x, 0.5, z, { seg: 18, outline: false }); rumpun(s * x, 0.52, z, 0.5, 0.62, 15, { alas: false, u: 0.34 }); teduh(s * x, z + 0.05, 0.62, 0.42); } genang(s * 3.5, 14.1, 2.6, 1.5, 0.4); } }

  // tiang bunga di kanan kiri lorong
  const penanda = P ? pasangLorong(P, 'gedung', (x, z) => adat && z > 4.4) : [];
  if (!P) for (const [x, z] of TIANG) { if (adat && z === 6) continue; tabung(0.2, 0.24, 0.1, M.gadingT, x, 0.05, z); tabung(0.075, 0.1, 1.0, M.gading, x, 0.55, z); tabung(0.2, 0.1, 0.14, EMAS, x, 1.1, z); rumpun(x, 1.1, z, 0.34, 0.46, 12, { bunga: BUNGA, alas: false, u: 0.28 }); teduh(x, z, 0.42, 0.3); }
  for (const [x, z] of POT) { tabung(0.36, 0.27, 0.56, M.gading, x, 0.28, z, { seg: 18 }); tabung(0.38, 0.38, 0.07, EMAS, x, 0.55, z, { seg: 18, outline: false }); tabung(0.04, 0.06, 0.9, cat('#4a382f'), x, 0.95, z, { outline: false }); tajuk(x, 1.65, z, 0.62, 0.72, 0.5, 26, HIJAU, 0.62); teduh(x, z, 0.7, 0.5); }
  for (const s of [-1, 1]) for (let i = 2; i < 5; i++) { const x = s * (2.5 + i * 1.95); if (!P || !['rustik', 'merah', 'padang'].includes(bunga)) kotak(1.8, 0.4, 0.42, M.gading, x, 0.2, 12.75); if (P) P.depan(x, 12.8, i + (s > 0 ? 1 : 0), true); else rumpun(x, 0.32, 12.8, 0.85, 0.42, 13, { bunga: BUNGA, alas: false }); }

  // ---- papan tanggal dan lokasi, papan susunan acara
  const kaki = (x, z, w) => { for (const s of [-1, 1]) { kotak(0.09, 2.5, 0.09, EMAS, x + s * w, 1.25, z - 0.1); kotak(0.36, 0.07, 0.5, M.gadingT, x + s * w, 0.035, z - 0.05); taruh(mk(new THREE.SphereGeometry(0.09, 12, 9), EMAS), x + s * w, 2.55, z - 0.1); } teduh(x, z + 0.1, w * 1.5, 0.45); };
  if (acara) { const x = 2.6, z = 7.55, g = new THREE.Group(); kaki(x, z, 1.06); g.position.set(x, 1.58, z); g.rotation.x = -0.24; statis.add(g); kotak(2.02, 1.72, 0.08, TOSKA, 0, 0, 0, { induk: g }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.56), new THREE.MeshBasicMaterial({ map: L.papanAcara(acara) })); m.position.z = 0.05; m.userData.jangan = true; g.add(m); rumpun(x + 1.22, 2.3, z - 0.02, 0.2, 0.26, 6, { bunga: BUNGA, alas: false }); rumpun(x + 1.04, 0, z + 0.12, 0.34, 0.34, 7, { bunga: BUNGA }); }
  { const x = -2.5, z = 7.85, A = papan.length ? papan.slice(0, 3) : [['', 'Susunan acara']], g = new THREE.Group(), n = A.length, t = n * 0.52 + 0.18; kaki(x, z, 1.24); g.position.set(x, 2.32 - t / 2, z); g.rotation.x = -0.24; statis.add(g); kotak(2.36, t, 0.08, TOSKA, 0, 0, 0, { induk: g });
    A.forEach(([a, b], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.44), new THREE.MeshBasicMaterial({ map: L.papanTulis(a, b) })); m.position.set(0, ((n - 1) / 2 - i) * 0.52, 0.05); m.userData.jangan = true; g.add(m); }); rumpun(x - 1.4, 2.3, z - 0.02, 0.2, 0.26, 6, { bunga: BUNGA, alas: false }); rumpun(x - 1.22, 0, z + 0.12, 0.34, 0.34, 7, { bunga: BUNGA }); }

  // ---- meja penerima tamu di samping Mbak Rani
  { const x = 3.55, z = 9.75; kotak(2.0, 0.74, 0.6, TOSKA, x, 0.37, z, { r: 0.05 }); kotak(2.12, 0.07, 0.7, M.gading, x, 0.77, z); kotak(1.7, 0.5, 0.02, M.gading, x, 0.38, z + 0.31, { outline: false }); kotak(1.6, 0.42, 0.02, TOSKA, x, 0.38, z + 0.32, { outline: false }); kotak(0.52, 0.04, 0.36, cat('#fbf3df'), x - 0.45, 0.83, z + 0.03, { rot: [0, 0.12, 0], thick: 0.35 }); rumpun(x + 0.55, 0.78, z, 0.3, 0.42, 9, { bunga: BUNGA, alas: false, u: 0.28 }); teduh(x, z + 0.15, 1.5, 0.6); }

  // ---- galeri: empat foto di panel berdiri
  const bidangFoto = []; { const x = -9.05, z = 0.55, g = new THREE.Group(); g.position.set(x, 1.6, z); g.rotation.x = -0.2; statis.add(g); kotak(3.2, 1.36, 0.1, M.gading, 0, 0, 0, { induk: g }); kotak(3.04, 1.2, 0.02, TUA, 0, 0, 0.05, { induk: g, outline: false }); for (const s of [-1, 1]) { kotak(0.09, 1.2, 0.09, EMAS, x + s * 1.35, 0.6, z - 0.08); kotak(0.14, 0.06, 0.62, M.gadingT, x + s * 1.35, 0.03, z); }
    for (let i = 0; i < 4; i++) { const dx = -1.11 + i * 0.74; kotak(0.66, 0.86, 0.03, M.gading, dx, 0, 0.07, { induk: g, r: 0.01, thick: 0.4 }); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.6), new THREE.MeshBasicMaterial({ color: '#9fb4a8' })); f.scale.setScalar(1.08); f.position.set(dx, 0.04, 0.088); f.userData.jangan = true; g.add(f); bidangFoto.push(f); }
    for (const dx of [-0.75, 0.75]) { kotak(0.3, 0.06, 0.12, EMAS, dx, 0.74, 0.14, { induk: g, thick: 0.35 }); } teduh(x, z + 0.2, 2, 0.5); genang(x, z + 1.1, 1.9, 1.1, 0.4); rumpun(x - 1.5, 0, z + 0.2, 0.32, 0.36, 8, { bunga: BUNGA }); }

  // ---- photobox: tirai, bunga di dua sudut, bangku, dan kamera
  { const x = 8.75, z = 0.25; for (let i = 0; i < 15; i++) tabung(0.1, 0.12, 2.3, i % 2 ? TOSKA : TUA, x - 1.26 + i * 0.18, 1.2, z, { outline: false, seg: 8 }); for (const s of [-1, 1]) kotak(0.1, 2.6, 0.1, EMAS, x + s * 1.42, 1.3, z); kotak(3.0, 0.1, 0.12, EMAS, x, 2.55, z); teduh(x, z + 0.2, 1.9, 0.5);
    if (P) P.foto(x, z + 0.2); else { rumpun(x - 1.15, 2.1, z + 0.2, 0.62, 0.55, 20, { bunga: BUNGA, alas: false, u: 0.36 }); rumpun(x - 1.35, 1.6, z + 0.2, 0.3, 0.5, 10, { bunga: BUNGA, alas: false, u: 0.32 }); rumpun(x + 1.2, 0, z + 0.3, 0.6, 0.62, 18, { bunga: BUNGA, u: 0.36 }); }
    kotak(1.35, 0.1, 0.42, M.gading, x - 0.1, 0.46, z + 0.5, { r: 0.04 }); for (const s of [-1, 1]) kotak(0.09, 0.42, 0.36, EMAS, x - 0.1 + s * 0.54, 0.21, z + 0.5); genang(x, z + 1.3, 1.8, 1.1, 0.4);
    const g = new THREE.Group(); g.position.set(x + 0.8, 0, z + 2.05); g.rotation.y = Math.PI + 0.42; statis.add(g); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; taruh(mk(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 6), M.gelap, { outline: false }), Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17, [-Math.sin(a) * 0.34, 0, Math.cos(a) * 0.34], g); } kotak(0.44, 0.31, 0.24, M.gelap, 0, 1.17, 0, { induk: g, r: 0.05 }); kotak(0.17, 0.09, 0.15, M.gelap, 0, 1.36, 0, { induk: g }); taruh(mk(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 18), M.gading), 0, 1.17, 0.18, [Math.PI / 2, 0, 0], g); teduh(x + 0.8, z + 2.05, 0.42, 0.3); }

  // ---- papan harapan untuk ucapan, dengan buku tamu
  { const x = -7.4, z = -8.5, g = new THREE.Group(); g.position.set(x, 1.75, z); g.rotation.x = -0.16; statis.add(g); kotak(2.9, 1.9, 0.1, EMAS, 0, 0, 0, { induk: g }); kotak(2.74, 1.74, 0.04, TUA, 0, 0, 0.05, { induk: g, outline: false }); for (const s of [-1, 1]) kotak(0.1, 1.1, 0.1, EMAS, x + s * 1.2, 0.5, z);
    for (let j = 0; j < 3; j++) { kotak(2.6, 0.015, 0.015, M.gading, 0, 0.72 - j * 0.56, 0.09, { induk: g, outline: false }); for (let i = 0; i < 6; i++) { const m = kotak(0.3, 0.4, 0.015, (i + j * 2) % 7 === 3 ? EMAS : cat('#fbf3df'), -1.06 + i * 0.425 + (r() - 0.5) * 0.05, 0.5 - j * 0.56, 0.1, { induk: g, r: 0.006, thick: 0.35, rot: [0, 0, (r() - 0.5) * 0.18] }); m.castShadow = false; } } teduh(x, z + 0.2, 1.9, 0.5);
    kotak(1.3, 0.08, 0.5, M.gading, x + 0.6, 0.72, z + 0.95); kotak(1.2, 0.66, 0.42, TOSKA, x + 0.6, 0.34, z + 0.95, { r: 0.04 }); kotak(0.42, 0.04, 0.3, cat('#fbf3df'), x + 0.4, 0.79, z + 0.97, { rot: [0, 0.15, 0], thick: 0.35 }); tabung(0.08, 0.06, 0.18, M.gelap, x + 0.95, 0.85, z + 0.92); tabung(0.012, 0.012, 0.3, EMAS, x + 0.97, 1.0, z + 0.92, { rot: [0, 0, -0.25], outline: false }); genang(x, z + 1.7, 1.8, 1.1, 0.4); }

  // ---- meja hadiah
  { const x = 7.4, z = -8.4; kotak(2.9, 0.7, 0.95, TOSKA, x, 0.35, z, { r: 0.05 }); kotak(3.02, 0.07, 1.05, M.gading, x, 0.74, z); teduh(x, z + 0.3, 2, 0.8); genang(x, z + 1.7, 1.8, 1.1, 0.4);
    const kado = (dx, w, t, d, c, pita, dz = 0, y = 0.78) => { const kx = x + dx, kz = z + dz; kotak(w, t, d, cat(c), kx, y + t / 2, kz); kotak(w * 0.16, t + 0.02, d + 0.02, cat(pita), kx, y + t / 2, kz, { outline: false }); kotak(w + 0.02, t + 0.02, d * 0.16, cat(pita), kx, y + t / 2, kz, { outline: false }); for (const s of [-1, 1]) taruh(mk(new THREE.TorusGeometry(0.07, 0.024, 6, 12), cat(pita), { thick: 0.35 }), kx + s * 0.07, y + t + 0.05, kz, [0.3, 0, s * 0.5]); };
    kado(-1.0, 0.62, 0.5, 0.56, '#2b6d68', '#f3e9d2'); kado(-0.3, 0.56, 0.4, 0.5, '#fbf3df', '#d9a336', 0.08); kado(0.36, 0.6, 0.62, 0.54, '#17403f', '#d9a336', -0.1); kado(-0.86, 0.36, 0.26, 0.34, '#f0b43a', '#17403f', 0, 1.28); kado(0.36, 0.34, 0.24, 0.32, '#fbf3df', '#2b6d68', -0.1, 1.4); kado(-1.75, 0.6, 0.5, 0.56, '#fbf3df', '#2b6d68', 0.5, 0); kado(1.0, 0.44, 0.34, 0.42, '#2b6d68', '#f3e9d2', 0.12); }

  // ---- mikrofon untuk Pak Surya
  { const x = 3.3, z = -4.0; tabung(0.2, 0.22, 0.05, M.gelap, x, 0.025, z); tabung(0.022, 0.022, 1.02, M.gelap, x, 0.53, z, { outline: false }); taruh(mk(squircle(0.07, 0.09, 0.07, 2.2, 12), EMAS), x, 1.08, z - 0.03); teduh(x, z, 0.3, 0.2); }

  const riuh = buatRombongan(alat, TAMU, { hemat }); pasangLentera(POS_LENTERA); selesai(); const { gerak: hidupkan, lepas } = hidup({ z0: -2.6 });

  // ---- lampu untaian memancar dari atas pelaminan ke dinding samping, jadi tidak melintang di depan mempelai, ditambah lampu di tepi karpet dan di panggung musik: menyala sebagai kejutan lentera acara. Pada malam hari ada tambahan di sepanjang dinding
  const lampuAcara = untaian([-1, 1].flatMap((s) => [...[[s * 11.1, 5.4, -3.2, 0.9], [s * 11.1, 5.4, -7.2, 0.6]].map(([x, y, z, t]) => [[s * 0.5, 7.6, -9.8], [x, y, z], t]), [[s * 1.24, 0.13, 12.4], [s * 1.24, 0.13, -5.7], 0]]).concat([[[6.5, 2.95, 5.5], [10.1, 2.95, 5.5], 0.3], [[6.5, 2.35, 5.5], [10.1, 2.35, 5.5], 0.3], [[3.66, 2.62, 7.45], [6.5, 2.95, 5.5], 0.3], [[-3.74, 2.62, 7.75], [-6.05, 2.72, 6.0], 0.3]]), 0);
  if (waktu === 'malam') untaian([-1, 1].flatMap((s) => Array.from({ length: 5 }, (_, i) => [[s * (XD - 0.35), 5.3, -6 + i * LEBAR], [s * (XD - 0.35), 5.3, -6 + (i + 1) * LEBAR], 0.7])).concat([[[-10.9, 5.3, ZB + 0.4], [-8.4, 5.3, ZB + 0.4], 0.5], [[8.4, 5.3, ZB + 0.4], [10.9, 5.3, ZB + 0.4], 0.5]]));
  const kejutan = buatKejutan(alat, { mempelai: [0, LT, -7.35], rundown: [-2.5, 2.3, 7.85], galeri: [-9.05, 1.6, 0.55], photobox: [8.75, 1.4, 0.9], ucapan: [-7.4, 1.9, -8.3], hadiah: [7.4, 1.0, -8.2] }, lampuAcara, alat.warnaBunga);
  const anak = buatAnak(alat, 'bocah', [[-5.9, 2.2], [0, 2.25], [5.9, 2.2], [6.6, -0.4], [5.6, -2.0], [0, -1.6], [-5.4, -1.9], [-6.4, -0.2]]);
  const gerak = (t, dt, tenang, tt, tamu) => { hidupkan(t, dt, tenang, tt); riuh(t, tenang); anak.gerak(t, dt, tenang, tamu); kejutan.gerak(dt); };

  // ---- batas jalan kaki
  const bulat = [...TAMU.filter((d) => !d[5].y && (!hemat || d[5].inti)).map(([, x, z]) => [x, z, 0.24]), ...Object.values(POS_LENTERA).map(([x, z]) => [x, z, 0.12]), ...MEJA.map(([x, z]) => [x, z, 1.42]), ...(P ? [...penanda, ...(adat ? [[-1.6, 6, 0.34], [1.6, 6, 0.34]] : [])] : TIANG.map(([x, z]) => [x, z, adat && z === 6 ? 0.34 : 0.24])), ...POT.map(([x, z]) => [x, z, 0.4]), [9.55, 2.3, 0.28], [3.3, -4.6, 0.3], [3.3, -4.0, 0.2], [1.75, 9.5, 0.3]];
  const petak = [...petakSudut, [-4.15, 4.15, -10, -5.85], [-10.7, -7.4, 0.25, 0.85], [7.25, 10.3, 0, 0.95], [1.42, 3.78, 7.3, 7.75], [-3.85, -1.15, 7.55, 8.05], [2.5, 4.6, 9.4, 10.1], [-8.9, -5.9, -10, -7.2], [5.35, 8.95, -10, -7.6]];
  const BATAS = { x0: -10.7, x1: 10.7, z0: -9.4, z1: 11.9 };
  const halang = (x, z, j = 0.24) => x < BATAS.x0 || x > BATAS.x1 || z < BATAS.z0 || z > BATAS.z1 || bulat.some(([a, b, u]) => (x - a) ** 2 + (z - b) ** 2 < (u + j) ** 2) || petak.some(([a, b, d, e]) => x > a - j && x < b + j && z > d - j && z < e + j);
  const tinggiTanah = (x, z) => (Math.abs(x) < 4.1 && z > -9.8 && z < -6.5 ? LT : 0);
  return { grup: T, gerak, halang, tinggiTanah, bidangFoto, HADAP, BATAS, lentera, KABUT, nyalakan, kejut: kejutan.kejut, anak, lepas };
}
