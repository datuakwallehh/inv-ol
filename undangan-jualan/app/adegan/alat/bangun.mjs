// bangun.mjs - menyalin mesin 3D dari undangan-digital (hanya dibaca) ke folder adegan dan menyesuaikan jalurnya.
// Jalankan: node alat/bangun.mjs   (ulangi kalau mesin di undangan-digital diperbarui)
// Yang dibaca hanya index.html, app.js, karakter.js, gaya.css, daftar-karakter.mjs, dan aset/font. Folder data tidak pernah disentuh.
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ini = dirname(fileURLToPath(import.meta.url)), TUJUAN = join(ini, '..'), U = process.env.U || join(ini, '../../../../undangan-digital');
const ganti = (s, dari, ke, nama) => { if (!s.includes(dari)) throw new Error(`Bagian "${nama}" tidak ditemukan: mesin berubah, periksa alat/bangun.mjs`); return s.replace(dari, () => ke); };

// 1. index.html: jalur relatif supaya jalan di bawah /adegan/
let h = readFileSync(join(U, 'index.html'), 'utf8');
h = h.replaceAll('href="/aset/', 'href="aset/');
h = ganti(h, 'href="/gaya.css"', 'href="gaya.css"', 'gaya.css');
h = ganti(h, '<script src="/app.js" defer></script>', '<script src="app.js" defer></script>', 'app.js');
h = ganti(h, '<!--KEPALA-->', '<title>Contoh undangan 3D</title>\n<link rel="stylesheet" href="demo.css">\n<script src="daftar-karakter.js" defer></script>\n<script src="demo.js" defer></script>', 'KEPALA');
if (/(src|href)="\/(?!\/)/.test(h)) throw new Error('Masih ada jalur berawalan "/" di index.html');
writeFileSync(join(TUJUAN, 'index.html'), h);

// 2. gaya.css: huruf dimuat dari aset/font di sebelah css
let c = readFileSync(join(U, 'gaya.css'), 'utf8');
c = c.replaceAll('url(/aset/font/', 'url(aset/font/');
if (/url\(\/(?!\/)/.test(c)) throw new Error('Masih ada url(/...) di gaya.css');
writeFileSync(join(TUJUAN, 'gaya.css'), c);

// 3. app.js: satu perubahan, musik tidak menyala sendiri saat tombol masuk ditekan (pengunjung menyalakannya lewat tombol musik)
let a = readFileSync(join(U, 'app.js'), 'utf8');
// nama singkat di app.js berubah tiap dibangun, jadi polanya dicari
const musik = /if\(([\w$]+)\|\|\(([\w$]+)\.mulai\(\)\.then\(([\w$]+)\),\3\(\)\),([\w$]+)\(\)\)/;
const [asalMusik, m1, , m3, m4] = a.match(musik) || []; if (!asalMusik) throw new Error('Bagian "musik di tombol masuk" tidak ditemukan: mesin berubah, periksa alat/bangun.mjs');
a = ganti(a, asalMusik, `if(${m1}||${m3}(),${m4}())`, 'musik di tombol masuk');
writeFileSync(join(TUJUAN, 'app.js'), a);

// 4. karakter mempelai: boneka 3D untuk halaman jualan, dan daftar pilihannya untuk demo.js
cpSync(join(U, 'karakter.js'), join(TUJUAN, 'karakter.js'));
const { KARAKTER } = await import(pathToFileURL(join(U, 'daftar-karakter.mjs')).href);
writeFileSync(join(TUJUAN, 'daftar-karakter.js'), `window.DAFTAR_KARAKTER = ${JSON.stringify(KARAKTER)};\n`);

// 5. huruf
mkdirSync(join(TUJUAN, 'aset'), { recursive: true });
cpSync(join(U, 'aset', 'font'), join(TUJUAN, 'aset', 'font'), { recursive: true });
console.log('Selesai: index.html, gaya.css, app.js, karakter.js, daftar-karakter.js, aset/font');
