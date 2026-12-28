// Menyusun folder dist/ yang siap disajikan sebagai situs statis (dipakai Vercel).
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bersihkanSetelan, halamanKesalahan } from './server.mjs';

const ini = dirname(fileURLToPath(import.meta.url)), dist = join(ini, 'dist');

let setelan;
try {
  setelan = JSON.parse(readFileSync(join(ini, 'setelan.json'), 'utf8'));
} catch (e) {
  // Berhenti di sini membuat versi situs yang lama tetap tayang.
  console.error(`setelan.json tidak bisa dibaca (${e.message}). Periksa tanda kutip dan koma.`);
  process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
cpSync(join(ini, 'publik'), dist, { recursive: true });
cpSync(join(ini, 'adegan'), join(dist, 'adegan'), { recursive: true, filter: (p) => p !== join(ini, 'adegan/alat') });

// Vercel menyajikan /adegan tanpa garis miring penutup, jadi alamat relatif harus dibuat penuh.
const demo = join(dist, 'adegan/index.html');
writeFileSync(demo, readFileSync(demo, 'utf8').replace(/((?:href|src)=")(?![/#]|[a-z]+:)/g, '$1/adegan/'));

mkdirSync(join(dist, 'api'), { recursive: true });
writeFileSync(join(dist, 'api/setelan.json'), JSON.stringify(bersihkanSetelan(setelan)));
if (!existsSync(join(dist, '404.html'))) {
  writeFileSync(join(dist, '404.html'), halamanKesalahan(404, 'Halaman tidak ditemukan', 'Alamat yang Anda buka tidak ada di sini. Mungkin salah ketik, atau halamannya sudah dipindah.').html);
}
console.log('dist/ siap.');
