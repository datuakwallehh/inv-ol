// kejutan.js - satu kejutan singkat untuk setiap lentera yang baru menyala: kelopak, lampu, burung, kupu-kupu, konfeti, hati, dan bintang.
import * as THREE from 'three';

const kelopak = () => { const g = new THREE.CircleGeometry(0.13, 10); g.scale(0.62, 1, 1); return g; };
const bentuk = (titik) => new THREE.ShapeGeometry(new THREE.Shape(titik.map(([x, y]) => new THREE.Vector2(x, y))));
const burung = () => bentuk([[0, 0.24], [0.05, 0.12], [0.3, 0.16], [0.58, 0.0], [0.3, 0.02], [0.07, -0.06], [0.09, -0.28], [0, -0.2], [-0.09, -0.28], [-0.07, -0.06], [-0.3, 0.02], [-0.58, 0.0], [-0.3, 0.16], [-0.05, 0.12]]);
const kupu = () => { const s = new THREE.Shape(); s.moveTo(0, 0.05); s.bezierCurveTo(0.08, 0.26, 0.34, 0.26, 0.28, 0.04); s.bezierCurveTo(0.26, -0.03, 0.12, -0.03, 0.04, -0.02); s.bezierCurveTo(0.2, -0.05, 0.22, -0.24, 0.1, -0.22); s.bezierCurveTo(0.04, -0.2, 0.02, -0.1, 0, -0.05); s.bezierCurveTo(-0.02, -0.1, -0.04, -0.2, -0.1, -0.22); s.bezierCurveTo(-0.22, -0.24, -0.2, -0.05, -0.04, -0.02); s.bezierCurveTo(-0.12, -0.03, -0.26, -0.03, -0.28, 0.04); s.bezierCurveTo(-0.34, 0.26, -0.08, 0.26, 0, 0.05); return new THREE.ShapeGeometry(s, 8); };
const hati = () => { const s = new THREE.Shape(); s.moveTo(0, -0.17); s.bezierCurveTo(-0.3, 0.04, -0.15, 0.24, 0, 0.1); s.bezierCurveTo(0.15, 0.24, 0.3, 0.04, 0, -0.17); return new THREE.ShapeGeometry(s, 8); };
const bintang = () => bentuk(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283, q = i % 2 ? 0.055 : 0.13; return [Math.sin(a) * q, Math.cos(a) * q]; }));
const halus = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/** titik: { mempelai, rundown, galeri, photobox, ucapan, hadiah } = [x, y, z]; lampu: fungsi terang(k) dari untaian untuk lentera acara. */
export function buatKejutan(alat, titik, lampu, warna = ['#fff3da', '#f3c4b0', '#f0b43a']) {
  const { T, HADAP, r } = alat, aktif = new Set(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), datar = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), c = new THREE.Color();
  // laku(i, u, d) mengisi p, q, s; d = 5 bilangan acak milik butir itu
  function kawanan(geo, n, lama, war, laku) {
    const m = new THREE.InstancedMesh(geo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), n), D = Array.from({ length: n }, () => [r(), r(), r(), r(), r()]); D.forEach((_, i) => m.setColorAt(i, c.set(war[i % war.length]))); m.frustumCulled = false; m.visible = false; T.add(m);
    const o = { u: 0, maju(dt) { o.u += dt; if (o.u > lama) { m.visible = false; aktif.delete(o); return; } D.forEach((d, i) => { s.setScalar(1); laku(i, o.u, d); m4.compose(p, q, s); m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; } };
    return () => { o.u = 0; o.maju(0.001); m.visible = true; aktif.add(o); };
  }
  const putar = (u, d) => q.setFromEuler(e.set(u * (1.5 + d[3] * 2.5) + d[0] * 6, u * (1 + d[4] * 2), d[1] * 6 + u)), terbang = (h) => q.setFromEuler(e.set(0, h, 0)).multiply(datar), PESTA = [...warna, '#58b09a', '#ef7f6a'];
  const [mx, my, mz] = titik.mempelai, [bx, by, bz] = titik.rundown, [gx, gy, gz] = titik.galeri, [fx, fy, fz] = titik.photobox, [ux, uy, uz] = titik.ucapan, [hx, hy, hz] = titik.hadiah;
  const KEJUT = {
    mempelai: kawanan(kelopak, 110, 9.5, warna, (i, u, d) => { const v = Math.max(0, u - d[2] * 3), y = my + 4.8 + d[0] - v * (0.95 + d[3] * 0.5), lt = 0.1 + d[4] * 0.05; p.set(mx + (d[0] * 2 - 1) * 4.2 + Math.sin(v * 1.6 + d[1] * 6) * 0.4, Math.max(lt + my, y), mz + (d[1] * 2 - 1) * 1.6 + 1.5); if (y > lt + my) putar(v, d); else q.copy(datar); s.setScalar(v > 0 ? 1 - halus(8.3, 9.4, u) : 0); }),
    rundown: kawanan(burung, 9, 6, ['#fffdf4', '#f4ecd8'], (i, u, d) => { const v = Math.max(0, u - i * 0.13), n = v * v * 0.35 + v * 0.7, w = i - 4; p.set(bx + w * 0.35 + n * (1.15 + w * 0.1), by - 0.4 + n * 0.85 + Math.sin(v * 5 + i) * 0.06, bz + 0.3 - n * 1.05 + Math.abs(w) * 0.16); terbang(-0.85 - w * 0.04); s.set(0.28 + 0.72 * Math.abs(Math.sin(v * 11 + i * 0.9)), 1, 1).multiplyScalar(v > 0 ? 0.85 * halus(0, 0.3, v) : 0); }),
    galeri: kawanan(kupu, 14, 11, PESTA, (i, u, d) => { const a = u * (0.7 + d[0] * 0.7) + d[1] * 6.28, k = 0.8 + d[2] * 1.3, naik = halus(8.5, 11, u) * 4; p.set(gx + Math.cos(a) * k * 1.4, gy - 0.4 + d[3] * 1.5 + Math.sin(u * 2.4 + d[4] * 6) * 0.25 + naik, gz + 0.6 + Math.sin(a) * k * 0.7); q.copy(HADAP).multiply(new THREE.Quaternion().setFromEuler(e.set(0, 0, Math.sin(u * 1.3 + d[0] * 6) * 0.6))); s.set(0.25 + 0.75 * Math.abs(Math.sin(u * 9 + d[4] * 6)), 1, 1).multiplyScalar(0.95 * halus(0, 0.7, u - d[2] * 0.8) * (1 - halus(9.8, 11, u))); }),
    photobox: kawanan(() => new THREE.PlaneGeometry(0.1, 0.17), 90, 5, PESTA, (i, u, d) => { const v = Math.max(0, u - 0.55), k = i % 2 ? 1 : -1, tarik = 1 - Math.exp(-v * 1.7); p.set(fx + k * 1.7 - k * tarik * (0.4 + d[0] * 2.8), Math.max(0.09, fy - 1.0 + tarik * (1.8 + d[1] * 2.6) - v * v * 0.42), fz + 0.7 + (d[2] - 0.3) * 1.9 * tarik); putar(v * 2, d); s.setScalar(v > 0 ? 1 - halus(4, 4.9, u) : 0); }),
    ucapan: kawanan(hati, 26, 7.5, ['#ef7f6a', '#f7a8a0', '#fff3da', '#f0b43a'], (i, u, d) => { const v = Math.max(0, u - d[2] * 2.4); p.set(ux + (d[0] * 2 - 1) * 1.7 + Math.sin(v * 2 + d[1] * 6) * 0.25, uy - 0.6 + v * (0.34 + d[3] * 0.3), uz + 0.7 + d[4] * 0.5); q.copy(HADAP).multiply(new THREE.Quaternion().setFromEuler(e.set(0, 0, Math.sin(v * 2.4 + d[1] * 6) * 0.35))); s.setScalar(v > 0 ? (1.2 + d[4] * 0.9) * halus(0, 0.5, v) * (1 - halus(3.6, 5, v)) : 0); }),
    hadiah: kawanan(bintang, 80, 5.5, ['#ffd873', '#f0b43a', '#fff0c2', '#e8963a'], (i, u, d) => { const v = Math.max(0, u - d[2] * 2.2), a = d[0] * 6.28, k = 0.5 + d[1] * 1.1; p.set(hx + Math.cos(a) * k * v, hy + (3.4 + d[3] * 1.6) * v - 2.5 * v * v, hz + 0.3 + Math.sin(a) * k * v * 0.7); q.copy(HADAP).multiply(new THREE.Quaternion().setFromEuler(e.set(0, 0, v * 5 + a))); s.setScalar(v > 0 && p.y > 0.05 ? 1.15 * (1 - halus(1.5, 2.1, v)) : 0); }),
  };
  // kilat kamera di photobox
  const kilat = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: alat.tCahaya, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); kilat.position.set(fx, fy, fz + 0.9); kilat.quaternion.copy(HADAP); kilat.scale.setScalar(7); kilat.renderOrder = 7; kilat.visible = false; T.add(kilat);
  const jepret = { u: 0, maju(dt) { jepret.u += dt; const u = jepret.u; kilat.material.opacity = [0, 0.32, 0.64].reduce((a, w) => Math.max(a, u > w ? Math.exp(-(u - w) * 9) : 0), 0); if (u > 1.5) { kilat.visible = false; aktif.delete(jepret); } } };
  const sakelar = { u: 0, maju(dt) { sakelar.u += dt; const u = sakelar.u; lampu(u < 0.22 ? 0.55 : u < 0.34 ? 0.12 : halus(0.34, 1.5, u)); if (u > 1.5) aktif.delete(sakelar); } }; // berkedip sekali lalu terang
  return {
    /** langsung: lentera sudah menyala dari kunjungan sebelumnya, atau perangkat meminta gerak dikurangi */
    kejut(id, langsung) { if (id === 'acara') { if (langsung) lampu(1); else { sakelar.u = 0; aktif.add(sakelar); } } if (langsung) return; KEJUT[id]?.(); if (id === 'photobox') { jepret.u = 0; kilat.visible = true; aktif.add(jepret); } },
    gerak(dt) { for (const o of [...aktif]) o.maju(dt); }, get ramai() { return aktif.size; },
  };
}
