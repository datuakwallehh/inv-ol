// Menyalin daftar tamu dan jawaban ke Google Sheets, satu file per undangan. Satu arah: yang diubah di Sheets tidak kembali ke sini.
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

const KODE = readFileSync(new URL('./salinan-google.gs', import.meta.url), 'utf8');
const ALAMAT = /^https:\/\/script\.google\.com\/(?:a\/macros\/[a-z0-9.-]+|macros)\/s\/[\w-]{20,200}\/exec$/;
const FILE = /^https:\/\/docs\.google\.com\/spreadsheets\/[\w\-./?=#&]+$/;
const JEDA = 1e4, JARAK = 6e4, MUNDUR = [1, 2, 5, 15, 60]; // tunggu 10 detik supaya perubahan beruntun jadi satu kiriman; paling sering semenit sekali per undangan
const ULANG = 'Di Google, tempel ulang kodenya, lalu buka Deploy, Manage deployments, Edit, pilih New version, dan tekan Deploy.';
// umum: gangguannya mengenai semua undangan, jadi undangan lain tidak perlu ikut dicoba
const gagal = (pesan, umum = true) => Object.assign(new Error(pesan), { umum });

async function panggil(url, data) {
  let r; const batas = AbortSignal.timeout(6e4);
  try {
    r = await fetch(url, { method: 'POST', redirect: 'manual', signal: batas, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (r.status >= 300 && r.status < 400) {
      const ke = new URL(r.headers.get('location') || '', url); // Google menaruh jawabannya di alamat sekali pakai
      if (ke.protocol !== 'https:' || ke.hostname !== 'script.googleusercontent.com') throw gagal('Google meminta masuk dulu. Di pengaturan Deploy, isi Who has access dengan Anyone, lalu tekan Deploy lagi.');
      r = await fetch(ke, { redirect: 'manual', signal: batas });
    }
  } catch (e) { if ('umum' in e) throw e; throw gagal(batas.aborted ? 'Google terlalu lama menjawab. Coba lagi beberapa menit lagi.' : 'Google tidak bisa dihubungi. Periksa sambungan internet di komputer ini.'); }
  if (r.status === 401 || r.status === 403) throw gagal('Google menolak kiriman ini. Di pengaturan Deploy, isi Who has access dengan Anyone, lalu tekan Deploy lagi.');
  if (r.status === 404) throw gagal('Alamat Google itu tidak ditemukan. Salin lagi Web app URL dari jendela Deploy.');
  if (r.status === 429 || r.status >= 500) throw gagal('Google sedang sibuk atau batas hariannya tercapai. Coba lagi nanti.');
  let v; try { v = JSON.parse(await r.text()); } catch { throw gagal('Kode di Google belum lengkap atau belum versi terbaru. ' + ULANG); }
  if (v?.ok === true) return v;
  if (v?.salah === 'kunci') throw gagal('Kode di Google memakai kunci lama. ' + ULANG);
  if (v?.salah === 'berkas') throw gagal('File Sheets undangan ini tidak bisa dibuka, mungkin sudah dihapus. Tekan Buat file baru untuk menggantinya.', false);
  if (v?.salah === 'sibuk') throw gagal('Google masih mengerjakan salinan sebelumnya. Coba lagi sebentar lagi.');
  throw gagal(`Google gagal menulis file Sheets${v?.pesan ? `: ${String(v.pesan).slice(0, 200)}` : '.'}`, false);
}

export function buatSalinan({ q, ambil, taruh, Salah, judul, zona }) {
  q(`CREATE TABLE IF NOT EXISTS salinan(undangan INTEGER PRIMARY KEY REFERENCES undangan(id) ON DELETE CASCADE, kode TEXT NOT NULL, url TEXT, waktu TEXT, sidik TEXT, salah TEXT)`).run();
  const google = () => ambil('google') || { kunci: '', url: '' }, catatan = (id) => q('SELECT * FROM salinan WHERE undangan=?').get(id);
  const jeda = new Map(); // id undangan (0 untuk semua) -> { boleh, gagal }, cukup di memori
  let antre = Promise.resolve(), alarm = null, bunyi = 0;

  function tabel(id) {
    const jam = new Intl.DateTimeFormat('sv-SE', { timeZone: zona(id), dateStyle: 'short', timeStyle: 'short' });
    return [['Nama', 'Kehadiran', 'Jumlah orang', 'Ucapan', 'Waktu menjawab'], ...q('SELECT t.nama, u.hadir, u.jumlah, u.pesan, u.waktu FROM tamu t LEFT JOIN ucapan u ON u.tamu_id=t.id WHERE t.undangan=? ORDER BY t.nama COLLATE NOCASE, t.id').all(id)
      .map((t) => [t.nama, t.hadir || 'Belum menjawab', t.hadir === 'Hadir' || t.hadir === 'Belum pasti' ? t.jumlah : '', t.pesan || '', t.waktu ? jam.format(new Date(t.waktu)) : ''])];
  }
  const sidik = (baris) => createHash('sha256').update(JSON.stringify(baris)).digest('hex');
  // undangan tanpa tamu tidak dibuatkan file, kecuali filenya sudah ada dan perlu dikosongkan
  const perlu = (id) => { const c = catatan(id), b = tabel(id); return (b.length > 1 || c?.url) && sidik(b) !== c?.sidik ? b : null; };
  const tunda = (n, ok) => { const g = ok ? 0 : (jeda.get(n)?.gagal || 0) + 1; jeda.set(n, { gagal: g, boleh: Date.now() + (g ? MUNDUR[Math.min(g, MUNDUR.length) - 1] * 6e4 : JARAK) }); };

  async function salin(id, baru = false) {
    const g = google(); if (!g.url) throw new Salah(400, 'Google Sheets belum dihubungkan.');
    q('INSERT INTO salinan(undangan,kode) SELECT id,? FROM undangan WHERE id=? ON CONFLICT(undangan) DO NOTHING').run(randomBytes(12).toString('base64url'), id);
    const c = catatan(id); if (!c) throw new Salah(404, 'Undangan ini sudah tidak ada.');
    const baris = tabel(id), masih = () => google().url === g.url;
    try {
      const v = await panggil(g.url, { kunci: g.kunci, aksi: 'tulis', kode: c.kode, judul: judul(id), baris, baru });
      if (!FILE.test(v.url)) throw gagal('Jawaban Google tidak dikenali. ' + ULANG);
      if (masih()) { q('UPDATE salinan SET url=?, waktu=?, sidik=?, salah=NULL WHERE undangan=?').run(v.url, new Date().toISOString(), sidik(baris), id); jeda.delete(0); tunda(id, true); }
    } catch (e) { if (masih()) { q('UPDATE salinan SET salah=? WHERE undangan=?').run(e.message, id); tunda(e.umum ? 0 : id, false); } throw e; }
  }
  const giliran = (f) => { const p = antre.then(f); antre = p.catch(() => {}); return p; };

  async function putaran() {
    let lagi = Infinity;
    for (const { id } of q('SELECT id FROM undangan').all()) {
      if (!google().url) return;
      const semua = jeda.get(0)?.boleh || 0, boleh = Math.max(semua, jeda.get(id)?.boleh || 0);
      try { if (!perlu(id)) continue; if (boleh > Date.now()) { lagi = Math.min(lagi, boleh); continue; } await salin(id); }
      catch { lagi = Math.min(lagi, Math.max(jeda.get(0)?.boleh || 0, jeda.get(id)?.boleh || 0, Date.now() + JARAK)); }
    }
    if (lagi < Infinity) bangun(Math.max(JEDA, lagi - Date.now()));
  }
  function bangun(ms = JEDA) {
    if (!google().url || (alarm && bunyi <= Date.now() + ms)) return;
    clearTimeout(alarm); bunyi = Date.now() + ms; alarm = setTimeout(() => { alarm = null; giliran(putaran).catch(() => {}); }, ms); alarm.unref();
  }
  const lupa = () => { q('UPDATE salinan SET url=NULL, waktu=NULL, sidik=NULL, salah=NULL').run(); jeda.clear(); };
  function keadaan() {
    if (!google().url) return { terhubung: false, salah: '' };
    const c = q('SELECT undangan, salah FROM salinan WHERE salah IS NOT NULL ORDER BY undangan DESC').all();
    return { terhubung: true, salah: c.length ? `File "${judul(c[0].undangan)}"${c.length > 1 ? ` dan ${c.length - 1} file lain` : ''} belum bisa disalin. ${c[0].salah}` : '' };
  }

  return {
    bangun, keadaan,
    untuk(id) { const g = !!google().url, c = g && catatan(id); return { terhubung: g, url: c?.url || '', waktu: c?.waktu || '', salah: c?.salah || '', menunggu: g && !!perlu(id) }; },
    sekarang: (id, baru) => giliran(() => salin(id, baru)),
    siapkan() { const g = google(); if (!g.kunci) { g.kunci = randomBytes(24).toString('base64url'); taruh('google', g); } return KODE.replace('%KUNCI%', g.kunci); },
    async hubungkan(teks) {
      const url = String(teks || '').trim(), g = google();
      if (/\/dev$/.test(url)) throw new Salah(400, 'Itu alamat uji coba. Pakai Web app URL yang berakhiran /exec.');
      if (!ALAMAT.test(url)) throw new Salah(400, 'Alamatnya belum tepat. Salin Web app URL yang diawali https://script.google.com dan berakhiran /exec.');
      if (!g.kunci) throw new Salah(400, 'Salin kodenya dulu, lalu pasang di Google.');
      try { await panggil(url, { kunci: g.kunci, aksi: 'cek' }); } catch (e) { throw new Salah(502, e.message); }
      if (google().url !== url) lupa(); taruh('google', { ...g, url }); jeda.clear(); bangun(1000);
    },
    putus() { taruh('google', { ...google(), url: '' }); lupa(); clearTimeout(alarm); alarm = null; },
  };
}
