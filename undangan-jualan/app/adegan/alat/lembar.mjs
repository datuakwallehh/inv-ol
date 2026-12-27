// lembar.mjs - lembar ringkasan untuk memeriksa gambar dengan mata: satu lembar per kelompok, disimpan di folder sementara.
// Contoh: node alat/lembar.mjs            (membuat lembar-<kelompok>.png di /tmp/asep-lembar)
//         node alat/lembar.mjs --keluar=/jalur/lain --gambar=/folder/gambar/lain
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bukaChrome } from './cdp.mjs';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'), arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? '1']));
const KELUAR = arg.keluar || '/tmp/asep-lembar'; mkdirSync(KELUAR, { recursive: true });
const p = JSON.parse(readFileSync(join(AKAR, 'pilihan.json'), 'utf8')), venue = p.venue.map((v) => v.kunci);
const kelompok = {};
for (const v of venue) { kelompok[`${v}-adat`] = p.adat.map((a) => `${v}-${a.kunci || 'tanpa'}`); }
for (const b of p.bunga) for (const w of p.waktu) kelompok[`semua-${b.kunci || 'putih'}-${w.kunci || 'senja'}`] = venue.flatMap((v) => p.adat.map((a) => [v, a.kunci || 'tanpa', b.kunci, w.kunci].filter(Boolean).join('-')));
const chrome = await bukaChrome({ lebar: 1920, tinggi: 1000, port: 9392 });
try {
  for (const [nama, daftar] of Object.entries(kelompok)) {
    const besar = nama.endsWith('-adat'), kolom = besar ? 5 : 9, sel = besar ? 376 : 208, baris = Math.ceil(daftar.length / kolom);
    const html = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#222;font:13px sans-serif;color:#fff;display:grid;grid-template-columns:repeat(${kolom},${sel}px);gap:4px;padding:4px;width:${kolom * (sel + 4) + 4}px}figure{margin:0;position:relative}img{width:${sel}px;height:${Math.round(sel * 630 / 960)}px;display:block;background:#000}figcaption{position:absolute;left:0;top:0;background:#000b;padding:2px 6px}</style>${daftar.map((d) => `<figure><img src="${pathToFileURL(join(arg.gambar || join(AKAR, 'gambar'), d + '.jpg')).href}"><figcaption>${d}</figcaption></figure>`).join('')}`;
    const f = join(KELUAR, `lembar-${nama}.html`); writeFileSync(f, html);
    await chrome.atur(kolom * (sel + 4) + 4, baris * (Math.round(sel * 630 / 960) + 4) + 8, 1);
    await chrome.buka(pathToFileURL(f).href); await chrome.tungguSampai('[...document.images].every((i) => i.complete)'); await chrome.tidur(300);
    await chrome.layar(join(KELUAR, `lembar-${nama}.png`)); console.log(join(KELUAR, `lembar-${nama}.png`));
  }
} finally { await chrome.tutup(); }
