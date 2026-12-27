// core.js - bahan, outline, geometri "mochi", util kanvas untuk gaya chibi-diorama
import * as THREE from 'three';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

export const INK = '#3a2218';           // warna outline karakter
export const INK_GREEN = '#1f3d29';     // outline benda hijau

// ---- pengaturan global outline (diisi Director)
export const G = { outlinePx: 2.6, resX: 1080, resY: 1920, outlineOn: true, halus: 1 }; // halus < 1: tokoh latar dengan segitiga lebih sedikit

const _outlineCache = new Map();
export function outlineMaterial(color = INK, scale = 1) {
  const key = color + '|' + scale;
  if (_outlineCache.has(key)) return _outlineCache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPx: { value: 1 }, uRes: { value: new THREE.Vector2(1080, 1920) } },
    vertexShader: `
      uniform float uPx; uniform vec2 uRes;
      void main(){
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 vn = normalize(normalMatrix * normal);
        vec2 dir = (projectionMatrix * vec4(vn, 0.0)).xy;
        float l = length(dir);
        dir = l > 1e-5 ? dir / l : vec2(0.0);
        clip.xy += dir * (uPx * 2.0 / uRes) * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: `uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
    side: THREE.BackSide,
  });
  m.userData.scale = scale;
  _outlineCache.set(key, m);
  return m;
}
export function syncOutlines() {
  for (const m of _outlineCache.values()) {
    m.uniforms.uPx.value = G.outlinePx * m.userData.scale * (G.resX / 576) / 1.0;
    m.uniforms.uRes.value.set(G.resX, G.resY);
  }
}

// ---- material "tanah liat" lembut
export function clay(color, opts = {}) {
  return new THREE.MeshLambertMaterial({ color: new THREE.Color(color), ...opts });
}
export function shiny(color, shininess = 25, spec = '#4a5f9a') {
  return new THREE.MeshPhongMaterial({ color: new THREE.Color(color), specular: new THREE.Color(spec), shininess });
}

// ---- mesh helper: castShadow + outline
export function mk(geo, mat, { outline = true, ink = INK, thick = 1, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast; m.receiveShadow = receive;
  if (outline && G.outlineOn) {
    const o = new THREE.Mesh(geo, outlineMaterial(ink, thick));
    o.castShadow = false; o.receiveShadow = false; o.renderOrder = -1;
    m.add(o);
  }
  return m;
}

// ---- squircle ("mochi"): bola yang dibulatkan jadi kotak lembut. dims = setengah ukuran
export function squircle(w, h, d, n = 3.2, seg = 36) {
  if (G.halus < 1) seg = Math.max(8, Math.round(seg * G.halus));
  let g = new THREE.SphereGeometry(1, seg, G.halus < 1 ? Math.max(6, seg >> 1) : Math.max(14, seg >> 1));
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), -1 / n);
    p.setXYZ(i, x * r * w, y * r * h, z * r * d);
  }
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}
export function rbox(w, h, d, r = 0.05, seg = 3) {
  const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) / 2.01));
  return g;
}
export function capsuleY(r, len, seg = 14) {
  return new THREE.CapsuleGeometry(r, len, 6, seg);
}

// ---- kanvas teks / tekstur
export function canvasTex(w, h, draw, { repeat = null, anisotropy = 4 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anisotropy;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.needsUpdate = true;
  return t;
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function textTex(text, { w = 1024, h = 256, bg = '#4f8a5f', fg = '#eee8d2', font = '800', size = null, border = null, radius = 0, lines = null } = {}) {
  return canvasTex(w, h, (ctx) => {
    if (bg) { ctx.fillStyle = bg; if (radius) { roundRect(ctx, 0, 0, w, h, radius); ctx.fill(); } else ctx.fillRect(0, 0, w, h); }
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = h * 0.05; ctx.strokeRect(h * 0.03, h * 0.03, w - h * 0.06, h - h * 0.06); }
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const L = lines || [text];
    let s = size || Math.min(h * 0.62 / L.length, (w * 0.9) / (Math.max(...L.map((x) => x.length)) * 0.62));
    ctx.font = `${font} ${s}px Poppins, sans-serif`;
    L.forEach((ln, i) => ctx.fillText(ln, w / 2, h * ((i + 0.5) / L.length) + s * 0.04));
  });
}

// ---- RNG deterministik
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const deg = (d) => (d * Math.PI) / 180;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
export function ease(t, kind = 'inout') {
  t = clamp01(t);
  if (kind === 'linear') return t;
  if (kind === 'out') return 1 - Math.pow(1 - t, 3);
  if (kind === 'in') return t * t * t;
  return t * t * (3 - 2 * t);
}
