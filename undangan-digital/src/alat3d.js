// alat3d.js - alat bersama untuk semua venue: bahan, benda dasar, daun dan bunga, cahaya, dan lentera misi.
import * as THREE from 'three';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { mk as mkAsli, squircle, rbox, rng, deg } from './engine/core.js';
import * as L from './lukis.js';
import { WAKTU } from './suasana.js';

export const SUDUT = deg(44), JARAK = 32, TINGGI = 14;
export const TEMPAT = ['mempelai', 'acara', 'rundown', 'galeri', 'photobox', 'ucapan', 'hadiah'];

export function buatKamera() {
  const k = new THREE.PerspectiveCamera(2 * Math.atan(TINGGI / 2 / JARAK) * 180 / Math.PI, 1, 6, 90);
  k.position.set(0, Math.sin(SUDUT) * JARAK, Math.cos(SUDUT) * JARAK); k.lookAt(0, 0, 0); k.updateMatrixWorld();
  return k;
}

export const HIJAU = ['#3f8a63', '#4f9a66', '#347a5e', '#66a868'];
// gambar bunga dibuat hanya kalau dipakai
const GAMBAR = { daun1: () => L.rumpunDaun(3), daun2: () => L.rumpunDaun(9), tulipM: () => L.tulip(), tulipK: () => L.tulip('#f8c646', '#dd9420', '#ffe38f') };
const POLOS = new Set(['mawar', 'lili', 'hortensia']);
const DAUN = new Set(['daun1', 'daun2', 'rumput', 'palem', 'monstera', 'ekaliptus']);
/** warna: peta ganti warna bahan. suasana: satu isi WAKTU dari suasana.js. */
export function bengkel({ hemat = false, biji = 77, tema = null, warna: GANTI = {}, suasana = WAKTU[''] } = {}) {
  const T = new THREE.Group(), statis = new THREE.Group(); T.add(statis);
  const HADAP = buatKamera().quaternion.clone(), r = rng(biji);

  // ---- bahan dipakai ulang supaya bisa digabung
  const bahan = new Map();
  const cat = (c, o) => { c = GANTI[c] || c; const k = c + JSON.stringify(o || ''); if (!bahan.has(k)) bahan.set(k, new THREE.MeshLambertMaterial({ color: c, ...o })); return bahan.get(k); };
  const M = { gading: cat('#f3e9d2'), gadingT: cat('#d9ccae'), kayu: new THREE.MeshLambertMaterial({ map: L.texKayu() }), kayuT: new THREE.MeshLambertMaterial({ map: L.texKayu('#6b4630', '#50321f', '#80583b') }), atap: cat('#2b6d68', { flatShading: true }), gelap: cat('#17403f') };
  const mk = (g, m, o = {}) => mkAsli(g, m, { thick: 0.55, ink: '#14302c', ...o });
  const taruh = (m, x, y, z, rot, induk = statis) => { m.position.set(x, y, z); if (rot) m.rotation.set(...rot); induk.add(m); return m; };
  const kotak = (w, h, d, m, x, y, z, o = {}) => taruh(mk(rbox(w, h, d, o.r ?? 0.03, 2), m, o), x, y, z, o.rot, o.induk);
  const tabung = (a, b, h, m, x, y, z, o = {}) => taruh(mk(new THREE.CylinderGeometry(a, b, h, o.seg || 14), m, o), x, y, z, o.rot, o.induk);

  // ---- papan gambar kecil (daun, bunga) yang selalu menghadap kamera
  // dengan tema bunga, setiap bunga gading diganti campuran bunga tema itu
  const jenis = {}, rebahan = [];
  const tempel = (j, x, y, z, u, warna = '#fff', putar = 0, terang = 1) => {
    if (tema && warna === '#fff') { if (POLOS.has(j)) { const [j2, w, k = 1] = pilih(tema.bunga); j = j2; warna = pilih(w); u *= k; } else if (j === 'teratai') warna = tema.teratai; }
    (jenis[j] ||= []).push([x, y, z, u, warna, putar, terang]);
  };
  const rebah = (x, y, z, u, warna) => { rebahan.push([x, y, z, u, warna, r() * 6.28]); };
  const pilih = (a) => a[Math.floor(r() * a.length)];
  const jarang = hemat ? 0.6 : 1, N = (n) => Math.max(4, Math.round(n * jarang));
  const daftarBayang = [], teduh = (x, z, rx, rz) => { daftarBayang.push([x, z, rx, rz]); };
  // gerombol daun di dalam elipsoid; bawah lebih gelap
  function tajuk(cx, cy, cz, rx, ry, rz, n, warna, u = 1.1) {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, b = Math.acos(2 * r() - 1), q = Math.cbrt(r()), dx = Math.sin(b) * Math.cos(a) * q, dy = Math.cos(b) * q, dz = Math.sin(b) * Math.sin(a) * q;
      tempel(r() > 0.5 ? 'daun1' : 'daun2', cx + dx * rx, cy + dy * ry, cz + dz * rz, u * (0.75 + r() * 0.6), pilih(warna), r() * 6.28, 0.62 + 0.56 * (dy * 0.5 + 0.5) + r() * 0.14);
    }
  }
  // rumpun bunga setengah bola: daun di bawah, bunga gading di atas
  function rumpun(x, y, z, w, h, n, { bunga = ['mawar', 'lili'], u = 0.32, warna = tema ? tema.daun : HIJAU, alas = true } = {}) {
    if (alas) teduh(x, z + 0.1, w * 1.3, w * 0.7);
    for (let i = 0; i < n * 1.2; i++) { const a = r() * Math.PI, q = Math.sqrt(r()); tempel(r() > 0.5 ? 'daun1' : 'daun2', x + Math.cos(a) * w * q, y + Math.sin(a) * h * q * 0.95 + 0.08, z - 0.05 + r() * 0.08, 0.42 + r() * 0.22, pilih(warna), r() * 6.28, 0.7 + r() * 0.4); }
    for (let i = 0; i < n; i++) { const a = r() * Math.PI, q = Math.sqrt(r()), j = pilih(bunga); tempel(j, x + Math.cos(a) * w * q, y + Math.sin(a) * h * q + 0.08, z + 0.1 + r() * 0.12, u * (0.75 + r() * 0.5) * (j === 'lili' ? 1.3 : 1), '#fff', r() * 6.28, 0.94 + r() * 0.1); }
  }

  const lembar = (bentuk, mat, y) => { const g = new THREE.ShapeGeometry(bentuk, 40), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i), y, p.getY(i)); n.setXYZ(i, 0, 1, 0); } const id = g.index.array; for (let i = 0; i < id.length; i += 3) { const t = id[i]; id[i] = id[i + 2]; id[i + 2] = t; } const m = new THREE.Mesh(g, mat); m.receiveShadow = true; T.add(m); return m; };
  const oval = (a, b, cz = 0, gerigi = 0) => new THREE.Shape(Array.from({ length: 72 }, (_, i) => { const t = (i / 72) * 6.2832, q = 1 + gerigi * Math.sin(t * 7 + 1) * Math.cos(t * 3); return new THREE.Vector2(Math.cos(t) * a * q, cz + Math.sin(t) * b * q); }));

  // ---- pancaran cahaya
  const tCahaya = L.cahaya(), tGenang = L.genangan(), geoDatar = new THREE.PlaneGeometry(1, 1); geoDatar.rotateX(-Math.PI / 2);
  const pijar = (x, y, z, u, a = 0.9) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tCahaya, transparent: true, opacity: a * suasana.pendar, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.scale.setScalar(u); m.position.set(x, y, z); m.quaternion.copy(HADAP); m.renderOrder = 5; T.add(m); return m; };
  const genang = (x, z, rx, rz, a = 0.8, y = 0.05) => { const m = new THREE.Mesh(geoDatar, new THREE.MeshBasicMaterial({ map: tGenang, transparent: true, opacity: a * suasana.pendar, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.scale.set(rx * 2, 1, rz * 2); m.position.set(x, y, z); m.renderOrder = 2; T.add(m); return m; };
  const NYALA = new THREE.MeshBasicMaterial({ color: '#ffd98a' });
  function lampion(x, y, z, u) { taruh(mk(squircle(0.15 * u, 0.19 * u, 0.15 * u, 2.4, 16), NYALA, { cast: false }), x, y, z); tabung(0.07 * u, 0.09 * u, 0.05 * u, M.gelap, x, y + 0.2 * u, z, { outline: false }); tabung(0.09 * u, 0.07 * u, 0.05 * u, M.gelap, x, y - 0.2 * u, z, { outline: false }); }

  // ---- lentera misi: padam sampai tempatnya dibuka
  const lentera = {};
  function pasangLentera(POS) {
  for (const [id, [x, z, y0]] of Object.entries(POS)) {
    const s = x > 0 ? -1 : 1, g = new THREE.Group(); g.position.set(x, y0, z); statis.add(g);
    tabung(0.05, 0.065, 1.9, M.kayuT, 0, 0.95, 0, { induk: g }); tabung(0.14, 0.17, 0.12, M.gadingT, 0, 0.06, 0, { induk: g });
    taruh(mk(new THREE.TorusGeometry(0.22, 0.035, 7, 16, Math.PI), M.kayuT), s * 0.22, 1.88, 0, null, g); tabung(0.01, 0.01, 0.12, M.gelap, s * 0.44, 1.82, 0, { induk: g, outline: false });
    const m = new THREE.MeshBasicMaterial({ color: '#90aaa0' }), b = mk(squircle(0.24, 0.3, 0.24, 2.4, 22), m, { cast: false }); b.userData.jangan = true; taruh(b, s * 0.44, 1.46, 0, null, g);
    for (const q of [0.31, -0.31]) tabung(0.12, 0.14, 0.07, M.gelap, s * 0.44, 1.46 + q, 0, { induk: g, thick: 0.4 }); for (const q of [-0.14, 0, 0.14]) taruh(mk(new THREE.TorusGeometry(0.242 * (q ? 0.94 : 1), 0.009, 5, 28), M.gelap, { outline: false }), s * 0.44, 1.46 + q, 0, [Math.PI / 2, 0, 0], g);
    teduh(x, z, 0.4, 0.28); const lx = x + s * 0.44; lentera[id] = { x: lx, y: y0 + 1.46, z, bahan: m, badan: b, sinar: pijar(lx, y0 + 1.46, z + 0.2, 3.0, 0), kolam: genang(lx, z + 0.1, 2.1, 1.6, 0, y0 + 0.055), n: 0, k: 0 };
  }
  }
  const padam = new THREE.Color('#90aaa0'), nyalaW = new THREE.Color('#ffd27a');

  // ---- papan gambar jadi InstancedMesh, benda diam digabung per bahan
  const geoP = new THREE.PlaneGeometry(1, 1), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), qz = new THREE.Quaternion(), sumbu = new THREE.Vector3(0, 0, 1), c = new THREE.Color(), sejuk = new THREE.Color('#dfe8d6'), V = (x, y, z) => new THREE.Vector3(x, y, z);
  function selesai() {
  for (const [j, a] of Object.entries(jenis)) {
    const kali = new THREE.Color(...(DAUN.has(j) ? suasana.daun : suasana.kali));
    const m = new THREE.InstancedMesh(geoP, new THREE.MeshBasicMaterial({ map: (GAMBAR[j] || L[j])(), alphaTest: 0.45, side: THREE.DoubleSide }), a.length);
    a.forEach(([x, y, z, u, w, p, t], i) => { q.copy(HADAP).multiply(qz.setFromAxisAngle(sumbu, p)); mtx.compose(V(x, y, z), q, V(u, u, u)); m.setMatrixAt(i, mtx); c.set(w); if (w === '#fff') c.lerp(sejuk, 0.7); m.setColorAt(i, c.multiplyScalar(t).multiply(kali)); });
    m.frustumCulled = false; T.add(m);
  }
  { const m = new THREE.InstancedMesh(geoDatar, new THREE.MeshBasicMaterial({ map: L.bayang(), transparent: true, depthWrite: false }), daftarBayang.length); q.identity(); daftarBayang.forEach(([x, z, a, b], i) => { mtx.compose(V(x, 0.04, z), q, V(a * 2, 1, b * 2)); m.setMatrixAt(i, mtx); }); m.renderOrder = 1; m.frustumCulled = false; T.add(m); }
  if (rebahan.length) { const kaliR = new THREE.Color(...suasana.kali), m = new THREE.InstancedMesh(geoDatar, new THREE.MeshBasicMaterial({ map: L.helai(), alphaTest: 0.45 }), rebahan.length), atas = V(0, 1, 0); rebahan.forEach(([x, y, z, u, w, p], i) => { mtx.compose(V(x, y, z), q.setFromAxisAngle(atas, p), V(u, 1, u)); m.setMatrixAt(i, mtx); m.setColorAt(i, c.set(w).multiply(kaliR)); }); m.frustumCulled = false; T.add(m); }
  gabung(statis, T);
  }

  // ---- untaian lampu kecil: [[x, y, z], [x, y, z], lengkung turun]. Nyala dan padamnya diatur lewat terang(k)
  function untaian(daftar, awal = 1) {
    const kabel = [], b = []; for (const [p, q2, turun = 0.6] of daftar) {
      const j = Math.hypot(q2[0] - p[0], q2[1] - p[1], q2[2] - p[2]), n = Math.max(3, Math.round(j / 0.62)), di = (u) => V(p[0] + (q2[0] - p[0]) * u, p[1] + (q2[1] - p[1]) * u - turun * 4 * u * (1 - u), p[2] + (q2[2] - p[2]) * u);
      kabel.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => di(i / 8))), 14, 0.009, 4)); for (let i = 0; i < n; i++) b.push(di((i + 0.5) / n));
    }
    T.add(new THREE.Mesh(mergeGeometries(kabel), cat('#8a6a42'))); const bahan = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 8, 6), bahan, b.length), h = titik(b.length, 0.95, 0);
    b.forEach((p, i) => { mtx.makeTranslation(p.x, p.y - 0.06, p.z); m.setMatrixAt(i, mtx); h.geometry.attributes.position.setXYZ(i, p.x, p.y - 0.06, p.z + 0.05); }); m.frustumCulled = false; T.add(m);
    const terang = (k) => { bahan.color.set('#a99a78').lerp(nyalaW, k); h.material.opacity = 0.62 * k; h.visible = k > 0.01; }; terang(awal); return terang;
  }

  // ---- yang bergerak: kunang-kunang, lentera, dan lentera yang dilepas di akhir
  const titik = (n, u, a) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-50), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: tCahaya, size: u, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); p.frustumCulled = false; p.renderOrder = 6; T.add(p); return p; };
  function hidup({ nK = 0, z0 = 0.6 } = {}) {
  const kunang = titik(nK, 0.42, 0.95), kD = Array.from({ length: nK }, () => [(r() * 2 - 1) * 9.5, 0.5 + r() * 1.7, -9 + r() * 20, r() * 9]);
  const nF = 34, terbang = new THREE.InstancedMesh(squircle(0.2, 0.27, 0.2, 2.6, 14), new THREE.MeshBasicMaterial({ color: '#ffd58a', fog: false }), nF), halo = titik(nF, 2.1, 0.75); terbang.frustumCulled = false; terbang.visible = halo.visible = false; T.add(terbang);
  const fD = Array.from({ length: nF }, (_, i) => { const a = i * 2.4, d = 1.5 + 3.4 * Math.sqrt(i / nF); return [Math.cos(a) * d, Math.sin(a) * d * 1.1 + z0, 0.55 + r() * 0.5, r() * 2.6, r() * 6]; }); let mulaiF = -1;
  function gerak(t, dt, tenang, jam = t) {
    const p = kunang.geometry.attributes.position; kD.forEach(([x, y, z, f], i) => p.setXYZ(i, x + Math.sin(t * 0.35 + f) * 0.7, y + Math.sin(t * 0.8 + f * 2) * 0.25, z + Math.cos(t * 0.3 + f) * 0.6)); p.needsUpdate = true;
    for (const l of Object.values(lentera)) { l.k += (l.n - l.k) * (tenang ? 1 : Math.min(1, dt * 3)); l.bahan.color.copy(padam).lerp(nyalaW, l.k); l.sinar.material.opacity = l.k * 0.95; l.kolam.material.opacity = l.k * 0.9; const s = 1 + 0.18 * Math.sin(Math.PI * Math.min(1, l.k)) * (l.n && !tenang ? 1 : 0); l.badan.scale.setScalar(s); }
    if (terbang.visible) { if (mulaiF < 0) mulaiF = jam; const h = halo.geometry.attributes.position; fD.forEach(([x, z, v, tunda, f], i) => { const u = tenang ? 3 + f * 0.4 : Math.max(0, jam - mulaiF - tunda), y = 0.3 + u * v, ad = u > 0 && y < 13; mtx.compose(V(x + Math.sin(u * 0.6 + f) * 0.35, ad ? y : -50, z), q.identity(), V(1, 1, 1)); terbang.setMatrixAt(i, mtx); h.setXYZ(i, x + Math.sin(u * 0.6 + f) * 0.35, ad ? y : -50, z + 0.2); }); terbang.instanceMatrix.needsUpdate = h.needsUpdate = true; if (jam - mulaiF > (tenang ? 9 : 26)) terbang.visible = halo.visible = false; }
  }
  return { gerak, lepas() { mulaiF = -1; terbang.visible = halo.visible = true; } };
  }
  const nyalakan = (id, langsung) => { const l = lentera[id]; if (!l) return; l.n = 1; if (langsung) l.k = 1; };

  return { T, statis, HADAP, r, cat, M, mk, taruh, kotak, tabung, tempel, rebah, pilih, N, teduh, tajuk, rumpun, lembar, oval, tCahaya, pijar, genang, lampion, lentera, pasangLentera, selesai, hidup, nyalakan, titik, untaian, suasana, warnaBunga: tema ? [...new Set(tema.bunga.flatMap((b) => b[1]))].slice(0, 4) : ['#fff3da', '#f3c4b0', '#f0b43a'] };
}

// Gabungkan benda diam per bahan: ratusan benda jadi belasan perintah gambar.
function gabung(sumber, tujuan) {
  sumber.updateMatrixWorld(true);
  const kel = new Map(), sisa = [];
  sumber.traverse((o) => {
    if (!o.isMesh) return; if (o.userData.jangan || o.parent.userData.jangan) { if (o.userData.jangan) sisa.push(o); return; }
    const k = o.material.uuid + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0);
    if (!kel.has(k)) kel.set(k, { mat: o.material, cast: o.castShadow, rec: o.receiveShadow, order: o.renderOrder, geo: [] });
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && !(a === 'uv' && o.material.map)) g.deleteAttribute(a);
    if (o.material.map && !g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) { for (const a of Object.values(g.attributes)) { const s = a.itemSize, d = a.array; for (let i = 0; i < a.count; i += 3) for (let k2 = 0; k2 < s; k2++) { const x = d[i * s + k2]; d[i * s + k2] = d[(i + 2) * s + k2]; d[(i + 2) * s + k2] = x; } } }
    kel.get(k).geo.push(g);
  });
  for (const k of kel.values()) { const m = new THREE.Mesh(mergeGeometries(k.geo), k.mat); m.castShadow = k.cast; m.receiveShadow = k.rec; m.renderOrder = k.order; tujuan.add(m); k.geo.forEach((g) => g.dispose()); }
  for (const o of sisa) { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); o.matrixWorld.decompose(p, q, s); o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); tujuan.add(o); }
  tujuan.remove(sumber);
}
