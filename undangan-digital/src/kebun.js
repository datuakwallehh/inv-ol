// kebun.js - pesta kebun di halaman rumput, tanpa kolam: pelaminan di ujung jalan batu, kursi tamu berbaris, dan meja panjang di bawah lampu.
// Sumbu dan ukuran tamu sama dengan taman.js. Pelaminan memakai letak yang sama dengan gedung.js, jadi latar bunga dan latar adat bisa dipakai di sini.
import * as THREE from 'three';
import * as L from './lukis.js';
import { bengkel, HIJAU } from './alat3d.js';
import { hiasAdat } from './adat.js';
import { susunBunga, temaBunga, pasangLorong } from './bunga.js';
import { buatRombongan, buatAnak } from './tamu.js';
import { buatKejutan } from './kejutan.js';
import { gerobak, tikar, bangku, tiangLampu, panggungMusik } from './sudut.js';
import { jalanBatu, papanArah, tanamPohon, galeriTali, photobox, pohonHarapan, papanPengumuman } from './halaman.js';
import { palet, WAKTU } from './suasana.js';

const LT = 0.42; // tinggi panggung
const BUNDAR = [[0, 10.6, 1.8], [0, -5.0, 1.55], [-7.3, -7.3, 1.35], [7.3, -6.1, 1.35], [8.6, 1.7, 1.3], [-8.5, 1.9, 1.35], [7.6, 8.3, 1.0], [-7.3, 9.4, 1.2]];
const silang = (x) => 1.95 + 0.4 * Math.sin(x * 0.42);
function diJalan(x, z, m = 0) {
  if (Math.abs(x) < 1.0 + m && z > -5.8 && z < 19.5) return true;
  if (Math.abs(x) < 8.6 + m && Math.abs(z - silang(x)) < 0.66 + m) return true;
  if (Math.abs(Math.abs(x) - 5.25 - 0.55 * Math.sin((z + 6) * 0.42)) < 0.5 + m && z > -6.4 && z < 2) return true;
  if (Math.abs(x) < 7.6 && Math.abs(z - 9.2 + 0.016 * x * (x + 5)) < 0.5 + m) return true;
  return BUNDAR.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m);
}

const BARIS = [-3.55, -2.45, -1.35, -0.25], KOLOM = [2.2, 2.84, 3.48, 4.12];
const MEJA = [[-5.0, 4.95], [5.0, 4.95]], TEMPAT_DUDUK = [-1.5, -0.5, 0.5, 1.5];
const D = { y: 0.45, inti: 1 }, D2 = { y: 0.45 }, depan = 2.75;
const TAMU = [
  // meja panjang, di sisi yang menghadap jalan masuk
  ['ibu', -6.5, 4.12, 0.2, 'dudukObrol', { ...D, muka: 'happy' }], ['bapak', -5.5, 4.12, -0.2, 'dudukTawa', { ...D, muka: 'grin' }], ['hijabA', -3.5, 4.12, 0, 'duduk', { ...D, muka: 'happy' }],
  ['tante', 3.5, 4.12, 0.15, 'dudukTawa', { ...D, muka: 'happy' }], ['om', 4.5, 4.12, -0.2, 'dudukObrol', { ...D2, muka: 'grin' }], ['hijabC', 6.5, 4.12, -0.1, 'duduk', { ...D, muka: 'happy' }],
  // barisan kursi di depan pelaminan
  ['nenek', 2.2, -2.45, depan, 'duduk', { ...D, muka: 'happy' }], ['kakek', 2.84, -2.45, -depan, 'dudukObrol', { ...D, muka: 'grin' }], ['jas', -2.84, -1.35, depan, 'dudukObrol', { ...D2, muka: 'grin' }], ['gadis', -2.2, -1.35, -depan, 'duduk', { ...D, muka: 'happy' }], ['adik', -4.12, -3.55, 3.0, 'duduk', { ...D2, u: 0.7, muka: 'grin' }],
  // photobox
  ['hijabB', -8.78, 0.85, 0.12, 'salam', { y: 0.46, inti: 1, muka: 'grin' }], ['mas', -8.16, 0.85, -0.1, 'duduk', { y: 0.46, inti: 1, muka: 'happy' }], ['pemuda', -7.2, 2.75, -2.6, 'main', { inti: 1 }],
  // panggung musik
  ['penyanyi', -7.92, -3.35, 0, 'nyanyi', { y: 0.27, inti: 1, bawa: 'mik', muka: 'happy', ayun: 0.05 }], ['mas', -8.95, -3.75, 0.25, 'gitar', { y: 0.27, inti: 1, bawa: 'gitar', muka: 'grin', ayun: 0.035 }], ['bapak', -6.8, -4.25, -0.3, 'main', { y: 0.27, muka: 'happy', ayun: 0.035 }],
  // gerobak, tikar, dan bangku
  ['penjual', -6.05, 7.95, -0.35, 'obrol', { inti: 1, muka: 'grin' }], ['tante', -8.75, 8.95, 2.3, 'bawa', { inti: 1, bawa: 'piring', muka: 'happy' }], ['om', -5.55, 9.0, -0.7, 'bawa', { bawa: 'piring', muka: 'happy' }],
  ['hijabA', 5.35, 10.35, 0.75, 'dudukObrol', { y: 0.1, inti: 1, muka: 'happy' }], ['pemuda', 6.2, 9.9, 0.1, 'selonjor', { y: 0.1, inti: 1, muka: 'grin' }], ['gadis', 7.2, 10.4, -0.8, 'dudukTawa', { y: 0.1, inti: 1, muka: 'happy' }],
  ['kakek', 9.0, 4.0, 0.35, 'dudukObrol', { y: 0.46, inti: 1, muka: 'happy' }], ['ibu', 9.75, 4.0, -0.3, 'dudukTawa', { y: 0.46, muka: 'grin' }],
];
const POS_LENTERA = { mempelai: [-2.35, -5.35, 0], acara: [4.4, 7.75, 0], rundown: [-4.4, 8.15, 0], galeri: [10.35, 1.75, 0], photobox: [-10.2, 1.9, 0], ucapan: [-9.6, -7.35, 0], hadiah: [9.6, -6.4, 0] };
const PETAK = [[6.9, -2.7, 0.75], [9.3, -3.5, 0.65], [8.3, -1.6, 0.5], [-9.9, 5.0, 0.6], [-9.9, -1.2, 0.5], [2.6, 11.5, 0.5], [-2.7, 11.6, 0.5], [-4.6, 11.2, 0.55], [9.9, -8.3, 0.6], [-4.75, -8.6, 0.55]];
const KEBUN_SURYA = [[8.9, 6.3], [9.7, 6.9], [9.9, 7.9], [9.3, 8.9]];

export function buatKebun({ hemat = false, papan = [], acara = null, nama = '', adat = '', bunga = '', waktu = '' } = {}) {
  const S = WAKTU[waktu], KABUT = S.kabut || '#1a4038', alat = bengkel({ hemat, biji: 53, tema: temaBunga(bunga), warna: palet(bunga, adat).taman, suasana: S }), P = susunBunga(alat, bunga);
  const { T, statis, HADAP, r, cat, M, mk, taruh, kotak, tabung, tempel, rebah, pilih, N, teduh, tajuk, rumpun, lembar, oval, pijar, genang, lampion, lentera, pasangLentera, selesai, hidup, nyalakan, untaian } = alat;
  const TUA = ['#235a4c', '#2b6853', '#1f5149', '#34705a'], JAUH = ['#1c4c45', '#22574c', '#1a4640'], KAIN = cat('#2b6d68'), EMAS = cat('#d9a336'), BUNGA = ['mawar', 'lili', 'hortensia'], pohon = (...p) => tanamPohon(alat, ...p);

  // ---- halaman rumput dengan jalur bekas potong, dan jalan batu
  const tRumput = L.texRumput(S.rumput); tRumput.wrapS = tRumput.wrapT = THREE.RepeatWrapping; tRumput.repeat.set(14, 12); tRumput.anisotropy = 8;
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(84, 72), new THREE.MeshLambertMaterial({ map: tRumput })); tanah.rotation.x = -Math.PI / 2; tanah.receiveShadow = true; T.add(tanah);
  { const jalur = new THREE.MeshBasicMaterial({ color: '#e9f3a8', transparent: true, opacity: waktu === 'malam' ? 0.035 : 0.085, depthWrite: false }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 26), jalur); m.rotation.x = -Math.PI / 2; m.position.set((i - 4) * 2.7, 0.008, 1.2); T.add(m); } }
  jalanBatu(alat, diJalan);

  // ---- pelaminan: panggung kayu di ujung jalan, dengan pergola dan lengkung bulan
  kotak(8.2, LT, 3.3, M.gading, 0, LT / 2, -8.15); kotak(8.3, 0.08, 3.4, M.kayu, 0, LT - 0.02, -8.15); for (let i = 1; i < 14; i++) kotak(0.02, 0.012, 3.36, M.kayuT, -4.15 + i * 0.593, LT + 0.022, -8.15, { outline: false });
  kotak(3.2, 0.28, 0.34, M.kayu, 0, 0.14, -6.35); kotak(3.4, 0.14, 0.34, M.kayu, 0, 0.07, -6.04); teduh(0, -6.1, 4.6, 0.8);
  if (adat) hiasAdat(alat, adat, { nama, latar: [0, LT, -9.6, 1], pasangan: [[3.55, LT, -7.35, 1], [1.62, 0, 3.35, 0.86]] });
  else if (P) P.latar(LT, (y, z) => { if (!nama) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), new THREE.MeshBasicMaterial({ map: L.papanNama(nama), transparent: true })); m.position.set(0, y, z); m.userData.jangan = true; statis.add(m); });
  else {
    for (const s of [-1, 1]) for (const z of [-8.35, -9.6]) { kotak(0.17, 4.0, 0.17, M.kayu, s * 2.75, LT + 2, z); kotak(0.3, 0.22, 0.3, M.gading, s * 2.75, LT + 0.1, z); }
    for (const z of [-8.35, -9.6]) kotak(6.5, 0.2, 0.15, M.kayu, 0, LT + 4.0, z); for (let i = 0; i < 11; i++) kotak(0.11, 0.13, 2.1, M.kayuT, (i - 5) * 0.6, LT + 4.15, -8.97, { thick: 0.4 });
    // tirai kain di kedua sisi, diikat di tengah
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const u = i / 6, x = s * (2.62 - u * 0.95), ikat = s * (2.62 - u * 0.34); for (const [y0, y1, a, b] of [[4.0, 2.0, x, ikat], [2.0, 0.05, ikat, s * (2.66 - u * 0.62)]]) { const d = new THREE.Vector3(b - a, y1 - y0, 0), m = mk(new THREE.CylinderGeometry(0.075, 0.075, d.length(), 7), i % 2 ? M.gading : M.gadingT, { outline: false }); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.position.set((a + b) / 2, LT + (y0 + y1) / 2, -8.62); statis.add(m); } }
    for (const s of [-1, 1]) kotak(0.44, 0.1, 0.2, EMAS, s * 2.45, LT + 2.0, -8.6, { r: 0.04, thick: 0.4 });
    taruh(mk(new THREE.CylinderGeometry(1.42, 1.42, 0.07, 52), cat('#fff0cf', { emissive: '#c98a34', emissiveIntensity: 0.4 })), 0, LT + 1.85, -9.2, [Math.PI / 2 - 0.1, 0, 0]);
    for (let i = 0; i < 92; i++) { const a = i / 92 * 6.2832, q = 1.44 + (r() - 0.5) * 0.18, x = Math.cos(a) * q, y = LT + 1.85 + Math.sin(a) * q; tempel(i % 2 ? 'daun1' : 'daun2', x, y, -9.08, 0.42, pilih(HIJAU), r() * 6, 0.95); if (i % 2) tempel(pilih(BUNGA), x, y, -8.95, 0.36 + r() * 0.16, '#fff', r() * 6, 1); }
    // sulur dan bunga di balok depan, lebih lebat di kedua ujung
    for (let i = 0; i < 74; i++) { const u = i / 73 * 2 - 1, x = u * 3.2, b = 0.12 + Math.abs(u) ** 2 * 0.75, y = LT + 4.1 - r() * b; tempel(i % 2 ? 'daun1' : 'daun2', x, y, -8.2, 0.46, pilih(HIJAU), r() * 6, 0.85 + r() * 0.2); if (i % 2) tempel(pilih(BUNGA), x + 0.05, y, -8.1, 0.36 + r() * 0.14, '#fff', r() * 6, 1); }
    if (nama) { kotak(2.7, 0.62, 0.07, M.kayuT, 0, LT + 3.58, -7.98, { rot: [-0.14, 0, 0] }); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({ map: L.papanNama(nama), transparent: true })); m.position.set(0, LT + 3.58, -7.93); m.rotation.x = -0.14; m.userData.jangan = true; statis.add(m); }
  }
  if (P) for (const s of [-1, 1]) { if (adat) rumpun(s * 1.9, LT, -9.0, 0.62, 0.95, 20, { u: 0.36, alas: false }); else { P.sisi(s * 2.15, LT, -8.9, s, 0.95); P.sisi(s * 3.45, LT, -8.35, s, 0.8); } P.kaki(s * 3.0, 0, -6.15, s, 1.15); }
  else for (const s of [-1, 1]) { rumpun(s * 1.75, LT, -8.75, 0.5, 0.6, 14, { bunga: BUNGA, u: 0.36, alas: false }); rumpun(s * 3.45, LT, -8.2, 0.52, 0.66, 14, { bunga: BUNGA, u: 0.36, alas: false }); rumpun(s * 2.5, 0, -6.15, 0.7, 0.42, 15, { bunga: BUNGA, u: 0.32 }); rumpun(s * 3.65, 0, -6.2, 0.55, 0.36, 12, { bunga: BUNGA, u: 0.32 }); }
  // bangku mempelai
  kotak(2.1, 0.12, 0.6, M.kayu, 0, LT + 0.46, -8.6); kotak(1.96, 0.1, 0.54, KAIN, 0, LT + 0.55, -8.58, { r: 0.04 }); for (const s of [-1, 1]) kotak(0.12, 0.44, 0.5, M.kayuT, s * 0.92, LT + 0.22, -8.6);
  pijar(0, 2.3, -8.0, 3.6, 0.36); genang(0, -7.4, 3.8, 1.7, 0.6, LT + 0.05); genang(0, -5.0, 2.6, 1.2, 0.4);

  // ---- barisan kursi kayu menghadap pelaminan
  const kursi = (x, z, a) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; statis.add(g); kotak(0.44, 0.06, 0.42, M.gading, 0, 0.43, 0, { induk: g, thick: 0.4 }); kotak(0.38, 0.05, 0.36, KAIN, 0, 0.47, 0, { induk: g, outline: false }); for (const y of [0.68, 0.88]) kotak(0.42, 0.09, 0.04, M.gading, 0, y, -0.2, { induk: g, r: 0.015, thick: 0.35 }); for (const s of [-1, 1]) { kotak(0.045, 0.94, 0.045, M.gading, s * 0.2, 0.47, -0.2, { induk: g, r: 0.01, outline: false }); kotak(0.045, 0.42, 0.045, M.gading, s * 0.2, 0.21, 0.18, { induk: g, r: 0.01, outline: false }); } };
  for (const s of [-1, 1]) { for (const z of BARIS) { for (const x of KOLOM) kursi(s * x, z, Math.PI); teduh(s * 3.16, z + 0.1, 1.35, 0.34); } }

  // ---- meja panjang di bawah untaian lampu
  const TIANG = MEJA.flatMap(([x, z]) => [-1, 1].flatMap((a) => [-1, 1].map((b) => [x + a * 2.45, z + b * 1.35])));
  for (const [x, z] of MEJA) {
    kotak(4.3, 0.08, 0.96, M.kayu, x, 0.74, z); kotak(4.36, 0.02, 0.36, KAIN, x, 0.79, z, { r: 0.008, outline: false }); for (const s of [-1, 1]) kotak(0.36, 0.3, 0.02, KAIN, x + s * 2.19, 0.65, z, { rot: [0, Math.PI / 2, 0], r: 0.008, outline: false }); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(0.1, 0.7, 0.1, M.kayuT, x + a * 1.95, 0.35, z + b * 0.36); teduh(x, z + 0.1, 2.7, 1.2); genang(x, z, 3, 1.7, 0.42);
    for (const dx of [-1.62, -0.54, 0.54, 1.62]) rumpun(x + dx, 0.78, z, 0.34, 0.24, 8, { bunga: BUNGA, alas: false, u: 0.26 }); for (const dx of [-1.08, 0, 1.08]) { lampion(x + dx, 0.99, z, 0.7); pijar(x + dx, 1.0, z + 0.1, 0.9, 0.45); }
    for (const dx of TEMPAT_DUDUK) { kursi(x + dx, z - 0.85, 0); kursi(x + dx, z + 0.85, Math.PI); for (const s of [-1, 1]) { tabung(0.15, 0.13, 0.02, M.gading, x + dx, 0.79, z + s * 0.32, { thick: 0.35 }); tabung(0.045, 0.035, 0.13, cat('#cfe6dc'), x + dx + 0.24, 0.85, z + s * 0.3, { thick: 0.3 }); } }
  }
  for (const [x, z] of TIANG) { tabung(0.045, 0.06, 3.1, M.kayuT, x, 1.55, z); tabung(0.15, 0.18, 0.12, M.gadingT, x, 0.06, z); taruh(mk(new THREE.SphereGeometry(0.08, 12, 9), EMAS, { thick: 0.4 }), x, 3.14, z); }

  // ---- tempat lentera: papan, galeri, photobox, pohon harapan
  papanArah(alat, papan, -2.4, 7.55); if (acara) papanPengumuman(alat, acara, 2.72, 7.55);
  const bidangFoto = galeriTali(alat, 8.6, 0.1); photobox(alat, P, -8.5, 0.4); pohonHarapan(alat, -7.6, -9.5);

  // ---- hadiah di atas gerobak kayu
  { const g = new THREE.Group(); g.position.set(7.4, 0, -7.7); g.rotation.y = -0.14; statis.add(g); kotak(2.3, 0.12, 1.05, M.kayu, 0, 0.56, 0, { induk: g }); for (const s of [-1, 1]) { kotak(2.34, 0.3, 0.07, M.kayu, 0, 0.74, s * 0.5, { induk: g, thick: 0.4 }); kotak(0.07, 0.3, 1.0, M.kayu, s * 1.14, 0.74, 0, { induk: g, thick: 0.4 }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { taruh(mk(new THREE.TorusGeometry(0.33, 0.055, 8, 22), M.kayuT), a * 0.74, 0.38, b * 0.62, null, g); for (let k = 0; k < 3; k++) tabung(0.022, 0.022, 0.62, M.kayuT, a * 0.74, 0.38, b * 0.62, { rot: [0, 0, k * 1.047], induk: g, outline: false }); }
    const kado = (x, z, w, t, d, c, pita, y = 0.62) => { kotak(w, t, d, cat(c), x, y + t / 2, z, { induk: g }); kotak(w * 0.16, t + 0.02, d + 0.02, cat(pita), x, y + t / 2, z, { induk: g, outline: false }); kotak(w + 0.02, t + 0.02, d * 0.16, cat(pita), x, y + t / 2, z, { induk: g, outline: false }); for (const s of [-1, 1]) taruh(mk(new THREE.TorusGeometry(0.07, 0.024, 6, 12), cat(pita), { thick: 0.35 }), x + s * 0.07, y + t + 0.05, z, [0.3, 0, s * 0.5], g); };
    kado(-0.72, 0, 0.6, 0.62, 0.56, '#2b6d68', '#f3e9d2'); kado(-0.04, 0.06, 0.54, 0.48, 0.54, '#fbf3df', '#d9a336'); kado(0.66, -0.02, 0.6, 0.7, 0.54, '#17403f', '#d9a336'); kado(-0.72, 0, 0.36, 0.28, 0.34, '#f0b43a', '#17403f', 1.24); kado(-0.04, 0.06, 0.32, 0.24, 0.32, '#2b6d68', '#f3e9d2', 1.1);
    kado(1.62, 0.5, 0.5, 0.42, 0.48, '#fbf3df', '#2b6d68', 0); teduh(7.4, -7.5, 1.7, 0.9); genang(7.4, -6.2, 1.9, 1.2, 0.45); rumpun(6.0, 0, -7.4, 0.36, 0.36, 8, { bunga: BUNGA }); }

  // ---- kebun bunga Pak Surya
  for (const [x, z] of KEBUN_SURYA) rumpun(x, 0, z, 0.44, 0.44, 9, { bunga: ['mawar', 'hortensia'] });
  { const x = 7.0, z = 7.05; tabung(0.13, 0.15, 0.26, KAIN, x, 0.13, z); taruh(mk(new THREE.TorusGeometry(0.11, 0.02, 6, 14), M.gading, { outline: false }), x + 0.02, 0.3, z); tabung(0.02, 0.035, 0.3, KAIN, x + 0.2, 0.2, z, { rot: [0, 0, -0.9] }); }

  // ---- musik, jajanan, tikar, dan bangku
  const petakSudut = [...panggungMusik(alat, -7.9, -3.8), ...gerobak(alat, -7.4, 8.0), ...tikar(alat, 6.25, 10.7), ...bangku(alat, 9.4, 3.95)];

  // ---- pagar tanaman di belakang pelaminan dan pepohonan di tepi
  for (let i = -9; i <= 9; i++) { const x = i * 1.15; tajuk(x, 0.75, -11, 0.8, 0.75, 0.4, N(16), TUA, 0.85); if (i % 3 === 0 && Math.abs(x) > 4) tempel(pilih(BUNGA), x, 1.3, -10.5, 0.5, '#fff', r() * 6, 1); }
  for (let i = -8; i <= 8; i++) pohon(i * 2.45 + (r() - 0.5), -12.6 - r() * 1.4, 2.7 + r() * 0.7, 1.15, TUA, N(40)); for (let i = -10; i <= 10; i++) pohon(i * 2.5 + 0.9, -15.8 - r(), 3.0, 1.3, JAUH, N(34), false); for (let i = -12; i <= 12; i++) tajuk(i * 2.3, 2.2, -19, 2, 2.4, 0.8, N(24), JAUH, 1.9);
  for (const s of [-1, 1]) for (let b = 0; b < 4; b++) for (let k = 0; k < 9; k++) { const x = s * (12.3 + b * 2.7 + (k % 2) * 1.1), z = -9.5 + k * 3 + r(); if (z < 13.5) pohon(x, z, 2.2 + r() * 0.6, 0.85 + r() * 0.25, b > 1 ? JAUH : TUA, N(30)); }
  // depan: pagar kayu putih rendah, bunga, dan tiang lampu
  for (const s of [-1, 1]) { for (const y of [0.3, 0.6]) kotak(10.4, 0.07, 0.05, M.gading, s * 6.85, y, 13.5, { r: 0.012, thick: 0.4 }); for (let i = 0; i < 27; i++) { const x = s * (1.75 + i * 0.4); kotak(0.13, 0.78, 0.05, M.gading, x, 0.39, 13.54, { r: 0.012, thick: 0.4 }); taruh(mk(new THREE.ConeGeometry(0.085, 0.12, 4), M.gading, { outline: false }), x, 0.83, 13.54, [0, Math.PI / 4, 0]); } tiangLampu(alat, s * 1.6, 13.5, 1.75); tiangLampu(alat, s * 7.2, 13.2, 1.75); }
  for (let i = -8; i <= 8; i++) { const x = i * 1.85; if (Math.abs(x) < 1.4) continue; const z = 14.35; tajuk(x, 0.18, z - 0.1, 0.85, 0.3, 0.28, N(10), HIJAU, 0.55); if (P) P.depan(x, z, i + 8, false); else rumpun(x, 0, z, 0.78, 0.5, 12, { bunga: [['mawar', 'lili'], ['hortensia', 'mawar'], ['lili', 'hortensia']][(i + 9) % 3] }); if (i % 2) rumpun(x + 0.5, 0, 17.1, 0.9, 0.5, 12, { bunga: ['hortensia', 'mawar'] }); tajuk(i * 2.2, 0.6, 19.6 + r() * 0.5, 1.5, 0.7, 0.5, N(14), TUA, 1.15); tajuk(i * 3, 0.8, 21.8, 2, 1, 0.6, N(12), JAUH, 1.6); }
  genang(0, 13.9, 2.6, 1.8, 0.4);

  // ---- bunga di tepi jalan, petak bunga, dan rumput liar
  const penanda = P ? pasangLorong(P, 'gedung', (x, z) => adat && z > 4.4) : [];
  if (!P) for (const s of [-1, 1]) for (const z of [-3.55, -1.35, 0.85, 3.4, 5.9]) { if (adat && z > 5) continue; rumpun(s * 1.5, 0, z, 0.27, 0.42, 8, { bunga: BUNGA, u: 0.3 }); penanda.push([s * 1.5, z, 0.24]); }
  if (!P) for (let i = 0; i < 90; i++) rebah((r() * 2 - 1) * 0.95, 0.045, -4.6 + r() * 11, 0.1 + r() * 0.05, pilih(['#fff6e6', '#fbe6d2', '#f7dcc8']));
  if (P) PETAK.forEach(([x, z, u], i) => P.petak(x, z, u, i)); else for (const [x, z, u] of PETAK) { tajuk(x, 0.45 * u + 0.1, z, 0.95 * u, 0.6 * u, 0.4, N(14), HIJAU, 0.75); rumpun(x + 0.1, 0, z + 0.3, 0.75 * u, 0.55 * u, 8, { bunga: BUNGA }); }
  const POHON = [[10.7, -5.0], [-10.8, 7.3], [10.8, 10.4], [-10.8, -5.4]]; for (const [x, z] of POHON) pohon(x, z, 2.3, 0.85, HIJAU, N(38));
  pasangLentera(POS_LENTERA);

  // ---- batas jalan kaki
  const petak = [...petakSudut, ...MEJA.map(([x, z]) => [x - 2.5, x + 2.5, z - 1.4, z + 1.4]), [1.95, 4.4, -3.9, 0.1], [-4.4, -1.95, -3.9, 0.1], [-4.2, 4.2, -10, -5.85], [1.55, 3.9, 7.35, 7.8], [-3.6, -1.3, 7.4, 7.9], [7.0, 10.1, -0.7, 0.45], [-10.0, -7.05, 0.35, 0.95], [6.1, 9.3, -8.6, -7.0], [-6.5, -5.2, -8.5, -7.7], [-10.8, -4.4, -12, -9.2]];
  const bulat = [...TAMU.filter((d) => !d[5].y && (!hemat || d[5].inti)).map(([, x, z]) => [x, z, 0.24]), ...Object.values(POS_LENTERA).map(([x, z]) => [x, z, 0.12]), ...PETAK.map(([x, z, u]) => [x, z + 0.1, u * 0.95]), ...KEBUN_SURYA.map(([x, z]) => [x, z, 0.45]), ...POHON.map(([x, z]) => [x, z, 0.3]), ...penanda, [-7.72, 2.0, 0.3], [7.0, 7.05, 0.2], [8.1, 7.1, 0.3], [1.62, 9.5, 0.3], [-7.6, -9.5, 0.85]];
  if (adat) bulat.push([-1.62, 6.3, 0.34], [1.62, 6.3, 0.34]);
  const BATAS = { x0: -10.7, x1: 10.7, z0: -9.4, z1: 11.9 };
  const halang = (x, z, j = 0.24) => x < BATAS.x0 || x > BATAS.x1 || z < BATAS.z0 || z > BATAS.z1 || bulat.some(([a, b, u]) => (x - a) ** 2 + (z - b) ** 2 < (u + j) ** 2) || petak.some(([a, b, d, e]) => x > a - j && x < b + j && z > d - j && z < e + j);
  const tinggiTanah = (x, z) => (Math.abs(x) < 4.1 && z > -9.8 && z < -6.5 ? LT : 0);
  for (let i = 0; i < 170; i++) { const x = (r() * 2 - 1) * 11, z = -10 + r() * 22; if (diJalan(x, z, 0.12) || halang(x, z, 0.1)) continue; const u = 0.26 + r() * 0.24, b = r() > 0.84; tempel(b ? 'mawar' : 'rumput', x, u * 0.4, z, b ? u * 0.6 : u, b ? '#fff' : pilih(HIJAU), 0, 1); }

  const riuh = buatRombongan(alat, TAMU, { hemat }); selesai(); const { gerak: hidupkan, lepas } = hidup({ nK: S.kunang, z0: -2.6 });

  // ---- untaian lampu di atas meja panjang dan di pagar: menyala sebagai kejutan lentera acara. Pada malam hari ada tambahan di pepohonan
  const lampuAcara = untaian([...MEJA.flatMap(([x, z]) => { const q = (a, b) => [x + a * 2.45, 3.1, z + b * 1.35]; return [[q(-1, -1), q(1, -1), 0.35], [q(-1, 1), q(1, 1), 0.35], [q(-1, -1), q(1, 1), 0.45], [q(-1, 1), q(1, -1), 0.45], [q(-1, -1), q(-1, 1), 0.2], [q(1, -1), q(1, 1), 0.2]]; }), ...[-1, 1].map((s) => [[s * 1.6, 1.85, 13.5], [s * 7.2, 1.85, 13.2], 0.4]), [[3.72, 2.75, 7.5], [7.45, 3.1, 6.3], 0.3], [[-2.4, 2.85, 7.55], [-2.55, 3.1, 6.3], 0.15]], 0);
  if (waktu === 'malam') untaian([-1, 1].flatMap((s) => [[[s * 4.3, 3.9, -11], [s * 10.7, 3.3, -5.2], 0.7], [[s * 10.7, 3.3, -5.2], [s * 9.9, 3.1, 0.1], 0.5]]).concat(adat || P ? [] : [[[-3.1, LT + 4.0, -8.1], [3.1, LT + 4.0, -8.1], 0.25]]));
  const kejutan = buatKejutan(alat, { mempelai: [0, LT, -7.35], rundown: [-2.4, 2.8, 7.55], galeri: [8.6, 1.6, 0.1], photobox: [-8.5, 1.4, 1.0], ucapan: [-7.3, 2.2, -8.0], hadiah: [7.4, 1.0, -7.5] }, lampuAcara, alat.warnaBunga);
  const anak = buatAnak(alat, 'bocah', [[-5.6, 1.35], [0, 1.4], [5.6, 2.2], [6.3, 2.75], [0, 2.7], [-5.4, 2.6]]);
  const gerak = (t, dt, tenang, tt, tamu) => { hidupkan(t, dt, tenang, tt); riuh(t, tenang); anak.gerak(t, dt, tenang, tamu); kejutan.gerak(dt); };
  return { grup: T, gerak, halang, tinggiTanah, bidangFoto, HADAP, BATAS, lentera, KABUT, nyalakan, kejut: kejutan.kejut, anak, lepas };
}
