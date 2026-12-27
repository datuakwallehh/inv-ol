// daftar-karakter.mjs - pilihan karakter mempelai yang tampil di halaman admin. Bentuknya dibuat di src/tokoh.js.
export const KARAKTER = {
  kulit: [
    { kunci: 'putih', nama: 'Putih', warna: '#f4d3bb' }, { kunci: 'gading', nama: 'Gading', warna: '#eac2a2' }, { kunci: 'langsat', nama: 'Kuning langsat', warna: '#e2b48f' }, { kunci: 'sawo', nama: 'Sawo matang', warna: '#cf9a72' },
    { kunci: 'cokelat', nama: 'Cokelat', warna: '#b47c55' }, { kunci: 'cokelattua', nama: 'Cokelat tua', warna: '#8f5b3b' }, { kunci: 'gelap', nama: 'Gelap', warna: '#663d27' }, { kunci: 'hitam', nama: 'Hitam', warna: '#40261a' },
  ],
  rambutPria: [
    { kunci: '', nama: 'Rapi' }, { kunci: 'belah', nama: 'Belah samping' }, { kunci: 'klimis', nama: 'Klimis ke belakang' }, { kunci: 'jambul', nama: 'Jambul' },
    { kunci: 'cepak', nama: 'Cepak' }, { kunci: 'ikal', nama: 'Ikal' }, { kunci: 'gondrong', nama: 'Gondrong' },
  ],
  // tanpa kunci: terurai dengan pita bila tanpa adat, disanggul bila memakai busana adat
  rambutWanita: [
    { kunci: '', nama: 'Ikut busana' }, { kunci: 'terurai', nama: 'Terurai lurus' }, { kunci: 'gelombang', nama: 'Bergelombang' }, { kunci: 'bob', nama: 'Pendek sebahu' },
    { kunci: 'sanggul', nama: 'Sanggul tinggi' }, { kunci: 'samping', nama: 'Sanggul samping' }, { kunci: 'kepang', nama: 'Kepang samping' }, { kunci: 'kuda', nama: 'Ekor kuda' },
  ],
  kerudung: [{ kunci: '', nama: 'Tanpa kerudung' }, { kunci: 'ya', nama: 'Pakai kerudung' }],
  // tanpa warna berarti mengikuti warna busana adat yang dipilih
  warna: [
    { kunci: '', nama: 'Ikut busana' }, { kunci: 'gading', nama: 'Putih gading', warna: '#f7efe0' }, { kunci: 'emas', nama: 'Emas muda', warna: '#e6cf9d' }, { kunci: 'mawar', nama: 'Merah muda', warna: '#dfa99f' },
    { kunci: 'marun', nama: 'Marun', warna: '#7f1f2b' }, { kunci: 'zamrud', nama: 'Hijau zamrud', warna: '#1f5f4c' }, { kunci: 'biru', nama: 'Biru tua', warna: '#2c4668' }, { kunci: 'hitam', nama: 'Hitam', warna: '#232024' },
  ],
};
export const KARAKTER_AWAL = { pria: { kulit: 'langsat', rambut: '' }, wanita: { kulit: 'gading', rambut: '', kerudung: '', warna: '' } };
const sah = (k, v, awal) => (KARAKTER[k].some((x) => x.kunci === v) ? v : awal), A = KARAKTER_AWAL;
/** rapikan pilihan dari formulir; yang tidak dikenal kembali ke pilihan awal */
export const rapikanKarakter = (d) => ({
  pria: { kulit: sah('kulit', d?.pria?.kulit, A.pria.kulit), rambut: sah('rambutPria', d?.pria?.rambut, '') },
  wanita: { ...Object.fromEntries(['kulit', 'kerudung', 'warna'].map((k) => [k, sah(k, d?.wanita?.[k], A.wanita[k])])), rambut: sah('rambutWanita', d?.wanita?.rambut, '') },
});
/** bentuk siap pakai untuk halaman undangan: kunci warna diganti warnanya */
export function susunKarakter(d) {
  const r = rapikanKarakter(d), warna = (k, v) => KARAKTER[k].find((x) => x.kunci === v).warna || '';
  return { pria: { kulit: warna('kulit', r.pria.kulit), rambut: r.pria.rambut }, wanita: { rambut: r.wanita.rambut, kulit: warna('kulit', r.wanita.kulit), kerudung: !!r.wanita.kerudung, warna: warna('warna', r.wanita.warna) } };
}
