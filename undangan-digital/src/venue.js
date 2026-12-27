// venue.js - tiga templat tempat acara. Yang dipakai ditentukan di halaman admin.
import { buatTaman } from './taman.js';
import { buatKebun } from './kebun.js';
import { buatGedung } from './gedung.js';
import { adaAdat } from './adat.js';
import { adaTema } from './bunga.js';
import { WAKTU as SUASANA } from './suasana.js';

const K = window.UNDANGAN || {};   // kosong di pratinjau admin
// lokasi: at = titik label, di = titik berdiri tamu, ke = arah pandangnya, r = jarak jangkau. Urutan menentukan tombol utama.
const TAMAN = {
  buat: buatTaman, awal: { pria: [-0.48, 0.15], wanita: [0.48, 0.15], surya: [-5.7, 6.25], rani: [1.62, 9.5] },
  lokasi: {
    acara: { at: [2.72, 3.0, 7.55], di: [2.0, 8.2], ke: [2.72, 7.5], r: 1.1 }, rundown: { at: [-2.35, 3.3, 7.95], di: [-2.2, 9.25], ke: [-2.35, 7.9], r: 1.5 }, mempelai: { at: [0, 5.95, -1.15], di: [0.85, 1.6], ke: [0, 0.1], r: 1.6 },
    galeri: { at: [-8.75, 2.75, 0.1], di: [-8.7, 1.5], ke: [-8.7, 0], r: 1.6 }, ucapan: { at: [0, 1.75, -9.1], di: [0.25, -8.1], ke: [0, -9.7], r: 1.8 }, photobox: { at: [8.4, 3.05, -0.45], di: [8.0, 0.95], ke: [8.4, -0.4], r: 1.6 }, hadiah: { at: [2.62, 1.55, 2.95], di: [4.95, 4.85], ke: [2.6, 2.9], r: 1.6 },
    surya: { at: [-5.7, 2.75, 6.25], di: [-4.75, 5.35], r: 1.5 }, bantuan: { di: [0.5, 9.6], r: 1.35 },
  },
  cahaya: { langit: ['#cfe3dc', '#3f6a60', 2.1], utama: ['#ffd6a0', 1.7], lampu: [0, 2.7, 1.2, 10], isian: 0.75 }, buka: 0, akhir: 0.4,
  utama: 'paviliun', bingkai: ['paviliun', 'jembatan', 'pohon', 'telaga'], galeri: ['paviliun', 'jembatan', 'telaga', 'pohon', 'penunjuk', 'lengkung'],
  jepret: {
    surya: { lihat: [-5.7, 0.95, 6.25], dari: [-4.6, 4.4, 14.5], f: 14 }, paviliun: { lihat: [0, 1.75, -0.2], dari: [0, 7, 11], f: 24 }, jembatan: { p: [-0.35, 4.9], w: [0.35, 4.9], lihat: [0.1, 1.35, 4.5], dari: [4.6, 6.6, 13.5], f: 20 },
    telaga: { p: [-6.4, 2.2], w: [-5.6, 2.2], lihat: [-5.2, 1.1, 1.4], dari: [-2.5, 8.4, 13], f: 21 }, pohon: { p: [-0.5, -7.8], w: [0.45, -7.8], lihat: [0, 1.55, -8.6], dari: [2.4, 3.6, -2.9], f: 40 }, penunjuk: { p: [-1.7, 9.3], w: [-0.8, 9.3], lihat: [-1.8, 1.5, 8.6], dari: [0, 7, 19], f: 23 }, lengkung: { p: [7.95, 0.6], w: [8.85, 0.6], lihat: [8.4, 1.35, 0.1], dari: [8.4, 6.4, 11], f: 22 },
  },
  kata: { kanvas: 'Taman lentera 3D', siap: 'Menyiapkan taman', masuk: 'Masuk ke taman', kembali: 'Kembali ke taman', gagal: 'Taman 3D', di: 'di taman', latar: 'di paviliun', surya: 'di kebun bunga', lantai: 'tanah' },
};
const KEBUN = {
  buat: buatKebun, awal: { pria: [-0.48, -7.35], wanita: [0.48, -7.35], surya: [8.1, 7.1], rani: [1.62, 9.5] },
  lokasi: {
    acara: { at: [2.72, 3.0, 7.55], di: [2.0, 8.2], ke: [2.72, 7.5], r: 1.1 }, rundown: { at: [-2.4, 3.3, 7.55], di: [-2.25, 8.85], ke: [-2.4, 7.5], r: 1.5 }, mempelai: { at: [0, 2.75, -7.35], di: [0, -5.3], ke: [0, -7.4], r: 1.5 },
    galeri: { at: [8.6, 2.75, 0.1], di: [8.6, 1.5], ke: [8.6, 0], r: 1.6 }, ucapan: { at: [-7.6, 1.75, -8.85], di: [-7.3, -7.6], ke: [-7.6, -9.4], r: 1.8 }, photobox: { at: [-8.5, 3.9, 0.4], di: [-8.9, 1.8], ke: [-8.5, 0.4], r: 1.6 }, hadiah: { at: [7.4, 2.5, -7.7], di: [7.2, -6.2], ke: [7.4, -7.7], r: 1.6 },
    surya: { at: [8.1, 2.75, 7.1], di: [7.6, 8.2], r: 1.5 }, bantuan: { di: [0.5, 9.6], r: 1.35 },
  },
  cahaya: { langit: ['#d6e6d6', '#4a6f58', 2.15], utama: ['#ffd6a0', 1.75], lampu: [0, 3.2, -6.0, 12], isian: 0.75 }, buka: -7.5, akhir: -3.4,
  utama: 'pelaminan', bingkai: ['pelaminan', 'jalan', 'hadiah', 'pohon'], galeri: ['pelaminan', 'jalan', 'hadiah', 'pohon', 'penunjuk', 'musik'],
  jepret: {
    surya: { lihat: [8.1, 0.95, 7.1], dari: [7.2, 4.4, 15.4], f: 14 }, pelaminan: { lihat: [0, 2.2, -8.1], dari: [0, 5.6, 6], f: 25 }, jalan: { p: [-0.42, 2.6], w: [0.42, 2.6], lihat: [0, 1.35, 1.6], dari: [-2.8, 6.6, 12.5], f: 21 },
    hadiah: { p: [6.75, -5.9], w: [7.6, -5.9], lihat: [7.2, 1.0, -6.5], dari: [5.2, 3.4, -0.6], f: 34 }, pohon: { p: [-7.7, -7.6], w: [-6.85, -7.6], lihat: [-7.3, 1.55, -8.4], dari: [-4.9, 3.8, -2.4], f: 38 }, penunjuk: { p: [-1.7, 8.9], w: [-0.8, 8.9], lihat: [-1.8, 1.5, 8.2], dari: [0, 7, 18.6], f: 23 }, musik: { p: [-8.2, -1.75], w: [-7.35, -1.75], lihat: [-7.8, 1.1, -2.6], dari: [-5.2, 3.6, 3.0], f: 34 },
  },
  kata: { kanvas: 'Pesta kebun 3D', siap: 'Menyiapkan kebun', masuk: 'Masuk ke kebun', kembali: 'Kembali ke kebun', gagal: 'Kebun 3D', di: 'di kebun', latar: 'di pelaminan', surya: 'di kebun bunga', lantai: 'tanah' },
};
const GEDUNG = {
  buat: buatGedung, awal: { pria: [-0.48, -7.35], wanita: [0.48, -7.35], surya: [3.3, -4.6], rani: [1.75, 9.5] },
  lokasi: {
    acara: { at: [2.6, 3.0, 7.55], di: [1.9, 8.3], ke: [2.6, 7.5], r: 1.1 }, rundown: { at: [-2.5, 2.95, 7.85], di: [-2.4, 8.95], ke: [-2.5, 7.8], r: 1.4 }, mempelai: { at: [0, 2.75, -7.35], di: [0, -5.3], ke: [0, -7.4], r: 1.5 },
    ucapan: { at: [-7.4, 3.05, -8.5], di: [-7.4, -6.6], ke: [-7.4, -8.5], r: 1.6 }, galeri: { at: [-9.05, 2.75, 0.55], di: [-9.0, 1.9], ke: [-9.0, 0.5], r: 1.5 }, photobox: { at: [8.75, 3.1, 0.25], di: [8.2, 1.9], ke: [8.7, 0.3], r: 1.5 }, hadiah: { at: [7.4, 2.6, -8.4], di: [7.2, -6.9], ke: [7.4, -8.4], r: 1.6 },
    surya: { at: [3.3, 2.75, -4.6], di: [2.3, -3.7], r: 1.4 }, bantuan: { di: [0.6, 9.6], r: 1.35 },
  },
  cahaya: { langit: ['#ffeed2', '#5f7a6c', 1.75], utama: ['#ffdcae', 1.35], lampu: [0, 3.2, -6.2, 12], isian: 0.7 }, buka: -7.5, akhir: -3.4,
  utama: 'pelaminan', bingkai: ['pelaminan', 'lorong', 'tirai', 'papan'], galeri: ['pelaminan', 'lorong', 'meja', 'tirai', 'papan', 'hadiah'],
  jepret: {
    surya: { lihat: [3.3, 0.95, -4.6], dari: [4.2, 4.2, 3.6], f: 14 }, pelaminan: { lihat: [0, 1.9, -7.9], dari: [0, 5.6, 5], f: 24 }, lorong: { p: [-0.42, 2.4], w: [0.42, 2.4], lihat: [0, 1.35, 1.6], dari: [-2.6, 6.6, 12.5], f: 21 },
    meja: { p: [-3.0, 1.85], w: [-2.15, 1.85], lihat: [-3.1, 1.15, 1.2], dari: [-2.7, 6.6, 11.5], f: 21 }, tirai: { p: [8.25, 1.3], w: [9.1, 1.3], lihat: [8.65, 1.35, 0.7], dari: [8, 5.2, 11.5], f: 21 }, papan: { p: [-7.95, -6.75], w: [-7.1, -6.75], lihat: [-7.4, 1.35, -7.6], dari: [-5.6, 4.8, 2.4], f: 23 }, hadiah: { p: [6.75, -7.0], w: [7.6, -7.0], lihat: [7.2, 1.1, -7.6], dari: [5.4, 4.6, 2.4], f: 21 },
  },
  kata: { kanvas: 'Gedung resepsi 3D', siap: 'Menyiapkan gedung', masuk: 'Masuk ke gedung', kembali: 'Kembali ke gedung', gagal: 'Gedung 3D', di: 'di dalam gedung', latar: 'di pelaminan', surya: 'di samping pelaminan', lantai: 'lantai' },
};
export const WAKTU = Object.hasOwn(SUASANA, K.waktu || '') ? K.waktu || '' : '';
export const BUNGA = adaTema(K.bunga) ? K.bunga : '';
export const ADAT = adaAdat(K.adat) ? K.adat : '', DI_GEDUNG = K.venue === 'gedung', V = DI_GEDUNG ? GEDUNG : K.venue === 'kebun' ? KEBUN : TAMAN;
// latar tema bunga lebih tinggi dan lebih lebar: bidikan foto mundur sedikit
if (BUNGA) KEBUN.jepret.pelaminan = GEDUNG.jepret.pelaminan = { lihat: [0, 2.5, -8.6], dari: [0, 5.6, 7], f: 25 };
// dengan dekorasi adat, paviliun berganti pelaminan yang lebih tinggi: bidikan foto mundur dan sebutannya ikut
if (ADAT) {
  TAMAN.jepret.paviliun = { lihat: [0, 2.05, -1.2], dari: [0, 6.2, 12], f: 22 }; TAMAN.kata.latar = 'di pelaminan'; TAMAN.lokasi.mempelai.at = [0, 5.2, -2.35];
  KEBUN.jepret.pelaminan = GEDUNG.jepret.pelaminan = { lihat: [0, 2.75, -8.6], dari: [0, 5.6, 7], f: 25 };
}
// cahaya siang dan malam menggantikan cahaya senja bawaan
{ const c = SUASANA[WAKTU][DI_GEDUNG ? 'gedung' : 'taman']; if (c) V.cahaya = { ...V.cahaya, ...c, lampu: [...V.cahaya.lampu.slice(0, 3), c.lampu] }; }
