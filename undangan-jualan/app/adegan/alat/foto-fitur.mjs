// foto-fitur.mjs - tiga gambar lebar untuk bagian "Yang ada di dalam undangan" di halaman jualan, dari mesin 3D asli.
// Contoh: node alat/foto-fitur.mjs            (hasil ke ../publik/gambar/fitur-*.jpg)
//         node alat/foto-fitur.mjs --keluar=/tmp/coba
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bukaChrome } from './cdp.mjs';
import { mulaiServer } from './server-uji.mjs';
import { pasangan } from './pasangan-foto.mjs';

const keluar = process.argv.find((a) => a.startsWith('--keluar='))?.slice(9) || join(dirname(fileURLToPath(import.meta.url)), '../../publik/gambar');
const PORT = +(process.env.PORT || 4195), W = 1280, H = 840;
// dari, lihat, f: sudut kamera. nyala: lentera yang dinyalakan sebelum dipotret.
const KERJA = [
  { nama: 'fitur-lentera', q: 'venue=taman&adat=melayu&bunga=padang&waktu=malam', dari: [1.6, 5.2, 18], lihat: [0, 1.2, 6.2], f: 32, nyala: ['acara', 'rundown', 'hadiah', 'mempelai'] },
  { nama: 'fitur-mempelai', q: 'venue=gedung&adat=palembang&bunga=pastel&waktu=', dekat: 0.46, turun: 1.15, nyala: ['mempelai'] },
  { nama: 'fitur-hadiah', q: 'venue=kebun&adat=batak&bunga=merah&waktu=siang', pakai: 'hadiah', nyala: ['hadiah'] },
];
const POTRET = `(${async function (w, h, j) {
  const F = window.__dunia.foto, T = window.__dunia.uji.taman, s = F.JEP[Object.hasOwn(F.JEP, 'paviliun') ? 'paviliun' : 'pelaminan'], p = j.pakai ? F.JEP[j.pakai] : s;
  let dari = j.dari || p.dari, lihat = j.lihat || p.lihat; const f = j.f || p.f;
  if (j.dekat) { lihat = [(s.p.x ?? s.p[0]) / 2 + (s.w.x ?? s.w[0]) / 2, lihat[1] - (j.turun || 0), lihat[2]]; dari = dari.map((x, i) => lihat[i] + (x - lihat[i]) * j.dekat); }
  j.nyala.forEach((id) => T.nyalakan(id, true)); await new Promise((r) => setTimeout(r, 700));
  const k = new F.Kam(f, w / h, 0.3, 120); k.position.set(...dari); k.lookAt(...lihat);
  return F.jepret(w, h, [[F.tokoh.pria, s.p], [F.tokoh.wanita, s.w]], k);
}})`;

mkdirSync(keluar, { recursive: true });
const server = await mulaiServer({ port: PORT, foto: true }), chrome = await bukaChrome({ lebar: 1280, tinggi: 800, port: 9397 });
try {
  for (const j of KERJA) {
    const q = new URLSearchParams(j.q), k = new URLSearchParams(pasangan(q.get('venue'), q.get('adat'))); // pasangan contoh yang sama dengan gambar pemandangan
    await chrome.buka(`http://127.0.0.1:${PORT}/adegan/?${q}&${k}&uji=&langsung=`);
    await chrome.tungguSampai('!!(window.__dunia && window.__dunia.foto)');
    const url = await chrome.jalankan(`${POTRET}(${W}, ${H}, ${JSON.stringify(j)})`), t = join(keluar, `${j.nama}.asli.jpg`);
    writeFileSync(t, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '60', t, '--out', join(keluar, `${j.nama}.jpg`)], { stdio: 'ignore' }); rmSync(t);
    await chrome.buka('about:blank');
  }
} finally { await chrome.tutup(); server.close(); }
