// server-uji.mjs - server kecil untuk menguji demo di port sendiri (bawaan 4191), hanya 127.0.0.1.
// Menyajikan folder adegan di /adegan/ dengan aturan CSP yang sama seperti server utama.
// Dengan --foto, app.js disisipi pintu kecil untuk pembuat gambar. Pintu itu tidak ada di berkas yang disajikan ke pengunjung.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'), JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8' };
// MUTU: hasil jepretan dibuat hampir tanpa kompresi (JPEG 0,98), lalu dikecilkan sendiri oleh foto.mjs
export const MUTU = ['t.render(r,i),d.toDataURL(`image/jpeg`,.88)}', 't.render(r,i),d.toDataURL(`image/jpeg`,.98)}'];
export const PINTU = [`{potret:nn,`, `{potret:nn,foto:{JEP:en,Kam:yi,jepret:tn,tokoh:h},`];

export function mulaiServer({ port = 4191, foto = false } = {}) {
  let app = readFileSync(join(AKAR, 'app.js'), 'utf8');
  if (foto) { for (const [dari, ke] of [PINTU, MUTU]) { if (!app.includes(dari)) throw new Error('Pintu foto tidak cocok dengan app.js: mesin berubah'); app = app.replace(dari, () => ke); } }
  const s = createServer((req, res) => {
    const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    if (p === '/') { res.writeHead(302, { Location: '/adegan/' }); return res.end(); }
    if (!p.startsWith('/adegan/')) { res.writeHead(404); return res.end('tidak ada'); }
    p = p.slice(8) || 'index.html'; if (p.endsWith('/')) p += 'index.html';
    const f = normalize(join(AKAR, p)); if (!f.startsWith(AKAR + '/') || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404); return res.end('tidak ada'); }
    res.writeHead(200, { 'Content-Type': JENIS[extname(f)] || 'application/octet-stream', 'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'", 'Cache-Control': 'no-store' });
    res.end(f === join(AKAR, 'app.js') ? app : readFileSync(f));
  });
  return new Promise((ok, gagal) => { s.once('error', gagal); s.listen(port, '127.0.0.1', () => ok(s)); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = +(process.env.PORT || 4191); await mulaiServer({ port }); console.log(`http://127.0.0.1:${port}/adegan/`); }
