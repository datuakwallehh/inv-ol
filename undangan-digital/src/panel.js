// panel.js - isi lembar: tujuh tempat di venue, cerita, daftar isi, dan bantuan
import { ikon } from './ikon.js';
import { mawar, rumpunDaun, matahari, anturium, peoni } from './lukis.js';
import { TEMPAT } from './alat3d.js';
import { V, BUNGA } from './venue.js';
import { TEMA } from './bunga.js';
// bunga di sudut strip foto mengikuti tema bunga
function bungaStrip() {
  if (!BUNGA) return mawar().image; if (BUNGA === 'rustik') return matahari().image; if (BUNGA === 'tropis') return anturium().image;
  const g = peoni().image, k = document.createElement('canvas'), x = k.getContext('2d'); k.width = g.width; k.height = g.height; x.drawImage(g, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = TEMA[BUNGA].bunga.find(([j]) => j === 'peoni')[1][0]; x.fillRect(0, 0, k.width, k.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(g, 0, 0); return k;
}

const K = window.UNDANGAN;
const aman = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jam = (d, o) => new Intl.DateTimeFormat('id-ID', { timeZone: K.acara.zona, ...o }).format(d);
const mulai = new Date(K.acara.mulai), selesai = new Date(K.acara.selesai);
export const tanggal = () => jam(mulai, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const papanAcara = () => [jam(mulai, { weekday: 'long' }), jam(mulai, { day: 'numeric' }), jam(mulai, { month: 'long', year: 'numeric' }), `Pukul ${pukul(mulai)} ${K.acara.labelZona}`, K.acara.tempat];
const pukul = (d) => jam(d, { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
const NAMA = `${K.mempelai.pria.panggilan} & ${K.mempelai.wanita.panggilan}`;
const peta = () => (/^https:\/\//.test(K.acara.peta) ? K.acara.peta : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${K.acara.tempat} ${K.acara.alamat}`));
export const catatan = () => (K.contoh ? '<p class="contoh">Ini data contoh. Nama, tanggal, dan nomor belum asli.</p>' : '');

function hitungMundur() {
  const h = Math.ceil((mulai - Date.now()) / 864e5);
  if (Date.now() > selesai) return 'Acara sudah selesai. Terima kasih atas doa Anda.';
  if (Date.now() > mulai) return 'Acara sedang berlangsung.';
  return h <= 1 ? 'Kurang dari sehari lagi.' : `${h} hari lagi.`;
}
function unduh(nama, isi, tipe) { const u = URL.createObjectURL(isi instanceof Blob ? isi : new Blob([isi], { type: tipe })), a = document.createElement('a'); a.href = u; a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
function kalender() {
  const f = (d) => d.toISOString().replace(/[-:]|\.\d+/g, ''), t = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  unduh('undangan.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Undangan Lentera//ID', 'BEGIN:VEVENT', `UID:${+mulai}@undangan-lentera`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(mulai)}`, `DTEND:${f(selesai)}`, `SUMMARY:${t(K.acara.judul)}`, `LOCATION:${t([K.acara.tempat, K.acara.alamat].filter(Boolean).join(', '))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar');
}

// daun abu-abu diwarnai tanpa ctx.filter karena Safari belum mendukungnya
function daunHijau() { const s = rumpunDaun(4).image, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#5fae78'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(s, 0, 0); return c; }
// alat: { tamu, potret(nama, w, h), kabar(teks), ucap(teks), buka(id), polos(), nyala(id) }
// bacaan suci: teks asli, cara baca, arti, lalu sumbernya. Bagian yang kosong tidak ditulis
const kutipan = (k) => (!k ? '' : `<figure class="bacaan${k.arab ? '' : ' utama'}"><blockquote>${k.arab ? `<p class="arab" lang="ar" dir="rtl">${aman(k.arab)}</p>` : ''}${k.latin ? `<p class="latin">${aman(k.latin)}</p>` : ''}${k.teks ? `<p class="arti">${aman(k.teks)}</p>` : ''}</blockquote>${k.sumber ? `<figcaption>${aman(k.sumber)}</figcaption>` : ''}</figure>`);
async function salin(b, gagal) {
  const t = b.dataset.salin, asli = b.dataset.asli ||= b.textContent; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = document.createElement('textarea'); a.value = t; b.after(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
  b.textContent = ok ? 'Tersalin' : 'Gagal menyalin'; if (!ok) gagal('Browser menolak menyalin. Tekan lama pada teksnya untuk menyalin.'); setTimeout(() => { b.textContent = asli; }, 1800);
}
export function buatPanel(alat) {
  const foto = () => (K.galeri.length ? K.galeri.map((g) => ({ src: g.file, ket: g.ket || '' })) : V.galeri.map((n, i) => ({ src: alat.potret(n, i % 3 === 0 ? 720 : 540, i % 3 === 0 ? 540 : 720), ket: K.contoh ? 'Gambar contoh, bisa diganti foto di halaman admin' : '' })));
  let simpananFoto; const semuaFoto = () => (simpananFoto ||= foto());

  const D = {
    mempelai: { judul: 'Kedua mempelai', ikon: 'mempelai', html: () => `
      <img class="potret" width="720" height="540" alt="${aman(K.mempelai.foto ? 'Foto ' + NAMA : `Gambar tokoh kedua mempelai ${V.kata.latar}`)}" src="${aman(K.mempelai.foto || alat.potret(V.utama, 720, 540))}">
      ${kutipan(K.bacaan[0])}
      <p class="tengah">${aman(K.mempelai.pembuka)}</p>
      <div class="dua">${['pria', 'wanita'].map((s) => { const m = K.mempelai[s]; return `<div><h3>${aman(m.panggilan)}</h3>${m.lengkap ? `<p>${aman(m.lengkap)}</p>` : ''}${m.orangTua ? `<p class="kecil">${aman(m.orangTua)}</p>` : ''}</div>`; }).join('')}</div>
      <p class="tengah tebal">${aman(tanggal())}</p><p class="tengah kecil">${hitungMundur()}</p>` },

    doa: { judul: `${K.judulDoa} untuk mempelai`, html: () => `
      <img class="potret" width="720" height="540" alt="Pak Surya ${V.kata.surya}" src="${alat.potret('surya', 720, 540)}">
      <p class="tengah">Pak Surya membacakan ${K.judulDoa.toLowerCase()} ini untuk ${aman(NAMA)}.</p>
      ${kutipan(K.bacaan[1])}
      ${K.cerita.length ? '<div class="aksi tengah"><button class="tombol" data-buka="cerita">Dengar cerita kami juga</button></div>' : ''}`,
      pasang(el) { const b = el.querySelector('[data-buka]'); if (b) b.onclick = () => alat.buka('cerita'); } },

    acara: { judul: 'Tanggal dan lokasi', ikon: 'jalan', html: () => { const [hari, angka, bulan] = papanAcara(); return `
      <div class="hariH"><p class="angka">${angka}</p><div><p class="hari">${aman(hari)}</p><p class="bulan">${aman(bulan)}</p></div></div>
      <p class="waktu"><strong>Pukul ${pukul(mulai)}${K.acara.adaSelesai ? ` sampai ${pukul(selesai)}` : ''} ${aman(K.acara.labelZona)}</strong><br><span class="kecil">${hitungMundur()}</span></p>
      <div class="tempat"><h3>${aman(K.acara.tempat)}</h3>${K.acara.alamat ? `<p>${aman(K.acara.alamat)}</p>` : ''}</div>
      <div class="aksi"><a class="tombol utama" target="_blank" rel="noopener noreferrer" href="${aman(peta())}">Buka peta</a>${K.acara.alamat ? `<button class="tombol" data-salin="${aman(`${K.acara.tempat}, ${K.acara.alamat}`)}">Salin alamat</button>` : ''}<button class="tombol" data-kalender>Simpan ke kalender</button></div>`; },
      pasang(el) { el.querySelector('[data-kalender]').onclick = () => { kalender(); alat.kabar('File kalender diunduh. Buka file itu untuk menyimpannya.'); }; const s = el.querySelector('[data-salin]'); if (s) s.onclick = () => salin(s, alat.kabar); } },

    rundown: { judul: 'Susunan acara', ikon: 'rundown', html: () => `
      <p><strong>${aman(tanggal())}</strong>${K.rundown.length ? `. Semua jam memakai ${aman(K.acara.labelZona)}.` : `, mulai pukul ${pukul(mulai)} ${aman(K.acara.labelZona)}.`}</p>
      ${K.rundown.length ? `<ol class="jadwal">${K.rundown.map((r) => `<li><time>${aman(r.jam)}</time><div><h3>${aman(r.judul)}</h3>${r.ket ? `<p class="kecil">${aman(r.ket)}</p>` : ''}</div></li>`).join('')}</ol>` : ''}
      <div class="aksi"><button class="tombol" data-buka="acara">Tanggal dan lokasi</button></div>`,
      pasang(el) { const b = el.querySelector('[data-buka]'); if (b) b.onclick = () => alat.buka('acara'); } },

    galeri: { judul: 'Galeri', ikon: 'galeri', html: () => `<div class="galeri">${semuaFoto().map((f, i) => `<button data-foto="${i}" aria-label="Buka foto ${i + 1}"><img ${i > 1 ? 'loading="lazy"' : ''} width="${i % 3 === 0 ? 720 : 540}" height="${i % 3 === 0 ? 540 : 720}" src="${aman(f.src)}" alt="${aman(f.ket || 'Foto ' + (i + 1))}"></button>`).join('')}</div>`,
      pasang(el) {
        let k = 0; const l = document.createElement('dialog'); l.className = 'lightbox'; l.setAttribute('aria-label', 'Foto galeri');
        l.innerHTML = `<img alt=""><p></p><div><button class="bulat" data-g="-1" aria-label="Foto sebelumnya">${ikon('balik')}</button><button class="bulat" data-t aria-label="Tutup foto">${ikon('tutup')}</button><button class="bulat" data-g="1" aria-label="Foto berikutnya">${ikon('lanjut')}</button></div>`;
        el.append(l); const A = semuaFoto(), tampil = (n) => { k = (n + A.length) % A.length; l.querySelector('img').src = A[k].src; l.querySelector('img').alt = A[k].ket || `Foto ${k + 1}`; l.querySelector('p').textContent = `${k + 1} dari ${A.length}${A[k].ket ? '. ' + A[k].ket : ''}`; };
        el.querySelectorAll('[data-foto]').forEach((b) => { b.onclick = () => { tampil(+b.dataset.foto); l.showModal(); }; });
        l.onclick = (e) => { const g = e.target.closest('[data-g]'); if (g) tampil(k + +g.dataset.g); else if (e.target === l || e.target.closest('[data-t]')) l.close(); };
        l.onkeydown = (e) => { if (e.key === 'ArrowLeft') tampil(k - 1); if (e.key === 'ArrowRight') tampil(k + 1); };
        l.addEventListener('close', (e) => e.stopPropagation());
      } },

    photobox: { judul: 'Photobox', ikon: 'photobox', html: () => `
      <p>Ambil tiga foto, lalu simpan hasilnya. Foto diproses di perangkatmu dan tidak dikirim ke mana pun.</p>
      <div class="bilik"><video playsinline muted width="640" height="480" hidden></video><canvas width="600" height="1500" hidden aria-label="Hasil photobox"></canvas><p class="hitung" aria-live="assertive"></p><p class="kosong">Kamera belum dinyalakan</p></div>
      <div class="aksi"><button class="tombol utama" data-kamera>Nyalakan kamera</button><label class="tombol">Pilih dari galeri HP<input type="file" accept="image/*" multiple></label><button class="tombol" data-simpan hidden>Simpan foto</button></div>`,
      pasang(el) {
        const v = el.querySelector('video'), c = el.querySelector('canvas'), h = el.querySelector('.hitung'), kos = el.querySelector('.kosong'), t = el.querySelector('[data-kamera]'), s = el.querySelector('[data-simpan]'); let aliran, sibuk = false, hidup = true;
        const mati = () => { aliran?.getTracks().forEach((x) => x.stop()); aliran = null; v.hidden = true; };
        const strip = (gb) => {
          const x = c.getContext('2d'); x.fillStyle = '#173f3a'; x.fillRect(0, 0, 600, 1500);
          for (let i = 0; i < 3; i++) { const g = gb[i % gb.length], gw = g.videoWidth || g.width, gh = g.videoHeight || g.height, r = Math.max(520 / gw, 390 / gh), sw = 520 / r, sh = 390 / r; x.drawImage(g, (gw - sw) / 2, (gh - sh) / 2, sw, sh, 40, 40 + i * 415, 520, 390); }
          const d = daunHijau(), m = bungaStrip(); for (const [px, py, u] of [[8, 1215, 1], [500, 1215, 1], [500, 6, 0.9], [4, 6, 0.9]]) { x.save(); x.drawImage(d, px - 26, py - 22, 150 * u, 150 * u); x.drawImage(m, px - 6, py, 74 * u, 74 * u); x.drawImage(m, px + 42, py + 30, 58 * u, 58 * u); x.restore(); }
          x.fillStyle = '#f6eeda'; x.textAlign = 'center'; x.font = '400 54px "Young Serif", serif'; x.fillText(NAMA, 300, 1375, 540); x.font = '600 25px Figtree, sans-serif'; x.fillText(tanggal(), 300, 1430, 540);
          c.hidden = false; v.hidden = true; kos.hidden = true; s.hidden = false; t.textContent = 'Foto ulang';
        };
        const potret = () => { const k = document.createElement('canvas'); k.width = v.videoWidth; k.height = v.videoHeight; const x = k.getContext('2d'); x.translate(k.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0); return k; };
        const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
        t.onclick = async () => {
          if (sibuk) return;
          if (!aliran) { try { aliran = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }); } catch { kos.hidden = false; kos.textContent = 'Kamera tidak bisa dibuka. Izinkan kamera di browser, atau pilih foto dari galeri HP.'; return; } if (!hidup) { mati(); return; } v.srcObject = aliran; await v.play(); v.hidden = false; c.hidden = true; kos.hidden = true; s.hidden = true; t.textContent = 'Mulai foto'; return; }
          sibuk = true; t.disabled = true; const g = [];
          for (let i = 0; i < 3 && hidup; i++) { for (let n = 3; n > 0; n--) { h.textContent = n; await tunggu(800); if (!hidup) return; } h.textContent = ''; g.push(potret()); v.classList.add('kilat'); await tunggu(260); v.classList.remove('kilat'); }
          mati(); strip(g); sibuk = false; t.disabled = false;
        };
        el.querySelector('input').onchange = async (e) => { const f = [...e.target.files].slice(0, 3); if (!f.length) return; try { const g = await Promise.all(f.map((x) => createImageBitmap(x))); mati(); strip(g); } catch { kos.hidden = false; kos.textContent = 'File itu tidak bisa dibaca sebagai foto. Coba JPG atau PNG.'; } e.target.value = ''; };
        s.onclick = () => c.toBlob((b) => { unduh('photobox.png', b); alat.kabar('Foto tersimpan di folder unduhan.'); }, 'image/png');
        return () => { hidup = false; mati(); };
      } },

    ucapan: { judul: 'Kehadiran dan ucapan', ikon: 'ucapan', html: () => `
      <form class="rsvp" novalidate>
        <fieldset><legend>Halo ${aman(alat.tamu().nama)}, apakah kamu bisa datang?</legend><div class="pilih">${[['Hadir', 'Ya, hadir'], ['Belum pasti', 'Belum pasti'], ['Tidak hadir', 'Tidak bisa']].map(([v, l]) => `<label><input type="radio" name="hadir" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>
        <label class="jumlah">Jumlah yang datang, termasuk kamu<select name="jumlah">${Array.from({ length: K.rsvp.maksTamu }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></label>
        <label>Ucapan untuk mempelai<textarea name="pesan" rows="3" maxlength="400" placeholder="Boleh dikosongkan"></textarea></label>
        <p class="salah" role="alert"></p><button class="tombol utama penuh">Kirim</button>
        <p class="kecil">Nama dan ucapanmu bisa dibaca tamu lain. Jawaban kehadiran hanya dilihat mempelai.</p></form>
      <section class="dinding" aria-label="Ucapan tamu"><h3>Ucapan tamu</h3><div aria-live="polite"><p class="kecil">Memuat ucapan.</p></div></section>`,
      pasang(el) {
        const f = el.querySelector('form'), j = f.querySelector('.jumlah'), k = f.querySelector('button'), w = f.querySelector('.salah'), d = el.querySelector('.dinding div'); let disentuh = false;
        const atur = () => { j.hidden = !f.hadir.value || f.hadir.value === 'Tidak hadir'; }; atur(); f.oninput = () => { disentuh = true; atur(); };
        const minta = async (o) => { let r, v; try { r = await fetch(K.dasar + '/ucapan', o); v = await r.json(); } catch { throw new Error('Tidak tersambung. Periksa internetmu, lalu coba lagi.'); } if (!r.ok) throw new Error(v.salah || 'Ada gangguan. Coba lagi sebentar.'); return v; };
        const tampil = (v, isiForm) => {
          if (v.saya) { if (isiForm) { f.hadir.value = v.saya.hadir; f.jumlah.value = v.saya.jumlah || 1; f.pesan.value = v.saya.pesan; atur(); } k.textContent = 'Simpan perubahan'; }
          d.innerHTML = v.semua.length ? `<ul>${v.semua.map((u) => `<li><p>${aman(u.pesan)}</p><p class="kecil"><strong>${aman(u.nama)}</strong>, ${jam(new Date(u.waktu), { day: 'numeric', month: 'long' })}</p></li>`).join('')}</ul>` : '<p class="kecil">Belum ada ucapan. Jadilah yang pertama.</p>';
        };
        const muat = () => minta().then((v) => tampil(v, !disentuh), (e) => { d.innerHTML = `<p class="kecil">${aman(e.message)}</p><button class="tombol" type="button">Muat lagi</button>`; d.querySelector('button').onclick = muat; }); muat();
        f.onsubmit = async (e) => {
          e.preventDefault(); w.textContent = ''; if (!f.hadir.value) { w.textContent = 'Pilih dulu apakah kamu bisa datang.'; f.querySelector('[name=hadir]').focus(); return; }
          const pesan = f.pesan.value.trim(), teks = k.textContent; k.disabled = true; k.textContent = 'Mengirim';
          try { tampil(await minta({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hadir: f.hadir.value, jumlah: +f.jumlah.value, pesan }) })); alat.kabar('Terima kasih, jawabanmu sudah tersimpan.'); if (pesan) alat.ucap(pesan); }
          catch (x) { w.textContent = x.message; k.textContent = teks; } finally { k.disabled = false; }
        };
      } },

    hadiah: { judul: 'Hadiah', ikon: 'hadiah', html: () => `<p>${aman(K.hadiah.pesan)}</p>
      <ul class="rekening">${K.hadiah.rekening.map((r) => `<li><div><h3>${aman(r.bank)}</h3><p class="nomor">${aman(r.nomor)}</p>${r.atasNama ? `<p class="kecil">a.n. ${aman(r.atasNama)}</p>` : ''}</div><button class="tombol" data-salin="${aman(r.nomor)}" aria-label="Salin nomor ${aman(r.bank)}">Salin</button></li>`).join('')}
      ${K.hadiah.alamatKirim ? `<li><div><h3>Kirim kado</h3><p>${aman(K.hadiah.alamatKirim)}</p></div><button class="tombol" data-salin="${aman(K.hadiah.alamatKirim)}" aria-label="Salin alamat kirim">Salin</button></li>` : ''}</ul>`,
      pasang(el) { el.querySelectorAll('[data-salin]').forEach((b) => { b.onclick = () => salin(b, alat.kabar); }); } },

    cerita: { judul: K.cerita.length ? 'Cerita kami' : 'Dari mempelai', ikon: 'cerita', html: () => `<div class="cerita">${(K.cerita.length ? K.cerita : [{ judul: NAMA, isi: K.mempelai.pembuka }]).map((c) => `<section>${c.judul ? `<h3>${aman(c.judul)}</h3>` : ''}<p>${aman(c.isi)}</p></section>`).join('')}</div>` },

    daftar: { judul: 'Isi undangan', ikon: 'daftar', html: () => `<ul class="daftar">${TEMPAT.map((id) => { const n = alat.nyala(id); return `<li><button data-buka="${id}"><span class="lampu ${n ? 'nyala' : ''}">${ikon('lentera')}</span><span><strong>${D[id].judul}</strong><small>${n ? 'Lentera menyala' : 'Belum dibuka'}</small></span></button></li>${id === 'mempelai' && K.bacaan[1] ? `<li><button data-buka="doa"><span class="lampu">${ikon('cerita')}</span><span><strong>${D.doa.judul}</strong><small>Dibacakan Pak Surya</small></span></button></li>` : ''}`; }).join('')}</ul>
      <div class="aksi">${K.cerita.length ? '<button class="tombol" data-buka="cerita">Cerita kami</button>' : ''}<button class="tombol" data-buka="bantuan">Cara main</button><button class="tombol" data-polos>Halaman biasa</button></div>`,
      pasang(el) { el.querySelectorAll('[data-buka]').forEach((b) => { b.onclick = () => alat.buka(b.dataset.buka); }); el.querySelector('[data-polos]').onclick = () => alat.polos(); } },

    bantuan: { judul: 'Cara main', ikon: 'tanya', html: () => `<ul class="bantuan">
      <li>Ada tujuh lentera ${V.kata.di}. Buka isi undangan di tiap tempat untuk menyalakannya.</li>${K.bacaan[1] ? `<li>Pak Surya membacakan ${K.judulDoa.toLowerCase()} untuk mempelai ${V.kata.surya}.</li>` : ''}<li>Usap layar untuk berjalan, atau ketuk ${V.kata.lantai} untuk pergi ke sana.</li><li>Di laptop, pakai tombol panah, lalu Enter untuk membuka.</li><li>Buru-buru? Semua isinya ada di Daftar isi, tanpa berjalan.</li></ul>
      <div class="aksi"><button class="tombol utama" data-tutup>Lanjut jalan-jalan</button><button class="tombol" data-polos>Baca sebagai halaman biasa</button></div>`,
      pasang(el) { el.querySelector('[data-polos]').onclick = () => alat.polos(); } },
  };
  return D;
}
export { NAMA, aman };
