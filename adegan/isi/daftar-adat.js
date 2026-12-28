// daftar-adat.mjs - nama dan ciri dekorasi adat yang tampil di halaman admin. Gambarnya ada di src/adat.js.
// Menambah satu adat: tulis di sini, lalu buat LATAR, PASANG, KARPET, dan BUSANA dengan kunci yang sama di src/adat.js.
export const ADAT = [
  { kunci: 'jawa', nama: 'Jawa', ciri: 'Gebyok kayu ukir, janur kuning, dan kembar mayang' },
  { kunci: 'sunda', nama: 'Sunda', ciri: 'Pelaminan bambu, bunga cerah, sepasang janur, dan mahkota siger' },
  { kunci: 'betawi', nama: 'Betawi', ciri: 'Gigi balang, kembang kelapa, dan ondel-ondel' },
  { kunci: 'minang', nama: 'Minangkabau', ciri: 'Puncak gonjong, tirai bersulam emas, banta gadang, marawa, dan suntiang' },
  { kunci: 'batak', nama: 'Batak Toba', ciri: 'Bentuk rumah Bolon, ukiran gorga, dan kain ulos' },
  { kunci: 'melayu', nama: 'Melayu Riau', ciri: 'Pelaminan bertingkat, tabir belang, dan motif pucuk rebung' },
  { kunci: 'palembang', nama: 'Palembang', ciri: 'Merah dan emas, ukiran bunga, songket, dan puncak rumah limas' },
  { kunci: 'lampung', nama: 'Lampung', ciri: 'Siger emas, kain tapis, serta payung putih dan kuning' },
  { kunci: 'aceh', nama: 'Aceh', ciri: 'Sulaman kasab emas, motif pinto Aceh, dan meukeutop' },
  { kunci: 'bali', nama: 'Bali', ciri: 'Candi bentar, penjor, tedung, kain prada, dan kain poleng' },
  { kunci: 'bugis', nama: 'Bugis-Makassar', ciri: 'Walasuji dari anyaman bambu bermotif belah ketupat' },
  { kunci: 'banjar', nama: 'Banjar', ciri: 'Sulaman air guci dengan motif pucuk rebung' },
  { kunci: 'dayak', nama: 'Dayak Ngaju', ciri: 'Gerbang lawang sakepeng, benang berbunga, dan perisai talawang' },
  { kunci: 'toraja', nama: 'Toraja', ciri: 'Atap tongkonan dan ukiran matahari pa\' barre allo' },
];
export const KUNCI_ADAT = new Set(ADAT.map((a) => a.kunci));
