// admin.js - daftar undangan di /admin, lalu di /admin/nomor: mengisi undangan, daftar tamu, dan jawaban. Tanpa pustaka luar.
'use strict';
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const buat = (tag, sifat = {}, ...anak) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(sifat)) k in e && k !== 'list' ? (e[k] = v) : e.setAttribute(k, v); e.append(...anak); return e; };
// nomor undangan yang sedang dibuka; 0 berarti halaman daftar undangan
const ID = +(/^\/admin\/(\d+)$/.exec(location.pathname)?.[1] || 0), SINI = `u/${ID}/`;
let D = null, berubah = false, versi = 0, unggahan = 0;

// ------------------------------------------------------------ bantuan
let tK; const kabar = (t) => { const k = $('#kabar'); k.textContent = t; k.classList.add('ada'); clearTimeout(tK); tK = setTimeout(() => k.classList.remove('ada'), 3600); };
async function api(cara, jalan, data, mentah) {
  let r; try { r = await fetch('/api/admin/' + jalan, { method: cara, headers: data === undefined || mentah ? {} : { 'Content-Type': 'application/json' }, body: data === undefined ? undefined : mentah ? data : JSON.stringify(data) }); } catch { throw new Error('Server tidak menjawab. Pastikan undangan masih berjalan, lalu coba lagi.'); }
  const v = await r.json().catch(() => ({})); if (r.ok) return v;
  if (r.status === 401 && !$('#meja').hidden) pintu(true, v.salah); throw Object.assign(new Error(v.salah || 'Ada gangguan di server. Coba lagi.'), { kode: r.status });
}
const coba = (f) => async (...a) => { try { return await f(...a); } catch (e) { kabar(e.message); } };
function tanya({ judul, isi = [], ya, bahaya, saat }) {
  const d = $('#tanya'); $('#judulTanya').textContent = judul; $('#isiTanya').replaceChildren(...isi); const b = $('#yaTanya'), s = $('.salah', d); s.textContent = ''; b.textContent = ya; b.classList.toggle('bahaya', false);
  $('form', d).onsubmit = async (e) => { e.preventDefault(); b.disabled = true; try { await saat(); d.close(); } catch (x) { s.textContent = x.message; } finally { b.disabled = false; } }; $('[value=batal]', d).onclick = () => d.close(); d.showModal(); if (!isi.some((x) => x.querySelector?.('input'))) $('[value=batal]', d).focus();
}
const salin = async (t, k) => { try { await navigator.clipboard.writeText(t); kabar(k); } catch { const i = buat('textarea', { value: t, rows: 6, readOnly: true }); tanya({ judul: 'Salin teks ini', isi: [i], ya: 'Selesai', saat: async () => {} }); i.select(); } };

// ------------------------------------------------------------ masuk
function pintu(adaSandi, salah = '', boleh = true) {
  $('#memuat').hidden = $('#meja').hidden = true; $('#pintu').hidden = false; const f = $('#formPintu'); f.reset(); f.dataset.baru = adaSandi ? '' : '1';
  $('h1', f).textContent = adaSandi ? 'Masuk ke admin' : 'Buat kata sandi'; $('#ketPintu').textContent = adaSandi ? 'Untuk pengelola undangan.' : boleh ? 'Kata sandi ini menjaga data semua undangan dan daftar tamunya. Minimal 8 huruf atau angka, dan simpan baik-baik.' : 'Kata sandi pertama hanya bisa dibuat dari komputer tempat undangan ini berjalan.';
  $('#ulang').hidden = adaSandi; f.sandi.autocomplete = adaSandi ? 'current-password' : 'new-password'; const b = $('button', f); b.textContent = adaSandi ? 'Masuk' : 'Buat dan masuk'; b.disabled = !boleh; $('.salah', f).textContent = salah; f.sandi.focus();
}
$('#formPintu').onsubmit = async (e) => {
  e.preventDefault(); const f = e.target, s = $('.salah', f), b = $('button', f), baru = !!f.dataset.baru; s.textContent = ''; if (baru && f.sandi.value !== f.ulang.value) { s.textContent = 'Kedua kata sandi belum sama.'; f.ulang.focus(); return; }
  b.disabled = true; try { await api('POST', baru ? 'buat-sandi' : 'masuk', { sandi: f.sandi.value }); const simpanan = berubah ? D.isi : null; await buka(); if (simpanan && D) { D.isi = simpanan; tulisIsi(); tandai(true); } } catch (x) { s.textContent = x.message; f.sandi.select(); } finally { b.disabled = false; }
};
async function buka() {
  $('#kembali').hidden = $('[role=tablist]').hidden = !ID; $('#akun').hidden = !!ID; $('#rak').hidden = !!ID;
  if (!ID) { const v = await api('GET', 'undangan'); $('#isi').hidden = true; bukaMeja(); tulisRak(v.undangan); tulisGoogle(v.google); return; }
  try { D = await api('GET', SINI + 'semua'); } catch (e) { if (e.kode !== 404) throw e; $('#pintu').hidden = $('#meja').hidden = true; $('#memuat').hidden = false; $('#memuat').replaceChildren(e.message + ' ', buat('a', { href: '/admin' }, 'Lihat semua undangan')); return; }
  bukaMeja(); tulisIsi(); tandai(false); tulisTamu(); lihat();
}
const bukaMeja = () => { $('#memuat').hidden = $('#pintu').hidden = true; $('#formPintu').reset(); $('#meja').hidden = false; };
$('#bKeluar').onclick = coba(async () => { await api('POST', 'keluar'); pintu(true); });
$('#bSandi').onclick = () => { const l = buat('input', { type: 'password', autocomplete: 'current-password', required: true }), b = buat('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 8 }); tanya({ judul: 'Ganti kata sandi', isi: [buat('label', {}, 'Kata sandi lama', l), buat('label', {}, 'Kata sandi baru, minimal 8 huruf atau angka', b)], ya: 'Ganti', saat: async () => { await api('POST', 'ganti-sandi', { lama: l.value, baru: b.value }); kabar('Kata sandi sudah diganti.'); } }); };

// ------------------------------------------------------------ daftar undangan
const TANGGAL = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
let R = [];
function tulisRak(daftar) {
  R = daftar || R; const c = $('#cariRak input').value.trim().toLowerCase(), L = R.filter((u) => `${u.nama} ${u.tempat}`.toLowerCase().includes(c));
  $('#judulRak').textContent = R.length ? `${R.length} undangan` : 'Belum ada undangan'; $('#cariRak').hidden = R.length < 6;
  $('#barisRak').replaceChildren(...(L.length ? L.map((u) => {
    const nama = u.nama || 'Belum diberi nama', hp = buat('button', { type: 'button', className: 'polos bahaya', ariaLabel: `Hapus undangan ${nama}` }, 'Hapus'); hp.onclick = () => hapusUndangan(u, nama);
    return buat('li', {}, buat('img', { src: u.foto || `/aset/venue-${u.venue}.jpg`, alt: '', width: 640, height: 420, loading: 'lazy' }),
      buat('div', {}, buat('h3', {}, nama), buat('p', {}, [u.tanggal && TANGGAL.format(new Date(u.tanggal + 'T00:00:00Z')), u.tempat].filter(Boolean).join(', ') || 'Tanggal dan tempat belum diisi'),
        buat('p', { className: 'ket' }, `${u.tamu ? `${u.tamu} tamu, ${u.jawaban} sudah menjawab, ${u.orang} orang akan datang.` : 'Belum ada tamu.'}${u.kurang.length ? ` Belum bisa dibuka tamu: isi ${gabung(u.kurang)}.` : ''}`)),
      buat('div', { className: 'aksi' }, buat('a', { className: 'tombol', href: `/admin/${u.id}`, ariaLabel: `Kelola undangan ${nama}` }, 'Kelola'), hp));
  }) : [buat('li', { className: 'kosong' }, R.length ? 'Tidak ada undangan yang cocok. Ubah kata pencarian.' : 'Tekan Buat undangan baru, lalu isi nama kedua mempelai.')]));
}
$('#cariRak input').oninput = () => tulisRak();
$('#bBaru').onclick = () => {
  const [p, w] = ['Nama panggilan mempelai pria', 'Nama panggilan mempelai wanita'].map((t) => [t, buat('input', { required: true, maxLength: 30, autocomplete: 'off' })]);
  tanya({ judul: 'Buat undangan baru', isi: [buat('label', {}, ...p), buat('label', {}, ...w)], ya: 'Buat undangan', saat: async () => { const v = await api('POST', 'undangan', { pria: p[1].value, wanita: w[1].value }); location.href = `/admin/${v.id}`; } });
};
// ------------------------------------------------------------ Google Sheets
let G = { terhubung: false, salah: '' };
function tulisGoogle(g = G) {
  G = g; $('#google').hidden = !R.length && !G.terhubung; const b = $('#bGoogle'); b.textContent = G.terhubung ? 'Putuskan' : 'Hubungkan'; b.className = G.terhubung ? 'polos bahaya' : ''; b.onclick = G.terhubung ? putusGoogle : coba(hubungGoogle);
  $('#ketGoogle').textContent = G.terhubung ? 'Terhubung. Daftar tamu dan jawaban tiap pasangan disalin otomatis ke file masing-masing. Buka filenya lewat Kelola, tab Jawaban dan ucapan.' : 'Daftar tamu, kehadiran, dan ucapan disalin otomatis ke akun Google-mu, satu file untuk tiap pasangan.';
  $('#salahGoogle').textContent = G.salah;
}
async function hubungGoogle() {
  const { kode } = await api('POST', 'google', { aksi: 'siapkan' }), i = buat('input', { type: 'url', required: true, autocomplete: 'off', placeholder: 'https://script.google.com/macros/s/.../exec' });
  const s = buat('button', { type: 'button' }, 'Salin kode'), teksKode = buat('textarea', { value: kode, rows: 5, readOnly: true, hidden: true, ariaLabel: 'Kode untuk ditempel di Google' }), k = buat('span', { className: 'ket', role: 'status' });
  s.onclick = async () => { try { await navigator.clipboard.writeText(kode); k.textContent = 'Kode disalin.'; } catch { teksKode.hidden = false; teksKode.select(); k.textContent = 'Salin kode di bawah ini.'; } };
  const b = (t) => buat('b', {}, t), li = (...x) => buat('li', {}, ...x);
  tanya({ judul: 'Hubungkan Google Sheets', ya: 'Hubungkan', isi: [
    buat('p', {}, 'Cukup sekali, dan lebih mudah di laptop. Nama tombol di Google bisa tampil dalam bahasa Indonesia.'),
    buat('ol', {},
      li('Salin kode ini. Isinya memuat kunci rahasia, jadi jangan dibagikan.', buat('div', { className: 'aksi' }, s, k), teksKode),
      li('Buka ', buat('a', { href: 'https://script.new', target: '_blank', rel: 'noopener noreferrer' }, 'script.new'), ' dengan akun Google yang akan menyimpan data. Hapus tulisan yang ada, tempel kodenya, lalu simpan.'),
      li('Tekan ', b('Deploy'), ', ', b('New deployment'), '. Di sebelah Select type, pilih ', b('Web app'), '.'),
      li('Isi Execute as dengan ', b('Me'), ' dan Who has access dengan ', b('Anyone'), ', lalu tekan ', b('Deploy'), '. Tanpa kunci di dalam kode, orang lain tidak bisa mengirim atau membaca apa pun.'),
      li('Beri izin saat diminta. Google bisa memperingatkan bahwa aplikasinya belum diverifikasi, karena kodenya kamu pasang sendiri. Lanjutkan lewat ', b('Advanced'), '. Izinnya mencakup semua file Sheets di akun itu, jadi pakai akun khusus kalau kamu ingin memisahkannya.'),
      li('Salin ', b('Web app URL'), ' yang muncul, lalu tempel di bawah.')),
    buat('label', {}, 'Web app URL', i)],
  saat: async () => { const y = $('#yaTanya'); y.textContent = 'Menghubungkan'; try { tulisGoogle((await api('POST', 'google', { aksi: 'hubungkan', url: i.value })).google); kabar('Google Sheets terhubung. Salinan pertama sedang dibuat.'); } finally { y.textContent = 'Hubungkan'; } } });
}
const putusGoogle = () => tanya({ judul: 'Putuskan Google Sheets?', isi: [buat('p', {}, 'Tamu dan jawaban baru tidak disalin lagi. File yang sudah ada tetap tersimpan di akun Google-mu, dan data di admin tidak berubah.')], ya: 'Putuskan', saat: async () => { tulisGoogle((await api('POST', 'google', { aksi: 'putus' })).google); kabar('Google Sheets diputuskan.'); } });

// undangan yang sudah punya tamu berisi data orang banyak, jadi menghapusnya perlu diketik
function hapusUndangan(u, nama) {
  const i = buat('input', { required: true, autocomplete: 'off' }), isi = [buat('p', {}, u.tamu ? `Isi undangan, ${u.tamu} tamu, serta semua jawaban dan ucapannya hilang untuk selamanya. Tautan yang sudah dikirim tidak bisa dibuka lagi.` : 'Isi undangan ini hilang untuk selamanya.')];
  if (u.tamu && G.terhubung) isi.push(buat('p', {}, 'File salinannya di Google Sheets tidak ikut terhapus. Hapus sendiri di Google kalau sudah tidak dipakai.'));
  if (u.tamu) isi.push(buat('label', {}, 'Ketik HAPUS untuk melanjutkan', i));
  tanya({ judul: `Hapus undangan ${nama}?`, isi, ya: 'Hapus undangan', saat: async () => { if (u.tamu && i.value.trim().toUpperCase() !== 'HAPUS') { i.focus(); throw new Error('Ketik HAPUS dulu.'); } tulisRak((await api('DELETE', `u/${u.id}`)).undangan); tulisGoogle(); kabar('Undangan dihapus.'); } });
}

// ------------------------------------------------------------ tab
const tab = $$('[role=tab]'); function pilihTab(t, fokus) { for (const x of tab) { const a = x === t; x.setAttribute('aria-selected', a); x.tabIndex = a ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !a; } if (fokus) t.focus(); scrollTo(0, 0); }
tab.forEach((t, i) => { t.onclick = () => { pilihTab(t); if (t.id !== 't-isi') segarkan(); }; t.onkeydown = (e) => { const g = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (g) { const n = tab[(i + g + tab.length) % tab.length]; n.click(); n.focus(); } }; });
const segarkan = coba(async () => { terima(await api('GET', SINI + 'semua')); }); const terima = (v) => { D.tamu = v.tamu; D.bersama = v.bersama; D.sheet = v.sheet; tulisTamu(); };

// ------------------------------------------------------------ isi undangan
const ambil = (p) => p.split('.').reduce((o, k) => o[k], D.isi), taruh = (p, v) => { const k = p.split('.'), z = k.pop(); k.reduce((o, x) => o[x], D.isi)[z] = v; };
const NAMA = () => { const { pria, wanita } = D.isi.mempelai; return pria.panggilan && wanita.panggilan ? `${pria.panggilan} & ${wanita.panggilan}` : 'Undangan'; };
const BARIS = {
  rundown: { kelas: 'rundown', baru: { jam: '', judul: '', ket: '' }, tambah: 'Tambah acara', kolom: [['jam', 'Jam', 'time'], ['judul', 'Acara', 'text', 80], ['ket', 'Keterangan', 'text', 200]], cek: (r) => (r.judul || !(r.jam || r.ket) ? '' : 'Isi nama acaranya supaya ikut tersimpan.') },
  'hadiah.rekening': { kelas: 'rekening', baru: { bank: '', nomor: '', atasNama: '' }, tambah: 'Tambah rekening', kolom: [['bank', 'Bank atau dompet digital', 'text', 50], ['nomor', 'Nomor', 'text', 40], ['atasNama', 'Atas nama', 'text', 80]], cek: (r) => ((r.bank && r.nomor) || !(r.bank || r.nomor || r.atasNama) ? '' : 'Isi nama bank dan nomornya supaya ikut tersimpan.') },
  cerita: { kelas: 'cerita', baru: { judul: '', isi: '' }, tambah: 'Tambah bagian cerita', kolom: [['judul', 'Judul', 'text', 80], ['isi', 'Cerita', 'area', 900]], cek: () => '' },
};
function tulisBaris(p, fokus) {
  const w = $(`[data-daftar="${p}"]`), B = BARIS[p], L = ambil(p);
  w.replaceChildren(...L.map((r, i) => {
    const salah = buat('p', { className: 'salah' }, B.cek(r)), m = B.kolom.map(([k, l, t, n]) => { const x = buat(t === 'area' ? 'textarea' : 'input', t === 'area' ? { rows: 3 } : { type: t }); if (n) x.maxLength = n; x.value = r[k]; x.oninput = () => { r[k] = x.value; salah.textContent = B.cek(r); tandai(true); }; return buat('label', {}, l, x); });
    const naik = buat('button', { type: 'button', className: 'polos', ariaLabel: `Naikkan baris ${i + 1}` }, 'Naik'); naik.hidden = !i; naik.onclick = () => { L.splice(i - 1, 0, L.splice(i, 1)[0]); tandai(true); tulisBaris(p, i - 1); };
    const hapus = buat('button', { type: 'button', className: 'polos bahaya', ariaLabel: `Hapus baris ${i + 1}` }, 'Hapus'); hapus.onclick = () => { L.splice(i, 1); tandai(true); tulisBaris(p, -1); };
    return buat('div', { className: 'butir ' + B.kelas }, ...m, buat('div', { className: 'alat' }, naik, hapus), salah);
  }));
  const t = buat('button', { type: 'button' }, B.tambah); t.onclick = () => { L.push({ ...B.baru }); tandai(true); tulisBaris(p, L.length - 1); }; w.append(t); if (fokus === -1) t.focus(); else if (fokus >= 0) $('input', w.children[fokus]).focus();
}
// foto dikecilkan di perangkat ini dulu supaya undangan cepat dibuka tamu
async function kecilkan(f) {
  const u = URL.createObjectURL(f); try { const g = new Image(); g.src = u; try { await g.decode(); } catch { throw new Error(`${f.name} tidak bisa dibaca. Pakai foto JPG atau PNG.`); } const s = Math.min(1, 1600 / Math.max(g.naturalWidth, g.naturalHeight)), c = buat('canvas', { width: Math.round(g.naturalWidth * s), height: Math.round(g.naturalHeight * s) }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height); return await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)); } finally { URL.revokeObjectURL(u); }
}
function pilih(teks, terima, banyak, saat) { const i = buat('input', { type: 'file', accept: terima, multiple: !!banyak, ariaLabel: teks }), s = buat('span', {}, teks), l = buat('div', { className: 'tombol pilih' }, s, i); i.onchange = async () => { const F = [...i.files]; if (!F.length) return; i.disabled = true; unggahan++; const gagal = []; let n = 0; for (const f of F) { s.textContent = `Mengunggah ${++n} dari ${F.length}`; try { await saat(f); } catch (e) { gagal.push(e.message); } } unggahan--; i.disabled = false; i.value = ''; s.textContent = teks; tulisBerkas(); if (gagal.length) kabar(gagal[0]); }; return l; }
function tulisBerkas() {
  const I = D.isi, foto = I.mempelai.foto, hapus = (t, f) => { const b = buat('button', { type: 'button', className: 'polos bahaya' }, t); b.onclick = () => { f(); tandai(true); tulisBerkas(); }; return b; };
  const naikkan = async (f) => { const v = await api('POST', 'unggah', await kecilkan(f), true); tandai(true); return v.file; };
  $('#foto').replaceChildren(buat('div', { className: 'satu' }, ...(foto ? [buat('img', { src: foto, alt: 'Foto berdua', width: 180, height: 135 })] : []), pilih(foto ? 'Ganti foto' : 'Unggah foto', 'image/*', false, async (f) => { const file = await naikkan(f); D.isi.mempelai.foto = file; }), ...(foto ? [hapus('Hapus foto', () => { I.mempelai.foto = ''; })] : [])));
  $('#galeri').replaceChildren(buat('ul', {}, ...I.galeri.map((g, i) => { const k = buat('input', { value: g.ket, maxLength: 120, placeholder: 'Keterangan foto', ariaLabel: `Keterangan foto ${i + 1}` }); k.oninput = () => { g.ket = k.value; tandai(true); }; const maju = buat('button', { type: 'button', className: 'polos', ariaLabel: `Majukan foto ${i + 1}` }, 'Majukan'); maju.style.visibility = i ? '' : 'hidden'; maju.onclick = () => { I.galeri.splice(i - 1, 0, I.galeri.splice(i, 1)[0]); tandai(true); tulisBerkas(); }; return buat('li', {}, buat('img', { src: g.file, alt: g.ket || `Foto ${i + 1}`, loading: 'lazy', width: 180, height: 180 }), k, buat('div', { className: 'alat' }, maju, hapus('Hapus', () => I.galeri.splice(i, 1)))); })),
    ...(I.galeri.length < 40 ? [pilih('Unggah foto galeri', 'image/*', true, async (f) => { if (I.galeri.length >= 40) throw new Error('Galeri sudah penuh, paling banyak 40 foto.'); const file = await naikkan(f); D.isi.galeri.push({ file, ket: '' }); })] : [])); if (!I.galeri.length) $('#galeri ul').remove();
  const m = I.musik; $('#musik').replaceChildren(buat('div', { className: 'satu' }, ...(m ? [buat('audio', { src: m, controls: true, preload: 'metadata' })] : []), pilih(m ? 'Ganti lagu' : 'Unggah lagu', '.mp3,.m4a,.ogg,.wav,audio/*', false, async (f) => { if (f.size > 2e7) throw new Error('Lagu ini lebih dari 20 MB. Pakai file yang lebih kecil.'); const v = await api('POST', 'unggah', f, true); if (v.jenis !== 'audio') throw new Error('File ini bukan lagu.'); D.isi.musik = v.file; tandai(true); }), ...(m ? [hapus('Hapus lagu', () => { I.musik = ''; })] : [])));
}
const LENGKAP = [['mempelai', () => D.isi.mempelai.pria.panggilan && D.isi.mempelai.wanita.panggilan, 'nama panggilan kedua mempelai'], ['acara', () => D.isi.acara.tanggal, 'tanggal acara'], ['acara', () => D.isi.acara.jamMulai, 'jam mulai'], ['acara', () => D.isi.acara.tempat, 'nama tempat']], gabung = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' dan ' + a.at(-1));
function cekSiap() { const k = LENGKAP.filter(([, f]) => !f()); $('#siap').textContent = k.length ? `Isi dulu ${gabung(k.map((x) => x[2]))}. Setelah itu undangan bisa dibuka tamu.` : berubah ? 'Data wajib sudah lengkap. Simpan supaya tamu melihat perubahannya.' : 'Undangan sudah siap dibuka tamu.'; for (const a of $$('#indeks a')) $('small', a).textContent = k.some(([s]) => a.hash === '#s-' + s) ? 'belum lengkap' : ''; $('#judul').textContent = NAMA(); document.title = `${NAMA()}, admin undangan`; }
$('#indeks').append(...$$('#formIsi>section').map((s) => buat('a', { href: '#' + s.id }, $('h2', s).textContent, buat('small'))));
// memilih agama mengisi bacaan bawaannya; teks yang sudah diubah sendiri tidak ditimpa tanpa bertanya
const KOLOM = ['arab', 'latin', 'teks', 'sumber'], KOSONG = () => [0, 1].map(() => Object.fromEntries(KOLOM.map((k) => [k, '']))), sama = (a, b) => a.every((x, i) => KOLOM.every((k) => x[k].trim() === b[i][k]));
function tulisBacaan() {
  const B = D.isi.bacaan, s = $('#agama'); s.replaceChildren(...[['', 'Tanpa bacaan'], ...Object.entries(D.pilihanBacaan).map(([k, v]) => [k, v.nama]), ['lain', 'Tulis sendiri']].map(([value, t]) => buat('option', { value }, t))); s.value = B.agama;
  $('#isiBacaan').hidden = !B.agama; for (const l of $$('[data-arab]')) l.hidden = !['islam', 'lain'].includes(B.agama) && !$('textarea', l).value;
}
$('#agama').onchange = (e) => {
  const B = D.isi.bacaan, baru = e.target.value, bawaan = [KOSONG(), ...Object.values(D.pilihanBacaan).map((x) => x.isi)], diubah = !bawaan.some((x) => sama(B.isi, x));
  const pakai = (isi) => { B.agama = baru; if (isi) B.isi = structuredClone(isi); tandai(true); tulisIsi(); };
  if (!baru || (baru === 'lain' && diubah)) return pakai(); const isi = baru === 'lain' ? KOSONG() : D.pilihanBacaan[baru].isi; if (!diubah) return pakai(isi);
  e.target.value = B.agama; tanya({ judul: `Ganti dengan bacaan ${D.pilihanBacaan[baru].nama}?`, isi: [buat('p', {}, 'Bacaan yang sudah kamu ubah akan diganti.')], ya: 'Ganti', saat: async () => pakai(isi) });
};
// karakter mempelai: warna kulit, model rambut, dan kerudung, dengan pratinjau 3D yang dimuat saat bagiannya terlihat
let gambarK, muatK;
function tulisKarakter() {
  for (const F of $$('[data-karakter]')) if (!F.querySelector('label')) for (const p of D.pilihanKarakter[F.dataset.karakter]) { const i = buat('i', {}); if (p.warna) i.style.background = p.warna; F.append(buat('label', {}, buat('input', { type: 'radio', name: F.dataset.k, value: p.kunci, 'data-p': F.dataset.k }), ...(F.className === 'warna' ? [i] : []), buat('span', {}, p.nama))); }
}
function segarKarakter() {
  const k = D.isi.karakter, P = D.pilihanKarakter, warna = (d, v) => P[d].find((x) => x.kunci === v)?.warna || '';
  $('[data-k="karakter.wanita.warna"]').hidden = !k.wanita.kerudung; $('[data-k="karakter.wanita.rambut"]').hidden = !!k.wanita.kerudung;
  gambarK?.atur(D.isi.adat, { pria: { kulit: warna('kulit', k.pria.kulit), rambut: k.pria.rambut }, wanita: { rambut: k.wanita.rambut, kulit: warna('kulit', k.wanita.kulit), kerudung: !!k.wanita.kerudung, warna: warna('warna', k.wanita.warna) } });
}
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting || muatK) return; muatK = true; o.disconnect(); window.UNDANGAN ||= { venue: 'taman', adat: '', bunga: '', waktu: '', bacaan: [] };
  const s = buat('script', { src: '/karakter.js' }), gagal = () => { $('#lihatKarakter canvas').hidden = true; $('#ketKarakter').textContent = 'Gambar 3D tidak bisa ditampilkan di perangkat ini. Pilihan tetap bisa disimpan.'; $('#depanKarakter').hidden = $('#dekatKarakter').hidden = true; };
  s.onerror = gagal; s.onload = async () => { try { gambarK = await window.PRATINJAU_KARAKTER($('#lihatKarakter canvas')); segarKarakter(); } catch (x) { console.error(x); gagal(); } }; document.head.append(s);
}, { rootMargin: '500px' }).observe($('#s-karakter'));
$('#depanKarakter').onclick = () => gambarK?.depan(); $('#dekatKarakter').onclick = (e) => { const b = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', b); e.target.textContent = b ? 'Seluruh badan' : 'Lihat wajah'; gambarK?.dekat(b); };
// pilihan bergambar: waktu, tema bunga, dan dekorasi adat
function tulisPilihan(nama, kosong, daftar) {
  const F = $('#' + nama); if (F.querySelector('label')) return;
  for (const p of [{ kunci: '', ...kosong }, ...daftar]) F.append(buat('label', {}, buat('img', { loading: 'lazy', width: 480, height: 318, alt: '', src: `/aset/${nama}-${p.kunci || 'tanpa'}.jpg` }), buat('input', { type: 'radio', name: nama, value: p.kunci, 'data-p': nama }), buat('span', {}, buat('b', {}, p.nama), p.ciri)));
}
function tulisIsi() { tulisPilihan('waktu', { nama: 'Senja', ciri: 'Langit jingga di ujung sore, lampu mulai menyala' }, D.pilihanWaktu); tulisPilihan('bunga', { nama: 'Putih klasik', ciri: 'Mawar, lili, dan hortensia putih dalam lengkung setangkup' }, D.pilihanBunga); tulisPilihan('adat', { nama: 'Tanpa adat', ciri: 'Dekorasi bawaan venue' }, D.pilihanAdat); tulisKarakter(); for (const e of $$('[data-p]')) { const v = ambil(e.dataset.p); if (e.type === 'radio') { e.checked = e.value === v; continue; } e.value = 'baris' in e.dataset ? v.join('\n') : v; } for (const p in BARIS) tulisBaris(p); tulisBacaan(); tulisBerkas(); segarKarakter(); cekSiap(); }
// sapaan bawaan ikut venue; sapaan yang sudah ditulis sendiri dibiarkan
function gantiVenue(v) { const a = D.sapa[D.isi.venue], b = D.sapa[v], P = D.isi.percakapan; D.isi.venue = v; if (P.pakSurya === a.pakSurya) P.pakSurya = b.pakSurya; P.mempelai = P.mempelai.map((t) => (t === a.mempelai ? b.mempelai : t)); tandai(true); tulisIsi(); }
$('#formIsi').addEventListener('input', (e) => { const p = e.target.dataset?.p; if (!p) return; if (p === 'venue') return gantiVenue(e.target.value); taruh(p, 'baris' in e.target.dataset ? e.target.value.split('\n') : p === 'maksTamu' ? +e.target.value : e.target.value); if (p === 'adat' || p.startsWith('karakter.')) segarKarakter(); tandai(true); });
function tandai(b) { if (b) versi++; berubah = b; $('#simpan p').textContent = b ? 'Ada perubahan yang belum disimpan.' : 'Semua perubahan tersimpan.'; $('#simpan .kunyit').disabled = !b; cekSiap(); }
$('#formIsi').onsubmit = async (e) => {
  e.preventDefault(); const b = $('#simpan .kunyit'); if (b.disabled) return; const baris = $$('.butir .salah').find((x) => x.textContent); if (baris) { baris.scrollIntoView({ block: 'center' }); kabar(baris.textContent); return; }
  if (unggahan) return kabar('Tunggu unggahan selesai, lalu tekan Simpan lagi.'); const v0 = versi; b.disabled = true; b.textContent = 'Menyimpan'; try { const v = await api('PUT', SINI + 'isi', D.isi); if (versi === v0) { D.isi = v.isi; const a = document.activeElement?.dataset?.p; tulisIsi(); tandai(false); if (a) ($(`[data-p="${a}"]:checked`) || $(`[data-p="${a}"]`)).focus(); } lihat(); tulisTamu(); kabar('Tersimpan. Undangan sudah diperbarui.'); } catch (x) { kabar(x.message); } finally { b.textContent = 'Simpan'; b.disabled = !berubah; }
};
addEventListener('beforeunload', (e) => { if (berubah) e.preventDefault(); });
$('#bLihat').onclick = () => { if (berubah) kabar('Pratinjau menampilkan data yang sudah disimpan.'); open(`/pratinjau/${ID}`, `pratinjau-${ID}`); };
const lebar = matchMedia('(min-width:1261px)'); function lihat() { const w = $('#contoh'); if (!lebar.matches || !D) return w.replaceChildren(); w.replaceChildren(buat('iframe', { src: `/pratinjau/${ID}?langsung`, title: 'Pratinjau undangan', allow: 'camera' }), buat('p', { className: 'ket' }, LENGKAP.some(([, f]) => !f()) ? 'Pratinjau memakai data contoh untuk bagian yang belum diisi.' : 'Pratinjau dari data yang sudah disimpan.')); } lebar.onchange = lihat;

// ------------------------------------------------------------ tamu & jawaban
const tautan = (t) => `${location.origin}/u/${t.token}`, rangkai = (p, u, n) => { const s = (p || '{tautan}').replaceAll('{nama}', () => n).replaceAll('{tautan}', () => u); return s.includes(u) ? s : `${s}\n${u}`; }, pesan = (t) => rangkai(D.isi.pesanUndangan, tautan(t), t.nama);
const keWA = (s) => buat('a', { className: 'tombol polos', href: 'https://wa.me/?text=' + encodeURIComponent(s), target: '_blank', rel: 'noopener noreferrer' }, 'Kirim WhatsApp');
const keadaan = (t) => (t.hadir === 'Hadir' ? `Hadir, ${t.jumlah} orang` : t.hadir || (t.dibuka ? 'Sudah dibuka, belum menjawab' : 'Belum dibuka'));
const aturBersama = async (aksi, kata) => { terima(await api('POST', SINI + 'bersama', { aksi })); kabar(kata); };
function tulisBersama() {
  const b = D.bersama, w = $('#alatBersama'), tombol = (t, kelas, saat) => { const x = buat('button', { type: 'button', className: kelas }, t); x.onclick = saat; return x; };
  const ganti = tombol('Ganti tautan', 'polos', () => tanya({ judul: 'Ganti tautan bersama?', isi: [buat('p', {}, 'Tautan yang sudah kamu kirim tidak bisa dipakai lagi untuk mendaftar, jadi kirim tautan yang baru. Tamu yang sudah mengisi nama tetap bisa membuka undangannya.')], ya: 'Ganti tautan', saat: () => aturBersama('ganti', 'Tautan baru siap dikirim.') }));
  $('#ketBersama').textContent = !b ? 'Tamu mengetik namanya sendiri saat membuka undangan, lalu otomatis masuk ke daftar tamu.' : b.aktif ? 'Kirim ke grup atau ke siapa saja. Tamu mengetik namanya sendiri, lalu masuk ke daftar tamu di bawah.' : 'Tautan sedang mati. Tamu baru tidak bisa mendaftar, tamu yang sudah mengisi nama tetap bisa membuka undangannya.';
  if (!b?.aktif) { w.replaceChildren(buat('div', { className: 'aksi' }, tombol(b ? 'Nyalakan lagi' : 'Buat tautan', 'utama', coba(() => aturBersama('nyala', b ? 'Tautan bersama menyala lagi.' : 'Tautan bersama siap dikirim.'))), ...(b ? [ganti] : []))); return; }
  const u = `${location.origin}/m/${b.token}`, p = rangkai(D.isi.pesanBersama, u, ''), i = buat('input', { value: u, readOnly: true }); i.onfocus = () => i.select();
  w.replaceChildren(buat('label', {}, 'Tautan bersama', i), buat('div', { className: 'aksi' }, tombol('Salin pesan', 'utama', () => salin(p, 'Pesan dan tautan bersama disalin.')), tombol('Salin tautan', '', () => salin(u, 'Tautan bersama disalin.')), keWA(p), ganti,
    tombol('Matikan', 'polos bahaya', () => tanya({ judul: 'Matikan tautan bersama?', isi: [buat('p', {}, 'Tamu baru tidak bisa mendaftar lagi. Tamu yang sudah mengisi nama tetap bisa membuka undangannya. Kamu bisa menyalakannya lagi kapan saja.')], ya: 'Matikan', saat: () => aturBersama('mati', 'Tautan bersama dimatikan.') }))));
}
function tulisTamu() {
  tulisBersama();
  const T = D.tamu, lokal = /^(localhost|127\.|\[::1)/.test(location.hostname), k = LENGKAP.filter(([, f]) => !f()).map((x) => x[2]);
  $('#catatanTamu').replaceChildren(...[lokal && (T.length || D.bersama?.aktif) && 'Semua tautan di halaman ini baru bisa dibuka di komputer ini. Supaya tamu bisa membukanya dari HP mereka, undangan harus dipasang di hosting dulu.', k.length && (T.length || D.bersama?.aktif) && `Tamu masih melihat "Undangan sedang disiapkan" sampai kamu mengisi ${gabung(k)}.`].filter(Boolean).map((t) => buat('p', {}, t)));
  const c = $('#cari').value.trim().toLowerCase(), s = $('#saring').value, L = T.filter((t) => (!c || t.nama.toLowerCase().includes(c)) && (!s || (s === 'belum' && !t.dibuka) || (s === 'diam' && !t.hadir) || (s === 'hadir' && t.hadir === 'Hadir') || (s === 'tidak' && t.hadir === 'Tidak hadir') || (s === 'sendiri' && t.sendiri)));
  $('#jumlahTamu').textContent = T.length ? (L.length === T.length ? `${T.length} tamu` : `${L.length} dari ${T.length} tamu`) : 'Daftar tamu'; $$('.saring label').forEach((x) => { x.hidden = !T.length; });
  $('#barisTamu').replaceChildren(...(L.length ? L.map((t) => {
    const ps = buat('button', { type: 'button' }, 'Salin pesan'); ps.onclick = () => salin(pesan(t), `Pesan untuk ${t.nama} disalin.`);
    const wa = keWA(pesan(t));
    const st = buat('button', { type: 'button' }, 'Salin tautan'), gn = buat('button', { type: 'button' }, 'Ganti nama'), hp = buat('button', { type: 'button', className: 'bahaya' }, 'Hapus'), det = buat('details', {}, buat('summary', { ariaLabel: `Pilihan lain untuk ${t.nama}` }, 'Lainnya'), buat('div', {}, st, gn, hp));
    st.onclick = () => { det.open = false; salin(tautan(t), `Tautan untuk ${t.nama} disalin.`); };
    gn.onclick = () => { det.open = false; const i = buat('input', { value: t.nama, maxLength: 60, required: true }); tanya({ judul: 'Ganti nama tamu', isi: [buat('label', {}, 'Nama', i)], ya: 'Simpan', saat: async () => terima(await api('PATCH', SINI + 'tamu/' + t.id, { nama: i.value })) }); i.select(); };
    hp.onclick = () => { det.open = false; tanya({ judul: `Hapus ${t.nama}?`, isi: [buat('p', {}, t.sendiri ? `Undangannya tidak bisa dibuka lagi atas nama ini. Jawaban dan ucapannya ikut terhapus.${D.bersama?.aktif ? ' Selama tautan bersama menyala, orang yang memegangnya masih bisa mengisi nama lagi.' : ''}` : 'Tautan pribadinya tidak bisa dibuka lagi. Jawaban dan ucapannya ikut terhapus.')], ya: 'Hapus tamu', saat: async () => { terima(await api('DELETE', SINI + 'tamu/' + t.id)); kabar('Tamu dihapus.'); } }); };
    return buat('li', {}, buat('div', {}, buat('strong', {}, t.nama), buat('span', { className: 'ket' }, keadaan(t) + (t.sendiri ? '. Mengisi nama sendiri' : ''))), buat('div', { className: 'aksi' }, ps, wa, det));
  }) : [buat('li', { className: 'kosong' }, T.length ? 'Tidak ada tamu yang cocok. Ubah kata pencarian atau pilihan tampilan.' : 'Belum ada tamu. Kirim tautan bersama, atau tulis nama untuk membuat tautan pribadi.')]));

  const J = T.filter((t) => t.hadir).sort((a, b) => new Date(b.waktu) - new Date(a.waktu)), n = (h) => J.filter((t) => t.hadir === h), H = n('Hadir'), org = H.reduce((a, t) => a + t.jumlah, 0);
  $('#ringkas').textContent = J.length ? `${org} orang akan datang` : 'Belum ada jawaban'; $('#rinci').textContent = J.length ? `Dari ${H.length} undangan yang menjawab hadir. ${n('Belum pasti').length} belum pasti, ${n('Tidak hadir').length} tidak hadir, ${T.length - J.length} belum menjawab.` : 'Jawaban dan ucapan muncul di sini setelah tamu mengisinya di undangan.'; tulisSheet(!!J.length);
  $('#barisUcapan').replaceChildren(...J.map((t) => {
    const li = buat('li', { className: t.sembunyi && t.pesan ? 'sembunyi' : '' }, buat('p', {}, buat('strong', {}, t.nama), `, ${keadaan(t).toLowerCase()}`), ...(t.pesan ? [buat('blockquote', {}, t.pesan)] : [])), a = buat('div', { className: 'aksi' });
    if (t.pesan) { const s = buat('button', { type: 'button', className: 'polos' }, t.sembunyi ? 'Tampilkan lagi' : 'Sembunyikan ucapan'); s.onclick = coba(async () => { terima(await api('PATCH', SINI + 'ucapan/' + t.id, { sembunyi: !t.sembunyi })); kabar(t.sembunyi ? 'Ucapan tampil lagi untuk tamu.' : 'Ucapan disembunyikan dari tamu.'); }); a.append(s); }
    const h = buat('button', { type: 'button', className: 'polos bahaya' }, 'Hapus jawaban'); h.onclick = () => tanya({ judul: `Hapus jawaban ${t.nama}?`, isi: [buat('p', {}, 'Kehadiran dan ucapannya hilang. Tamu ini masih bisa menjawab lagi lewat tautannya.')], ya: 'Hapus jawaban', saat: async () => { terima(await api('DELETE', SINI + 'ucapan/' + t.id)); kabar('Jawaban dihapus.'); } }); a.append(h); li.append(a); return li;
  }));
}
const JAM = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function tulisSheet(adaJawaban) {
  const s = D.sheet, w = $('#alatJawaban'), tombol = (t, saat) => { const b = buat('button', { type: 'button', className: 'polos' }, t); b.onclick = async () => { b.disabled = true; try { await saat(); } catch (e) { kabar(e.message); segarkan(); } finally { b.disabled = false; } }; return b; };
  const kirim = async (baru) => { kabar('Menyalin ke Google Sheets.'); terima(await api('POST', SINI + 'sheet', { baru })); kabar('Salinan di Google Sheets sudah terbaru.'); };
  w.replaceChildren(...[
    s.url && buat('a', { className: 'tombol', href: s.url, target: '_blank', rel: 'noopener noreferrer' }, 'Buka di Google Sheets'), adaJawaban && buat('a', { className: 'tombol', href: `/api/admin/${SINI}rsvp.csv`, download: '' }, 'Unduh untuk Excel'),
    s.terhubung && (s.url || D.tamu.length) && tombol('Salin sekarang', () => kirim(false)),
    s.url && tombol('Buat file baru', () => tanya({ judul: 'Buat file Sheets baru?', isi: [buat('p', {}, 'Pakai ini kalau file yang lama terhapus. File lama tidak diubah, dan salinan berikutnya masuk ke file baru. Bagikan ulang file barunya kalau mempelai perlu melihatnya.')], ya: 'Buat file baru', saat: () => kirim(true) })),
  ].filter(Boolean));
  $('#ketSheet').replaceChildren(...(!s.terhubung ? ['Daftar ini bisa disalin otomatis ke Google Sheets. ', buat('a', { href: '/admin#google' }, 'Atur di halaman Semua undangan')] : [
    s.waktu ? `Terakhir disalin ke Google Sheets ${JAM.format(new Date(s.waktu))}. ${s.menunggu ? 'Ada perubahan yang belum disalin.' : 'Ubah data tamu lewat admin, karena perubahan di Sheets akan tertimpa.'}` : D.tamu.length ? 'File Google Sheets dibuat otomatis sebentar lagi.' : 'File Google Sheets dibuat setelah ada tamu pertama.']));
  $('#salahSheet').textContent = s.salah;
}
$('#cari').oninput = $('#saring').onchange = tulisTamu; document.addEventListener('click', (e) => { for (const d of $$('details[open]')) if (!d.contains(e.target)) d.open = false; }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = $('details[open]'); if (d) { d.open = false; $('summary', d).focus(); } } });
$('#formTamu').onsubmit = async (e) => { e.preventDefault(); const f = e.target, b = $('button', f), nama = f.nama.value.split('\n').map((x) => x.trim()).filter(Boolean); if (!nama.length) return; b.disabled = true; try { let baru = 0, dobel = 0; for (let i = 0; i < nama.length; i += 1000) { const v = await api('POST', SINI + 'tamu', { nama: nama.slice(i, i + 1000) }); baru += v.baru; dobel += v.dobel; terima(v); } f.reset(); kabar(`${baru} tamu ditambahkan.${dobel ? ` ${dobel} nama dilewati karena sudah ada.` : ''}`); } catch (x) { kabar(x.message); } finally { b.disabled = false; } };

(async () => { try { const s = await api('GET', 'status'); if (s.masuk) await buka(); else pintu(s.adaSandi, '', s.adaSandi || s.bolehBuat); } catch (e) { $('#memuat').textContent = e.message; } })();
