// pasangan-foto.mjs - pasangan contoh di gambar pemandangan. Setiap venue + adat punya pasangan sendiri supaya galeri beragam.
// Pasangannya sengaja tidak berubah saat bunga atau waktu diganti, supaya di halaman hanya dekorasinya yang terlihat berganti.
// Urutan isi: kulit pria, rambut pria, kulit wanita, rambut wanita ATAU "kerudung:warna". Tanda "-" = bawaan. Kunci ikut pilihan.json bagian "karakter".
const ISI = {
  taman: {
    tanpa: 'sawo belah gading gelombang', jawa: 'cokelat - langsat kerudung:gading', sunda: 'langsat jambul sawo samping', betawi: 'gading klimis putih kerudung:mawar',
    minang: 'sawo cepak langsat kerudung:marun', batak: 'cokelattua ikal cokelat gelombang', melayu: 'langsat belah gading kerudung:emas', palembang: 'putih - gading sanggul',
    lampung: 'cokelat klimis sawo terurai', aceh: 'sawo ikal langsat kerudung:zamrud', bali: 'cokelattua gondrong sawo sanggul', bugis: 'gading belah cokelat kerudung:mawar',
    banjar: 'langsat cepak putih kepang', dayak: 'putih gondrong gading terurai', toraja: 'gelap - cokelattua samping',
  },
  kebun: {
    tanpa: 'hitam cepak gelap gelombang', jawa: 'langsat klimis cokelat sanggul', sunda: 'cokelat belah gading kerudung:mawar', betawi: 'sawo jambul langsat gelombang',
    minang: 'cokelattua ikal sawo kerudung:emas', batak: 'langsat - putih kuda', melayu: 'gelap cepak cokelat kerudung:biru', palembang: 'sawo belah cokelat samping',
    lampung: 'gading jambul langsat kerudung:gading', aceh: 'putih klimis gading kerudung:marun', bali: 'sawo ikal langsat gelombang', bugis: 'cokelat gondrong sawo bob',
    banjar: 'cokelattua cepak cokelattua kerudung:emas', dayak: 'cokelat gondrong langsat kepang', toraja: 'langsat belah sawo terurai',
  },
  gedung: {
    tanpa: 'gading jambul putih bob', jawa: 'cokelattua klimis cokelat kerudung:emas', sunda: 'putih belah langsat sanggul', betawi: 'cokelat ikal sawo kerudung:zamrud',
    minang: 'langsat - gading samping', batak: 'sawo gondrong langsat terurai', melayu: 'cokelat klimis sawo kerudung:mawar', palembang: 'gelap cepak cokelattua gelombang',
    lampung: 'sawo ikal gading kuda', aceh: 'cokelattua belah cokelat kerudung:gading', bali: 'langsat jambul putih kepang', bugis: 'sawo cepak langsat kerudung:biru',
    banjar: 'gading klimis sawo samping', dayak: 'gading ikal putih sanggul', toraja: 'cokelat gondrong gading gelombang',
  },
};
export function pasangan(venue, adat) {
  const baris = ISI[venue]?.[adat || 'tanpa'];
  if (!baris) return {}; // adat baru yang belum diisi: memakai karakter bawaan
  const [kulitpria, rambutpria, kulitwanita, w] = baris.split(' ').map((x) => (x === '-' ? '' : x));
  const [kerudung, warna] = w.startsWith('kerudung') ? ['ya', w.split(':')[1] || ''] : ['', ''];
  return { kulitpria, rambutpria, kulitwanita, rambutwanita: kerudung ? '' : w, kerudung, warna };
}
export function periksa(pilihan) {
  const K = pilihan.karakter, ada = (d, k) => d.some((x) => x.kunci === k), salah = [];
  for (const v of pilihan.venue) for (const a of pilihan.adat) {
    const p = pasangan(v.kunci, a.kunci);
    if (!p.kulitpria) { salah.push(`${v.kunci}-${a.kunci || 'tanpa'}: belum ada pasangan`); continue; }
    for (const [n, d] of [['kulitpria', K.kulit], ['rambutpria', K.rambutPria], ['kulitwanita', K.kulit], ['rambutwanita', K.rambutWanita], ['kerudung', K.kerudung], ['warna', K.warna]]) if (!ada(d, p[n])) salah.push(`${v.kunci}-${a.kunci || 'tanpa'}: ${n} "${p[n]}" tidak dikenal`);
  }
  return salah;
}
