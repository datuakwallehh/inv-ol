// karakter.js - pratinjau 3D kedua mempelai di halaman admin. Berkas ini dibangun terpisah menjadi /karakter.js.
import * as THREE from 'three';
import { badanMempelai } from './tokoh.js';

window.PRATINJAU_KARAKTER = async function (kanvas) {
  const R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true }), S = new THREE.Scene(), kam = new THREE.PerspectiveCamera(16, 1, 0.5, 40), tenang = matchMedia('(prefers-reduced-motion: reduce)');
  R.setClearColor('#2c6059'); S.add(new THREE.HemisphereLight('#cfe3dc', '#3f6a60', 2.1));
  for (const [w, k, ...p] of [['#ffd6a0', 1.7, -15, 20, 14], ['#ffe2bd', 0.75, 3, 9, 20]]) { const l = new THREE.DirectionalLight(w, k); l.position.set(...p); S.add(l); }
  const alas = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), new THREE.MeshLambertMaterial({ color: '#5f9186' })); alas.rotation.x = -Math.PI / 2; alas.position.y = -0.01; S.add(alas);
  let pasangan = {}, putar = 0, dekat = 0, sasaran = 0, seret = null, terakhir = {}, jadwal = 0, dilihat = true;
  const buang = (g) => g.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); for (const x of [m.material].flat()) { for (const k in x) x[k]?.isTexture && x[k].dispose(); x.dispose(); } });
  function gambar(t = 0) {
    const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return; const p = Math.min(2, devicePixelRatio); if (kanvas.width !== Math.round(w * p) || kanvas.height !== Math.round(h * p)) { R.setPixelRatio(p); R.setSize(w, h, false); }
    dekat += (sasaran - dekat) * (tenang.matches ? 1 : 0.12); const s = Math.max(1, 1.35 / (w / h)), tinggi = [1.05, 1.5], j = (11.5 - dekat * 4.6) * s, y = tinggi[0] + (tinggi[1] - tinggi[0]) * dekat;
    kam.aspect = w / h; kam.position.set(0, y + 0.9 - dekat * 0.65, j); kam.lookAt(0, y, 0); kam.updateProjectionMatrix();
    for (const n of ['pria', 'wanita']) { const A = pasangan[n]; if (!A) continue; A.root.rotation.y = putar; A.apply({ armL: n === 'pria' ? [0.14, 0] : [-0.28, 0.75], armR: n === 'pria' ? [0.14, 0] : [-0.28, 0.75], legL: 0, legR: 0, head: [0, 0, 0], torso: 0, rootY: 0 }, tenang.matches ? 0 : t / 1000); }
    R.render(S, kam);
  }
  const putaran = (t) => { jadwal = 0; if (!dilihat || document.hidden) return; gambar(t); mulai(); }, mulai = () => { if (!jadwal) jadwal = requestAnimationFrame(putaran); };
  new IntersectionObserver(([e]) => { dilihat = e.isIntersecting; if (dilihat) mulai(); }).observe(kanvas); document.addEventListener('visibilitychange', mulai);
  kanvas.onpointerdown = (e) => { seret = [e.clientX, putar]; kanvas.setPointerCapture(e.pointerId); }; kanvas.onpointermove = (e) => { if (seret) putar = seret[1] + (e.clientX - seret[0]) * 0.012; }; kanvas.onpointerup = kanvas.onpointercancel = () => { seret = null; };
  kanvas.onkeydown = (e) => { const a = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (a) { putar += a; e.preventDefault(); } };
  return {
    dekat(b) { sasaran = +b; mulai(); }, depan() { putar = 0; mulai(); },
    atur(adat, karakter) {
      for (const n of ['pria', 'wanita']) {
        const k = JSON.stringify([adat, karakter[n]]); if (terakhir[n] === k) continue; terakhir[n] = k; if (pasangan[n]) { S.remove(pasangan[n].root); buang(pasangan[n].root); }
        const A = pasangan[n] = badanMempelai(n, adat, karakter); A.root.position.x = n === 'pria' ? -0.62 : 0.62; A.setFace({ mouth: 'smile_small', blink: 0 }); A.drawIfNeeded(); S.add(A.root);
      }
      mulai();
    },
  };
};
