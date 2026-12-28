// daftar-bunga.mjs - nama dan ciri tema bunga yang tampil di halaman admin. Bentuk dan susunannya ada di src/bunga.js.
// Menambah satu tema: tulis di sini, lalu buat TEMA dan SUSUNAN dengan kunci yang sama di src/bunga.js.
export const BUNGA = [
  { kunci: 'rustik', nama: 'Rustik', ciri: 'Bunga matahari, mawar terakota, dan ilalang di peti kayu, disusun miring sebelah' },
  { kunci: 'tropis', nama: 'Tropis', ciri: 'Anturium merah dan daun monstera, disusun tinggi seperti kipas' },
  { kunci: 'wisteria', nama: 'Hujan wisteria', ciri: 'Untaian ungu dan merah muda yang menjuntai dari atas' },
  { kunci: 'merah', nama: 'Mawar merah', ciri: 'Dinding mawar, bola bunga di tiang emas, lilin, dan taburan kelopak' },
  { kunci: 'padang', nama: 'Padang bunga', ciri: 'Tulip, lavender, dan kosmos yang tumbuh dari lantai' },
  { kunci: 'pastel', nama: 'Peoni pastel', ciri: 'Peoni merah muda dan persik di lingkaran bulan sabit' },
];
export const KUNCI_BUNGA = new Set(BUNGA.map((b) => b.kunci));
