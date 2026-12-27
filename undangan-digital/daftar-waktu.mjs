// daftar-waktu.mjs - pilihan waktu yang tampil di halaman admin. Cahaya dan warna langitnya ada di WAKTU di src/suasana.js.
// Tanpa pilihan berarti senja.
export const WAKTU = [
  { kunci: 'siang', nama: 'Siang cerah', ciri: 'Langit biru, rumput hijau terang, dan cahaya matahari' },
  { kunci: 'malam', nama: 'Malam penuh lampu', ciri: 'Bulan, bintang, untaian lampu, dan kunang-kunang' },
];
export const KUNCI_WAKTU = new Set(WAKTU.map((w) => w.kunci));
