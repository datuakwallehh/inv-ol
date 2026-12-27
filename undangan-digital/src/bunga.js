// bunga.js - tema bunga: jenis, warna, dan cara menyusunnya. Nama tema untuk admin ada di daftar-bunga.mjs.
// Tanpa tema, taman.js dan gedung.js memakai susunan bunga putih bawaan.
import * as THREE from 'three';

// bunga: [gambar, pilihan warna, besar]. Dipakai untuk mengganti semua bunga putih bawaan.
export const TEMA = {
  rustik: { bunga: [['matahari', ['#ffffff'], 1.15], ['peoni', ['#d9784c', '#c8603f', '#e79a6c']], ['peoni', ['#f6e3c2', '#f1d3a4']], ['ekaliptus', ['#a9b98d', '#8fa57e'], 1.35]], daun: ['#8a9a62', '#74895a', '#9aa873', '#66784c'], teratai: '#ffd9a8' },
  tropis: { bunga: [['anturium', ['#ffffff']], ['anturium', ['#ffd9b0']], ['peoni', ['#ff8f4a', '#ffb347']], ['kosmos', ['#ff7fa6']]], daun: ['#4fa35a', '#6bb85c', '#3d8f55', '#86c95f'], teratai: '#ff9dbb' },
  wisteria: { bunga: [['peoni', ['#c9b2f2', '#b497e8', '#dccbf8']], ['kosmos', ['#f3c3e2', '#e9d4ff']], ['peoni', ['#f7cfe4']]], daun: ['#6fae6c', '#5d9a68', '#86bd78', '#4f8a62'], teratai: '#dcc4ff' },
  merah: { bunga: [['peoni', ['#d8283c', '#b91c33', '#e8434f'], 1.05], ['peoni', ['#8f1630', '#a51a34']], ['peoni', ['#d8283c', '#c82238']]], daun: ['#2f5f47', '#3a7052', '#28523f', '#47805a'], teratai: '#ff8d92' },
  padang: { bunga: [['kosmos', ['#ff8fb4', '#ffffff', '#f2679a']], ['kosmos', ['#ffd65c', '#ffb03f']], ['peoni', ['#a88cf0', '#7fa6f2']], ['kosmos', ['#ff7d5e']]], daun: ['#6cab58', '#579a55', '#84bd62', '#458a54'], teratai: '#ffb3cc' },
  pastel: { bunga: [['peoni', ['#ffb9c6', '#f8a2b6', '#ffd0d6'], 1.25], ['peoni', ['#ffcfa8', '#ffdcc0'], 1.1], ['hortensia', ['#cfe0f6', '#f5d7e4'], 1.05], ['ekaliptus', ['#b8cfb6'], 1.2]], daun: ['#8fb795', '#7ba888', '#a3c5a4', '#6c9a7e'], teratai: '#ffc2d0' },
};

// alat susun: b = bunga, d = daun, tegak = tangkai panjang yang berdiri di titik y
function alatSusun(B, t) {
  const { r, tempel, rebah, tabung, kotak, taruh, mk, M, cat, teduh, pilih, rumpun } = B, EMAS = cat('#d9a336'), API = cat('#ffe2a0', { emissive: '#ffb84d', emissiveIntensity: 0.9 }), KACA = cat('#bcd9d0');
  const S = {
    ...B, EMAS,
    b(x, y, z, u = 0.34) { const [j, w, k = 1] = pilih(t.bunga); tempel(j, x, y, z, u * k * (0.85 + r() * 0.35), pilih(w), r() * 6.28, 0.94 + r() * 0.12); },
    d(x, y, z, u = 0.46, g = 1) { tempel(r() > 0.5 ? 'daun1' : 'daun2', x, y, z, u * (0.85 + r() * 0.35), pilih(t.daun), r() * 6.28, (0.72 + r() * 0.36) * g); },
    tegak(j, x, y, z, u, warna = '#ffffff', miring = 0, terang = 1) { tempel(j, x - Math.sin(miring) * u * 0.46, y + Math.cos(miring) * u * 0.36, z, u, warna, miring, terang); },
    juntai(x, y, z, u, warna) { tempel('wisteria', x, y - u * 0.36, z, u, warna || pilih(['#b795f0', '#c9aef6', '#a27fe2', '#e3b4e8', '#f0c6e4']), (r() - 0.5) * 0.16, 0.92 + r() * 0.12); },
    gerumbul(x, y, z, w, h, n, u = 0.32, alas = false) { rumpun(x, y, z, w, h, n, { u, alas }); },
    // bunga mengikuti garis f(0..1) = [x, y, z]
    rangkai(f, n, u = 0.32, tebal = 0.1, rapat = 0.6) { for (let i = 0; i < n; i++) { const [x, y, z] = f((i + 0.5) / n), a = (r() - 0.5) * tebal * 2, e = (r() - 0.5) * tebal * 2; S.d(x + a, y + e, z, u * 1.35); if (r() < rapat) S.b(x + a * 0.8, y + e * 0.8, z + 0.12, u); } },
    // busur di sekeliling lingkaran: a0 sampai a1 (radian), m = kemiringan ke belakang
    busur(cx, cy, z, R, a0, a1, n, u, tebal, rapat, m = 0) { S.rangkai((k) => { const a = a0 + (a1 - a0) * k; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z - Math.sin(a) * m]; }, n, u, tebal, rapat); },
    bola(x, y, z, R, n, u = 0.3) { taruh(mk(new THREE.SphereGeometry(R * 0.82, 14, 10), cat(t.daun[2]), { outline: false }), x, y, z); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / n) * R; S.b(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86, z + R * 0.5 + Math.sqrt(Math.max(0, R * R - q * q)) * 0.45, u); } },
    lilin(x, y, z, h, w = 0.045) { tabung(w, w, h, M.gading, x, y + h / 2, z, { outline: false, seg: 9 }); taruh(mk(new THREE.SphereGeometry(w * 0.72, 7, 6).scale(1, 1.8, 1), API, { outline: false, cast: false }), x, y + h + w * 1.3, z); },
    tabur(x, z, w, p, n, y = 0.035, warna = ['#d8283c', '#b91c33', '#ef5a64']) { for (let i = 0; i < n; i++) rebah(x + (r() * 2 - 1) * w, y + r() * 0.012, z + (r() * 2 - 1) * p, 0.34 + r() * 0.24, pilih(warna)); },
    peti(x, y, z, w = 0.62, h = 0.34, p = 0.42, rot = 0) { kotak(w * 0.94, h * 0.92, p * 0.94, M.kayuT, x, y + h / 2, z, { rot: [0, rot, 0], outline: false, r: 0.01 }); for (let i = 0; i < 3; i++) kotak(w, h * 0.25, p, M.kayu, x, y + h * (0.17 + i * 0.33), z, { rot: [0, rot, 0], r: 0.01, thick: 0.35 }); },
    tong(x, y, z, u = 1) { tabung(0.32 * u, 0.26 * u, 0.36 * u, M.kayu, x, y + 0.18 * u, z, { seg: 16 }); tabung(0.26 * u, 0.32 * u, 0.36 * u, M.kayu, x, y + 0.54 * u, z, { seg: 16 }); for (const q of [0.1, 0.36, 0.62]) tabung((q === 0.36 ? 0.33 : 0.295) * u, (q === 0.36 ? 0.33 : 0.295) * u, 0.045 * u, M.gelap, x, y + q * u, z, { seg: 16, outline: false }); },
    toples(x, y, z, h = 0.2) { tabung(0.075, 0.075, h, KACA, x, y + h / 2, z, { seg: 10, thick: 0.35 }); tabung(0.082, 0.082, 0.03, M.kayu, x, y + h * 0.7, z, { seg: 10, outline: false }); },
    pohonJuntai(x, z, h = 1.75, l = 0.5) { tabung(0.2, 0.24, 0.16, M.gading, x, 0.08, z, { seg: 12 }); tabung(0.035, 0.055, h, M.kayu, x, h / 2 + 0.1, z, { seg: 7 }); for (const s of [-1, 1]) tabung(0.02, 0.03, l * 1.2, M.kayu, x + s * l * 0.4, h + 0.02, z, { seg: 6, outline: false, rot: [0, 0, -s * 1.05] }); for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * l; S.d(x + Math.cos(a) * q, h + 0.2 + Math.sin(a) * q * 0.3, z, 0.42); } for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; S.juntai(x + k * l, h + 0.2 - k * k * 0.14, z + 0.14 + (i % 2) * 0.08, 0.5 + r() * 0.22); } for (let i = 0; i < 4; i++) S.b(x + (r() * 2 - 1) * l * 0.7, h + 0.26 + r() * 0.1, z + 0.12, 0.24); teduh(x, z, 0.5, 0.34); },
    // sepetak bunga yang tumbuh dari tanah; tinggi(k) mengatur lerengnya
    ladang(x, z, w, p, n, tinggi = () => 1, y = 0, u = 1) { for (let i = 0; i < n; i++) { const a = r() * 2 - 1, zz = z - p + 2 * p * (i + 0.5) / n, h = tinggi(a) * (0.8 + r() * 0.4) * u, j = pilih(['tulipM', 'lavender', 'tulipK', 'lavender', 'rumput']); if (i % 3 === 0) S.d(x + a * w, y + 0.12, zz, 0.36 * u); S.tegak(j, x + a * w, y, zz, 0.62 * h, j === 'rumput' ? pilih(t.daun) : '#ffffff', (r() - 0.5) * 0.24); if (i % 3 === 1) S.b(x + a * w, y + 0.16 + 0.3 * h * r(), zz + 0.06, 0.24 * u); } },
    kipas(x, y, z, n, u, buka = 1.1, j = ['palem', 'monstera'], arah = 0) { for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) * 2 - 1 : 0; S.tegak(j[i % j.length], x, y, z + 0.02 * (n - Math.abs(k * n)), u * (1 - Math.abs(k) * 0.16) * (0.92 + r() * 0.14), pilih(t.daun), arah - k * buka, 0.8 + r() * 0.35); } },
    // lingkaran berdiri di atas kaki kecil
    simpai(x, y, z, R, a0, a1, n, u = 0.24) { taruh(mk(new THREE.TorusGeometry(R, 0.028, 7, 34), EMAS, { thick: 0.35 }), x, y + R, z); S.busur(x, y + R, z + 0.06, R, a0, a1, n, u, 0.07, 0.75); },
  };
  return S;
}

// Setiap tema punya susunan sendiri, bukan hanya warna sendiri:
// latar = belakang mempelai di gedung, bulan = belakang mempelai di taman, sisi = kanan kiri mempelai, lorong = penanda jalan,
// meja = tengah meja tamu, depan = pagar depan, foto = bingkai photobox, petak = petak kebun, jembatan = pegangan jembatan.
const PI = Math.PI;
const SUSUNAN = {
  rustik(S) {
    const { M, r, tabung, kotak, teduh, tegak, gerumbul, peti, tong, toples, lampion } = S;
    const ilalang = (x, y, z, u, m = 0) => tegak(r() > 0.35 ? 'pampas' : 'gandum', x, y, z, u, '#ffffff', m, 0.96);
    const tongBunga = (x, y, z, u = 1) => { tong(x, y, z, u); gerumbul(x, y + 0.72 * u, z + 0.05, 0.36 * u, 0.36 * u, 9, 0.3 * u); ilalang(x - 0.12 * u, y + 0.8 * u, z - 0.1, 0.9 * u, 0.22); ilalang(x + 0.14 * u, y + 0.8 * u, z - 0.12, 0.75 * u, -0.3); };
    const tumpuk = (x, y, z, u = 1) => { peti(x, y, z, 0.66 * u, 0.36 * u, 0.44 * u, 0.12); peti(x + 0.06 * u, y + 0.37 * u, z, 0.5 * u, 0.3 * u, 0.36 * u, -0.2); gerumbul(x + 0.06 * u, y + 0.64 * u, z + 0.04, 0.3 * u, 0.24 * u, 7, 0.27 * u); ilalang(x - 0.05 * u, y + 0.68 * u, z - 0.1, 0.85 * u, 0.12); gerumbul(x - 0.3 * u, y, z + 0.24 * u, 0.24 * u, 0.2 * u, 4, 0.24 * u); };
    const miring = (cx, cy, z, w, h, u, n) => { // berat di kiri atas, ringan di kanan bawah
      S.rangkai((k) => [cx - w + k * w * 1.25, cy + h - k * k * 0.12 * h, z], n, u, u * 0.5, 0.7); S.rangkai((k) => [cx - w, cy + h - k * h * 0.95, z], n, u, u * (0.62), 0.7); S.rangkai((k) => [cx + w, cy - h + k * h * 0.6, z], Math.round(n * 0.5), u, u * 0.45, 0.65);
      for (let i = 0; i < 4; i++) ilalang(cx - w + (i - 1.2) * 0.16 * w, cy + h * 0.94, z - 0.02, h * 0.62, 0.7 - i * 0.36); };
    return {
      latar(y, nama) { for (let i = 0; i < 9; i++) kotak(0.47, 4.5 + [0.1, 0.34, 0, 0.28, 0.42, 0.12, 0.36, 0.04, 0.22][i], 0.1, i % 2 ? M.kayuT : M.kayu, (i - 4) * 0.48, y + 2.25, -9.62, { r: 0.015 }); kotak(3.1, 0.95, 0.06, M.kayuT, 0, y + 2.76, -9.52); kotak(3.2, 0.07, 0.09, M.kayu, 0, y + 3.26, -9.5); kotak(3.2, 0.07, 0.09, M.kayu, 0, y + 2.26, -9.5); nama(y + 2.76, -9.44); miring(0, y + 2.35, -9.3, 2.05, 2.2, 0.44, 30);
        for (let i = 0; i < 9; i++) { const k = i / 8; lampion(-1.6 + k * 3.6, y + 4.25 - Math.sin(k * PI) * 0.5, -9.3, 0.42); } },
      bulan(cx, cy, z, R, m) { S.busur(cx, cy, z, R, PI * 0.42, PI * 1.12, 30, 0.34, 0.13, 0.7, m); S.busur(cx, cy, z, R, -PI * 0.42, -PI * 0.08, 12, 0.3, 0.08, 0.6, m); for (let i = 0; i < 4; i++) ilalang(cx - R * 0.8 + i * 0.16, cy + R * 0.62, z - 0.02, 0.8, 0.85 - i * 0.3); },
      sisi(x, y, z, s, u) { if (s < 0) { tongBunga(x, y, z, u * 1.05); toples(x + 0.5 * u, y, z + 0.2, 0.22 * u); gerumbul(x + 0.5 * u, y + 0.2 * u, z + 0.2, 0.13 * u, 0.16 * u, 4, 0.22 * u); } else { tumpuk(x, y, z, u * 1.1); } },
      kaki(x, y, z, s, u) { if (s < 0) { peti(x, y, z, 0.8 * u, 0.3 * u, 0.4 * u, 0.1); gerumbul(x, y + 0.26 * u, z, 0.42 * u, 0.3 * u, 10, 0.3 * u); } else { gerumbul(x, y, z, 0.62 * u, 0.26 * u, 9, 0.3 * u, true); ilalang(x + 0.4 * u, y + 0.05, z - 0.1, 0.8 * u, -0.3); } },
      lorong: { gedung: [[-1.62, 5.0], [1.62, 3.4], [-1.62, 1.4], [1.62, -0.4], [-1.62, -2.6]], taman: [[-1.5, 10.5], [1.55, 10.9], [1.45, -6.9]], di(x, z, i) { if (i % 2) tumpuk(x, 0, z, 0.86); else tongBunga(x, 0, z, 0.8); teduh(x, z, 0.5, 0.34); } },
      meja(x, y, z) { tabung(0.34, 0.34, 0.05, M.kayu, x, y + 0.02, z, { seg: 18, thick: 0.4 }); for (const [dx, dz, h] of [[-0.17, 0.02, 0.2], [0.13, -0.08, 0.28], [0.08, 0.16, 0.14]]) { toples(x + dx, y + 0.04, z + dz, h); gerumbul(x + dx, y + h, z + dz, 0.13, 0.17, 4, 0.22); } ilalang(x + 0.13, y + 0.26, z - 0.1, 0.62, -0.15); },
      depan(x, z, i, kotakan) { if (i % 3 === 2) { gerumbul(x, 0, z, 0.75, 0.3, 8, 0.32); for (let k = 0; k < 3; k++) ilalang(x - 0.4 + k * 0.4, 0.05, z - 0.05, 0.7, (1 - k) * 0.2); return; } peti(x - 0.32, 0, z, 0.8, i % 3 ? 0.5 : 0.32, 0.42, 0.05); gerumbul(x - 0.32, i % 3 ? 0.46 : 0.28, z, 0.42, 0.34, 9, 0.32); gerumbul(x + 0.42, 0, z + 0.05, 0.34, 0.26, 5, 0.3); },
      foto(x, z) { for (const s of [-1, 1]) kotak(0.1, 2.85, 0.1, M.kayu, x + s * 0.76, 1.3, z - 0.08, { rot: [0, 0, s * 0.42] }); kotak(2.05, 0.1, 0.1, M.kayuT, x, 0.95, z - 0.12); S.rangkai((k) => [x - 0.1 - k * 0.92, 2.42 - k * 1.55, z + 0.02], 30, 0.36, 0.17, 0.7); S.rangkai((k) => [x + 0.72 + k * 0.6, 0.85 - k * 0.75, z + 0.02], 13, 0.34, 0.13, 0.7); for (let i = 0; i < 4; i++) ilalang(x - 0.35 - i * 0.16, 1.85 - i * 0.24, z, 0.85, 0.35 + i * 0.22); tong(x + 1.55, 0, z + 0.15, 0.7); gerumbul(x + 1.55, 0.5, z + 0.2, 0.26, 0.28, 6, 0.28); },
      petak(x, z, u, i) { if (i % 3 === 0) { tongBunga(x, 0, z, 1.1 * u); gerumbul(x + 0.5 * u, 0, z + 0.3, 0.4 * u, 0.3 * u, 5, 0.3); } else { gerumbul(x, 0, z + 0.25, 0.8 * u, 0.42 * u, 8, 0.33, true); for (let k = 0; k < 4; k++) ilalang(x + (k - 1.5) * 0.3 * u, 0.05, z, 1.1 * u + 0.2, (1.5 - k) * 0.16); } },
      jembatan(p) { for (const s of [-1, 1]) for (const [k, n] of s < 0 ? [[0, 8], [0.5, 6]] : [[0.25, 6], [1, 8]]) { const [x, y, z] = p(s, k); gerumbul(x, y - 0.12, z, 0.24, 0.26, n, 0.26); ilalang(x + s * 0.08, y, z - 0.05, 0.5, -s * 0.3); } },
      paviliun(cy, vz) { S.rangkai((k) => { const a = -2.2 + k * 1.75; return [Math.sin(a) * 2.45, cy, vz + Math.cos(a) * 2.45]; }, 26, 0.32, 0.12, 0.6); },
    };
  },
  tropis(S) {
    const { M, r, tabung, teduh, tegak, gerumbul, kipas, EMAS } = S;
    const tiangKipas = (x, y, z, u = 1, bunga = true) => { kipas(x, y, z, 7, 1.15 * u, 1.25); if (bunga) { for (const [k, q] of [[0.1, 1.2], [0.62, 0.95], [-0.5, 1.02]]) tegak('helikonia', x - k * 0.2 * u, y + 0.02, z + 0.3, q * u, '#ffffff', k); } for (let i = 0; i < 4; i++) S.b(x + (i - 1.5) * 0.17 * u, y + 0.06 * u + r() * 0.12, z + 0.2, 0.32 * u); };
    const rendah = (x, y, z, w, u = 1) => { for (let i = 0; i < 6; i++) tegak('monstera', x + (r() * 2 - 1) * w * 0.7, y - 0.05, z + r() * 0.1, 0.55 * u, S.pilih(TEMA.tropis.daun), (2.5 - i) * 0.42, 0.8 + r() * 0.3); for (let i = 0; i < 4; i++) S.b(x + (i - 1.5) * w * 0.5, y + 0.14 + r() * 0.14, z + 0.16, 0.34 * u); };
    const jambangan = (x, y, z, u) => { tabung(0.24 * u, 0.15 * u, 0.5 * u, M.gelap, x, y + 0.25 * u, z, { seg: 16 }); tabung(0.25 * u, 0.25 * u, 0.04 * u, EMAS, x, y + 0.48 * u, z, { seg: 16, outline: false }); tiangKipas(x, y + 0.42 * u, z, u); };
    return {
      latar(y, nama) { S.taruh(S.mk(new THREE.CylinderGeometry(2.16, 2.16, 0.1, 48), EMAS), 0, y + 2.45, -9.66, [PI / 2, 0, 0]); S.taruh(S.mk(new THREE.CylinderGeometry(2.05, 2.05, 0.12, 48), S.cat('#1d544e')), 0, y + 2.45, -9.62, [PI / 2, 0, 0]); nama(y + 2.75, -9.46);
        for (let i = 0; i < 17; i++) { const a = PI * (-0.12 + 1.24 * i / 16); tegak(i % 2 ? 'palem' : 'monstera', Math.cos(a) * 1.78, y + 2.45 + Math.sin(a) * 1.78, -9.38 + (i % 2 ? 0 : 0.05), i % 2 ? 1.5 : 1.05, S.pilih(TEMA.tropis.daun), a - PI / 2, 0.8 + r() * 0.3); }
        for (const [a, n] of [[PI * 1.1, 14], [-PI * 0.1, 14], [PI * 0.5, 9], [PI * 0.8, 5], [PI * 0.2, 5]]) for (let i = 0; i < n; i++) S.b(Math.cos(a) * 1.95 + (r() - 0.5) * 0.9, y + 2.45 + Math.sin(a) * 1.95 + (r() - 0.5) * 0.6, -9.2, 0.42); },
      bulan(cx, cy, z, R, m) { for (let i = 0; i < 13; i++) { const a = PI * (-0.1 + 1.2 * i / 12); tegak(i % 2 ? 'palem' : 'monstera', cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92, z - Math.sin(a) * m, i % 2 ? 0.74 : 0.56, S.pilih(TEMA.tropis.daun), a - PI / 2, 0.85 + r() * 0.3); } for (const a of [PI * 1.08, -PI * 0.08, PI * 0.5]) for (let i = 0; i < 4; i++) S.b(cx + Math.cos(a) * R + (r() - 0.5) * 0.4, cy + Math.sin(a) * R + (r() - 0.5) * 0.24, z + 0.1 - Math.sin(a) * m, 0.27); },
      sisi(x, y, z, s, u) { jambangan(x, y, z, u * 1.25); }, kaki(x, y, z, s, u) { rendah(x, y, z, 0.5 * u, u); },
      lorong: { gedung: [[-1.65, 5.2, 1], [1.65, 5.2, 1], [-1.6, 3.2], [1.6, 3.2], [-1.6, 1.2], [1.6, 1.2], [-1.6, -0.8], [1.6, -0.8], [-1.65, -3.0, 1], [1.65, -3.0, 1]], taman: [[-1.5, 10.5, 1], [1.55, 10.6, 1], [-1.35, -6.9], [1.35, -6.9]], di(x, z, i, tinggi) { if (tinggi) jambangan(x, 0, z, 0.95); else rendah(x, 0.05, z, 0.32, 0.8); teduh(x, z, 0.5, 0.34); } },
      meja(x, y, z) { tabung(0.07, 0.11, 0.34, M.gelap, x, y + 0.17, z, { seg: 12 }); kipas(x, y + 0.3, z, 5, 0.66, 1.1, ['monstera', 'palem']); tegak('helikonia', x, y + 0.3, z + 0.1, 0.62, '#ffffff', 0.1); for (let i = 0; i < 3; i++) S.b(x + (i - 1) * 0.16, y + 0.32, z + 0.14, 0.24); },
      depan(x, z, i, kotakan) { const y = kotakan ? 0.34 : 0; if (i % 2) { kipas(x, y, z, 7, 0.95, 1.2); for (let k = 0; k < 4; k++) S.b(x + (k - 1.5) * 0.2, y + 0.12, z + 0.14, 0.34); } else rendah(x, y, z, 0.7, 1.05); },
      foto(x, z) { S.taruh(S.mk(new THREE.TorusGeometry(1.28, 0.05, 8, 40, PI * 1.36), S.EMAS), x, 1.2, z - 0.08, [0, 0, -PI * 0.18]); for (let i = 0; i < 12; i++) { const a = PI * (0.42 + 0.76 * i / 11); tegak(i % 2 ? 'palem' : 'monstera', x + Math.cos(a) * 1.18, 1.2 + Math.sin(a) * 1.18, z, i % 2 ? 0.95 : 0.7, S.pilih(TEMA.tropis.daun), a - PI / 2, 0.85 + r() * 0.3); } for (let i = 0; i < 11; i++) { const a = PI * (0.5 + 0.62 * i / 10); S.b(x + Math.cos(a) * 1.22, 1.2 + Math.sin(a) * 1.22, z + 0.14, 0.38); } tiangKipas(x + 1.15, 0, z + 0.05, 0.95); rendah(x - 1.1, 0, z + 0.08, 0.35); },
      petak(x, z, u, i) { if (i % 2) { kipas(x, 0, z, 9, 1.5 * u + 0.2, 1.3, ['palem']); gerumbul(x, 0, z + 0.25, 0.6 * u, 0.3 * u, 6, 0.36, true); } else { rendah(x, 0, z + 0.1, 0.7 * u, 1.3); tegak('helikonia', x, 0.1, z, 1.2 * u + 0.2, '#ffffff', 0.12); tegak('helikonia', x + 0.3 * u, 0.1, z, u + 0.1, '#ffffff', -0.26); teduh(x, z + 0.2, u, 0.5 * u); } },
      jembatan(p) { for (const s of [-1, 1]) for (const k of [0, 1]) { const [x, , z] = p(s, k); tiangKipas(x + s * 0.28, 0.08, z, 0.72); } },
      paviliun(cy, vz) { for (const a of [-2.36, -1.57, 1.57, 2.36]) kipas(Math.sin(a) * 1.95, 0.42, vz + Math.cos(a) * 1.95, 5, 1.0, 1.0); },
    };
  },
  wisteria(S) {
    const { M, r, tabung, kotak, juntai, gerumbul, pohonJuntai, cat, EMAS } = S;
    return {
      latar(y, nama) { kotak(3.5, 4.3, 0.1, cat('#1d544e'), 0, y + 2.15, -9.66); for (const x of [-3.75, -1.85, 1.85, 3.75]) { kotak(0.14, 4.7, 0.14, M.gading, x, y + 2.35, -9.45); } kotak(8.0, 0.16, 0.2, M.gading, 0, y + 4.7, -9.45); for (let i = 0; i < 13; i++) kotak(0.1, 0.12, 0.9, M.gading, -3.75 + i * 0.625, y + 4.84, -9.25, { outline: false }); nama(y + 2.7, -9.42);
        for (let i = 0; i < 60; i++) { const k = i / 59 * 2 - 1; S.d(k * 4, y + 4.8 + (r() - 0.5) * 0.3, -9.0, 0.5); } for (let lapis = 0; lapis < 3; lapis++) for (let i = 0; i < 24; i++) { const k = (i + lapis * 0.33) / 23.8 * 2 - 1, a = Math.abs(k), p = 0.25 + a ** 2 * 2.6; if (lapis && r() > 0.4 + a) continue; juntai(k * 3.95, y + 4.72 - p * lapis * 0.42, -8.95 + lapis * 0.05, 0.8 + a * 0.45); } for (let i = 0; i < 14; i++) S.b((r() * 2 - 1) * 3.9, y + 4.8 + r() * 0.2, -8.85, 0.36); },
      bulan(cx, cy, z, R, m) { S.busur(cx, cy, z, R, PI * 0.08, PI * 0.92, 24, 0.28, 0.08, 0.35, m); for (let i = 0; i < 15; i++) { const a = PI * (0.04 + 0.92 * i / 14), p = 0.36 + Math.abs(Math.cos(a)) * 0.34; juntai(cx + Math.cos(a) * R, cy + Math.sin(a) * R + 0.04, z + 0.12 - Math.sin(a) * m, p); } },
      sisi(x, y, z, s, u) { tabung(0.13 * u, 0.2 * u, 0.12 * u, EMAS, x, y + 0.06 * u, z, { seg: 14 }); tabung(0.035 * u, 0.05 * u, 1.3 * u, EMAS, x, y + 0.7 * u, z, { seg: 8 }); for (let i = 0; i < 12; i++) S.d(x + (r() - 0.5) * 0.8 * u, y + (1.4 + r() * 0.16) * u, z, 0.42 * u); for (let i = 0; i < 8; i++) { const k = i / 7 * 2 - 1; juntai(x + k * 0.46 * u, y + (1.45 - k * k * 0.1) * u, z + 0.12, 0.62 * u); } for (let i = 0; i < 5; i++) S.b(x + (i - 2) * 0.16 * u, y + 1.5 * u, z + 0.12, 0.28 * u); },
      kaki(x, y, z, s, u) { for (let i = 0; i < 4; i++) tabung(0.05, 0.05, 0.2 + i % 2 * 0.14, M.gading, x + (i - 1.5) * 0.3 * u, y + 0.1 + i % 2 * 0.07, z + (i % 2) * 0.1, { outline: false, seg: 9 }); gerumbul(x, y, z + 0.12, 0.5 * u, 0.18 * u, 6, 0.24 * u, true); },
      lorong: { gedung: [[-1.7, 4.8], [1.7, 4.8], [-1.7, 1.0], [1.7, 1.0], [-1.7, -2.8], [1.7, -2.8]], taman: [[-1.55, 10.4], [1.6, 10.7], [-1.45, -6.9], [1.45, -6.9]], di(x, z) { pohonJuntai(x, z, 1.75, 0.5); S.tabur(x, z + 0.1, 0.55, 0.4, 5, 0.035, ['#c9b2f2', '#e3b4e8']); } },
      meja(x, y, z) { tabung(0.13, 0.16, 0.04, EMAS, x, y + 0.02, z, { seg: 14 }); tabung(0.02, 0.028, 0.86, EMAS, x, y + 0.45, z, { outline: false }); for (let i = 0; i < 6; i++) S.d(x + (r() - 0.5) * 0.44, y + 0.9 + r() * 0.1, z, 0.32); for (let i = 0; i < 6; i++) { const k = i / 5 * 2 - 1; juntai(x + k * 0.3, y + 0.94 - k * k * 0.06, z + 0.1, 0.4); } for (let i = 0; i < 3; i++) S.b(x + (i - 1) * 0.15, y + 0.96, z + 0.1, 0.2); },
      depan(x, z, i, kotakan) { const y = kotakan ? 0.42 : 0.5; for (let k = 0; k < 9; k++) S.d(x + (k / 8 * 2 - 1) * 0.85, y + r() * 0.12, z, 0.4); for (let k = 0; k < 7; k++) juntai(x + (k / 6 * 2 - 1) * 0.85, y + 0.06, z + 0.26, 0.42 + (k + i) % 3 * 0.08); for (let k = 0; k < 4; k++) S.b(x + (r() * 2 - 1) * 0.8, y + 0.12 + r() * 0.1, z + 0.1, 0.26); },
      foto(x, z) { for (const s of [-1, 1]) kotak(0.1, 2.5, 0.1, M.gading, x + s * 1.4, 1.25, z - 0.05); kotak(3.05, 0.1, 0.12, M.gading, x, 2.5, z - 0.05); for (let i = 0; i < 24; i++) S.d(x + (i / 23 * 2 - 1) * 1.5, 2.55 + (r() - 0.5) * 0.18, z + 0.04, 0.42); for (let l = 0; l < 2; l++) for (let i = 0; i < 17; i++) { const k = (i + l * 0.5) / 16.5 * 2 - 1, a = Math.abs(k); if (l && a < 0.5) continue; juntai(x + k * 1.45, 2.5 - l * 0.42, z + 0.14 + l * 0.05, 0.46 + a * a * 0.5); } for (let i = 0; i < 8; i++) S.b(x + (r() * 2 - 1) * 1.4, 2.6, z + 0.15, 0.28); gerumbul(x - 1.4, 0, z + 0.15, 0.28, 0.24, 6, 0.26); gerumbul(x + 1.4, 0, z + 0.15, 0.28, 0.24, 6, 0.26); },
      petak(x, z, u, i) { if (i % 2) pohonJuntai(x, z + 0.1, 1.5 + u * 0.7, 0.85 * u); gerumbul(x, 0, z + 0.3, 0.8 * u, (i % 2 ? 0.26 : 0.5) * u, i % 2 ? 6 : 11, 0.3, true); if (!(i % 2)) S.tajuk(x, 0.3, z, 0.9 * u, 0.4 * u, 0.3, 8, TEMA.wisteria.daun, 0.6); },
      jembatan(p) { for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const [x, y, z] = p(s, i / 14); S.d(x + s * 0.05, y - 0.02, z, 0.26); juntai(x + s * 0.12, y, z + 0.05, 0.3 + (i % 3) * 0.07); } },
      paviliun(cy, vz) { for (let i = 0; i < 34; i++) { const a = -2.5 + i / 33 * 5, d = Math.min(1, Math.abs(a) / 1.1); if (Math.abs(a) < 0.62 && i % 2) continue; S.d(Math.sin(a) * 2.5, cy + 0.02, vz + Math.cos(a) * 2.5, 0.32); juntai(Math.sin(a) * 2.56, cy, vz + Math.cos(a) * 2.56 + 0.05, 0.3 + d * d * 0.55); } },
    };
  },
  merah(S) {
    const { M, r, tabung, kotak, bola, lilin, tabur, gerumbul, teduh, cat, EMAS } = S;
    const tiangBola = (x, y, z, h, R, n) => { tabung(0.15, 0.2, 0.07, EMAS, x, y + 0.035, z, { seg: 14 }); tabung(0.028, 0.04, h, EMAS, x, y + h / 2, z, { seg: 8 }); tabung(0.1, 0.05, 0.08, EMAS, x, y + h, z, { seg: 10, outline: false }); bola(x, y + h + R * 0.85, z, R, n, R * 0.95); };
    const lilinan = (x, y, z, u = 1) => { for (const [dx, dz, h] of [[-0.16, 0.02, 0.34], [0.02, -0.12, 0.5], [0.15, 0.06, 0.24], [-0.02, 0.18, 0.16]]) { tabung(0.075 * u, 0.075 * u, 0.02, EMAS, x + dx * u, y + 0.01, z + dz * u, { outline: false, seg: 10 }); lilin(x + dx * u, y + 0.02, z + dz * u, h * u, 0.05 * u); } };
    // garis hati, puncak di atas
    const hati = (a) => [0.0625 * 16 * Math.sin(a) ** 3, 0.0625 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
    return {
      latar(y, nama) { kotak(6.3, 4.9, 0.1, EMAS, 0, y + 2.45, -9.7); kotak(6.1, 4.7, 0.12, cat('#4a1524'), 0, y + 2.45, -9.66); nama(y + 2.75, -9.42);
        for (let i = 0; i < 17; i++) for (let j = 0; j < 13; j++) { const x = (i - 8) * 0.37 + (j % 2) * 0.12, yy = j * 0.38 + 0.12, e = Math.hypot(x / 1.75, (yy - 2.3) / 1.45); if (e < 1) continue; if (e > 1.9 || r() < 0.55 + e * 0.35) S.b(x + (r() - 0.5) * 0.1, y + yy, -9.44 + r() * 0.1, 0.44); else S.d(x, y + yy, -9.46, 0.42); } },
      bulan(cx, cy, z, R, m) { for (const [q, n, u] of [[1.16, 34, 0.27], [1.0, 30, 0.3]]) S.busur(cx, cy, z, R * q, 0, PI * 2, n, u, 0.03, 0.95, m); },
      sisi(x, y, z, s, u) { tiangBola(x, y, z, 1.0 * u, 0.4 * u, 22); lilinan(x + s * 0.42 * u, y, z + 0.25, u); },
      kaki(x, y, z, s, u) { bola(x, y + 0.24 * u, z, 0.28 * u, 14, 0.26 * u); teduh(x, z, 0.4, 0.26); lilinan(x + s * 0.5 * u, y, z + 0.06, 0.9 * u); },
      lorong: { gedung: [[-1.6, 5.4, 1], [1.6, 5.4, 1], [-1.6, 3.4], [1.6, 3.4], [-1.6, 1.4, 1], [1.6, 1.4, 1], [-1.6, -0.6], [1.6, -0.6], [-1.6, -2.6, 1], [1.6, -2.6, 1]], taman: [[-1.45, 10.4, 1], [1.55, 10.6, 1], [-1.35, -6.9, 1], [1.35, -6.9, 1]], di(x, z, i, tinggi) { if (tinggi) tiangBola(x, 0, z, 0.82, 0.3, 17); else lilinan(x, 0, z, 1); teduh(x, z, 0.4, 0.28); }, tabur(gedung) { for (const s of [-1, 1]) tabur(s * 0.82, gedung ? 1.6 : 9.6, 0.2, gedung ? 5.4 : 1.2, gedung ? 54 : 14, gedung ? 0.036 : 0.05); if (!gedung) for (const s of [-1, 1]) tabur(s * 0.62, -7.6, 0.18, 0.7, 8, 0.05); } },
      meja(x, y, z) { tiangBola(x, y, z, 0.42, 0.26, 15); for (const [dx, dz] of [[-0.32, 0.12], [0.32, 0.14], [0.04, 0.34]]) lilin(x + dx, y, z + dz, 0.13, 0.04); },
      depan(x, z, i, kotakan) { if (i % 2) { tabung(0.27, 0.2, 0.42, M.gading, x, 0.21, z, { seg: 16 }); tabung(0.28, 0.28, 0.05, EMAS, x, 0.4, z, { seg: 16, outline: false }); bola(x, 0.74, z, 0.4, 24, 0.33); } else gerumbul(x, 0, z, 0.78, 0.34, 13, 0.32, true); },
      foto(x, z) { S.rangkai((k) => { const [a, b] = hati(k * PI * 2); return [x + a * 1.32, 1.5 + b * 1.2, z]; }, 74, 0.33, 0.06, 0.92); for (const s of [-1, 1]) { tabung(0.04, 0.05, 0.9, EMAS, x + s * 0.72, 0.45, z - 0.06); lilinan(x + s * 1.35, 0, z + 0.1, 0.95); } tabur(x, z + 0.75, 1.1, 0.3, 12, 0.05); },
      petak(x, z, u, i) { for (let k = 0; k < (i % 2 ? 1 : 3); k++) bola(x + [0, -0.62, 0.62][k] * u, 0.3 * u + (k ? 0 : 0.14) * u, z + (k ? 0.24 : 0), (k ? 0.42 : 0.6) * u, k ? 14 : 24, 0.32); teduh(x, z + 0.2, u, 0.6 * u); if (i % 2) gerumbul(x, 0, z + 0.4, 0.85 * u, 0.22 * u, 8, 0.28); },
      jembatan(p) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const [x, y, z] = p(s, i / 3); bola(x, y + 0.13, z, 0.13, 9, 0.16); } for (let i = 0; i < 16; i++) { const k = i / 15, [, y, z] = p(1, k), s = i % 2 ? 1 : -1; S.rebah(s * (0.45 + r() * 0.14), y - 0.52, z, 0.3, S.pilih(['#d8283c', '#b91c33', '#ef5a64'])); } },
      paviliun(cy, vz) { for (const k of [1.5, 2.5, 5.5, 6.5]) { const a = k * PI / 4; S.rangkai((q) => [Math.sin(a) * 1.72 + Math.sin(q * 15) * 0.08, 0.55 + q * 2.3, vz + Math.cos(a) * 1.72 + 0.1], 13, 0.22, 0.03, 0.9); } },
    };
  },
  padang(S) {
    const { M, r, tabung, ladang, tegak, teduh, cat, taruh, mk, EMAS, tajuk } = S, D = TEMA.padang.daun;
    const tepi = (k) => 0.75 + k * k * 0.5;
    return {
      latar(y, nama) { const w = 3.6, h = 5; for (const [q, m, z] of [[1, EMAS, -9.66], [0.95, cat('#1d544e'), -9.62]]) { const s = new THREE.Shape(), a = w * q / 2, t = h - w / 2; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, t); s.absarc(0, t, a, 0, PI); s.lineTo(-a, 0); taruh(mk(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }), m), 0, y, z); } nama(y + 2.8, -9.42);
        for (let i = 0; i < 150; i++) { const x = (r() * 2 - 1) * 4.0, a = Math.abs(x) / 4, t = 0.25 + 3.1 * a ** 1.7, yy = r() * t; S.d(x, y + yy, -9.36, 0.42, 0.7 + yy / t * 0.4); if (i % 2) S.b(x, y + yy * 1.02, -9.2, 0.32); if (i % 3 === 0) { const j = S.pilih(['lavender', 'tulipM', 'tulipK', 'lavender']); tegak(j, x, y + t - 0.35, -9.26, 0.75, '#ffffff', (r() - 0.5) * 0.24); } } },
      bulan(cx, cy, z, R, m) { for (let i = 0; i < 34; i++) { const k = i / 33 * 2 - 1, x = cx + k * 1.5, t = Math.abs(k) ** 1.6 * 1.35; for (let q = 0; q < 1 + t * 2; q++) S.d(x, cy - R * 1.0 + r() * (t + 0.15), z, 0.3); tegak(S.pilih(['lavender', 'tulipM', 'tulipK', 'lavender']), x, cy - R * 1.1 + t * 0.85, z + 0.08, 0.55, '#ffffff', -k * 0.16); if (i % 2) S.b(x, cy - R * 0.95 + r() * t, z + 0.14, 0.22); } },
      sisi(x, y, z, s, u) { ladang(x, z, 0.62 * u, 0.24, 22, (k) => 1.25 + s * k * 0.55, y, u); }, kaki(x, y, z, s, u) { ladang(x, z, 0.62 * u, 0.14, 13, (k) => 0.75 + s * k * 0.25, y, u); },
      lorong: { gedung: [[-1.75, 4.9, 1.05], [1.75, 3.9, 1.3], [-1.75, 1.2, 1.3], [1.75, 0.2, 0.9], [-1.75, -2.4, 0.9], [1.75, -2.7, 0.8]], taman: [[-1.6, 10.5, 0.7], [1.65, 10.7, 0.5], [-1.5, -6.9, 0.4], [1.5, -6.9, 0.4]], di(x, z, i, p) { ladang(x, z, 0.3, p, Math.round(p * 19), () => 0.92, 0, 1); teduh(x, z, 0.4, p); } },
      meja(x, y, z) { for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, c = Math.cos(a) * 0.36, e = Math.sin(a) * 0.36; S.d(x + c, y + 0.05, z + e, 0.2); if (i % 2) S.b(x + c, y + 0.08, z + e + 0.05, 0.17); } tabung(0.1, 0.08, 0.16, M.gading, x, y + 0.08, z, { seg: 12 }); for (let i = 0; i < 5; i++) tegak(['tulipM', 'lavender', 'tulipK', 'lavender', 'tulipM'][i], x + (i - 2) * 0.05, y + 0.12, z + 0.02 * i, 0.5, '#ffffff', (2 - i) * 0.24); },
      depan(x, z, i) { ladang(x, z, 0.98, 0.26, 24, (k) => 1 + 0.35 * Math.sin((x + k) * 1.4)); },
      foto(x, z) { taruh(mk(new THREE.TorusGeometry(1.3, 0.045, 8, 34, PI), M.kayu), x, 1.15, z - 0.06); for (const s of [-1, 1]) tabung(0.045, 0.055, 1.15, M.kayu, x + s * 1.3, 0.57, z - 0.06); for (let i = 0; i < 60; i++) { const k = i / 59 * 2 - 1, a = Math.abs(k), t = k < 0 ? a ** 1.5 * 1.7 : a ** 1.8 * 1.0, xx = x + k * 1.65, yy = r() * t; S.d(xx, 0.1 + yy, z, 0.36); if (i % 2) S.b(xx, 0.15 + yy, z + 0.12, 0.28); if (a > 0.3) tegak(S.pilih(['lavender', 'tulipM', 'tulipK']), xx, t * 0.72, z + 0.06, 0.62, '#ffffff', -k * 0.14); } },
      petak(x, z, u, i) { // satu petak satu jenis, supaya terbaca sebagai barisan
        const j = ['tulipM', 'lavender', 'tulipK'][i % 3]; teduh(x, z + 0.2, 1.1 * u, 0.6 * u); for (let b = 0; b < 3; b++) for (let k = 0; k < 6; k++) tegak(j, x + (k - 2.5 + (b % 2) * 0.5) * 0.3 * u, 0, z - 0.25 + b * 0.32, 0.78, '#ffffff', (r() - 0.5) * 0.16); tajuk(x, 0.1, z + 0.45, 0.9 * u, 0.1, 0.1, 7, D, 0.36); for (let k = 0; k < 4; k++) S.b(x + (r() * 2 - 1) * 0.8 * u, 0.16, z + 0.55, 0.24); },
      jembatan(p) { for (const s of [-1, 1]) for (const k of [0, 1]) { const [x, , z] = p(s, k); ladang(x + s * 0.42, z, 0.3, 0.3, 10, () => 0.9, 0.06); } },
      paviliun(cy, vz) { for (let i = 0; i < 34; i++) { const a = 0.75 + i / 33 * (PI * 2 - 1.5), x = Math.sin(a) * 2.1, z = vz + Math.cos(a) * 2.0; if (z < vz - 1.4) continue; tegak(S.pilih(['lavender', 'tulipM', 'tulipK', 'rumput']), x, 0.12, z, 0.6, '#ffffff', (r() - 0.5) * 0.2); if (i % 2) S.b(x, 0.24, z + 0.1, 0.22); } },
    };
  },
  pastel(S) {
    const { M, r, tabung, simpai, gerumbul, teduh, cat, taruh, mk, EMAS, kotak } = S;
    const cakram = (x, y, z, R, m) => { taruh(mk(new THREE.CylinderGeometry(R + 0.07, R + 0.07, 0.08, 46), EMAS), x, y, z - 0.03, [PI / 2, 0, 0]); taruh(mk(new THREE.CylinderGeometry(R, R, 0.1, 46), m), x, y, z, [PI / 2, 0, 0]); };
    const jambang = (x, y, z, u, n = 10) => { tabung(0.2 * u, 0.12 * u, 0.3 * u, M.gading, x, y + 0.15 * u, z, { seg: 16 }); gerumbul(x, y + 0.26 * u, z, 0.36 * u, 0.36 * u, n, 0.32 * u); };
    return {
      latar(y, nama) { cakram(-2.35, y + 1.75, -9.72, 1.5, cat('#f0cfc6')); cakram(2.45, y + 1.45, -9.72, 1.25, cat('#f6e3cd')); cakram(0, y + 2.65, -9.6, 2.05, cat('#1d544e')); nama(y + 2.85, -9.42);
        S.busur(0, y + 2.65, -9.36, 2.05, PI * 0.3, PI * 1.24, 46, 0.46, 0.22, 0.75); S.busur(0, y + 2.65, -9.36, 2.05, -PI * 0.42, -PI * 0.12, 13, 0.4, 0.12, 0.7); S.busur(-2.35, y + 1.75, -9.4, 1.5, PI * 0.75, PI * 1.35, 18, 0.38, 0.14, 0.65); S.busur(2.45, y + 1.45, -9.4, 1.25, -PI * 0.4, PI * 0.28, 20, 0.4, 0.15, 0.7); },
      bulan(cx, cy, z, R, m) { S.busur(cx, cy, z, R, PI * 0.3, PI * 1.25, 30, 0.33, 0.12, 0.8, m); S.busur(cx, cy, z, R, -PI * 0.36, -PI * 0.12, 7, 0.28, 0.06, 0.7, m); },
      sisi(x, y, z, s, u) { if (s < 0) { tabung(0.3 * u, 0.3 * u, 0.6 * u, M.gading, x, y + 0.3 * u, z, { seg: 20 }); jambang(x, y + 0.6 * u, z, 1.1 * u, 13); tabung(0.24 * u, 0.24 * u, 0.3 * u, cat('#f0cfc6'), x + 0.5 * u, y + 0.15 * u, z + 0.2, { seg: 18 }); gerumbul(x + 0.5 * u, y + 0.28 * u, z + 0.2, 0.24 * u, 0.22 * u, 5, 0.27 * u); } else { tabung(0.28 * u, 0.28 * u, 0.32 * u, cat('#f0cfc6'), x, y + 0.16 * u, z, { seg: 20 }); jambang(x, y + 0.32 * u, z, 1.05 * u, 12); tabung(0.22 * u, 0.22 * u, 0.85 * u, M.gading, x + 0.46 * u, y + 0.42 * u, z - 0.15, { seg: 18 }); gerumbul(x + 0.46 * u, y + 0.84 * u, z - 0.15, 0.26 * u, 0.26 * u, 6, 0.28 * u); } },
      kaki(x, y, z, s, u) { S.rangkai((k) => [x - s * 0.7 * u + s * k * 1.4 * u, y + 0.08 + k * k * 0.34 * u, z + 0.05 - k * 0.1], 15, 0.32 * u, 0.09, 0.75); },
      lorong: { gedung: [[-1.7, 5.0, 1], [1.7, 5.0, 1], [-1.6, 2.9], [1.6, 2.9], [-1.7, 0.9, 1], [1.7, 0.9, 1], [-1.6, -1.1], [1.6, -1.1], [-1.7, -3.1, 1], [1.7, -3.1, 1]], taman: [[-1.6, 10.5, 1], [1.65, 10.7, 1], [-1.45, -6.9, 1], [1.45, -6.9, 1]], di(x, z, i, tinggi) { const s = Math.sign(x); if (tinggi) { tabung(0.2, 0.24, 0.08, M.gading, x, 0.04, z, { seg: 14 }); simpai(x, 0.08, z, 0.56, s < 0 ? PI * 0.6 : -PI * 0.5, s < 0 ? PI * 1.5 : PI * 0.4, 17, 0.25); } else jambang(x, 0, z, 0.72, 8); teduh(x, z, 0.46, 0.3); } },
      meja(x, y, z) { gerumbul(x, y + 0.02, z, 0.34, 0.26, 11, 0.28); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, t = Math.abs(Math.sin(a * 2.5)); S.d(x + Math.cos(a) * 0.95, y - 0.3 + t * 0.22, z + Math.sin(a) * 0.95, 0.2); if (i % 3 === 0) S.b(x + Math.cos(a) * 0.98, y - 0.27 + t * 0.22, z + Math.sin(a) * 0.98 + 0.03, 0.18); } },
      depan(x, z, i, kotakan) { const y = kotakan ? 0.32 : 0; if (i % 2) { gerumbul(x, y, z, 0.62, 0.62, 16, 0.38); } else { S.rangkai((k) => [x - 0.95 + k * 1.9, y + 0.3 - Math.sin(k * PI) * 0.18, z + 0.05], 15, 0.3, 0.07, 0.7); } },
      foto(x, z) { taruh(mk(new THREE.TorusGeometry(1.24, 0.045, 8, 46), EMAS), x, 1.32, z - 0.08); S.busur(x, 1.32, z, 1.24, PI * 0.28, PI * 1.3, 40, 0.38, 0.16, 0.8); S.busur(x, 1.32, z, 1.24, -PI * 0.4, -PI * 0.05, 11, 0.34, 0.1, 0.75); jambang(x + 1.45, 0, z + 0.1, 0.85, 9); },
      petak(x, z, u, i) { teduh(x, z + 0.2, u, 0.55 * u); for (const [dx, dz, q] of i % 2 ? [[-0.35, 0, 1], [0.45, 0.2, 0.7]] : [[0, 0, 0.85], [-0.6, 0.25, 0.55], [0.6, 0.25, 0.6]]) gerumbul(x + dx * u, 0, z + dz, 0.62 * u * q, 0.72 * u * q, Math.round(13 * q), 0.4); },
      jembatan(p) { for (const s of [-1, 1]) S.rangkai((k) => { const [x, y, z] = p(s, k); return [x + s * 0.05, y - 0.04 - Math.abs(Math.sin(k * PI * 3)) * 0.2, z]; }, 34, 0.2, 0.03, 0.6); },
      paviliun(cy, vz) { S.rangkai((k) => { const a = -2.36 + k * 4.72, q = (a / (PI / 4) + 80.5) % 1; return [Math.sin(a) * 2.5, cy - Math.sin(q * PI) * 0.3, vz + Math.cos(a) * 2.5]; }, 66, 0.24, 0.05, 0.6); },
    };
  },
};

export const adaTema = (k) => typeof k === 'string' && Object.hasOwn(TEMA, k);
export const temaBunga = (k) => (adaTema(k) ? TEMA[k] : null);
export const susunBunga = (B, k) => (adaTema(k) ? SUSUNAN[k](alatSusun(B, TEMA[k])) : null);
// penanda jalan: gambar satu per satu, kembalikan lingkaran penghalangnya
export function pasangLorong(P, tempat, lewati = () => false) {
  const { lorong } = P, bulat = [];
  lorong[tempat].forEach(([x, z, k], i) => { if (lewati(x, z)) return; lorong.di(x, z, i, k); const p = typeof k === 'number' && k !== 1 ? k : 0; for (let q = -p; q <= p + 0.01; q += 0.4) { bulat.push([x, z + q, 0.24]); if (!p) break; } });
  lorong.tabur?.(tempat === 'gedung'); return bulat;
}
