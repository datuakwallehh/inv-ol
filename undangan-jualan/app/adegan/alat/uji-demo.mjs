// uji-demo.mjs - menguji halaman contoh 3D di ukuran ponsel (390x844) dan desktop (1280x800) untuk tiap venue.
// Contoh: node alat/uji-demo.mjs        (memakai port 4191, atau PORT=... untuk yang lain)
// Yang diperiksa: catatan "contoh" tampil, kabar 'siap' sampai ke halaman induk, tidak ada galat konsol atau pelanggaran CSP,
// musik tidak menyala sendiri setelah Masuk, lembar Daftar isi dan RSVP memuat catatan contoh, mengirim RSVP tidak memanggil server, dan kunci tak dikenal jatuh ke bawaan.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { bukaChrome } from './cdp.mjs';
import { mulaiServer } from './server-uji.mjs';

const PORT = +(process.env.PORT || 4191), KELUAR = process.env.KELUAR || '/tmp/asep-uji-demo'; mkdirSync(KELUAR, { recursive: true });
const server = await mulaiServer({ port: PORT }), asal = `http://127.0.0.1:${PORT}`;
const ukuran = [['ponsel', 390, 844, true], ['desktop', 1280, 800, false]], venue = ['taman', 'kebun', 'gedung'];
let gagal = 0; const lapor = (ok, apa) => { if (!ok) gagal++; console.log(`  ${ok ? 'ok   ' : 'GAGAL'} ${apa}`); };
for (const [nama, w, h, hp] of ukuran) {
  const c = await bukaChrome({ lebar: w, tinggi: h, port: 9393, ponsel: hp }); await c.kirim('Log.enable');
  try {
    for (const v of [...venue, 'tidakada']) {
      console.log(`${nama} ${w}x${h}, venue=${v}`);
      // halaman induk satu asal (berkas teks biasa), lalu iframe berisi demo
      await c.buka(`${asal}/adegan/aset/font/`); await c.tungguSampai(`location.origin === '${asal}'`);
      c.acara.length = 0;
      await c.jalankan(`(() => { window.__kabar = []; addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.jenis === 'adegan') window.__kabar.push(e.data.keadaan); }); document.body.innerHTML = ''; const f = document.createElement('iframe'); f.id = 'f'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0'; f.src = '${asal}/adegan/?venue=${v}&adat=jawa&bunga=zzz&waktu=malam'; document.body.append(f); })()`);
      await c.tungguSampai(`window.__kabar.length > 0`, 40000);
      const kabar = await c.jalankan('window.__kabar.join(",")'); lapor(kabar === 'siap', `kabar ke halaman induk: ${kabar}`);
      const D = (e) => c.jalankan(`(() => { const d = document.getElementById('f').contentDocument; return ${e}; })()`);
      lapor(await D(`!!d.getElementById('catatanDemo') && d.getElementById('catatanDemo').offsetParent !== null`), 'catatan "Ini undangan contoh" terlihat di gerbang');
      lapor(await D(`d.title`) === 'Contoh undangan 3D', 'judul halaman');
      lapor(await D(`d.documentElement.scrollWidth <= d.documentElement.clientWidth`), 'tidak ada gulir mendatar');
      await c.layar(join(KELUAR, `${nama}-${v}-gerbang.png`));
      await D(`d.getElementById('bMasuk').click(), 1`); await c.tidur(2500);
      lapor(await D(`d.getElementById('main2').inert === false`), 'setelah Masuk, adegan bisa dipakai');
      lapor(await D(`d.getElementById('bMusik').getAttribute('aria-pressed') === 'false'`), 'musik tidak menyala sendiri');
      await c.layar(join(KELUAR, `${nama}-${v}-adegan.png`));
      await D(`d.getElementById('bDaftar').click(), 1`); await c.tidur(600);
      lapor(await D(`d.getElementById('lembar').open && d.getElementById('lembar').dataset.isi === 'daftar'`), 'lembar Daftar isi terbuka');
      await c.layar(join(KELUAR, `${nama}-${v}-daftar.png`)); await D(`d.getElementById('lembar').close(), 1`);
      if (v === 'taman') { // jalan ke lentera satu per satu sampai lembar ucapan (RSVP) terbuka
        let ada = false, catatan = false, cacat = [];
        for (let i = 0; i < 8 && !ada; i++) {
          await D(`d.getElementById('bAksi').click(), 1`);
          try { await c.tungguSampai(`document.getElementById('f').contentDocument.getElementById('lembar').open`, 45000); } catch { cacat.push('lembar tidak terbuka'); break; }
          const id = await D(`d.getElementById('lembar').dataset.isi`); cacat.push(id);
          if (!(await D(`/data contoh/i.test(d.getElementById('isiLembar').textContent)`))) lapor(false, `lembar ${id} tidak menyebut "data contoh"`);
          if (id === 'ucapan') { ada = true; await c.tidur(300); await c.layar(join(KELUAR, `${nama}-${v}-ucapan.png`));
            catatan = await D(`/Contoh saja/i.test(d.querySelector('form.rsvp')?.textContent || '')`);
            await c.jalankan(`window.__fetch = []; const of = document.getElementById('f').contentWindow.fetch; document.getElementById('f').contentWindow.fetch = (...a) => { window.__fetch.push(String(a[0])); return of(...a); }`);
            const dikirim = await D(`(() => { const f = d.querySelector('form.rsvp'); f.querySelectorAll('input[type=text],input:not([type]),textarea').forEach((e) => { e.value = 'uji'; }); const r = f.querySelector('input[type=radio]'); if (r) r.checked = true; f.requestSubmit(); return true; })()`);
            await c.tidur(800);
            lapor(catatan, 'lembar RSVP memuat catatan "Contoh saja"');
            lapor(await D(`/tidak dikirim/i.test(d.getElementById('isiLembar').textContent)`), 'mengirim RSVP hanya menampilkan pesan contoh');
            lapor((await c.jalankan('window.__fetch.length')) === 0, 'mengirim RSVP tidak memanggil fetch');
          }
          await D(`d.getElementById('lembar').close(), 1`); await c.tidur(400);
        }
        lapor(ada, `lembar ucapan ditemukan (urutan: ${cacat.join(', ')})`);
      }
      const galat = c.acara.filter((a) => a.method === 'Runtime.exceptionThrown' || (a.method === 'Log.entryAdded' && a.params.entry.level === 'error') || (a.method === 'Runtime.consoleAPICalled' && a.params.type === 'error'));
      lapor(!galat.length, `tidak ada galat konsol atau CSP (${galat.length})`); for (const g of galat.slice(0, 3)) console.log('     ', JSON.stringify(g.params.entry || g.params.exceptionDetails || g.params.args?.[0]?.value || '').slice(0, 220));
    }
    // kunci tak dikenal jatuh ke bawaan; RSVP tidak mengirim ke server
    console.log(`${nama}: bawaan dan RSVP`);
    await c.buka(`${asal}/adegan/?venue=tidakada&adat=<b>&bunga=1&waktu=x`); await c.tungguSampai(`!!window.UNDANGAN`);
    lapor(await c.jalankan(`JSON.stringify([UNDANGAN.venue, UNDANGAN.adat || '', UNDANGAN.bunga || '', UNDANGAN.waktu || ''])`) === JSON.stringify(['taman', '', '', '']), 'kunci tak dikenal menjadi bawaan');
  } finally { await c.tutup(); }
}
server.close(); console.log(gagal ? `${gagal} pemeriksaan GAGAL` : 'semua pemeriksaan lolos'); process.exit(gagal ? 1 : 0);
