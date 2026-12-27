// Server undangan: menyajikan halaman tamu, halaman admin, dan menyimpan data. Tanpa paket tambahan (Node 22.13 ke atas).
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTOH, AWAL, SAPA } from './contoh.mjs';
import { ADAT, KUNCI_ADAT } from './daftar-adat.mjs';
import { BUNGA, KUNCI_BUNGA } from './daftar-bunga.mjs';
import { WAKTU, KUNCI_WAKTU } from './daftar-waktu.mjs';
import { KARAKTER, rapikanKarakter, susunKarakter } from './daftar-karakter.mjs';
import { BACAAN } from './bacaan.mjs';
import { buatSalinan } from './salinan.mjs';
const KUNCI_VENUE = new Set(Object.keys(SAPA));

const AKAR = dirname(fileURLToPath(import.meta.url)), DATA = process.env.DATA_DIR || join(AKAR, 'data'), UNGGAH = join(DATA, 'unggahan');
const PORT = +(process.env.PORT || 4173), ALAMAT = process.env.HOST || '127.0.0.1', PROXY = process.env.PERCAYA_PROXY === '1';
mkdirSync(UNGGAH, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(join(DATA, 'undangan.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS setelan(kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tamu(id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, dibuka TEXT);
CREATE TABLE IF NOT EXISTS ucapan(tamu_id INTEGER PRIMARY KEY REFERENCES tamu(id) ON DELETE CASCADE, hadir TEXT NOT NULL, jumlah INTEGER NOT NULL, pesan TEXT NOT NULL, sembunyi INTEGER NOT NULL DEFAULT 0, waktu TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sesi(hash TEXT PRIMARY KEY, habis INTEGER NOT NULL);`);
const q = (s) => db.prepare(s);
// lewat: token tautan bersama yang dipakai tamu untuk mengisi namanya sendiri, kosong kalau ditambahkan mempelai
if (!q('PRAGMA table_info(tamu)').all().some((k) => k.name === 'lewat')) db.exec("ALTER TABLE tamu ADD COLUMN lewat TEXT NOT NULL DEFAULT ''");
const ambil = (k) => { const r = q('SELECT nilai FROM setelan WHERE kunci=?').get(k); return r ? JSON.parse(r.nilai) : null; };
// tiap baris undangan milik satu pasangan: isi, tautan bersama, dan tamunya terpisah dari undangan lain
if (!q('PRAGMA table_info(tamu)').all().some((k) => k.name === 'undangan')) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`CREATE TABLE undangan(id INTEGER PRIMARY KEY AUTOINCREMENT, isi TEXT NOT NULL, bersama TEXT UNIQUE, bersama_aktif INTEGER NOT NULL DEFAULT 0, dibuat TEXT NOT NULL);
ALTER TABLE tamu ADD COLUMN undangan INTEGER REFERENCES undangan(id) ON DELETE CASCADE; CREATE INDEX tamu_undangan ON tamu(undangan);`);
    const isi = ambil('isi'), b = ambil('bersama'); // data dari masa admin hanya memuat satu undangan
    if (isi || b || q('SELECT 1 FROM tamu').get()) { const id = q('INSERT INTO undangan(isi,bersama,bersama_aktif,dibuat) VALUES(?,?,?,?)').run(JSON.stringify(isi || {}), b?.token || null, b?.aktif ? 1 : 0, new Date().toISOString()).lastInsertRowid; q('UPDATE tamu SET undangan=?').run(id); q("DELETE FROM setelan WHERE kunci IN ('isi','bersama')").run(); }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
const taruh = (k, v) => q('INSERT INTO setelan VALUES(?,?) ON CONFLICT(kunci) DO UPDATE SET nilai=excluded.nilai').run(k, JSON.stringify(v));

// ------------------------------------------------------------ alat kecil
class Salah extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const PUBLIK = new Set(['/app.js', '/gaya.css', '/admin.js', '/admin.css', '/karakter.js', ...readdirSync(join(AKAR, 'aset')).filter((f) => /^(venue|adat|bunga|waktu)-[a-z]+\.jpg$/.test(f)).map((f) => '/aset/' + f), ...readdirSync(join(AKAR, 'aset/font')).filter((f) => f.endsWith('.woff2')).map((f) => '/aset/font/' + f)]);
const NAMA_FILE = /^\/unggahan\/([a-f0-9]{24}\.(?:jpg|png|webp|mp3|m4a|ogg|wav))$/;
const kirim = (res, kode, isi, tipe = 'application/json; charset=utf-8', kepala = {}) => { res.writeHead(kode, { 'Content-Type': tipe, 'Cache-Control': 'no-store', ...kepala }); res.end(typeof isi === 'string' || Buffer.isBuffer(isi) ? isi : JSON.stringify(isi)); };
const halaman = (judul, teks) => `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${html(judul)}</title><link rel="stylesheet" href="/gaya.css"></head><body><main class="pesan"><h1>${html(judul)}</h1><p>${html(teks)}</p></main></body></html>`;
function badan(req, batas) { return new Promise((ok, gagal) => { if (+req.headers['content-length'] > batas) { req.resume(); gagal(new Salah(413, 'Ukurannya terlalu besar.')); return; } const b = []; let n = 0; req.on('data', (d) => { n += d.length; if (n > batas) { gagal(new Salah(413, 'Ukurannya terlalu besar.')); req.destroy(); } else b.push(d); }); req.on('end', () => ok(Buffer.concat(b))); req.on('error', gagal); }); }
async function json(req, batas = 3e5) { if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Salah(415, 'Kiriman tidak dikenali.'); let v; try { v = JSON.parse(await badan(req, batas)); } catch (e) { throw e instanceof Salah ? e : new Salah(400, 'Kiriman tidak bisa dibaca.'); } if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Salah(400, 'Kiriman tidak bisa dibaca.'); return v; }
const ipDari = (req) => (PROXY && String(req.headers['x-forwarded-for'] || '').split(',').at(-1).trim()) || req.socket.remoteAddress;
const hitung = new Map(); // pembatas percobaan, cukup di memori
function batasi(kunci, maks, menit) { const k = Date.now(), a = (hitung.get(kunci) || []).filter((t) => k - t < menit * 6e4); if (a.length >= maks) throw new Salah(429, `Terlalu sering dicoba. Tunggu ${menit} menit, lalu coba lagi.`); a.push(k); hitung.set(kunci, a); }
setInterval(() => { const k = Date.now(); for (const [n, a] of hitung) if (k - a.at(-1) > 36e5) hitung.delete(n); q('DELETE FROM sesi WHERE habis<?').run(k); }, 6e5).unref();

// ------------------------------------------------------------ isi undangan
const teks = (v, n = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const berkas = (v) => { const m = NAMA_FILE.exec(v || ''); return m && existsSync(join(UNGGAH, m[1])) ? v : ''; };
const daftar = (v, n, f, ada) => (Array.isArray(v) ? v : []).slice(0, n).map((x) => f(x || {})).filter(ada);
const jam = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '');
const tanggal = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(+new Date(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().startsWith(v) ? v : '');
// agama kosong berarti bacaan tidak ditampilkan, tetapi teks yang sudah ditulis tetap disimpan
const bacaan = (b) => ({ agama: b?.agama === 'lain' || Object.hasOwn(BACAAN, b?.agama) ? b.agama : '', isi: [0, 1].map((i) => { const k = b?.isi?.[i]; return { arab: teks(k?.arab, 1200), latin: teks(k?.latin, 1200), teks: teks(k?.teks, 1500), sumber: teks(k?.sumber, 120) }; }) });
function rapikan(d, lama) {
  const orang = (o) => ({ panggilan: teks(o?.panggilan, 30), lengkap: teks(o?.lengkap, 100), orangTua: teks(o?.orangTua, 160) }), a = d.acara || {}, p = d.percakapan || {}, peta = teks(a.peta, 600);
  if (peta && !/^https:\/\/\S+$/.test(peta)) throw new Salah(400, 'Tautan peta harus diawali https://');
  return {
    venue: KUNCI_VENUE.has(d.venue) ? d.venue : 'taman', adat: KUNCI_ADAT.has(d.adat) ? d.adat : '', bunga: KUNCI_BUNGA.has(d.bunga) ? d.bunga : '', waktu: KUNCI_WAKTU.has(d.waktu) ? d.waktu : '', karakter: rapikanKarakter(d.karakter || lama.karakter),
    mempelai: { pria: orang(d.mempelai?.pria), wanita: orang(d.mempelai?.wanita), pembuka: teks(d.mempelai?.pembuka, 500), foto: berkas(d.mempelai?.foto) },
    bacaan: bacaan(d.bacaan || lama.bacaan),
    acara: { tanggal: tanggal(a.tanggal), jamMulai: jam(a.jamMulai), jamSelesai: jam(a.jamSelesai), zona: ZONA[a.zona] ? a.zona : 'WIB', tempat: teks(a.tempat, 120), alamat: teks(a.alamat, 300), peta },
    rundown: daftar(d.rundown, 30, (r) => ({ jam: jam(r.jam), judul: teks(r.judul, 80), ket: teks(r.ket, 200) }), (r) => r.judul),
    galeri: daftar(d.galeri, 40, (g) => ({ file: berkas(g.file), ket: teks(g.ket, 120) }), (g) => g.file),
    maksTamu: Math.min(20, Math.max(1, Math.round(+d.maksTamu) || 2)),
    hadiah: { pesan: teks(d.hadiah?.pesan, 400), rekening: daftar(d.hadiah?.rekening, 8, (r) => ({ bank: teks(r.bank, 50), nomor: teks(r.nomor, 40), atasNama: teks(r.atasNama, 80) }), (r) => r.bank && r.nomor), alamatKirim: teks(d.hadiah?.alamatKirim, 300) },
    cerita: daftar(d.cerita, 12, (c) => ({ judul: teks(c.judul, 80), isi: teks(c.isi, 900) }), (c) => c.judul || c.isi),
    percakapan: { mempelai: (Array.isArray(p.mempelai) ? p.mempelai : []).slice(0, 10).map((x) => teks(x, 90)).filter(Boolean), pakSurya: teks(p.pakSurya, 90), mbakRani: teks(p.mbakRani, 90) },
    musik: berkas(d.musik), pesanUndangan: teks(d.pesanUndangan, 1200), pesanBersama: teks(d.pesanBersama ?? AWAL.pesanBersama, 1200),
  };
}
const ZONA = { WIB: ['Asia/Jakarta', '+07:00'], WITA: ['Asia/Makassar', '+08:00'], WIT: ['Asia/Jayapura', '+09:00'] };
const isiDari = (u) => ({ ...structuredClone(AWAL), ...JSON.parse(u.isi) }), undanganKe = (id) => q('SELECT * FROM undangan WHERE id=?').get(id);
const kurang = (d) => [[d.mempelai.pria.panggilan && d.mempelai.wanita.panggilan, 'nama panggilan kedua mempelai'], [d.acara.tanggal, 'tanggal acara'], [d.acara.jamMulai, 'jam mulai'], [d.acara.tempat, 'nama tempat']].filter(([a]) => !a).map(([, n]) => n);
// ubah data admin menjadi bentuk yang dipakai halaman undangan. Pratinjau memakai contoh untuk bagian wajib yang belum diisi
function susun(d, tamu, dasar, pratinjau) {
  const contoh = pratinjau && kurang(d).length > 0, C = CONTOH, m = structuredClone(d.mempelai), a = { ...d.acara };
  if (contoh) { for (const s of ['pria', 'wanita']) m[s].panggilan ||= C[s]; for (const k of ['tanggal', 'jamMulai', 'tempat']) a[k] ||= C[k]; }
  const [zona, geser] = ZONA[a.zona], mulai = new Date(`${a.tanggal}T${a.jamMulai}:00${geser}`); let selesai = a.jamSelesai ? new Date(`${a.tanggal}T${a.jamSelesai}:00${geser}`) : new Date(+mulai + 4 * 36e5); if (selesai <= mulai) selesai = new Date(+selesai + 864e5);
  const venue = KUNCI_VENUE.has(d.venue) ? d.venue : 'taman', S = SAPA[venue], lama = Object.values(SAPA), P = d.percakapan, B = AWAL.percakapan, sapaan = (P.mempelai.length ? P.mempelai : B.mempelai).map((t) => (lama.some((x) => x.mempelai === t) ? S.mempelai : t)), isiBacaan = d.bacaan.agama ? d.bacaan.isi.map((k) => (k.arab || k.latin || k.teks ? k : null)) : [], ajakan = 'Mari, kita doakan kedua mempelai.';
  return { venue, adat: KUNCI_ADAT.has(d.adat) ? d.adat : '', bunga: KUNCI_BUNGA.has(d.bunga) ? d.bunga : '', waktu: KUNCI_WAKTU.has(d.waktu) ? d.waktu : '', karakter: susunKarakter(d.karakter), contoh, pratinjau, dasar, tamu: { nama: tamu.nama }, ...(tamu.bersama && { bersama: tamu.bersama }), mempelai: { ...m, pembuka: m.pembuka || AWAL.mempelai.pembuka },
    bacaan: isiBacaan, judulDoa: ['kristen', 'katolik', 'buddha', 'khonghucu'].includes(d.bacaan.agama) ? 'Bacaan' : 'Doa', // empat agama ini memakai kutipan kitab, bukan doa
    acara: { judul: `Pernikahan ${m.pria.panggilan} dan ${m.wanita.panggilan}`, mulai: mulai.toISOString(), selesai: selesai.toISOString(), adaSelesai: !!a.jamSelesai, zona, labelZona: a.zona, tempat: a.tempat, alamat: a.alamat, peta: a.peta },
    rundown: d.rundown.map((r) => ({ ...r, jam: r.jam.replace(':', '.') })), galeri: d.galeri, rsvp: { maksTamu: d.maksTamu }, hadiah: { ...d.hadiah, pesan: d.hadiah.pesan || AWAL.hadiah.pesan }, cerita: d.cerita,
    percakapan: { mempelai: sapaan, sapaTamu: venue === 'gedung' ? 'Halo, Pak Surya!' : 'Sore, Pak Surya!', pakSurya: P.pakSurya && !lama.some((x) => x.pakSurya === P.pakSurya) ? P.pakSurya : isiBacaan[1] ? ajakan : S.pakSurya, mbakRani: P.mbakRani || B.mbakRani }, musik: d.musik };
}
const TEMPLAT = readFileSync(join(AKAR, 'index.html'), 'utf8');
const halamanUndangan = (d, dasar) => { const n = d.mempelai, j = n.pria.panggilan && n.wanita.panggilan ? `Undangan ${n.pria.panggilan} & ${n.wanita.panggilan}` : 'Undangan pernikahan'; return TEMPLAT.replace('<!--KEPALA-->', () => `<title>${html(j)}</title>\n<meta property="og:title" content="${html(j)}">\n<meta property="og:description" content="Ketuk untuk membuka undanganmu.">\n<script src="${dasar}/isi.js" defer></script>`); };
const skrip = (o) => 'window.UNDANGAN=' + JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';';
const dinding = (id) => q("SELECT t.nama, u.pesan, u.waktu FROM ucapan u JOIN tamu t ON t.id=u.tamu_id WHERE t.undangan=? AND u.sembunyi=0 AND u.pesan<>'' ORDER BY u.waktu DESC LIMIT 300").all(id);

// ------------------------------------------------------------ admin
const sidik = (s) => createHash('sha256').update(s).digest('hex');
const acak = (sandi, garam) => scryptSync(sandi, garam, 32, { N: 2 ** 15, maxmem: 2 ** 26 });
const kue = (req) => /(?:^|;\s*)sesi=([\w-]{43})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
const masuk = (req) => { const k = kue(req); return !!k && !!q('SELECT 1 FROM sesi WHERE hash=? AND habis>?').get(sidik(k), Date.now()); };
const aman = (req) => PROXY && req.headers['x-forwarded-proto'] === 'https';
const pasangKue = (req, v, umur) => ({ 'Set-Cookie': `sesi=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${umur}${aman(req) ? '; Secure' : ''}` });
function sesiBaru(req) { const k = randomBytes(32).toString('base64url'); q('INSERT INTO sesi VALUES(?,?)').run(sidik(k), Date.now() + 12096e5); return pasangKue(req, k, 1209600); }
// kata sandi pertama hanya boleh dibuat dari komputer ini sendiri, supaya orang lain tidak bisa mendahului
const dariSini = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '') && !req.headers['x-forwarded-for'] && !req.headers.forwarded;
function simpanSandi(s) { if (typeof s !== 'string' || s.length < 8 || s.length > 200) throw new Salah(400, 'Kata sandi minimal 8 huruf atau angka.'); const g = randomBytes(16); taruh('sandi', { g: g.toString('hex'), h: acak(s, g).toString('hex') }); }
if (process.env.ADMIN_PASSWORD && !ambil('sandi')) simpanSandi(process.env.ADMIN_PASSWORD);
const cocok = (s) => { const p = ambil('sandi'); return !!p && typeof s === 'string' && s.length <= 200 && timingSafeEqual(acak(s, Buffer.from(p.g, 'hex')), Buffer.from(p.h, 'hex')); };
function kenali(b) {
  const h = b.toString('latin1', 0, 12);
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return '.jpg'; if (h.startsWith('\x89PNG\r\n\x1a\n')) return '.png'; if (h.startsWith('RIFF') && h.slice(8) === 'WEBP') return '.webp';
  if (h.startsWith('RIFF') && h.slice(8) === 'WAVE') return '.wav'; if (h.startsWith('OggS')) return '.ogg'; if (h.slice(4, 8) === 'ftyp' && /^(M4A|mp4|iso|M4B)/.test(h.slice(8))) return '.m4a'; if (h.startsWith('ID3') || (b[0] === 0xff && (b[1] & 0xe6) === 0xe2)) return '.mp3'; return '';
}
// file dibuang hanya kalau tidak dipakai undangan mana pun: yang ada di "segera" langsung, sisanya setelah sehari
const berkasDari = (d) => [d.mempelai.foto, d.musik, ...d.galeri.map((g) => g.file)];
function sapu(segera = []) { const pakai = new Set(q('SELECT isi FROM undangan').all().flatMap((u) => berkasDari(isiDari(u)))); for (const f of readdirSync(UNGGAH)) if (!pakai.has('/unggahan/' + f) && (segera.includes('/unggahan/' + f) || Date.now() - statSync(join(UNGGAH, f)).mtimeMs > 864e5)) rmSync(join(UNGGAH, f)); }
const PENUH = 5000, jumlahTamu = (id) => q('SELECT count(*) n FROM tamu WHERE undangan=?').get(id).n, tokenBaru = () => randomBytes(12).toString('base64url');
const namaPasangan = (d) => [d.mempelai.pria.panggilan, d.mempelai.wanita.panggilan].filter(Boolean).join(' & ');
const rak = () => q(`SELECT u.*, count(t.id) tamu, count(j.tamu_id) jawaban, coalesce(sum(CASE WHEN j.hadir='Hadir' THEN j.jumlah END),0) orang FROM undangan u LEFT JOIN tamu t ON t.undangan=u.id LEFT JOIN ucapan j ON j.tamu_id=t.id GROUP BY u.id ORDER BY u.id DESC`).all().map((u) => { const d = isiDari(u); return { id: u.id, nama: namaPasangan(d), foto: d.mempelai.foto, venue: d.venue, tanggal: d.acara.tanggal, tempat: d.acara.tempat, kurang: kurang(d), tamu: u.tamu, jawaban: u.jawaban, orang: u.orang }; });
const semua = (id) => { const u = undanganKe(id), isi = isiDari(u); return { isi, bersama: u.bersama ? { token: u.bersama, aktif: !!u.bersama_aktif } : null, sheet: salinan.untuk(id), sapa: SAPA, pilihanBacaan: BACAAN, pilihanAdat: ADAT, pilihanBunga: BUNGA, pilihanWaktu: WAKTU, pilihanKarakter: KARAKTER, kurang: kurang(isi), tamu: q('SELECT t.id, t.token, t.nama, t.dibuka, length(t.lewat)>0 AS sendiri, u.hadir, u.jumlah, u.pesan, u.sembunyi, u.waktu FROM tamu t LEFT JOIN ucapan u ON u.tamu_id=t.id WHERE t.undangan=? ORDER BY t.nama COLLATE NOCASE, t.id').all(id) }; };
const salinan = buatSalinan({ q, ambil, taruh, Salah, judul: (id) => `Tamu ${namaPasangan(isiDari(undanganKe(id))) || 'undangan'}`, zona: (id) => ZONA[isiDari(undanganKe(id)).acara.zona][0] });
async function admin(req, res, p) {
  const M = req.method; let r = `${M} ${p}`;
  if (r === 'GET /status') return kirim(res, 200, { adaSandi: !!ambil('sandi'), masuk: masuk(req), bolehBuat: dariSini(req) });
  if (r === 'POST /buat-sandi') { const d = await json(req); if (ambil('sandi')) throw new Salah(409, 'Kata sandi sudah pernah dibuat. Silakan masuk.'); if (!dariSini(req)) throw new Salah(403, 'Kata sandi pertama hanya bisa dibuat dari komputer tempat undangan ini berjalan.'); simpanSandi(d.sandi); return kirim(res, 200, { ok: true }, undefined, sesiBaru(req)); }
  if (r === 'POST /masuk') { const d = await json(req), k = 'masuk ' + ipDari(req); batasi(k, 8, 15); if (!cocok(d.sandi)) throw new Salah(401, 'Kata sandi salah.'); hitung.delete(k); return kirim(res, 200, { ok: true }, undefined, sesiBaru(req)); }
  if (!masuk(req)) throw new Salah(401, 'Sesi habis. Masuk lagi untuk melanjutkan.');
  if (r === 'POST /keluar') { q('DELETE FROM sesi WHERE hash=?').run(sidik(kue(req))); return kirim(res, 200, { ok: true }, undefined, pasangKue(req, '', 0)); }
  if (r === 'POST /ganti-sandi') { const d = await json(req); batasi('ganti', 8, 15); if (!cocok(d.lama)) throw new Salah(400, 'Kata sandi lama salah.'); simpanSandi(d.baru); q('DELETE FROM sesi').run(); return kirim(res, 200, { ok: true }, undefined, sesiBaru(req)); }
  if (r === 'GET /undangan') return kirim(res, 200, { undangan: rak(), google: salinan.keadaan() });
  if (r === 'POST /google') {
    const d = await json(req); if (d.aksi === 'siapkan') return kirim(res, 200, { kode: salinan.siapkan() });
    if (d.aksi === 'hubungkan') await salinan.hubungkan(d.url); else if (d.aksi === 'putus') salinan.putus(); else throw new Salah(400, 'Kiriman tidak dikenali.');
    return kirim(res, 200, { google: salinan.keadaan() });
  }
  if (r === 'POST /undangan') {
    const b = await json(req), d = structuredClone(AWAL); for (const s of ['pria', 'wanita']) { d.mempelai[s].panggilan = teks(b[s], 30); if (!d.mempelai[s].panggilan) throw new Salah(400, 'Isi nama panggilan kedua mempelai.'); }
    return kirim(res, 200, { id: Number(q('INSERT INTO undangan(isi,dibuat) VALUES(?,?)').run(JSON.stringify(d), new Date().toISOString()).lastInsertRowid) });
  }
  if (r === 'POST /unggah') { const b = await badan(req, 2e7), e = kenali(b); if (!e) throw new Salah(415, 'Jenis file ini tidak didukung. Pakai JPG, PNG, atau WebP untuk foto, dan MP3 atau M4A untuk lagu.'); const f = randomBytes(12).toString('hex') + e; writeFileSync(join(UNGGAH, f), b, { mode: 0o600 }); return kirim(res, 200, { file: '/unggahan/' + f, jenis: JENIS[e].split('/')[0] }); }
  const s = /^\/u\/(\d{1,9})(\/.+)?$/.exec(p); if (!s) throw new Salah(404, 'Halaman admin sudah diperbarui. Muat ulang halaman ini.');
  const id = +s[1], U = undanganKe(id); if (!U) throw new Salah(404, 'Undangan ini sudah tidak ada.'); r = `${M} ${s[2] || ''}`;
  if (r === 'DELETE ') { const f = berkasDari(isiDari(U)); q('DELETE FROM undangan WHERE id=?').run(id); sapu(f); return kirim(res, 200, { undangan: rak() }); }
  if (r === 'GET /semua') return kirim(res, 200, semua(id));
  if (r === 'PUT /isi') { const d = rapikan(await json(req), isiDari(U)); if (!q('UPDATE undangan SET isi=? WHERE id=?').run(JSON.stringify(d), id).changes) throw new Salah(404, 'Undangan ini sudah tidak ada.'); sapu(); return kirim(res, 200, { isi: d, kurang: kurang(d) }); }
  if (r === 'POST /tamu') {
    const d = await json(req), ada = new Set(q('SELECT nama FROM tamu WHERE undangan=?').all(id).map((t) => t.nama.toLowerCase())); let baru = 0, dobel = 0; if (jumlahTamu(id) >= PENUH) throw new Salah(400, `Daftar tamu sudah penuh (${PENUH}).`);
    for (const n of (Array.isArray(d.nama) ? d.nama : []).slice(0, 1000).map((x) => teks(x, 60))) { if (!n) continue; if (ada.has(n.toLowerCase())) { dobel++; continue; } ada.add(n.toLowerCase()); q('INSERT INTO tamu(token,nama,undangan) VALUES(?,?,?)').run(tokenBaru(), n, id); baru++; }
    return kirim(res, 200, { baru, dobel, ...semua(id) });
  }
  if (r === 'POST /sheet') { const { baru } = await json(req); try { await salinan.sekarang(id, baru === true); } catch (e) { throw e instanceof Salah ? e : new Salah(502, e.message); } return kirim(res, 200, semua(id)); }
  if (r === 'POST /bersama') {
    const { aksi } = await json(req), lama = undanganKe(id)?.bersama; if (!['nyala', 'mati', 'ganti'].includes(aksi)) throw new Salah(400, 'Kiriman tidak dikenali.');
    q('UPDATE undangan SET bersama=?, bersama_aktif=? WHERE id=?').run(aksi === 'ganti' ? tokenBaru() : lama || (aksi === 'nyala' ? tokenBaru() : null), aksi === 'mati' ? 0 : 1, id);
    return kirim(res, 200, semua(id));
  }
  const t = /^(PATCH|DELETE) \/(tamu|ucapan)\/(\d{1,9})$/.exec(r), JAWABAN = 'tamu_id=? AND tamu_id IN (SELECT id FROM tamu WHERE undangan=?)';
  if (t) {
    const T = +t[3]; let n;
    if (t[1] === 'DELETE') n = q(t[2] === 'tamu' ? 'DELETE FROM tamu WHERE id=? AND undangan=?' : 'DELETE FROM ucapan WHERE ' + JAWABAN).run(T, id);
    else { const d = await json(req); if (t[2] === 'tamu') { const nama = teks(d.nama, 60); if (!nama) throw new Salah(400, 'Nama tamu belum diisi.'); n = q('UPDATE tamu SET nama=? WHERE id=? AND undangan=?').run(nama, T, id); } else n = q('UPDATE ucapan SET sembunyi=? WHERE ' + JAWABAN).run(d.sembunyi ? 1 : 0, T, id); }
    if (!n.changes) throw new Salah(404, 'Data itu sudah tidak ada. Muat ulang halaman.'); return kirim(res, 200, semua(id));
  }
  if (r === 'GET /rsvp.csv') { const sel = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }; const b = [['Nama', 'Kehadiran', 'Jumlah', 'Ucapan', 'Dijawab'], ...semua(id).tamu.map((x) => [x.nama, x.hadir || 'Belum menjawab', x.hadir === 'Hadir' || x.hadir === 'Belum pasti' ? x.jumlah : '', x.pesan, x.waktu])]; return kirim(res, 200, '\ufeff' + b.map((x) => x.map(sel).join(',')).join('\r\n'), 'text/csv; charset=utf-8', { 'Content-Disposition': `attachment; filename="jawaban-${namaPasangan(isiDari(U)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || id}.csv"` }); }
  throw new Salah(404, 'Tidak ditemukan.');
}

// ------------------------------------------------------------ halaman tamu
async function undangan(req, res, token, sisa) {
  const tamu = q('SELECT * FROM tamu WHERE token=?').get(token), dasar = '/u/' + token;
  if (!tamu) { if (sisa) throw new Salah(404, 'Tautan undangan ini sudah tidak berlaku.'); return kirim(res, 404, halaman('Tautan tidak dikenali', 'Periksa lagi tautannya, atau minta tautan baru kepada mempelai.'), JENIS['.html']); }
  const d = isiDari(undanganKe(tamu.undangan)); if (belumSiap(d, res, sisa)) return; await sajikanUndangan(req, res, d, tamu, dasar, sisa);
}
function belumSiap(d, res, sisa) { if (!kurang(d).length) return false; if (sisa) throw new Salah(503, 'Undangan sedang disiapkan.'); kirim(res, 200, halaman('Undangan sedang disiapkan', 'Buka lagi tautan ini nanti, ya.'), JENIS['.html']); return true; }
async function sajikanUndangan(req, res, d, tamu, dasar, sisa) {
  const r = `${req.method} ${sisa}`;
  if (r === 'GET ') return kirim(res, 200, halamanUndangan(d, dasar), JENIS['.html']);
  if (r === 'GET /isi.js') { if (!tamu.dibuka) q('UPDATE tamu SET dibuka=? WHERE id=?').run(new Date().toISOString(), tamu.id); return kirim(res, 200, skrip(susun(d, tamu, dasar, false)), JENIS['.js']); }
  const saya = () => q('SELECT hadir, jumlah, pesan FROM ucapan WHERE tamu_id=?').get(tamu.id) || null;
  if (r === 'GET /ucapan') return kirim(res, 200, { saya: saya(), semua: dinding(tamu.undangan) });
  if (r === 'POST /ucapan') {
    batasi('ucapan ' + tamu.id, 15, 10); const b = await json(req, 2e4), hadir = ['Hadir', 'Belum pasti', 'Tidak hadir'].includes(b.hadir) ? b.hadir : ''; if (!hadir) throw new Salah(400, 'Pilih dulu apakah kamu bisa datang.');
    const jumlah = hadir === 'Tidak hadir' ? 0 : Math.min(d.maksTamu, Math.max(1, Math.round(+b.jumlah) || 1));
    q('INSERT INTO ucapan(tamu_id,hadir,jumlah,pesan,waktu) VALUES(?,?,?,?,?) ON CONFLICT(tamu_id) DO UPDATE SET hadir=excluded.hadir, jumlah=excluded.jumlah, pesan=excluded.pesan, waktu=excluded.waktu').run(tamu.id, hadir, jumlah, teks(b.pesan, 400), new Date().toISOString());
    return kirim(res, 200, { saya: saya(), semua: dinding(tamu.undangan) });
  }
  throw new Salah(404, 'Tidak ditemukan.');
}
// tautan bersama: satu alamat untuk banyak tamu. Tamu dikenali dari kue di browsernya, jadi alamat yang ia teruskan tidak pernah membuka undangan atas namanya
const NAMA_TAMU = (v) => teks((typeof v === 'string' ? v : '').replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' '), 60);
async function bersama(req, res, token, sisa) {
  // tautan yang sudah diganti masih dikenali dari tamu yang pernah mendaftar lewat tautan itu
  const U = q('SELECT * FROM undangan WHERE bersama=?').get(token) || q('SELECT u.* FROM undangan u JOIN tamu t ON t.undangan=u.id WHERE t.lewat=? LIMIT 1').get(token), buka = !!U?.bersama_aktif && U.bersama === token, dasar = '/m/' + token;
  // satu kue per undangan, karena satu orang bisa diundang ke beberapa pernikahan. Kue "tamu" tanpa nomor berasal dari versi sebelumnya
  const kueTamu = U ? [...(req.headers.cookie || '').matchAll(/(?:^|;\s*)(tamu(?:_\d+)?)=([\w-]{16})(?=;|$)/g)].filter((x) => x[1] === 'tamu_' + U.id || x[1] === 'tamu').sort((a, b) => b[1].length - a[1].length).map((x) => x[2]) : [];
  const tamu = kueTamu.map((k) => q("SELECT * FROM tamu WHERE token=? AND undangan=? AND lewat<>''").get(k, U.id)).find(Boolean);
  if (!U || (!tamu && !buka)) { if (sisa) throw new Salah(404, 'Tautan ini sudah tidak berlaku. Minta tautan baru kepada mempelai.'); return kirim(res, 404, halaman('Tautan ini sudah tidak berlaku', 'Minta tautan baru kepada mempelai, ya.'), JENIS['.html']); }
  const d = isiDari(U); if (belumSiap(d, res, sisa)) return;
  const kode = (t) => sidik(t).slice(0, 10), r = `${req.method} ${sisa}`;
  if (r === 'POST /daftar') {
    if (!buka) throw new Salah(404, 'Tautan ini sudah tidak berlaku. Minta tautan baru kepada mempelai.');
    const nama = NAMA_TAMU((await json(req, 2e4)).nama); if (!/[\p{L}\p{N}]/u.test(nama)) throw new Salah(400, 'Isi namamu dulu.');
    batasi('daftar ' + ipDari(req), 100, 10); let t = tamu; // longgar, karena banyak tamu bisa memakai jaringan yang sama
    if (t && !q('SELECT 1 FROM ucapan WHERE tamu_id=?').get(t.id)) q('UPDATE tamu SET nama=? WHERE id=?').run(nama, t.id); // salah ketik diperbaiki tanpa membuat tamu ganda
    else { if (jumlahTamu(U.id) >= PENUH) throw new Salah(400, 'Daftar tamu sudah penuh. Hubungi mempelai, ya.'); t = { token: tokenBaru() }; q('INSERT INTO tamu(token,nama,dibuka,lewat,undangan) VALUES(?,?,?,?,?)').run(t.token, nama, new Date().toISOString(), token, U.id); }
    return kirim(res, 200, { nama, kode: kode(t.token) }, undefined, { 'Set-Cookie': `tamu_${U.id}=${t.token}; HttpOnly; SameSite=Lax; Path=/m/; Max-Age=31536000${aman(req) ? '; Secure' : ''}` });
  }
  if (!tamu && sisa === '/ucapan') throw new Salah(401, 'Namamu belum terdaftar di browser ini. Muat ulang halaman, lalu isi namamu.');
  await sajikanUndangan(req, res, d, { ...(tamu || { nama: '', dibuka: '-', undangan: U.id }), bersama: { kode: tamu ? kode(tamu.token) : '', buka } }, dasar, sisa);
}
function sajikan(req, res, file, cache) {
  const n = statSync(file).size, k = { 'Content-Type': JENIS[extname(file)], 'Cache-Control': cache, 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); let a = 0, z = n - 1, kode = 200; // Safari meminta potongan (Range) untuk lagu
  if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) z = Math.min(z, +m[2]); } else a = Math.max(0, n - +m[2]); if (a > z) { res.writeHead(416, { 'Content-Range': `bytes */${n}` }); return res.end(); } kode = 206; k['Content-Range'] = `bytes ${a}-${z}/${n}`; }
  k['Content-Length'] = z - a + 1; res.writeHead(kode, k); if (req.method === 'HEAD' || !n) return res.end(); createReadStream(file, { start: a, end: z }).on('error', () => res.destroy()).pipe(res);
}

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Robots-Tag', 'noindex'); res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'");
  const p = req.url.split('?')[0];
  try {
    const ubah = !['GET', 'HEAD'].includes(req.method);
    if (ubah) { let h = ''; try { h = new URL(req.headers.origin).host; } catch { /* kosong */ } if (h !== req.headers.host) throw new Salah(403, 'Permintaan dari situs lain ditolak.'); res.on('finish', () => { if (res.statusCode < 400) salinan.bangun(); }); }
    if (p.startsWith('/api/admin/')) return await admin(req, res, p.slice(10));
    const u = /^\/u\/([\w-]{16})(\/[a-z.]+)?$/.exec(p); if (u) return await undangan(req, res, u[1], u[2] || '');
    const m = /^\/m\/([\w-]{16})(\/[a-z.]+)?$/.exec(p); if (m) return await bersama(req, res, m[1], m[2] || '');
    if (/^\/[um]\//.test(p)) return kirim(res, 404, halaman('Tautan tidak dikenali', 'Periksa lagi tautannya, atau minta tautan baru kepada mempelai.'), JENIS['.html']);
    if (ubah) { if (/^\/pratinjau\/\d+\/ucapan$/.test(p)) throw new Salah(403, 'Ini pratinjau, jadi ucapan tidak disimpan.'); throw new Salah(404, 'Tidak ditemukan.'); }
    if (p === '/') return kirim(res, 200, halaman('Undangan pernikahan', 'Undangan ini dibuka lewat tautan yang dikirim mempelai kepada tamu.'), JENIS['.html']);
    if (/^\/admin(\/\d{1,9})?$/.test(p)) return kirim(res, 200, readFileSync(join(AKAR, 'admin.html')), JENIS['.html']);
    const pr = /^\/pratinjau(?:\/(\d{1,9})(\/[a-z.]+)?)?$/.exec(p);
    if (pr) {
      const V = masuk(req) && pr[1] && undanganKe(+pr[1]); if (!V) { res.writeHead(302, { Location: '/admin' }); return res.end(); } const d = isiDari(V), dasar = '/pratinjau/' + V.id, sisa = pr[2] || '';
      if (!sisa) return kirim(res, 200, halamanUndangan(d, dasar), JENIS['.html']); if (sisa === '/isi.js') return kirim(res, 200, skrip(susun(d, { nama: 'Nama Tamu' }, dasar, true)), JENIS['.js']); if (sisa === '/ucapan') return kirim(res, 200, { saya: null, semua: dinding(V.id) });
    }
    if (PUBLIK.has(p)) return sajikan(req, res, join(AKAR, p), p.endsWith('.woff2') ? 'public, max-age=31536000' : 'no-cache');
    const f = NAMA_FILE.exec(p); if (f && existsSync(join(UNGGAH, f[1]))) return sajikan(req, res, join(UNGGAH, f[1]), 'private, max-age=31536000, immutable');
    kirim(res, 404, halaman('Halaman tidak ada', 'Periksa lagi alamatnya.'), JENIS['.html']);
  } catch (e) { if (!(e instanceof Salah)) console.error(e); if (res.headersSent) return res.destroy(); kirim(res, e.kode || 500, { salah: e instanceof Salah ? e.message : 'Ada gangguan di server. Coba lagi sebentar.' }); }
}).listen(PORT, ALAMAT, () => { salinan.bangun(); console.log(`Undangan berjalan. Halaman admin: http://localhost:${PORT}/admin`); });
