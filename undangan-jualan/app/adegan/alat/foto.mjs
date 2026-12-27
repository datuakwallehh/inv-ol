// foto.mjs - membuat gambar kombinasi dari mesin 3D asli (tanpa AI, tanpa layanan berbayar).
// Semua gabungan venue x adat x bunga x waktu dipotret, supaya gambar di halaman selalu sama dengan semua pilihan pengunjung.
// Contoh:
//   node alat/foto.mjs --venue=taman            satu venue (315 gambar, sekitar 30 menit). Tiga venue bisa jalan bersamaan dengan PORT berbeda:
//   PORT=4201 node alat/foto.mjs --venue=kebun
//   node alat/foto.mjs --hanya=taman-jawa,gedung-bali-rustik-malam
//   node alat/foto.mjs --bagian=utama           hanya bunga dan waktu bawaan (45 gambar)
//   node alat/foto.mjs --lanjut                 lewati gambar yang sudah ada (melanjutkan yang terputus)
// Nama berkas: <venue>-<adat atau tanpa>[-<bunga>][-<waktu>].jpg. Bunga dan waktu bawaan tidak ditulis: taman-jawa.jpg, taman-jawa-rustik.jpg, taman-jawa-rustik-malam.jpg
// Pengantinnya beragam, lihat pasangan-foto.mjs.
// Kalau adat, bunga, atau waktu bertambah di undangan-digital: jalankan alat/pilihan.mjs, alat/bangun.mjs, isi pasangan-foto.mjs, lalu skrip ini.
import { readFileSync, writeFileSync, mkdirSync, statSync, rmSync, existsSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { bukaChrome } from './cdp.mjs';
import { mulaiServer } from './server-uji.mjs';
import { sudutUntuk } from './sudut-foto.mjs';
import { pasangan, periksa } from './pasangan-foto.mjs';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'), KELUAR = process.argv.find((a) => a.startsWith('--keluar='))?.slice(9) || join(AKAR, 'gambar'), W = 960, H = 630, BATAS = 135_000, PORT = +(process.env.PORT || 4191);
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? '1']));
const pilihan = JSON.parse(readFileSync(join(AKAR, 'pilihan.json'), 'utf8'));
const venue = pilihan.venue.map((v) => v.kunci).filter((k) => !arg.venue || arg.venue.split(',').includes(k));
const kerja = [], salah = periksa(pilihan);
if (salah.length) console.error(`Perhatian, pasangan-foto.mjs:\n  ${salah.join('\n  ')}`);
for (const v of venue) for (const a of pilihan.adat) for (const b of pilihan.bunga) for (const w of pilihan.waktu) {
  if (arg.bagian === 'utama' && (b.kunci || w.kunci)) continue;
  kerja.push({ berkas: [v, a.kunci || 'tanpa', b.kunci, w.kunci].filter(Boolean).join('-'), venue: v, adat: a.kunci, bunga: b.kunci, waktu: w.kunci });
}
const daftar = kerja.filter((k) => (!arg.hanya || arg.hanya.split(',').includes(k.berkas)) && !(arg.lanjut && existsSync(join(KELUAR, `${k.berkas}.jpg`))));

// kecilkan JPEG dengan sips (bawaan macOS): kualitas tertinggi (40 sampai 88) yang masih di bawah BATAS, dicari dengan membagi dua
function kecilkan(asal, tujuan) {
  const buat = (q) => { execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(q), asal, '--out', tujuan], { stdio: 'ignore' }); return statSync(tujuan).size <= BATAS; };
  let bawah = 10, atas = 22, terakhir = 0; // dikali 4
  while (bawah < atas) { const t = Math.ceil((bawah + atas) / 2); terakhir = t; if (buat(t * 4)) bawah = t; else atas = t - 1; }
  if (terakhir !== bawah) buat(bawah * 4);
  return bawah * 4;
}

// berjalan di dalam halaman. sudut: { lihat, dari, f, geser, sembunyi, kotak } atau null untuk sudut bawaan mesin.
// sembunyi: lentera yang disembunyikan sebentar saat dipotret (bawaan: tidak ada; nama lentera: mempelai, acara, rundown, galeri, photobox, ucapan, hadiah).
const ADEGAN = `(${function (w, h, sudut) {
  const F = window.__dunia.foto, T = window.__dunia.uji.taman, utama = Object.hasOwn(F.JEP, 'paviliun') ? 'paviliun' : 'pelaminan', s = F.JEP[utama], d = { ...s, ...sudut }, g = (sudut && sudut.geser) || 0; // geser: geser kamera dan titik pandang ke samping (sumbu x)
  d.dari = [d.dari[0] + g, d.dari[1], d.dari[2]]; d.lihat = [d.lihat[0] + g, d.lihat[1], d.lihat[2]];
  const k = new F.Kam(d.f, w / h, 0.5, 120); k.position.set(...d.dari); k.lookAt(...d.lihat);
  const sembunyi = (sudut && sudut.sembunyi) || [], a = sembunyi.map((n) => T.lentera[n]), awal = a.map((l) => [l.badan.visible, l.kolam?.visible]);
  a.forEach((l) => { l.badan.visible = false; if (l.kolam) l.kolam.visible = false; });
  // kotak: [x0, x1, z0, z1, y0, y1]. Benda tunggal yang pusatnya di dalam kotak disembunyikan sebentar (misalnya tamu yang hanya terlihat sebagian di tepi bingkai).
  const V = T.grup.position.constructor, tutup = []; T.grup.updateMatrixWorld(true);
  // anak yang berlari mengelilingi venue (grup berskala 0.72 * 0.62, empat anak: badan, bayangan, balon, tali) posisinya bergantung waktu, jadi disembunyikan agar gambar selalu sama
  T.grup.children.forEach((o) => { if (o.isGroup && o.children.length === 4 && Math.abs(o.scale.x - 0.72 * 0.62) < 1e-4 && o.visible) { o.visible = false; tutup.push(o); } });
  if (sudut && sudut.kotak) T.grup.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.visible) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, p = new V((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2).applyMatrix4(o.matrixWorld); if (sudut.kotak.some(([x0, x1, z0, z1, y0, y1]) => p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1 && p.y >= y0 && p.y <= y1)) { o.visible = false; tutup.push(o); } });
  try { return F.jepret(w, h, [[F.tokoh.pria, s.p], [F.tokoh.wanita, s.w]], k); } finally { tutup.forEach((o) => { o.visible = true; }); a.forEach((l, i) => { l.badan.visible = awal[i][0]; if (l.kolam) l.kolam.visible = awal[i][1]; }); }
}})`;

if (!daftar.length) { console.log('Tidak ada yang dikerjakan (periksa --hanya, --venue, --bagian, --lanjut).'); process.exit(0); }
mkdirSync(KELUAR, { recursive: true });
const server = await mulaiServer({ port: PORT, foto: true }), chrome = await bukaChrome({ lebar: +(process.env.LEBAR || 1280), tinggi: +(process.env.TINGGI || 800), port: PORT + 5200 }), sementara = join(tmpdir(), `asep-foto-${process.pid}.jpg`), kecil = join(tmpdir(), `asep-foto-${process.pid}-kecil.jpg`);
let gagal = 0;
try {
  for (const [i, j] of daftar.entries()) {
    const t = Date.now(), q = new URLSearchParams({ venue: j.venue, adat: j.adat, bunga: j.bunga, waktu: j.waktu, ...pasangan(j.venue, j.adat), uji: '', langsung: '' });
    try {
      await chrome.buka(`http://127.0.0.1:${PORT}/adegan/?${q}`);
      await chrome.tungguSampai('!!(window.__dunia && window.__dunia.foto)');
      await chrome.jalankan('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
      const url = await chrome.jalankan(`${ADEGAN}(${W}, ${H}, ${JSON.stringify(arg.sudut ? JSON.parse(arg.sudut) : sudutUntuk(j.venue, j.adat || (j.bunga ? 'bunga' : j.waktu ? 'waktu' : 'tanpa')))})`);
      writeFileSync(sementara, Buffer.from(url.split(',')[1], 'base64'));
      const mutu = kecilkan(sementara, kecil); copyFileSync(kecil, join(KELUAR, `${j.berkas}.jpg`));
      console.log(`[${i + 1}/${daftar.length}] ${j.berkas}.jpg  ${(statSync(join(KELUAR, `${j.berkas}.jpg`)).size / 1024).toFixed(0)} KB (mutu ${mutu}) ${((Date.now() - t) / 1000).toFixed(1)} dtk`);
    } catch (e) { gagal++; console.error(`[${i + 1}/${daftar.length}] ${j.berkas} GAGAL: ${e.message}`); }
    await chrome.buka('about:blank');
  }
} finally { await chrome.tutup(); server.close(); for (const f of [sementara, kecil]) if (existsSync(f)) rmSync(f); }
if (gagal) { console.error(`${gagal} gambar gagal`); process.exit(1); }
