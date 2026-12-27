// Tes server. Jalankan: node --test tes/
// Memakai port 4192 dan folder sementara buatan sendiri; server uji dimatikan di akhir.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rapikanNomor } from '../server.mjs';

const PORT = 4192;
const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.mjs');
let tmp, proc, log = '';

// Permintaan mentah: jalur dikirim apa adanya, tidak dirapikan seperti fetch.
function minta(jalur, { method = 'GET', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const r = http.request({ host: '127.0.0.1', port: PORT, path: jalur, method, headers }, (res) => {
      const bagian = [];
      res.on('data', (d) => bagian.push(d));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(bagian).toString('utf8') }));
    });
    r.on('error', reject);
    r.end();
  });
}
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const tulisSetelan = (obj) => fs.writeFileSync(path.join(tmp, 'setelan.json'), typeof obj === 'string' ? obj : JSON.stringify(obj));

before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tes-jualan-'));
  const publik = path.join(tmp, 'publik');
  const adegan = path.join(tmp, 'adegan');
  fs.mkdirSync(path.join(publik, 'css'), { recursive: true });
  fs.mkdirSync(path.join(adegan, 'gambar'), { recursive: true });
  fs.writeFileSync(path.join(publik, 'index.html'), '<!doctype html><title>Beranda uji</title>');
  fs.writeFileSync(path.join(publik, 'css', 'gaya.css'), 'body{color:#000}');
  fs.writeFileSync(path.join(publik, 'app.js'), 'console.log(1)');
  fs.writeFileSync(path.join(publik, 'modul.mjs'), 'export default 1');
  fs.writeFileSync(path.join(publik, 'catatan.md'), '# rahasia');
  fs.writeFileSync(path.join(publik, '.rahasia'), 'x');
  fs.writeFileSync(path.join(publik, 'setelan.json'), '{"x":1}');
  fs.writeFileSync(path.join(publik, 'data.bin.txt'), 'x');
  fs.writeFileSync(path.join(adegan, 'index.html'), '<!doctype html><title>Adegan uji</title>');
  fs.writeFileSync(path.join(adegan, 'pilihan.json'), '{"venue":[]}');
  fs.writeFileSync(path.join(adegan, 'gambar', 'taman-jawa.jpg'), Buffer.from([0xff, 0xd8, 0xff, 0xd9]));
  // rahasia di luar folder, dan tautan simbolik ke sana
  fs.writeFileSync(path.join(tmp, 'luar.html'), 'RAHASIA-LUAR');
  fs.symlinkSync(path.join(tmp, 'luar.html'), path.join(publik, 'tautan.html'));
  fs.symlinkSync(tmp, path.join(publik, 'tautan-folder'));
  tulisSetelan({ merek: '', whatsapp: '', paket: [] });

  proc = spawn(process.execPath, [SERVER], {
    env: { ...process.env, PORT: String(PORT), PUBLIK_DIR: publik, ADEGAN_DIR: adegan, SETELAN_FILE: path.join(tmp, 'setelan.json') },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 50; i++) {
    try { await minta('/'); return; } catch { await tidur(100); }
  }
  throw new Error('Server uji tidak menyala. Log: ' + log);
});

after(() => {
  if (proc) proc.kill('SIGTERM');
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
});

test('publik/ disajikan di "/" dan adegan/ di "/adegan/"', async () => {
  const a = await minta('/');
  assert.equal(a.status, 200);
  assert.match(a.body, /Beranda uji/);
  assert.match(a.headers['content-type'], /text\/html; charset=utf-8/);
  const b = await minta('/adegan/');
  assert.equal(b.status, 200);
  assert.match(b.body, /Adegan uji/);
  assert.equal((await minta('/css/gaya.css')).headers['content-type'], 'text/css; charset=utf-8');
  assert.match((await minta('/app.js')).headers['content-type'], /text\/javascript/);
  assert.match((await minta('/adegan/pilihan.json')).headers['content-type'], /application\/json/);
  assert.equal((await minta('/adegan/gambar/taman-jawa.jpg')).headers['content-type'], 'image/jpeg');
});

test('"/adegan" dialihkan ke "/adegan/"', async () => {
  const r = await minta('/adegan');
  assert.equal(r.status, 301);
  assert.equal(r.headers.location, '/adegan/');
});

test('berkas yang tidak boleh ditolak (404)', async () => {
  for (const j of ['/setelan.json', '/modul.mjs', '/catatan.md', '/.rahasia', '/server.mjs', '/data.bin.txt', '/adegan/../setelan.json']) {
    const r = await minta(j);
    assert.equal(r.status, 404, j);
    assert.doesNotMatch(r.body, /rahasia|RAHASIA/i, j);
  }
});

test('jalur keluar folder ditolak: "..", %2e, %2f, garis miring terbalik, NUL, tautan simbolik', async () => {
  const jalur = [
    '/../luar.html', '/%2e%2e/luar.html', '/%2E%2E/luar.html', '/..%2fluar.html', '/css/../../luar.html',
    '/adegan/../../luar.html', '/adegan/%2e%2e/%2e%2e/luar.html', '/..%5cluar.html', '/%00', '/a%00.html',
    '/tautan.html', '/tautan-folder/luar.html', '/%',
  ];
  for (const j of jalur) {
    const r = await minta(j);
    assert.ok([400, 404].includes(r.status), `${j} -> ${r.status}`);
    assert.doesNotMatch(r.body, /RAHASIA-LUAR/, j);
  }
});

test('header keamanan ada di berkas, galat, dan API', async () => {
  for (const j of ['/', '/tidak-ada', '/api/setelan']) {
    const r = await minta(j);
    const csp = r.headers['content-security-policy'];
    assert.match(csp, /default-src 'self'/, j);
    assert.match(csp, /frame-ancestors 'self'/, j);
    assert.equal(r.headers['x-content-type-options'], 'nosniff', j);
  }
});

test('gambar boleh disimpan sementara, HTML wajib dicek ulang, ETag memberi 304', async () => {
  const g = await minta('/adegan/gambar/taman-jawa.jpg');
  assert.match(g.headers['cache-control'], /max-age=\d+/);
  assert.ok(g.headers.etag);
  const ulang = await minta('/adegan/gambar/taman-jawa.jpg', { headers: { 'If-None-Match': g.headers.etag } });
  assert.equal(ulang.status, 304);
  assert.match((await minta('/')).headers['cache-control'], /no-cache/);
  assert.match((await minta('/api/setelan')).headers['cache-control'], /no-store/);
});

test('halaman 404 berbahasa Indonesia', async () => {
  const r = await minta('/tidak-ada');
  assert.equal(r.status, 404);
  assert.match(r.body, /lang="id"/);
  assert.match(r.body, /Halaman tidak ditemukan/);
});

test('hanya GET dan HEAD; Host asing ditolak', async () => {
  const p = await minta('/', { method: 'POST' });
  assert.equal(p.status, 405);
  assert.match(p.body, /tidak diizinkan/);
  const h = await minta('/', { method: 'HEAD' });
  assert.equal(h.status, 200);
  assert.equal(h.body, '');
  const asing = await minta('/', { headers: { Host: 'contoh.invalid' } });
  assert.equal(asing.status, 421);
});

test('server hanya mendengarkan 127.0.0.1', async () => {
  const antarmuka = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
  if (!antarmuka) return; // tidak ada jaringan lain untuk dicoba
  await assert.rejects(new Promise((res, rej) => {
    const r = http.get({ host: antarmuka.address, port: PORT, path: '/', timeout: 1500 }, res);
    r.on('error', rej);
    r.on('timeout', () => { r.destroy(new Error('timeout')); });
  }));
});

test('tidak ada formulir pesanan: /api/setelan dan lainnya tidak menerima kiriman', async () => {
  assert.equal((await minta('/api/setelan', { method: 'POST' })).status, 405);
  assert.equal((await minta('/api/pesanan')).status, 404);
});

test('/api/setelan: nilai awal kosong', async () => {
  const r = await minta('/api/setelan');
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { merek: '', whatsapp: '', paket: [] });
});

test('perubahan setelan.json terbaca tanpa menyalakan ulang', async () => {
  await tidur(20);
  tulisSetelan({ merek: ' Merek  CONTOH ', whatsapp: '0812-0000-0000', paket: [{ nama: 'Paket CONTOH', harga: 'Rp 000', isi: ['a', 'b'] }] });
  const r = JSON.parse((await minta('/api/setelan')).body);
  assert.deepEqual(r, { merek: 'Merek CONTOH', whatsapp: '6281200000000', paket: [{ nama: 'Paket CONTOH', harga: 'Rp 000', isi: ['a', 'b'] }] });
  tulisSetelan({ merek: '', whatsapp: '', paket: [] });
  assert.deepEqual(JSON.parse((await minta('/api/setelan')).body), { merek: '', whatsapp: '', paket: [] });
});

test('nilai salah diabaikan dengan pesan jelas di log', async () => {
  log = '';
  tulisSetelan({ merek: { x: 1 }, whatsapp: 'abc', paket: [{ harga: 'x' }, 'bukan objek', { nama: 'Ok', harga: ['x'], isi: 'salah' }] });
  const r = JSON.parse((await minta('/api/setelan')).body);
  assert.deepEqual(r, { merek: '', whatsapp: '', paket: [{ nama: 'Ok', harga: '', isi: [] }] });
  assert.match(log, /\[setelan\] "merek" harus berupa tulisan/);
  assert.match(log, /\[setelan\] "whatsapp" tidak dikenali/);
  assert.match(log, /paket ke-1 tidak punya "nama"/);
  assert.match(log, /paket ke-2 harus berupa objek/);
  assert.match(log, /"harga" harus berupa tulisan atau angka/);
  assert.match(log, /"isi" harus berupa daftar/);
});

test('JSON rusak: setelan terakhir yang benar dipakai, log menjelaskan', async () => {
  tulisSetelan({ merek: 'Bagus CONTOH', whatsapp: '', paket: [] });
  assert.equal(JSON.parse((await minta('/api/setelan')).body).merek, 'Bagus CONTOH');
  log = '';
  tulisSetelan('{ "merek": "rusak", ');
  const r = JSON.parse((await minta('/api/setelan')).body);
  assert.equal(r.merek, 'Bagus CONTOH');
  assert.match(log, /tidak bisa dibaca sebagai JSON/);
  tulisSetelan({ merek: '', whatsapp: '', paket: [] });
});

test('rapikanNomor', () => {
  const sah = {
    '0812 3456 7890': '6281234567890',
    '+62 812-3456-7890': '6281234567890',
    '6281234567890': '6281234567890',
    '(0812) 3456 7890': '6281234567890',
    '+62 0812 3456 7890': '6281234567890',
    '0062 812 3456 7890': '6281234567890',
    '81234567890': '6281234567890',
    81234567890: '6281234567890',
  };
  for (const [m, h] of Object.entries(sah)) assert.equal(rapikanNomor(m), h, m);
  assert.equal(rapikanNomor(81234567890), '6281234567890');
  for (const buruk of ['', 'abc', '0812abc', '021 5555 1234', '08123', '0812345678901234567', null, undefined, {}, [], '+1 202 555 0100'])
    assert.equal(rapikanNomor(buruk), null, String(buruk));
});

test('setelan.json asli berisi nilai awal kosong', () => {
  const asli = JSON.parse(fs.readFileSync(path.join(path.dirname(SERVER), 'setelan.json'), 'utf8'));
  assert.deepEqual(asli, { merek: '', whatsapp: '', paket: [] });
});
