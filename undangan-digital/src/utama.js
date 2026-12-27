// utama.js - layar pembuka, kamera, gerak tamu, misi lentera, dan antarmuka
import * as THREE from 'three';
import { G, syncOutlines } from './engine/core.js';
import { V, ADAT, BUNGA, WAKTU } from './venue.js';
import { buatKamera, TEMPAT, SUDUT, TINGGI } from './alat3d.js';
import { buatTokoh } from './tokoh.js';
import { buatMusik } from './musik.js';
import { buatPanel, catatan, tanggal, papanAcara, NAMA, aman } from './panel.js';
import { ikon } from './ikon.js';

const K = window.UNDANGAN, $ = (s) => document.querySelector(s), tenang = matchMedia('(prefers-reduced-motion: reduce)'), langsung = /[?&]langsung\b/.test(location.search);
const tamu = K.tamu; let dunia = null, sudahMasuk = false;
document.querySelectorAll('[data-ikon]').forEach((e) => { e.insertAdjacentHTML('afterbegin', ikon(e.dataset.ikon)); });
const perluNama = () => !!K.bersama && !tamu.nama, tulisUntuk = () => { $('#untuk').textContent = tamu.nama ? `Untuk ${tamu.nama}` : 'Kamu diundang ke pernikahan'; $('#isiNama').hidden = !perluNama(); $('#gantiNama').hidden = !(K.bersama?.buka && tamu.nama); }; tulisUntuk(); $('#judulGerbang').textContent = NAMA; $('#tanggalGerbang').textContent = tanggal(); $('#tempatGerbang').textContent = K.acara.tempat; $('#namaMempelai').textContent = NAMA;

$('#kanvas').setAttribute('aria-label', V.kata.kanvas); $('#bMasuk').textContent = V.kata.siap; $('#tutupPolos').textContent = V.kata.kembali;

// ------------------------------------------------------------ ingatan di perangkat tamu; pratinjau tidak menyimpan apa pun
const kunci = () => 'lentera:' + (K.bersama ? K.bersama.kode : K.dasar), ingat = (() => { try { return (!K.pratinjau && JSON.parse(localStorage.getItem(kunci()))) || {}; } catch { return {}; } })();
const catat = () => { if (K.pratinjau) return; try { localStorage.setItem(kunci(), JSON.stringify({ rupa, nyala: [...nyala] })); } catch { /* mode privat: tetap lanjut */ } };
const nyala = new Set((Array.isArray(ingat.nyala) ? ingat.nyala : []).filter((i) => TEMPAT.includes(i))); let rupa = ['tamu1', 'tamu2', 'tamu3'].includes(ingat.rupa) ? ingat.rupa : 'tamu1';
const hitungan = () => { $('#hitungan').textContent = nyala.size === TEMPAT.length ? 'Semua lentera menyala' : `${nyala.size} dari ${TEMPAT.length} lentera menyala`; }; hitungan();

const musik = buatMusik(K.musik);
function tombolMusik() { const b = $('#bMusik'); b.innerHTML = ikon(musik.nyala ? 'musik' : 'bisu'); b.setAttribute('aria-pressed', musik.nyala); b.setAttribute('aria-label', musik.nyala ? 'Matikan musik' : 'Nyalakan musik'); }

// ------------------------------------------------------------ lembar isi
const lembar = $('#lembar'); let bersih = null, terbuka = null;
const potretKosong = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"><rect width="4" height="3" fill="#e9dec4"/></svg>');
const alat = { tamu: () => tamu, potret: (n, w, h) => dunia?.potret(n, w, h) || potretKosong, kabar, ucap: (t) => dunia?.ucap(t), polos: () => { lembar.close(); bukaPolos(false); }, buka: (id) => buka(id), nyala: (id) => nyala.has(id) };
const isi = buatPanel(alat);
const kosongkan = () => { bersih?.(); bersih = null; terbuka = null; $('#isiLembar').replaceChildren(); };
function buka(id) {
  const tadi = terbuka; kosongkan(); if (tadi && tadi !== id) nyalakan(tadi); const p = isi[id]; terbuka = id;
  $('#judulLembar').textContent = p.judul; $('#isiLembar').innerHTML = (TEMPAT.includes(id) ? catatan() : '') + p.html(); bersih = p.pasang?.($('#isiLembar')) || null;
  lembar.dataset.isi = id; if (!lembar.open) lembar.showModal(); $('#isiLembar').scrollTop = 0;
}
lembar.addEventListener('close', (e) => { if (e.target !== lembar || lembar.open) return; const id = terbuka; kosongkan(); nyalakan(id); }); // 'close' datang terlambat: jangan hapus lembar yang baru dibuka
lembar.onclick = (e) => { if (e.target === lembar || e.target.closest('[data-tutup]')) lembar.close(); };
function nyalakan(id) {
  if (!TEMPAT.includes(id) || nyala.has(id)) return; nyala.add(id); catat(); hitungan(); dunia?.nyalakan(id);
  kabar(nyala.size === TEMPAT.length ? 'Lentera terakhir menyala!' : `Lentera menyala. Tinggal ${TEMPAT.length - nyala.size} lagi.`);
}
function bukaPolos(tetap) {
  const d = $('#polos'), w = $('#isiPolos'), b = []; w.innerHTML = `<p class="tengah">Untuk ${aman(tamu.nama)}</p><h1>${aman(NAMA)}</h1><p class="tengah">${aman(tanggal())}</p>${tetap ? `<p class="tengah kecil">${V.kata.gagal} tidak bisa dibuka di perangkat ini, jadi undangan tampil sebagai halaman biasa.</p>` : ''}${catatan()}`;
  for (const id of [...TEMPAT.flatMap((x) => (x === 'mempelai' && K.bacaan[1] ? [x, 'doa'] : x)), 'cerita']) { if ((id === 'cerita' && !K.cerita.length) || (tetap && !K.galeri.length && id === 'galeri')) continue; const s = document.createElement('section'); s.innerHTML = `<h2>${isi[id].judul}</h2>${isi[id].html()}`; if (tetap && (id === 'doa' || !K.mempelai.foto)) s.querySelector('.potret')?.remove(); if (id === 'doa' || id === 'rundown') s.querySelector('.aksi')?.remove(); w.append(s); const f = isi[id].pasang?.(s); f && b.push(f); }
  $('#tutupPolos').hidden = tetap; tetap ? d.show() : d.showModal(); d.scrollTop = 0; $('#tutupPolos').onclick = () => d.close(); d.onclose = (e) => { if (e.target !== d) return; b.forEach((f) => f()); w.replaceChildren(); };
}
let tKabar; function kabar(t) { const k = $('#kabar'); k.textContent = t; (document.querySelector('dialog[open]:last-of-type') || document.body).append(k); k.classList.add('ada'); clearTimeout(tKabar); tKabar = setTimeout(() => { k.classList.remove('ada'); document.body.append(k); }, 3800); }
$('#bBantuan').onclick = () => buka('bantuan'); $('#bDaftar').onclick = () => buka('daftar'); $('#bMusik').onclick = async () => { musik.nyala ? musik.henti() : await musik.mulai(); tombolMusik(); }; tombolMusik();
document.addEventListener('visibilitychange', () => { if (document.hidden && musik.nyala) { musik.henti(); document.body.dataset.musik = '1'; } else if (!document.hidden && document.body.dataset.musik) { delete document.body.dataset.musik; musik.mulai().then(tombolMusik); } });

// ------------------------------------------------------------ dunia
const RUPA = { tamu1: 'Rambut pendek', tamu2: 'Rambut disanggul', tamu3: 'Berhijab' };
function buatDunia() {
  const kanvas = $('#kanvas'), R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const hemat = (navigator.hardwareConcurrency || 8) <= 4 && !(K.pratinjau && /[?&]penuh/.test(location.search)), ADEGAN = new THREE.Scene(), kam = buatKamera(), papan = K.rundown.slice(0, 3).map((r) => [r.jam, r.judul]), taman = V.buat({ hemat, papan, acara: papanAcara(), nama: NAMA, adat: ADAT, bunga: BUNGA, waktu: WAKTU }), CH = V.cahaya; ADEGAN.add(taman.grup);
  const LANGIT = taman.KABUT, kabut = new THREE.Fog(LANGIT, 38, 64); ADEGAN.fog = kabut; R.setClearColor(LANGIT);
  ADEGAN.add(new THREE.HemisphereLight(...CH.langit));
  const mt = new THREE.DirectionalLight(...CH.utama); mt.position.set(-15, 20, 14); mt.castShadow = true; mt.shadow.mapSize.set(2048, 2048); Object.assign(mt.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); mt.shadow.bias = -0.0008; mt.shadow.normalBias = 0.03; mt.shadow.radius = 4; mt.shadow.intensity = 0.55; ADEGAN.add(mt, mt.target);
  const lampu = new THREE.PointLight('#ffb765', CH.lampu[3], 8, 1.6); lampu.position.set(...CH.lampu.slice(0, 3)); ADEGAN.add(lampu);
  const isian = new THREE.DirectionalLight('#ffe2bd', CH.isian); isian.position.set(3, 9, 20); ADEGAN.add(isian); // penerang dari depan supaya wajah terbaca
  const senter = new THREE.PointLight('#ffc98a', CH.senter ?? 9, 6, 1.5); ADEGAN.add(senter); // lentera kecil yang ikut tamu
  R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;

  const tokoh = Object.fromEntries(['pria', 'wanita', 'surya', 'rani', ...Object.keys(RUPA)].map((n) => [n, buatTokoh(n)]));
  const tapak = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(6,28,26,.6)'); g.addColorStop(1, 'rgba(6,28,26,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
  for (const t of Object.values(tokoh)) { ADEGAN.add(t.luar); const g = new THREE.PlaneGeometry(1.25, 0.85); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tapak, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.y = 0.06; m.renderOrder = 3; t.luar.add(m); }
  const taruh = (t, x, z) => t.luar.position.set(x, taman.tinggiTanah(x, z), z);
  tokoh.surya.berdoa = !!K.bacaan[1]; const AWAL = V.awal;
  for (const [n, [x, z]] of Object.entries(AWAL)) taruh(tokoh[n], x, z);
  const pos = new THREE.Vector3(0, 0, 11.1); let P; function pakai(n) { rupa = n; for (const k of Object.keys(RUPA)) tokoh[k].luar.visible = k === n; P = tokoh[n]; P.luar.position.copy(pos); P.hadap(Math.PI, true); senter.position.set(pos.x + 0.4, 2.2, pos.z + 1.6); }

  // di: titik berdiri tamu, ke: arah pandangnya, at: titik label
  const TEKS = { acara: ['Tanggal dan lokasi', 'Lihat tanggal dan lokasi'], rundown: ['Susunan acara', 'Lihat susunan acara'], mempelai: [NAMA, 'Temui mempelai'], galeri: ['Galeri', 'Lihat galeri'], ucapan: ['Kehadiran dan ucapan', 'Tulis ucapan'], photobox: ['Photobox', 'Buka photobox'], hadiah: ['Hadiah', 'Lihat hadiah'] };
  const { surya: LS, bantuan: LB, ...LT } = V.lokasi, LOKASI = [
    ...Object.entries(LT).map(([id, l]) => ({ id, label: TEKS[id][0], ajak: TEKS[id][1], ...l })),
    { ...LS, ...(K.bacaan[1] ? { id: 'doa', label: K.judulDoa, ajak: `Ikuti ${K.judulDoa.toLowerCase()} Pak Surya` } : { id: 'cerita', ajak: 'Ngobrol dengan Pak Surya', at: null }), ke: AWAL.surya },
    { ...LB, id: 'bantuan', ajak: 'Tanya Mbak Rani', ke: AWAL.rani },
  ];
  // label, nama, gelembung
  const lapis = $('#lapis'), E = (k, h = '', t = 'div') => { const e = document.createElement(t); e.className = k; e.innerHTML = h; lapis.append(e); return e; };
  for (const l of LOKASI) if (l.at) { l.el = E('label', '', 'button'); l.el.textContent = l.label; l.titik = new THREE.Vector3(...l.at); l.el.classList.toggle('nyala', nyala.has(l.id)); l.el.onclick = () => (dekat === l ? buka(l.id) : tuju(l)); if (nyala.has(l.id)) { taman.nyalakan(l.id, true); taman.kejut(l.id, true); } }
  const nama = { surya: E('nama'), rani: E('nama'), tamu: E('nama') }; nama.surya.textContent = 'Pak Surya'; nama.rani.textContent = 'Mbak Rani'; nama.tamu.textContent = tamu.nama;
  const gel = Object.fromEntries(['pria', 'wanita', 'surya', 'rani', 'tamu'].map((n) => [n, E('gelembung')])); for (const e of Object.values(gel)) e.setAttribute('role', 'status');
  const siapa = (n) => (n === 'tamu' ? P : tokoh[n]), hal = {}; function kata(n, t, d) { const e = gel[n]; e.textContent = t; e.classList.add('ada'); siapa(n).bicara(Math.min(d, 2.4)); clearTimeout(hal[n]); hal[n] = setTimeout(() => e.classList.remove('ada'), d * 1000); }
  const isiT = (s) => s.replaceAll('{tamu}', () => tamu.nama), jeda = (d, f) => setTimeout(f, d * 1000);

  // ---- ukuran & kamera: miring tetap, mengikuti tamu
  let W = 0, H = 0, mutu = Math.min(devicePixelRatio || 1, 2), nB = 0, tB = 0, lihat = 13, lirik = null; const v = new THREE.Vector3(), asal = kam.position.clone(), fokus = { x: 0, z: 0 };
  const garis = (x, y, tebal) => { G.resX = x; G.resY = y; G.outlinePx = (1.05 * tebal * 576) / x; syncOutlines(); };
  function ukur() { W = kanvas.clientWidth; H = kanvas.clientHeight; if (!W || !H) return; const d = Math.min(devicePixelRatio || 1, mutu); R.setPixelRatio(d); R.setSize(W, H, false); kam.aspect = W / H; garis(W * d, H * d, d * Math.max(1, Math.min(W, H) / 700)); kamera(1, true); }
  function kamera(dt, pas) {
    const as = kam.aspect, lebar = W > 760, pendek = H < 520 && W > H; let tl = pendek ? 9.5 : Math.max(12.5, 7.8 / as), x = pos.x, z = pos.z - 0.9 + (pendek ? 0.6 : 0), laju = 4;
    if (!sudahMasuk) { tl = pendek ? 8 : Math.max(lebar ? 9.5 : 10, 6.4 / as); x = lebar || pendek ? -0.2 * tl * as : 0; z = V.buka + (lebar || pendek ? -0.9 : 0.2 - 1.6 + (0.2 * tl) / Math.sin(SUDUT)); }
    else if (lirik) { x = lirik.x; z = lirik.z; laju = 2.6; if ((lirik.sisa -= dt) < 0) lirik = null; }
    const xb = Math.max(0, 12.4 - (tl * as) / 2); if (sudahMasuk) { x = THREE.MathUtils.clamp(x, -xb, xb); z = THREE.MathUtils.clamp(z, -6.2, Math.min(6.8, 8.2 - Math.max(0, tl - 12.5) * 0.9)); }
    if (film) { // dekati mempelai, berhenti sejenak, lalu mundur pelan sampai tamu
      const b = { tl: pendek ? 7 : Math.max(8.6, 5.6 / as), x: 0, z: V.buka + (pendek ? -0.4 : -0.9) }, halus = (u) => { u = THREE.MathUtils.clamp(u, 0, 1); return u * u * (3 - 2 * u); }, m = THREE.MathUtils.lerp, k = halus(film.t / 1.1), n = halus((film.t - 2.1) / 3), d = film.dari; film.t += dt;
      lihat = m(m(d.tl, b.tl, k), tl, n); fokus.x = m(m(d.x, b.x, k), x, n); fokus.z = m(m(d.z, b.z, k), z, n); if (film.t > 5.1) film = null;
    } else { const a = pas || tenang.matches ? 1 : 1 - Math.exp(-dt * laju); lihat += (tl - lihat) * a; fokus.x += (x - fokus.x) * a; fokus.z += (z - fokus.z) * a; }
    kam.zoom = TINGGI / lihat; kam.position.set(asal.x + fokus.x, asal.y, asal.z + fokus.z); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  }
  let film = null;
  const layar = (p, y = 0) => { v.copy(p); v.y += y; v.project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

  // ---- cari jalan: A* di kisi 0,3
  const U = 0.3, B = taman.BATAS, nx = Math.ceil((B.x1 - B.x0) / U), nz = Math.ceil((B.z1 - B.z0) / U), sel = (x, z) => [Math.round((x - B.x0) / U), Math.round((z - B.z0) / U)], px = (i) => B.x0 + i * U, pz = (j) => B.z0 + j * U;
  const tutup = new Uint8Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) tutup[j * (nx + 1) + i] = taman.halang(px(i), pz(j), 0.28) ? 1 : 0;
  const bukaSel = (i, j) => i >= 0 && j >= 0 && i <= nx && j <= nz && !tutup[j * (nx + 1) + i];
  function terdekat(i, j) { for (let r = 0; r < 24; r++) { let b = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (Math.max(Math.abs(di), Math.abs(dj)) === r && bukaSel(i + di, j + dj)) { const d = di * di + dj * dj; if (d < bd) { bd = d; b = [i + di, j + dj]; } } if (b) return b; } return null; }
  const lurus = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12); for (let i = 1; i <= n; i++) if (taman.halang(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  function rute(x, z) {
    const s = terdekat(...sel(pos.x, pos.z)), t = terdekat(...sel(x, z)); if (!s || !t) return []; const L = nx + 1, id = (i, j) => j * L + i, g = new Float32Array(L * (nz + 1)).fill(1e9), dari = new Int32Array(L * (nz + 1)).fill(-1), h = (i, j) => Math.hypot(i - t[0], j - t[1]), antre = [[h(...s), ...s]]; g[id(...s)] = 0;
    while (antre.length) { let k = 0; for (let q = 1; q < antre.length; q++) if (antre[q][0] < antre[k][0]) k = q; const [, i, j] = antre.splice(k, 1)[0]; if (i === t[0] && j === t[1]) break; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj || !bukaSel(i + di, j + dj) || !bukaSel(i + di, j) || !bukaSel(i, j + dj)) continue; const c = g[id(i, j)] + Math.hypot(di, dj), w = id(i + di, j + dj); if (c < g[w]) { g[w] = c; dari[w] = id(i, j); antre.push([c + h(i + di, j + dj), i + di, j + dj]); } } }
    let k = id(...t); if (dari[k] < 0 && k !== id(...s)) return []; const a = []; while (k >= 0) { a.unshift([px(k % L), pz(Math.floor(k / L))]); k = dari[k]; }
    const o = []; let c = [pos.x, pos.z], i = 0; while (i < a.length) { let n = a.length - 1; while (n > i && !lurus(c, a[n])) n--; o.push(a[n]); c = a[n]; i = n + 1; } return o;
  }
  let jalur = [], tiba = null, macet = 0; const tanda = E('tanda');
  function jalanKe(x, z, f) { jalur = rute(x, z); tiba = f || null; macet = 0; tujuan = null; if (!jalur.length && f) { tiba = null; f(); } }
  function tuju(l) { jalanKe(...l.di, () => buka(l.id)); if (jalur.length) tujuan = l; aksi(); }
  const sinar = new THREE.Raycaster(), bidang = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // ---- kemudi: usap di mana saja untuk berjalan, ketuk tanah untuk pergi ke sana
  const arah = { x: 0, z: 0 }, tombol = new Set(), stik = $('#stik'), knop = stik.firstElementChild; let tekan = null;
  const lepas = () => { tekan = null; arah.x = arah.z = 0; stik.classList.remove('ada'); };
  kanvas.onpointerdown = (e) => { if (!sudahMasuk || tekan) return; tekan = { id: e.pointerId, x: e.clientX, y: e.clientY, usap: false }; kanvas.setPointerCapture(e.pointerId); };
  kanvas.onpointermove = (e) => {
    if (e.pointerId !== tekan?.id) return; const dx = e.clientX - tekan.x, dy = e.clientY - tekan.y, l = Math.hypot(dx, dy) || 1; if (!tekan.usap && l < 12) return;
    if (!tekan.usap) { tekan.usap = true; stik.style.left = tekan.x + 'px'; stik.style.top = tekan.y + 'px'; stik.classList.add('ada'); } const k = Math.min(1, l / 46); arah.x = dx / l * k; arah.z = dy / l * k; knop.style.transform = `translate(${dx / l * k * 32}px,${dy / l * k * 32}px)`;
  };
  kanvas.onpointercancel = lepas;
  kanvas.onpointerup = (e) => {
    if (e.pointerId !== tekan?.id) return; const usap = tekan.usap; lepas(); if (usap) return; const b = kanvas.getBoundingClientRect(); sinar.setFromCamera(new THREE.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), kam);
    if (sinar.ray.intersectPlane(bidang, v)) { const t = v.clone(); jalanKe(t.x, t.z); aksi(); const n = jalur.at(-1); if (n) { tanda.titik = new THREE.Vector3(n[0], 0, n[1]); tanda.classList.remove('ada'); void tanda.offsetWidth; tanda.classList.add('ada'); } }
  };
  const PETA = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' };
  const adaDialog = () => !!document.querySelector('dialog[open]');
  addEventListener('keydown', (e) => { if (!sudahMasuk || adaDialog() || e.ctrlKey || e.metaKey || e.altKey) return; if (PETA[e.key]) { tombol.add(PETA[e.key]); e.preventDefault(); } else if (e.key === 'Enter' && !e.target.closest?.('button,a,input')) { e.preventDefault(); $('#bAksi').click(); } });
  addEventListener('keyup', (e) => tombol.delete(PETA[e.key])); addEventListener('blur', () => tombol.clear());

  // ---- satu tombol utama: buka tempat terdekat, atau pergi ke lentera berikutnya
  let dekat = null, tujuan = null, laku = null; const pernah = new Set(); // Mbak Rani dan Pak Surya cukup ditawarkan sekali, supaya tombol utama tetap membawa tamu ke lentera berikutnya
  function aksi() {
    const l = LOKASI.find((x) => TEMPAT.includes(x.id) && !nyala.has(x.id)); let t;
    if (tujuan) { t = 'Buka tanpa berjalan'; const a = tujuan; laku = () => { berhenti(); buka(a.id); }; } else if (dekat && !(l && (nyala.has(dekat.id) || pernah.has(dekat.id)))) { t = dekat.ajak; const a = dekat; laku = () => { buka(a.id); if (!TEMPAT.includes(a.id)) { pernah.add(a.id); aksi(); } }; } else if (l) { t = `Ke ${l.id === 'mempelai' ? 'kedua mempelai' : l.label.toLowerCase()}`; laku = () => tuju(l); } else { t = 'Lepas lentera lagi'; laku = akhir; }
    if ($('#bAksi').textContent !== t) $('#bAksi').textContent = t; LOKASI.forEach((x) => x.el?.classList.toggle('siap', x === (tujuan || dekat)));
  }
  $('#bAksi').onclick = () => laku?.(); const berhenti = () => { jalur = []; tiba = null; tujuan = null; };
  function akhir() { taman.lepas(); if (!tenang.matches) lirik = { x: 0, z: V.akhir, sisa: 9 }; tokoh.pria.melambai = tokoh.wanita.melambai = 2.6; tKata = 9; jeda(0.9, () => kata('wanita', isiT('Terima kasih sudah berkeliling, {tamu}!'), 6)); }
  function cekDekat() {
    let b = null, bd = 9; for (const l of LOKASI) { const d = Math.hypot(pos.x - l.di[0], pos.z - l.di[1]) / l.r; if (d < 1 && d < bd) { bd = d; b = l; } }
    if (b === dekat) return; dekat = b; aksi();
    if (b?.id === 'cerita' || b?.id === 'doa') { kata('tamu', K.percakapan.sapaTamu, 2.4); jeda(1.3, () => { tokoh.surya.melambai = 1.6; gel.tamu.classList.remove('ada'); kata('surya', K.percakapan.pakSurya, 3.4); }); }
    if (b?.id === 'bantuan') { tokoh.rani.melambai = 1.6; kata('rani', K.percakapan.mbakRani, 4.5); }
  }

  // ---- satu langkah waktu
  let lalu = 0, t = 0, iKata = 0, tKata = 1.2;
  function langkah(dt) {
    let ax = arah.x + (tombol.has('r') ? 1 : 0) - (tombol.has('l') ? 1 : 0), az = arah.z + (tombol.has('d') ? 1 : 0) - (tombol.has('u') ? 1 : 0), cepat = 3.9;
    if (ax || az) { if (tujuan || jalur.length) { berhenti(); aksi(); } lirik = film = null; }
    else if (jalur.length) { film = null; const [gx, gz] = jalur[0], dx = gx - pos.x, dz = gz - pos.z, l = Math.hypot(dx, dz); if (l < 0.1) { jalur.shift(); if (!jalur.length) { const f = tiba; berhenti(); cekDekat(); aksi(); f?.(); } } else { ax = dx / l; az = dz / l; cepat = Math.min(5.8, l / dt); } }
    const p = Math.hypot(ax, az); P.jalan = p > 0.05;
    if (P.jalan) {
      const n = Math.max(1, p), sx = ax / n * cepat * dt, sz = az / n * cepat * dt, x0 = pos.x, z0 = pos.z; if (!taman.halang(pos.x + sx, pos.z)) pos.x += sx; if (!taman.halang(pos.x, pos.z + sz)) pos.z += sz; P.hadap(Math.atan2(ax, az));
      if (jalur.length && Math.hypot(pos.x - x0, pos.z - z0) < 0.002) { if (++macet > 30) { const f = tiba; berhenti(); aksi(); f?.(); } } else macet = 0;
    } else if (dekat) P.hadap(Math.atan2(dekat.ke[0] - pos.x, dekat.ke[1] - pos.z) * 0.8);
    const y = taman.tinggiTanah(pos.x, pos.z); pos.y += (y - pos.y) * Math.min(1, dt * 14); P.luar.position.copy(pos); senter.position.set(pos.x + 0.4, pos.y + 2.2, pos.z + 1.6);
    for (const n of ['surya', 'rani', 'pria', 'wanita']) { const q = tokoh[n].luar.position, d = Math.hypot(pos.x - q.x, pos.z - q.z); tokoh[n].hadap(d < 2.6 ? Math.atan2(pos.x - q.x, pos.z - q.z) * (n === 'pria' || n === 'wanita' ? 0.4 : 0.75) : 0); }
    cekDekat(); if ((tKata -= dt) < 0) { const [x, yy] = layar(tokoh.pria.luar.position, 1); if (x > 30 && x < W - 30 && yy > 90 && yy < H - 60) kata(iKata % 2 ? 'wanita' : 'pria', isiT(K.percakapan.mempelai[iKata++ % K.percakapan.mempelai.length]), 4); tKata = 6; }
  }
  const pasang = (e, x, y, atas) => { e.style.transform = `translate(${x}px,${y}px) translate(-50%,${atas ? '-100%' : '-50%'})`; }, jepit = THREE.MathUtils.clamp;
  function gambarUI() {
    for (const l of LOKASI) if (l.el) { let [x, y] = layar(l.titik); const w = (l.lebar ||= l.el.offsetWidth) / 2 + 8, luar = x < -w * 0.4 || x > W + w * 0.4 || y < 70 || y > H - 84; if (!luar) x = jepit(x, w, Math.max(w, W - w)); pasang(l.el, x, y); l.el.style.visibility = luar ? 'hidden' : ''; }
    for (const n in nama) { const [x, y] = layar(siapa(n).luar.position, 2.05), w = (nama[n].lebar ||= nama[n].offsetWidth) / 2 + 4; pasang(nama[n], x < -20 || x > W + 20 ? x : jepit(x, w, W - w), y); }
    for (const n in gel) { const e = gel[n]; if (!e.classList.contains('ada')) continue; const [x, y] = layar(siapa(n).luar.position, 2.05), w = e.offsetWidth / 2 + 8, gx = jepit(x, w, W - w); pasang(e, gx, Math.max(y - (n === 'surya' && K.bacaan[1] ? 46 : nama[n] ? 16 : 2), e.offsetHeight + 64), true); e.style.setProperty('--ekor', `${jepit(x - gx, -w + 22, w - 22)}px`); e.style.visibility = x < -30 || x > W + 30 || y < 0 || y > H ? 'hidden' : ''; }
    if (tanda.titik) { const [x, y] = layar(tanda.titik); tanda.style.translate = `${x}px ${y}px`; }
  }
  function bingkai(ms) {
    requestAnimationFrame(bingkai); const asli = ms - lalu, dt = Math.min(0.3, asli / 1000 || 0.016); lalu = ms; if (adaDialog() || document.hidden) { tombol.clear(); return; }
    t += dt; if (asli < 400) { tB += asli; if (++nB === 50) { if (tB / nB > 30 && mutu > 1) { mutu = Math.max(1, mutu - 0.35); ukur(); } nB = tB = 0; } } // HP lambat: turunkan ketajaman, bukan kelancaran
    if (kanvas.clientWidth !== W || kanvas.clientHeight !== H) ukur(); if (sudahMasuk) for (let s = dt; s > 0.001; s -= 0.04) langkah(Math.min(s, 0.04)); kamera(dt); for (const k of Object.values(tokoh)) if (k.luar.visible) k.maju(t, dt, tenang.matches); taman.gerak(tenang.matches ? 3 : t, dt, tenang.matches, t, pos); R.render(ADEGAN, kam); if (sudahMasuk) gambarUI();
  }

  // ---- potret dari venue: untuk pilihan tokoh, foto mempelai, dan galeri yang belum diisi
  const JEPRET = V.jepret; Object.assign(JEPRET.surya, { t: [[tokoh.surya, AWAL.surya]] }); Object.assign(JEPRET[V.utama], { p: AWAL.pria, w: AWAL.wanita });
  function jepret(w, h, tampil, k, latar = LANGIT) {
    const simpan = Object.values(tokoh).map((q) => [q, q.luar.position.clone(), q.luar.visible, q.tatapan()]); for (const q of Object.values(tokoh)) q.luar.visible = false; for (const [q, a] of tampil) { q.luar.visible = true; if (a) taruh(q, ...a); q.hadap(0, true); const m = q.melambai; q.melambai = 0; q.maju(0, 0, true); q.melambai = m; }
    R.setPixelRatio(1); R.setSize(w, h, false); garis(w, h, 1.4); R.setClearColor(latar); R.render(ADEGAN, k); R.setClearColor(LANGIT); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(kanvas, 0, 0);
    for (const [q, a, l, y] of simpan) { q.luar.position.copy(a); q.luar.visible = l; q.hadap(y, true); } W = 0; ukur(); R.render(ADEGAN, kam); return c.toDataURL('image/jpeg', 0.88);
  }
  function potret(n, w, h) { const s = JEPRET[n]; if (!s) return null; const k = new THREE.PerspectiveCamera(s.f, w / h, 0.5, 120); k.position.set(...s.dari); k.lookAt(...s.lihat); return jepret(w, h, s.t || [[tokoh.pria, s.p], [tokoh.wanita, s.w]], k); }
  function wajah(n) { taman.grup.visible = false; ADEGAN.fog = null; const q = tokoh[n], p = new THREE.Vector3(...[0, 0, 11.1]), k = new THREE.PerspectiveCamera(15, 1, 0.5, 40); k.position.set(p.x, p.y + 3.1, p.z + 4.4); k.lookAt(p.x, p.y + 0.98, p.z); senter.position.set(0.8, 2.4, 13.2); const s = jepret(240, 240, [[q, [p.x, p.z]]], k, '#2c6059'); taman.grup.visible = true; ADEGAN.fog = kabut; return s; }
  const pasangFoto = (m, src) => new THREE.TextureLoader().load(src, (x) => { x.colorSpace = THREE.SRGBColorSpace; const a = x.image.width / x.image.height, b = 0.52 / 0.6; if (a > b) { x.repeat.x = b / a; x.offset.x = (1 - b / a) / 2; } else { x.repeat.y = a / b; x.offset.y = (1 - a / b) / 2; } m.material.color.set('#fff'); m.material.map = x; m.material.needsUpdate = true; });

  pakai(rupa); ukur(); const f = K.galeri.slice(0, 4).map((g) => g.file); taman.bidangFoto.forEach((m, i) => pasangFoto(m, f[i] || potret(V.bingkai[i], 312, 360))); R.shadowMap.needsUpdate = true; aksi(); requestAnimationFrame(bingkai);
  return {
    potret, wajah, pakai, ucap: (s) => kata('tamu', s, 6),
    nyalakan(id) { const l = LOKASI.find((x) => x.id === id), s = taman.lentera[id]; taman.nyalakan(id, tenang.matches); taman.kejut(id, tenang.matches); l.el.classList.add('nyala'); aksi(); if (nyala.size === TEMPAT.length) jeda(tenang.matches ? 0.2 : 1.6, akhir); if (sudahMasuk && !tenang.matches && Math.hypot(pos.x - s.x, pos.z - s.z) > 4) lirik = { x: s.x, z: s.z, sisa: 1.7 }; },
    mulai(cepat) { nama.tamu.textContent = tamu.nama; const singkat = cepat || tenang.matches; sudahMasuk = true; if (singkat) kamera(1, true); else { film = { t: 0, dari: { tl: lihat, ...fokus } }; tokoh.pria.melambai = tokoh.wanita.melambai = 2.4; } jeda(singkat ? 0.4 : 4.4, () => { P.melambai = 1.4; }); },
    uji: { biaya(n = 20) { const g = R.getContext(), b = new Uint8Array(4), a = performance.now(); for (let i = 0; i < n; i++) { R.render(ADEGAN, kam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); } return [(performance.now() - a) / n, kanvas.width, mutu]; }, tokoh, pos, jalanKe, info: () => R.info.render, langkah, get jalur() { return jalur; }, LOKASI, halang: taman.halang, rute, akhir, lampu, taman },
  };
}

// ------------------------------------------------------------ layar pembuka
function masuk(cepat) { if (sudahMasuk) return; $('#gerbang').classList.add('pergi'); $('#main2').inert = false; dunia.mulai(cepat); catat(); setTimeout(() => { $('#gerbang').hidden = true; }, cepat ? 0 : 700); }
// tautan bersama: nama dikirim sekali, setelah itu browser ini dikenali
async function daftarkan(n) {
  if (!/[\p{L}\p{N}]/u.test(n)) throw new Error('Isi namamu dulu.'); if (!navigator.cookieEnabled) throw new Error('Browser ini memblokir cookie, jadi namamu tidak bisa diingat. Izinkan cookie, lalu coba lagi.');
  let r, v; try { r = await fetch(K.dasar + '/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama: n }) }); v = await r.json(); } catch { throw new Error('Tidak tersambung. Periksa internetmu, lalu coba lagi.'); }
  if (!r.ok) throw new Error(v.salah || 'Ada gangguan. Coba lagi sebentar.'); return v;
}
let polosSaja = false; const isianNama = $('#namaTamu');
$('#gantiNama').onclick = () => { isianNama.value = tamu.nama; tamu.nama = ''; tulisUntuk(); isianNama.focus(); isianNama.select(); };
isianNama.oninput = () => { $('#salahNama').textContent = ''; isianNama.removeAttribute('aria-invalid'); };
$('#formMasuk').onsubmit = async (e) => {
  e.preventDefault(); const b = $('#bMasuk'); if ((!dunia && !polosSaja) || b.disabled) return;
  if (!polosSaja) { musik.mulai().then(tombolMusik); tombolMusik(); } // harus langsung saat tombol ditekan, browser menolak lagu yang dimulai belakangan
  if (perluNama()) {
    b.disabled = true; $('#salahNama').textContent = '';
    try { const v = await daftarkan(isianNama.value.trim()), lama = K.bersama.kode; K.bersama.kode = v.kode; if (lama && lama !== v.kode) { nyala.clear(); catat(); location.reload(); return; } tamu.nama = v.nama; } // orang lain di HP yang sama: mulai dari taman yang belum menyala
    catch (x) { if (musik.nyala) musik.henti(); tombolMusik(); $('#salahNama').textContent = x.message; isianNama.setAttribute('aria-invalid', 'true'); b.disabled = false; isianNama.focus(); return; }
    b.disabled = false; tulisUntuk();
  }
  if (polosSaja) { $('#gerbang').hidden = true; bukaPolos(true); } else masuk(false);
};
(async () => {
  await document.fonts.ready; await new Promise((r) => setTimeout(r, 30));
  try { dunia = buatDunia(); } catch (x) { console.error(x); $('#main').hidden = true; if (perluNama()) { polosSaja = true; $('#bMasuk').disabled = false; $('#bMasuk').textContent = 'Buka undangan'; } else { $('#gerbang').hidden = true; bukaPolos(true); } return; }
  if (langsung && !perluNama()) { masuk(true); return; }
  $('#rupa div').innerHTML = Object.entries(RUPA).map(([n, l]) => `<label><input type="radio" name="rupa" value="${n}" ${n === rupa ? 'checked' : ''}><img src="${dunia.wajah(n)}" width="240" height="240" alt="${l}"></label>`).join(''); $('#rupa').hidden = false; $('#rupa').onchange = (e) => dunia.pakai(e.target.value);
  const b = $('#bMasuk'); b.disabled = false; b.textContent = V.kata.masuk;
})();
if (/[?&]uji\b/.test(location.search)) Object.defineProperty(window, '__dunia', { get: () => dunia });
