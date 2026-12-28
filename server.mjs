// Server halaman jualan undangan digital 3D.
// Node bawaan saja, tanpa paket tambahan. Hanya mendengarkan 127.0.0.1,
// kecuali dinyalakan dengan WIFI=1 supaya HP di jaringan yang sama bisa membuka.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const WIFI = process.env.WIFI === '1';
const HOST = WIFI ? '0.0.0.0' : '127.0.0.1';
const JARINGAN_RUMAH = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
const PORT_BAWAAN = 4200; // jangan 4190: Safari dan iPhone memblokir port itu
const PORT_TERLARANG = 4173; // undangan asli, jangan disentuh

// Folder dan berkas setelan. Bisa diganti lewat variabel lingkungan (dipakai tes).
const AKAR = {
  publik: path.resolve(process.env.PUBLIK_DIR || path.join(DIR, 'publik')),
  adegan: path.resolve(process.env.ADEGAN_DIR || path.join(DIR, 'adegan')),
};
const BERKAS_SETELAN = path.resolve(process.env.SETELAN_FILE || path.join(DIR, 'setelan.json'));

// Hanya jenis berkas yang dibutuhkan halaman.
const JENIS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
};
const GAMBAR = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.svg', '.ico', '.woff', '.woff2', '.glb', '.gltf', '.bin']);
const NAMA_TERLARANG = new Set(['setelan.json', 'server.mjs']);
const EKSTENSI_TERLARANG = new Set(['.mjs', '.md', '.command', '.sh', '.env']);

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

export function headerAman(extra = {}) {
  return {
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    ...extra,
  };
}

// ---------- Setelan ----------

const KOSONG = () => ({ merek: '', whatsapp: '', paket: [] });
let cacheSetelan = { kunci: null, nilai: KOSONG() };

function log(pesan) {
  console.warn(`[setelan] ${pesan}`);
}

function teks(nilai, batas) {
  if (typeof nilai === 'number' && Number.isFinite(nilai)) nilai = String(nilai);
  if (typeof nilai !== 'string') return null;
  const t = nilai.replace(/\s+/g, ' ').trim();
  return t.slice(0, batas);
}

// Mengembalikan nomor bentuk 62xxxxxxxxxx, atau null bila tidak masuk akal.
export function rapikanNomor(mentah) {
  if (typeof mentah === 'number' && Number.isFinite(mentah)) mentah = String(mentah);
  if (typeof mentah !== 'string') return null;
  let n = mentah.replace(/[\s\-().+]/g, '');
  if (!/^\d+$/.test(n)) return null;
  if (n.startsWith('00')) n = n.slice(2);
  if (n.startsWith('62')) {
    n = n.slice(2);
    if (n.startsWith('0')) n = n.slice(1); // "+62 0812..."
  } else if (n.startsWith('0')) {
    n = n.slice(1);
  }
  // sisanya harus nomor seluler: 8xx + 8..11 angka lagi
  if (!/^8\d{8,11}$/.test(n)) return null;
  return '62' + n;
}

export function bersihkanSetelan(data, lapor = log) {
  const hasil = KOSONG();
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    lapor('Isi setelan.json harus berupa objek { "merek": ..., "whatsapp": ..., "paket": [...] }. Semua nilai dianggap kosong.');
    return hasil;
  }

  if (data.merek !== undefined && data.merek !== '') {
    const m = teks(data.merek, 80);
    if (m === null) lapor('"merek" harus berupa tulisan. Nilainya diabaikan.');
    else hasil.merek = m;
  }

  if (data.whatsapp !== undefined && data.whatsapp !== '') {
    const n = rapikanNomor(data.whatsapp);
    if (n === null) lapor(`"whatsapp" tidak dikenali sebagai nomor seluler Indonesia (contoh isian: 0812 3456 7890). Nilainya diabaikan.`);
    else hasil.whatsapp = n;
  }

  if (data.paket !== undefined) {
    if (!Array.isArray(data.paket)) {
      lapor('"paket" harus berupa daftar [ ... ]. Nilainya diabaikan.');
    } else {
      data.paket.slice(0, 12).forEach((p, i) => {
        const no = i + 1;
        if (p === null || typeof p !== 'object' || Array.isArray(p)) {
          lapor(`paket ke-${no} harus berupa objek { "nama", "harga", "isi" }. Paket ini diabaikan.`);
          return;
        }
        const nama = teks(p.nama, 80);
        if (!nama) {
          lapor(`paket ke-${no} tidak punya "nama". Paket ini diabaikan.`);
          return;
        }
        let harga = '';
        if (p.harga !== undefined && p.harga !== '') {
          const h = teks(p.harga, 40);
          if (h === null) lapor(`paket "${nama}": "harga" harus berupa tulisan atau angka. Harga dikosongkan.`);
          else harga = h;
        }
        let isi = [];
        if (p.isi !== undefined) {
          if (!Array.isArray(p.isi)) {
            lapor(`paket "${nama}": "isi" harus berupa daftar [ ... ]. Isi dikosongkan.`);
          } else {
            isi = p.isi.map((x) => teks(x, 160)).filter((x) => x);
            if (isi.length !== p.isi.length) lapor(`paket "${nama}": ada butir "isi" yang bukan tulisan atau kosong. Butir itu dilewati.`);
          }
        }
        hasil.paket.push({ nama, harga, isi });
      });
      if (data.paket.length > 12) lapor('Hanya 12 paket pertama yang dipakai.');
    }
  }
  return hasil;
}

// Dibaca ulang hanya bila berkasnya berubah, jadi tidak perlu menyalakan ulang server.
function ambilSetelan() {
  let st;
  try {
    st = fs.statSync(BERKAS_SETELAN);
  } catch {
    if (cacheSetelan.kunci !== 'hilang') {
      log(`Berkas ${path.basename(BERKAS_SETELAN)} tidak ditemukan. Semua nilai dianggap kosong.`);
      cacheSetelan = { kunci: 'hilang', nilai: KOSONG() };
    }
    return cacheSetelan.nilai;
  }
  const kunci = `${st.mtimeMs}:${st.size}`;
  if (kunci === cacheSetelan.kunci) return cacheSetelan.nilai;

  let data;
  try {
    data = JSON.parse(fs.readFileSync(BERKAS_SETELAN, 'utf8'));
  } catch (e) {
    log(`setelan.json tidak bisa dibaca sebagai JSON (${e.message}). Setelan terakhir yang benar tetap dipakai. Periksa tanda kutip dan koma.`);
    cacheSetelan = { kunci, nilai: cacheSetelan.nilai };
    return cacheSetelan.nilai;
  }
  cacheSetelan = { kunci, nilai: bersihkanSetelan(data) };
  log('setelan.json dibaca ulang.');
  return cacheSetelan.nilai;
}

// ---------- Berkas statis ----------

export function halamanKesalahan(kode, judul, isi) {
  const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${judul}</title>
<style>body{font:18px/1.6 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.5rem;color:#2b2623}h1{font-size:1.6rem}a{color:inherit}</style>
</head><body><h1>${judul}</h1><p>${isi}</p><p><a href="/">Kembali ke halaman utama</a></p></body></html>`;
  return { kode, html };
}

function kirimKesalahan(req, res, kode, judul, isi, extra = {}) {
  const { html } = halamanKesalahan(kode, judul, isi);
  res.writeHead(kode, headerAman({
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html),
    'Cache-Control': 'no-store',
    ...extra,
  }));
  res.end(req.method === 'HEAD' ? undefined : html);
}

const tidakAda = (req, res) => kirimKesalahan(req, res, 404, 'Halaman tidak ditemukan', 'Alamat yang Anda buka tidak ada di sini. Mungkin salah ketik, atau halamannya sudah dipindah.');

// Menerjemahkan alamat menjadi berkas di dalam akar. Mengembalikan null bila ditolak.
function carikBerkas(akar, sisa) {
  let dekode;
  try {
    dekode = decodeURIComponent(sisa);
  } catch {
    return null;
  }
  if (dekode.includes('\0') || dekode.includes('\\')) return null;
  const bagian = dekode.split('/').filter((b) => b !== '');
  for (const b of bagian) {
    if (b === '.' || b === '..' || b.startsWith('.')) return null; // termasuk berkas tersembunyi
  }
  let realAkar;
  try {
    realAkar = fs.realpathSync.native(akar);
  } catch {
    return null;
  }
  let target = path.join(realAkar, ...bagian);

  // tolak tautan simbolik di sepanjang jalur
  let jalan = realAkar;
  for (const b of bagian) {
    jalan = path.join(jalan, b);
    let l;
    try {
      l = fs.lstatSync(jalan);
    } catch {
      return null;
    }
    if (l.isSymbolicLink()) return null;
  }
  let st;
  try {
    st = fs.statSync(target);
  } catch {
    return null;
  }
  if (st.isDirectory()) {
    target = path.join(target, 'index.html');
    try {
      st = fs.statSync(target);
      if (fs.lstatSync(target).isSymbolicLink()) return null;
    } catch {
      return null;
    }
  }
  if (!st.isFile()) return null;
  if (target !== realAkar && !target.startsWith(realAkar + path.sep)) return null;

  const nama = path.basename(target).toLowerCase();
  const ekst = path.extname(nama);
  if (NAMA_TERLARANG.has(nama) || EKSTENSI_TERLARANG.has(ekst) || nama.startsWith('.')) return null;
  if (!JENIS[ekst]) return null;
  return { target, st, ekst };
}

function sajikanBerkas(req, res, info, jalurAsli) {
  const { target, st, ekst } = info;
  const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const cache = GAMBAR.has(ekst)
    ? 'public, max-age=3600'      // gambar boleh disimpan sementara oleh browser
    : 'no-cache';                 // HTML, CSS, JS, JSON: selalu cek ulang
  const kepala = headerAman({
    'Content-Type': JENIS[ekst],
    'Cache-Control': cache,
    ETag: etag,
    'Last-Modified': st.mtime.toUTCString(),
  });
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, kepala);
    res.end();
    return;
  }
  res.writeHead(200, { ...kepala, 'Content-Length': st.size });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const aliran = fs.createReadStream(target);
  aliran.on('error', () => res.destroy());
  aliran.pipe(res);
}

// ---------- Penanganan permintaan ----------

// Dibaca saat dibutuhkan, karena alamat Wi-Fi bisa berganti selama server menyala.
function alamatWifi() {
  return Object.values(os.networkInterfaces()).flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal && JARINGAN_RUMAH.test(i.address))
    .map((i) => i.address);
}

export function buatServer(port) {
  const hostBoleh = new Set([`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`]);

  return http.createServer((req, res) => {
    try {
      const host = (req.headers.host || '').toLowerCase();
      const pengunjung = (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
      if (WIFI && !pengunjung.startsWith('127.') && !JARINGAN_RUMAH.test(pengunjung)) return req.socket.destroy();
      if (!hostBoleh.has(host) && !(WIFI && alamatWifi().some((a) => host === `${a}:${port}`))) {
        return kirimKesalahan(req, res, 421, 'Alamat tidak cocok', 'Halaman ini hanya bisa dibuka lewat alamat 127.0.0.1 atau localhost di komputer ini.');
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return kirimKesalahan(req, res, 405, 'Cara akses tidak diizinkan', 'Halaman ini hanya bisa dibaca, tidak bisa dikirimi data.', { Allow: 'GET, HEAD' });
      }

      const m = /^[^?#]*/.exec(req.url || '/');
      const jalur = m ? m[0] : '/';
      if (!jalur.startsWith('/')) return tidakAda(req, res);

      if (jalur === '/api/setelan') {
        const badan = JSON.stringify(ambilSetelan());
        res.writeHead(200, headerAman({
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(badan),
          'Cache-Control': 'no-store',
        }));
        return res.end(req.method === 'HEAD' ? undefined : badan);
      }
      if (jalur.startsWith('/api/') || jalur === '/api') return tidakAda(req, res);

      let akar = AKAR.publik;
      let sisa = jalur;
      if (jalur === '/adegan') {
        res.writeHead(301, headerAman({ Location: '/adegan/', 'Content-Length': 0 }));
        return res.end();
      }
      if (jalur.startsWith('/adegan/')) {
        akar = AKAR.adegan;
        sisa = jalur.slice('/adegan'.length);
      }

      const info = carikBerkas(akar, sisa);
      if (!info) return tidakAda(req, res);
      sajikanBerkas(req, res, info, jalur);
    } catch (e) {
      console.error('[server] kesalahan:', e);
      if (!res.headersSent) kirimKesalahan(req, res, 500, 'Ada gangguan di server', 'Coba muat ulang beberapa saat lagi.');
      else res.destroy();
    }
  });
}

// ---------- Mulai ----------

const jalankanLangsung = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (jalankanLangsung) {
  const port = process.env.PORT ? Number(process.env.PORT) : PORT_BAWAAN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error(`PORT "${process.env.PORT}" tidak valid. Pakai angka 1 sampai 65535.`);
    process.exit(1);
  }
  if (port === PORT_TERLARANG) {
    console.error(`Port ${PORT_TERLARANG} dipakai undangan asli dan tidak boleh dipakai di sini.`);
    process.exit(1);
  }
  const server = buatServer(port);
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') console.error(`Port ${port} sudah dipakai program lain. Tutup program itu, atau jalankan dengan PORT=<angka lain>.`);
    else console.error('Server gagal menyala:', e.message);
    process.exit(1);
  });
  server.listen(port, HOST, () => {
    ambilSetelan();
    console.log(`Halaman jualan menyala di http://127.0.0.1:${port}/  (Ctrl+C untuk mematikan)`);
    if (WIFI) for (const a of alamatWifi()) console.log(`Dari HP di Wi-Fi yang sama: http://${a}:${port}/`);
  });
  const mati = () => server.close(() => process.exit(0));
  process.on('SIGINT', mati);
  process.on('SIGTERM', mati);
}
