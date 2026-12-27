// pilihan.mjs - membuat pilihan.json dari daftar-adat.mjs, daftar-bunga.mjs, daftar-waktu.mjs, dan daftar-karakter.mjs di undangan-digital.
// Jalankan: node alat/pilihan.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ini = dirname(fileURLToPath(import.meta.url)), U = process.env.U || join(ini, '../../../../undangan-digital');
const muat = (n) => import(pathToFileURL(join(U, n)).href);
const [{ ADAT }, { BUNGA }, { WAKTU }, { KARAKTER }] = await Promise.all([muat('daftar-adat.mjs'), muat('daftar-bunga.mjs'), muat('daftar-waktu.mjs'), muat('daftar-karakter.mjs')]);
const daftar = (a) => a.map((x) => ({ kunci: x.kunci, nama: x.nama, ket: x.ciri }));
// nama dan keterangan venue serta pilihan bawaan sama dengan halaman admin undangan-digital
const pilihan = {
  venue: [
    { kunci: 'taman', nama: 'Taman kolam', ket: 'Pelaminan di tengah kolam, tamu lewat jembatan' },
    { kunci: 'kebun', nama: 'Pesta kebun', ket: 'Pelaminan di halaman rumput, tanpa kolam' },
    { kunci: 'gedung', nama: 'Gedung', ket: 'Pelaminan di ruang resepsi dengan karpet dan meja bundar' },
  ],
  adat: [{ kunci: '', nama: 'Tanpa adat', ket: 'Dekorasi bawaan venue' }, ...daftar(ADAT)],
  bunga: [{ kunci: '', nama: 'Putih klasik', ket: 'Mawar, lili, dan hortensia putih dalam lengkung setangkup' }, ...daftar(BUNGA)],
  waktu: [{ kunci: '', nama: 'Senja', ket: 'Langit jingga di ujung sore, lampu mulai menyala' }, ...daftar(WAKTU)],
  karakter: KARAKTER,
};
writeFileSync(join(ini, '..', 'pilihan.json'), JSON.stringify(pilihan, null, 2) + '\n');
console.log(`pilihan.json: ${pilihan.venue.length} venue, ${pilihan.adat.length} adat, ${pilihan.bunga.length} bunga, ${pilihan.waktu.length} waktu`);
