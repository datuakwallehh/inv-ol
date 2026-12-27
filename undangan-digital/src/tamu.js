// tamu.js - tamu lain di venue. Tamu yang diam dipanggang jadi satu benda (3 perintah gambar untuk semua orang), anak yang berlari tetap punya sendi.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from './vendor/BufferGeometryUtils.js';
import { buildChar, POSES, EXPR } from './engine/chibi.js';
import { G, mk, clay, squircle, rbox, canvasTex, outlineMaterial } from './engine/core.js';
import { SUDUT } from './alat3d.js';

// warna yang ada di daftar ini digambar bermotif kawung
const BATIK = { sogan: '#e3bb78', biru: '#8fb7d9', merah: '#e59a86', hijau: '#a9cf9c', ungu: '#c9a9dc' }, MOTIF = new Set(Object.values(BATIK).map((w) => new THREE.Color(w).getHexString()));
const HITAM = '#241f26', COKLAT = '#3a2620', UBAN = '#cfccc4', KULIT = ['#e6b58d', '#d9a57c', '#c98f64', '#ecc19c'];
const pria = (kulit, baju, celana, o = {}) => ({ skin: KULIT[kulit], hair: { style: 'rapi', color: HITAM }, face: { eyeScale: 0.92 }, top: { color: baju, sleeves: 'long' }, bottom: { type: 'pants', color: celana }, shoes: '#2a211d', ...o });
const wanita = (kulit, baju, kain, o = {}) => ({ skin: KULIT[kulit], hair: { style: 'bun', color: COKLAT }, face: { blush: true }, top: { color: baju, sleeves: 'long' }, bottom: { type: 'dress', color: kain }, shoes: '#6b4630', ...o });
const ORANG = {
  bapak: () => pria(1, BATIK.sogan, '#2c2a30', { topi: { color: '#1c1b20' }, face: { mustache: '#3a3130', eyeScale: 0.9 } }),
  om: () => pria(2, BATIK.biru, '#2b3550'), kakek: () => pria(0, BATIK.merah, '#4a3d36', { hair: { style: 'rapi', color: UBAN }, face: { mustache: '#d8d4ca', glasses: true } }),
  pemuda: () => pria(0, BATIK.hijau, '#33413a', { hair: { style: 'messy', color: HITAM } }), mas: () => pria(1, '#f4ead6', '#5a4433', { hair: { style: 'ilham', color: COKLAT } }), jas: () => pria(3, '#39506b', '#2a3a50'),
  ibu: () => wanita(3, '#e58f86', BATIK.sogan), tante: () => wanita(1, '#e9b44c', BATIK.merah, { face: { blush: true, glasses: true } }), nenek: () => wanita(0, '#cfe0c4', BATIK.sogan, { hair: { style: 'bun', color: UBAN }, face: { blush: true, glasses: true } }),
  hijabA: () => wanita(0, '#f0b9a0', BATIK.merah, { hijab: '#b8465a' }), hijabB: () => wanita(3, '#a8d8c8', BATIK.hijau, { hijab: '#2f8a7c' }), hijabC: () => wanita(1, '#8d86c0', BATIK.ungu, { hijab: '#b9a4e0' }),
  gadis: () => wanita(3, '#f3b6c2', '#f7d3d8', { hair: { style: 'long', color: COKLAT }, top: { color: '#f3b6c2', sleeves: 'short' } }), penyanyi: () => wanita(3, '#d8a03a', '#8f2f45', { hair: { style: 'long', color: HITAM } }),
  pelayan: () => pria(1, '#fbf6ea', '#2b2b33', { topi: { color: '#fffaf0' } }), penjual: () => pria(2, '#e9b44c', '#3c4a44', { topi: { color: '#b5553a' }, face: { mustache: '#2f2724' } }),
  bocah: () => pria(0, '#e2674a', '#36526b', { hair: { style: 'messy', color: HITAM }, bottom: { type: 'shorts', color: '#36526b' }, top: { color: '#e2674a', sleeves: 'short' } }), adik: () => wanita(3, '#f0b43a', '#f0b43a', { top: { color: '#f0b43a', sleeves: 'short' } }),
};
// gaya tubuh: dasar pose dari mesin chibi, ditambah lengan dan kepala
const GAYA = {
  diam: { ...POSES.idle }, obrol: { ...POSES.talk }, duduk: { ...POSES.sit }, dudukObrol: { ...POSES.sit, armR: [0.5, 1.0], head: [0, 0.18, 0.05] }, dudukTawa: { ...POSES.sit, armL: [0.2, 0.9], armR: [0.2, 0.9], head: [-0.08, -0.16, -0.06] },
  selonjor: { ...POSES.sit, armL: [0.55, -0.35], armR: [0.55, -0.35], head: [-0.05, 0, 0.06], rootY: -0.3 }, bawa: { ...POSES.idle, armL: [-0.25, 1.0], armR: [-0.25, 1.0] }, minum: { ...POSES.idle, armR: [0.05, 1.35], head: [0, 0.1, 0] }, foto: { ...POSES.idle, armL: [-0.32, 1.5], armR: [-0.32, 1.5], head: [0.02, 0, 0] },
  salam: { ...POSES.sit, armR: [2.5, 0.25], head: [0, 0, 0.07] }, damai: { ...POSES.idle, armL: [2.45, 0.25], head: [0, 0, -0.08] }, nyanyi: { ...POSES.idle, armL: [0.95, 0.5], armR: [-0.2, 1.9], head: [-0.1, 0, 0.06] }, gitar: { ...POSES.idle, armL: [0.75, 0.75], armR: [-0.05, 0.85], head: [0.08, 0.12, 0] }, main: { ...POSES.idle, armL: [0.05, 1.1], armR: [0.05, 1.1], head: [0.1, 0, 0] },
};
const benda = (g, w, i, x, y, z, rot) => { const m = mk(g, clay(w), { thick: 0.7 }); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); i.add(m); return m; };
// barang yang dipegang ikut dipanggang bersama orangnya
const BAWA = {
  gelas(A) { benda(new THREE.CylinderGeometry(0.07, 0.055, 0.17, 10), '#f7d38a', A.arms[1].hand, 0, -0.14, 0.05, [1.3, 0, 0]); }, piring(A) { benda(new THREE.CylinderGeometry(0.24, 0.17, 0.045, 16), '#fffaf0', A.torsoG, 0, -0.06, 0.56); benda(squircle(0.11, 0.07, 0.1, 2.4, 14), '#f0c04a', A.torsoG, -0.05, 0, 0.56); benda(squircle(0.07, 0.05, 0.07, 2.4, 14), '#a4532c', A.torsoG, 0.09, 0, 0.58); },
  hp(A) { benda(rbox(0.3, 0.19, 0.03, 0.02), '#2a3040', A.torsoG, 0, 0.42, 0.72); }, mik(A) { benda(new THREE.CylinderGeometry(0.035, 0.028, 0.24, 8), '#2c2a30', A.torsoG, 0.14, 0.36, 0.52, [0.7, 0, 0]); benda(squircle(0.06, 0.06, 0.06, 2, 12), '#d9d9de', A.torsoG, 0.14, 0.47, 0.44); },
  gitar(A) { const g = new THREE.Group(); g.position.set(0.02, -0.08, 0.36); g.rotation.z = 0.32; A.torsoG.add(g); benda(squircle(0.25, 0.2, 0.07, 2.2, 22), '#c9803a', g, 0.16, 0, 0); benda(squircle(0.18, 0.15, 0.068, 2.2, 20), '#c9803a', g, -0.1, 0, 0); benda(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14), '#4a2c18', g, 0.06, 0, 0.075, [Math.PI / 2, 0, 0]); benda(rbox(0.62, 0.06, 0.05, 0.015), '#5a3a22', g, -0.52, 0, 0.03); benda(rbox(0.16, 0.1, 0.05, 0.02), '#5a3a22', g, -0.88, 0, 0.03); },
  sodet(A) { benda(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), '#8a6a48', A.arms[1].hand, 0, -0.18, 0.08, [1.2, 0, 0]); },
};

// ---- memanggang: semua bagian satu orang menjadi titik berwarna
const kawung = () => canvasTex(128, 128, (c) => { c.fillStyle = '#7e5442'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; for (const [x, y] of [[32, 32], [96, 96]]) for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * 21, y + Math.sin(a) * 21, 19, 10.5, a, 0, 7); c.fill(); } for (const [x, y] of [[96, 32], [32, 96]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } }, { repeat: [1, 1] });
const PUTIH = [0.75, 0.75], uT = { value: 0 }; let bersama = null; // titik tengah bulatan putih di kain: warna polos mengambil titik ini
const goyang = (s) => { s.uniforms.uT = uT; s.vertexShader = 'attribute vec2 ayun; uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT * 1.5 + ayun.x) * ayun.y; transformed.y += sin(uT * 3. + ayun.x) * ayun.y * .28;'); };
function bahan() {
  if (bersama) return bersama; const badan = new THREE.MeshLambertMaterial({ vertexColors: true, map: kawung() }), asal = outlineMaterial('#3a2218', 0.8);
  badan.onBeforeCompile = goyang;
  const garis = new THREE.ShaderMaterial({ uniforms: { ...asal.uniforms, uT }, fragmentShader: asal.fragmentShader, side: THREE.BackSide, vertexShader: 'attribute vec2 ayun; uniform float uT;\n' + asal.vertexShader.replace('void main(){', 'void main(){ vec3 p2 = position; p2.x += sin(uT * 1.5 + ayun.x) * ayun.y; p2.y += sin(uT * 3. + ayun.x) * ayun.y * .28;').replace('vec4(position, 1.0)', 'vec4(p2, 1.0)') });
  return (bersama = { badan, garis });
}
const W0 = new THREE.Color();
function siapkan(o, matriks, ayun) { // ayun: [fase, besar, tinggi mulai]
  let g = o.geometry.clone(); const p0 = g.attributes.position, n = p0.count, w = new Float32Array(n * 3), uv = new Float32Array(n * 2), ay = new Float32Array(n * 2); W0.copy(o.material.color); const batik = MOTIF.has(W0.getHexString());
  for (let i = 0; i < n; i++) { w.set([W0.r, W0.g, W0.b], i * 3); uv.set(batik ? [p0.getX(i) * 2.6, p0.getY(i) * 2.6 + p0.getZ(i)] : PUTIH, i * 2); }
  for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
  g.setAttribute('color', new THREE.BufferAttribute(w, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (!g.index) g = mergeVertices(g); g.applyMatrix4(matriks);
  const p = g.attributes.position, a2 = p.count === n ? ay : new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { a2[i * 2] = ayun[0]; a2[i * 2 + 1] = ayun[1] * Math.max(0, p.getY(i) - ayun[2]); } g.setAttribute('ayun', new THREE.BufferAttribute(a2, 2)); return g;
}
const orang = (nama, bawa) => { G.halus = 0.42; try { const A = buildChar({ ...ORANG[nama]() }); BAWA[bawa]?.(A); return A; } finally { G.halus = 1; } };
const wajahKe = (A, expr) => { A.setFace(EXPR[expr] || EXPR.neutral); A.drawIfNeeded(); };
const adaGaris = (o) => o.children.some((c) => c.material?.isShaderMaterial);

/** daftar: [nama, x, z, hadap, gaya, { y, u, muka, bawa, ayun, sandar, inti }]. inti: tetap ada di HP lambat. */
export function buatRombongan(alat, daftar, { hemat = false } = {}) {
  const { T, teduh } = alat, badan = [], garis = [], muka = [], lama = new THREE.Object3D(), miring = new THREE.Object3D(), M = bahan(), pakai = hemat ? daftar.filter((d) => d[5]?.inti) : daftar, SISI = Math.ceil(Math.sqrt(pakai.length)), KOTAK = 256;
  const c = document.createElement('canvas'); c.width = c.height = SISI * KOTAK; const x2 = c.getContext('2d'); lama.add(miring);
  pakai.forEach(([nama, x, z, hadap, gaya, o = {}], i) => {
    const A = orang(nama, o.bawa), duduk = /duduk|selonjor|salam/.test(gaya); A.apply(GAYA[gaya] || GAYA.diam, 0); wajahKe(A, o.muka || 'neutral'); A.root.rotation.y = hadap; miring.clear(); miring.add(A.root);
    lama.position.set(x, o.y || 0, z); lama.scale.setScalar(0.72 * (o.u || 1)); miring.rotation.x = -SUDUT * (o.sandar ?? (duduk ? 0.28 : 0.5)); if (duduk) { miring.position.y = 0.3; A.root.position.y = -0.3; } else miring.position.y = 0; lama.updateMatrixWorld(true);
    const ay = [i * 1.9, o.ayun ?? 0.02, (o.y || 0) + (duduk ? 0.5 : 0.25)];
    A.root.traverse((q) => { if (!q.isMesh || q.material.isShaderMaterial) return; if (q.material.map && q.material.transparent) { const g = siapkan(q, q.matrixWorld, ay), u0 = q.geometry.attributes.uv, u = g.attributes.uv, kx = i % SISI, ky = Math.floor(i / SISI); x2.drawImage(q.material.map.image, kx * KOTAK, ky * KOTAK, KOTAK, KOTAK); for (let k = 0; k < u.count; k++) u.setXY(k, (kx + THREE.MathUtils.clamp(u0.getX(k), 0.005, 0.995)) / SISI, 1 - (ky + 1 - THREE.MathUtils.clamp(u0.getY(k), 0.005, 0.995)) / SISI); g.deleteAttribute('color'); muka.push(g); q.material.map.dispose(); return; } const g = siapkan(q, q.matrixWorld, ay); badan.push(g); if (adaGaris(q)) garis.push(g); });
    if (!o.y) teduh(x, z + 0.04, 0.42 * (o.u || 1), 0.3 * (o.u || 1));
  });
  const peta = new THREE.CanvasTexture(c); peta.colorSpace = THREE.SRGBColorSpace; peta.anisotropy = 4;
  const bMuka = new THREE.MeshLambertMaterial({ map: peta, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); bMuka.onBeforeCompile = goyang;
  for (const [g, m, urut] of [[garis, M.garis, -1], [badan, M.badan, 0], [muka, bMuka, 0]]) if (g.length) { const k = new THREE.Mesh(mergeGeometries(g), m); k.renderOrder = urut; k.frustumCulled = false; T.add(k); }
  return (t, tenang) => { uT.value = tenang ? 0 : t; };
}

/** Anak yang berlari mengelilingi titik-titik jalur, dan berhenti kalau tamu ada di dekatnya. */
export function buatAnak(alat, nama, jalur, { u = 0.62, balon = '#e8553f' } = {}) {
  const { T } = alat, A = orang(nama), M = bahan(), sendi = new Set([A.headG, A.torsoG, A.hips, ...A.arms.map((a) => a.pivot), ...A.legs]), kel = new Map(); wajahKe(A, 'happy'); A.apply(GAYA.diam, 0); A.root.updateMatrixWorld(true);
  A.root.traverse((q) => { if (!q.isMesh || q.material.isShaderMaterial || q.material.transparent) return; let s = q; while (!sendi.has(s)) s = s.parent; (kel.get(s) || kel.set(s, []).get(s)).push(q); });
  for (const [s, isi] of kel) { const balik = s.matrixWorld.clone().invert(), g = mergeGeometries(isi.map((q) => siapkan(q, balik.clone().multiply(q.matrixWorld), [0, 0, 0]))); isi.forEach((q) => q.removeFromParent()); const b = new THREE.Mesh(g, M.badan), l = new THREE.Mesh(g, M.garis); l.renderOrder = -1; s.add(b, l); }
  const luar = new THREE.Group(), badan = new THREE.Group(); luar.scale.setScalar(0.72 * u); badan.rotation.x = -SUDUT * 0.5; badan.add(A.root); luar.add(badan); T.add(luar);
  const bayang = new THREE.Mesh(new THREE.CircleGeometry(0.55, 18), new THREE.MeshBasicMaterial({ color: '#0a201e', transparent: true, opacity: 0.28, depthWrite: false })); bayang.rotation.x = -Math.PI / 2; bayang.scale.y = 0.65; bayang.position.y = 0.07; bayang.renderOrder = 3; luar.add(bayang);
  const bb = mk(squircle(0.42, 0.5, 0.42, 2.1, 22), new THREE.MeshLambertMaterial({ color: balon, emissive: balon, emissiveIntensity: 0.25 }), { thick: 0.7 }), tali = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), new THREE.MeshBasicMaterial({ color: '#f3e9d2' })); luar.add(bb, tali);
  const p = new THREE.Vector3(jalur[0][0], 0, jalur[0][1]); let ke = 1, arah = 0, fase = 0, diam = 0; const q0 = new THREE.Vector3(), q1 = new THREE.Vector3(), atas = new THREE.Vector3(0, 1, 0);
  function gerak(t, dt, tenang, tamu) {
    const dekat = tamu && Math.hypot(tamu.x - p.x, tamu.z - p.z) < 1.25; if (dekat) diam = 0.7; else diam -= dt; const lari = !tenang && diam <= 0;
    if (lari) { const [gx, gz] = jalur[ke], dx = gx - p.x, dz = gz - p.z, l = Math.hypot(dx, dz), h = Math.atan2(dx, dz); if (l < 0.35) ke = (ke + 1) % jalur.length; let d = h - arah; d = Math.atan2(Math.sin(d), Math.cos(d)); arah += d * Math.min(1, dt * 5); const v = 2.3 * dt * Math.max(0.35, Math.cos(d)); p.x += Math.sin(arah) * v; p.z += Math.cos(arah) * v; fase += dt * 13; }
    else if (dekat) { let d = Math.atan2(tamu.x - p.x, tamu.z - p.z) - arah; d = Math.atan2(Math.sin(d), Math.cos(d)); arah += d * Math.min(1, dt * 6); }
    const s = Math.sin(fase); A.root.rotation.y = arah; luar.position.copy(p); badan.position.y = lari ? Math.abs(Math.cos(fase)) * 0.12 : dekat && !tenang ? Math.abs(Math.sin(t * 7)) * 0.1 : 0;
    A.apply(lari ? { ...GAYA.diam, armL: [0.3, 0.8 * s], armR: [2.3, 0.3], legL: 0.8 * s, legR: -0.8 * s } : { ...GAYA.diam, armR: [2.3, 0.3] }, tenang ? 0 : t);
    q0.set(Math.cos(arah) * 0.55 * -1, 1.75, Math.sin(arah) * 0.55); q1.set(q0.x - Math.sin(arah) * (lari ? 0.55 : 0.1) + Math.sin(t * 1.7) * 0.06, 3.05 + Math.sin(t * 2.1) * 0.05, q0.z - Math.cos(arah) * (lari ? 0.55 : 0.1)); bb.position.copy(q1); q1.y -= 0.5; tali.position.copy(q0).add(q1).multiplyScalar(0.5); tali.scale.y = q0.distanceTo(q1); tali.quaternion.setFromUnitVectors(atas, q1.sub(q0).normalize());
  }
  gerak(0, 0, true); return { gerak, p };
}
