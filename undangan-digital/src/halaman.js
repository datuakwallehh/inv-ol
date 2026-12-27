// halaman.js - benda taman yang dipakai semua venue outdoor: jalan batu, pohon, papan, galeri di tali, photobox, dan pohon harapan. x, z adalah titik tengahnya.
import * as THREE from 'three';
import { squircle, rng } from './engine/core.js';
import * as L from './lukis.js';
import { HIJAU } from './alat3d.js';

// petak Voronoi yang dipotong satu per satu, jadi tepinya alami
export function jalanBatu(alat, diJalan) {
  const { T, pilih } = alat;
  const U = 0.68, R = rng(41), situs = []; for (let j = -20; j <= 32; j++) for (let i = -17; i <= 17; i++) situs.push([(i + (j & 1 ? 0.5 : 0) + (R() - 0.5) * 0.6) * U, (j + (R() - 0.5) * 0.6) * U * 0.92]);
  const pos = [], nor = [], war = [], w = new THREE.Color(), WARNA = ['#ddd3b8', '#cfc7ad', '#e6dcc2', '#c2bea6', '#d6c9a8'];
  const potong = (p, mx, mz, nx, nz) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = (a[0] - mx) * nx + (a[1] - mz) * nz, db = (b[0] - mx) * nx + (b[1] - mz) * nz; if (da <= 0) o.push(a); if ((da < 0) !== (db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
  const tumpul = (p) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.76 + b[0] * 0.24, a[1] * 0.76 + b[1] * 0.24], [a[0] * 0.24 + b[0] * 0.76, a[1] * 0.24 + b[1] * 0.76]]; });
  const lapis = (p, cx, cz, k, y, gz) => { for (let i = 0; i < p.length; i++) { let a = p[i], b = p[(i + 1) % p.length]; const s = (q) => [cx + (q[0] - cx) * k, cz + (q[1] - cz) * k + gz]; a = s(a); b = s(b); if ((a[1] - cz - gz) * (b[0] - cx) - (a[0] - cx) * (b[1] - cz - gz) < 0) [a, b] = [b, a]; pos.push(cx, y, cz + gz, a[0], y, a[1], b[0], y, b[1]); for (let q = 0; q < 3; q++) { nor.push(0, 1, 0); war.push(w.r, w.g, w.b); } } };
  for (const s of situs) {
    const [x, z] = s; if (!diJalan(x, z, -0.05)) continue; const k = U * 1.1; let p = [[x - k, z - k], [x + k, z - k], [x + k, z + k], [x - k, z + k]];
    for (const o of situs) { const dx = o[0] - x, dz = o[1] - z, l = Math.hypot(dx, dz); if (o === s || l > U * 2.4) continue; const m = (l / 2 - 0.035) / l; p = potong(p, x + dx * m, z + dz * m, dx / l, dz / l); if (p.length < 3) break; }
    if (p.length < 3) continue; p = tumpul(tumpul(p)); const c = pilih(WARNA);
    w.set('#173f3a'); lapis(p, x, z, 1.05, 0.012, 0.045); w.set(c).multiplyScalar(0.82); lapis(p, x, z, 1, 0.024, 0); w.set(c).multiplyScalar(1.02); lapis(p, x, z, 0.86, 0.03, -0.01);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(war, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; T.add(m);
}

export function tanamPohon({ cat, tabung, teduh, tajuk }, x, z, t, u, warna, n, bayangan = true) {
  const b = cat('#4a382f'); tabung(0.16 * u, 0.3 * u, t, b, x, t / 2, z, { seg: 9 }); for (const [dx, a] of [[0.5, -0.7], [-0.45, 0.65]]) tabung(0.06 * u, 0.12 * u, t * 0.5, b, x + dx * u, t * 0.95, z, { rot: [0, 0, a], seg: 7 });
  if (bayangan) teduh(x, z + 0.3, 2.0 * u, 1.1 * u); tajuk(x, t + 0.85 * u, z, 1.75 * u, 1.15 * u, 0.9 * u, n, warna, 1.15 * u);
}

// penunjuk arah: tiga acara pertama
export function papanArah(alat, papan, x, z) {
  const { statis, cat, M, mk, taruh, tabung, teduh, rumpun } = alat;
  tabung(0.075, 0.1, 2.75, M.kayuT, x, 1.37, z); taruh(mk(new THREE.ConeGeometry(0.16, 0.22, 8), M.gading), x, 2.84, z); teduh(x, z, 0.9, 0.4);
  const A = papan.length ? papan.slice(0, 3) : [['', 'Susunan acara']]; A.forEach(([a, b], i) => { const w = 2.15, h = 0.43, arah = i % 2 ? -1 : 1, s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2 + 0.2, 0); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.lineTo(-w / 2, -h / 2);
    const g = new THREE.Group(); g.position.set(x + arah * 0.12, 2.35 - i * 0.56, z + 0.12); g.rotation.set(-0.22, 0, (i % 2 ? 1 : -1) * 0.03); statis.add(g); const p = mk(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }), cat('#efe4ca')); p.scale.x = arah; taruh(p, 0, 0, 0, null, g);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.98), new THREE.MeshBasicMaterial({ map: L.papanTulis(a, b) })); t.position.z = 0.078; t.userData.jangan = true; g.add(t); });
  rumpun(x - 0.75, 0, z + 0.05, 0.42, 0.42, 9); rumpun(x + 0.72, 0, z - 0.1, 0.3, 0.3, 6);
}

// foto dijepit pada tali di antara dua pohon
export function galeriTali(alat, cx, z) {
  const { statis, cat, M, mk, taruh, kotak, N, teduh, rumpun } = alat;
  const bidangFoto = []; const x0 = cx - 1.4, x1 = cx + 1.4, tali = (u) => 2.02 - 0.42 * (1 - (2 * u - 1) ** 2);
  tanamPohon(alat, x0, z, 2.5, 0.95, HIJAU, N(46)); tanamPohon(alat, x1, z - 0.35, 2.5, 0.72, HIJAU, N(34)); taruh(mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new THREE.Vector3(x0 + (x1 - x0) * i / 10, tali(i / 10), z))), 24, 0.016, 5), M.gading, { outline: false }), 0, 0, 0);
  for (let i = 0; i < 4; i++) { const u = 0.14 + i * 0.24, x = x0 + (x1 - x0) * u, y = tali(u), g = new THREE.Group(); g.position.set(x, y, z + 0.03); g.rotation.set(-0.2, 0, [0.05, -0.04, 0.03, -0.06][i]); statis.add(g); kotak(0.62, 0.8, 0.025, M.gading, 0, -0.42, 0, { induk: g, r: 0.01, thick: 0.4 }); kotak(0.055, 0.14, 0.06, cat('#f0b43a'), 0, 0, 0.02, { induk: g, thick: 0.35 }); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.6), new THREE.MeshBasicMaterial({ color: '#9fb4a8' })); f.position.set(0, -0.37, 0.022); f.userData.jangan = true; g.add(f); bidangFoto.push(f); }
  teduh(cx + 0.05, z + 0.25, 1.4, 0.35); rumpun(cx - 0.55, 0, z - 0.3, 0.5, 0.35, 8); rumpun(cx + 0.65, 0, z - 0.35, 0.45, 0.35, 7);
  return bidangFoto;
}

// lengkung bunga, bangku, dan kamera di tripod
export function photobox(alat, P, x, z) {
  const { statis, r, M, mk, taruh, kotak, tabung, tempel, pilih, teduh } = alat;
  const R = 1.28; if (P) P.foto(x, z); else { for (let i = 0; i < 88; i++) { const a = Math.PI * (i / 87), q = R + (r() - 0.5) * 0.3, y = 1.05 + Math.sin(a) * q, dx = Math.cos(a) * q; tempel(r() > 0.5 ? 'daun1' : 'daun2', x + dx, y, z, 0.5, pilih(HIJAU), r() * 6, 0.8 + r() * 0.3); if (i % 2) tempel(pilih(['mawar', 'lili', 'hortensia']), x + dx, y, z + 0.14, 0.38 + r() * 0.14, '#fff', r() * 6, 1); }
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const y = i / 15 * 1.1; tempel(r() > 0.5 ? 'daun1' : 'daun2', x + s * R + (r() - 0.5) * 0.3, y, z, 0.5, pilih(HIJAU), r() * 6, 0.75 + r() * 0.3); if (i % 2) tempel(pilih(['mawar', 'hortensia']), x + s * R + (r() - 0.5) * 0.34, y + 0.1, z + 0.14, 0.38, '#fff', r() * 6, 1); }
  taruh(mk(new THREE.TorusGeometry(R, 0.05, 8, 30, Math.PI), M.kayu), x, 1.05, z - 0.06); for (const s of [-1, 1]) tabung(0.05, 0.06, 1.05, M.kayu, x + s * R, 0.52, z - 0.06); } teduh(x, z + 0.1, 1.8, 0.5);
  kotak(1.35, 0.09, 0.42, M.kayu, x, 0.46, z + 0.1); for (const s of [-1, 1]) kotak(0.09, 0.42, 0.36, M.kayuT, x + s * 0.54, 0.21, z + 0.1);
  const g = new THREE.Group(); g.position.set(x + 0.78, 0, z + 1.6); g.rotation.y = Math.PI + 0.42; statis.add(g); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; taruh(mk(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 6), M.kayuT, { outline: false }), Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17, [-Math.sin(a) * 0.34, 0, Math.cos(a) * 0.34], g); }
  kotak(0.44, 0.31, 0.24, M.gelap, 0, 1.17, 0, { induk: g, r: 0.05 }); kotak(0.17, 0.09, 0.15, M.gelap, 0, 1.36, 0, { induk: g }); taruh(mk(new THREE.CylinderGeometry(0.11, 0.12, 0.16, 18), M.gading), 0, 1.17, 0.18, [Math.PI / 2, 0, 0], g); teduh(x + 0.78, z + 1.6, 0.42, 0.3);
}

// pohon besar bergantung kartu ucapan, dengan buku tamu
export function pohonHarapan(alat, x, z) {
  const { r, cat, M, mk, taruh, kotak, tabung, N, teduh, tajuk } = alat;
  tabung(0.34, 0.62, 2.9, cat('#54402f'), x, 1.45, z, { seg: 11 }); for (const [dx, a, t] of [[1.0, -0.85, 2.3], [-1.0, 0.85, 2.3], [0.35, -0.3, 2.0], [-0.45, 0.42, 1.9]]) tabung(0.09, 0.24, t, cat('#54402f'), x + dx, 3.25, z, { rot: [0, 0, a], seg: 8 }); for (const [dx, dz] of [[0.6, 0.2], [-0.62, 0.15], [0.1, 0.55]]) taruh(mk(squircle(0.42, 0.2, 0.3, 2.3, 12), cat('#54402f')), x + dx, 0.05, z + dz);
  teduh(x, z + 0.8, 3.6, 1.8); tajuk(x, 4.35, z, 3.3, 1.3, 1.2, N(150), [...HIJAU, '#7db36c'], 1.25); tajuk(x - 2.3, 3.55, z + 0.2, 1.3, 0.75, 0.6, N(30), HIJAU, 1); tajuk(x + 2.3, 3.55, z + 0.2, 1.3, 0.75, 0.6, N(30), HIJAU, 1);
  for (let i = 0; i < 15; i++) { const u = i / 14, dx = -2.75 + u * 5.5 + (r() - 0.5) * 0.2, p = 0.35 + r() * 0.75, y = 3.3 - p, zz = z + 0.75 + r() * 0.35; tabung(0.008, 0.008, p, M.gading, x + dx, y + p / 2, zz, { outline: false }); const k = kotak(0.2, 0.36, 0.015, i % 4 === 2 ? cat('#f0b43a', { emissive: '#7a4d08' }) : cat('#fbf3df', { emissive: '#6d6550' }), x + dx, y - 0.16, zz, { r: 0.006, thick: 0.35, rot: [-0.15, 0, (r() - 0.5) * 0.3] }); k.castShadow = false; }
  kotak(1.15, 0.07, 0.5, M.kayu, x + 1.72, 0.66, z + 1.4); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(0.06, 0.64, 0.06, M.kayuT, x + 1.72 + a * 0.48, 0.32, z + 1.4 + b * 0.18); kotak(0.34, 0.03, 0.26, M.gading, x + 1.52, 0.71, z + 1.45, { rot: [0, 0.2, 0], thick: 0.35 }); tabung(0.09, 0.07, 0.2, M.gelap, x + 2.02, 0.79, z + 1.37); tabung(0.012, 0.012, 0.3, cat('#f0b43a'), x + 2.04, 0.95, z + 1.37, { rot: [0, 0, -0.25], outline: false }); teduh(x + 1.72, z + 1.5, 0.8, 0.4);
}

// papan tanggal dan lokasi
export function papanPengumuman(alat, acara, x, z) {
  const { statis, M, mk, taruh, kotak, tabung, teduh, rumpun } = alat;
  for (const s of [-1, 1]) { tabung(0.07, 0.09, 2.65, M.kayuT, x + s * 1.0, 1.32, z - 0.08); taruh(mk(new THREE.ConeGeometry(0.14, 0.2, 8), M.gading), x + s * 1.0, 2.74, z - 0.08); }
  const g = new THREE.Group(); g.position.set(x, 1.58, z); g.rotation.x = -0.24; statis.add(g); kotak(2.02, 1.72, 0.08, M.kayu, 0, 0, 0, { induk: g }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.56), new THREE.MeshBasicMaterial({ map: L.papanAcara(acara) })); m.position.z = 0.05; m.userData.jangan = true; g.add(m);
  teduh(x, z + 0.1, 1.5, 0.45); rumpun(x - 1.0, 0, z + 0.12, 0.34, 0.34, 7); rumpun(x + 1.0, 0, z + 0.12, 0.34, 0.34, 7);
}
