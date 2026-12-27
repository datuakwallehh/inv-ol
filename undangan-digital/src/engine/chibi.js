// chibi.js - tokoh chibi vinyl: kepala "mochi" ±45% tinggi, wajah decal kanvas, rambut berumpun + ahoge
import * as THREE from 'three';
import { mergeVertices } from '../vendor/BufferGeometryUtils.js';
import { buatRambut, TUTUP_TELINGA, TUDUNG } from './rambut.js';
import { G, mk, clay, shiny, squircle, rbox, canvasTex, roundRect, rng, deg, lerp, INK } from './core.js';

const HEAD = { w: 0.5, h: 0.5, d: 0.48, n: 2.0 };
const FACE_W = 512, FACE_H = Math.round(512 * (HEAD.h / HEAD.w));
const TORSO_Y = 0.78, HIP_Y = 0.42;

// ------------------------------------------------------------------ geometri
function squircleCap(w, h, d, n, thetaLen, seg = 36) {
  if (G.halus < 1) seg = Math.max(12, Math.round(seg * G.halus));
  let g = new THREE.SphereGeometry(1, seg, Math.max(G.halus < 1 ? 9 : 22, seg >> 1), 0, Math.PI * 2, 0, thetaLen);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), -1 / n);
    p.setXYZ(i, x * r * w, y * r * h, z * r * d);
  }
  g = mergeVertices(g, 1e-4); g.computeVertexNormals();
  return g;
}
function withPlanarUV(g, w, h, frontOnly = true) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const front = p.getZ(i) > 0.02;
    uv[i * 2] = (frontOnly && !front) ? -5 : p.getX(i) / (2 * w) + 0.5;
    uv[i * 2 + 1] = (frontOnly && !front) ? -5 : p.getY(i) / (2 * h) + 0.5;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
function withCylUV(g, rep = 1, vh = 1) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI * 2) + 0.5) * rep;
    uv[i * 2 + 1] = (p.getY(i) / vh) * 0.5 + 0.5;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
function frontZ(x, y, w = HEAD.w, h = HEAD.h, d = HEAD.d, n = HEAD.n) {
  const v = 1 - Math.pow(Math.abs(x) / w, n) - Math.pow(Math.abs(y) / h, n);
  return v > 0 ? d * Math.pow(v, 1 / n) : 0;
}

// ------------------------------------------------------------------ wajah (decal kanvas)
const EXPR = {
  neutral:    { eyes: 'big', brows: 'neutral', mouth: 'smile_small' },
  happy:      { eyes: 'happy', brows: 'up', mouth: 'laugh', blush: true },
  proud:      { eyes: 'star', brows: 'up', mouth: 'smile', blush: true },
  surprised:  { eyes: 'wide', brows: 'up', mouth: 'o' },
  worried:    { eyes: 'big', brows: 'worried', mouth: 'wavy', sweat: true },
  determined: { eyes: 'narrow', brows: 'angry', mouth: 'flat' },
  deadpan:    { eyes: 'half', brows: 'neutral', mouth: 'flat' },
  sad:        { eyes: 'sad', brows: 'sad', mouth: 'frown' },
  smug:       { eyes: 'half', brows: 'up', mouth: 'smile', blush: false },
  serious:    { eyes: 'narrow', brows: 'angry', mouth: 'flat_down' },
  grin:       { eyes: 'happy', brows: 'up', mouth: 'laugh_big', blush: true },
  suspicious: { eyes: 'narrow', brows: 'neutral', mouth: 'flat' },
};
export function exprNames() { return Object.keys(EXPR); }

function drawFace(ctx, W, H, f, skin, face) {
  ctx.clearRect(0, 0, W, H);
  const ink = '#3a2218';
  const cx = W / 2;
  const ex = W * 0.245, ey = H * 0.585;                // posisi mata (jarak lebar, agak rendah)
  const rx = W * (face.eyeScale || 1) * 0.095, ry = H * (face.eyeScale || 1) * 0.165;
  const blink = f.blink || 0;
  const gz = f.gaze || [0, 0];
  const eyeKind = face.dotEyes ? 'dot' : f.eyes;
  const eyeCol = face.eyeColor || '#4a2a1c';

  const eye = (sx) => {
    const x = cx + sx * ex, y = ey;
    const flip = sx;
    if (eyeKind === 'dot') {
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.42, ry * 0.5, 0, 0, 7); ctx.fill(); return;
    }
    if (eyeKind === 'happy' || blink > 0.85) {            // ^ ^ tertutup
      ctx.strokeStyle = ink; ctx.lineWidth = W * 0.017; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y + ry * 0.35, rx * 0.95, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); return;
    }
    let sx_ = rx, sy_ = ry;
    if (eyeKind === 'wide') { sx_ *= 1.12; sy_ *= 1.12; }
    if (eyeKind === 'narrow') { sy_ *= 0.62; }
    if (eyeKind === 'half') { sy_ *= 0.8; }
    if (eyeKind === 'sad') { sy_ *= 0.95; }
    sy_ *= (1 - blink * 0.9);
    // sklera
    ctx.save();
    ctx.fillStyle = '#fffdf8'; ctx.strokeStyle = ink; ctx.lineWidth = W * 0.006;
    ctx.beginPath(); ctx.ellipse(x, y, sx_, sy_, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.clip();
    // iris
    const ir = (eyeKind === 'wide') ? 0.62 : 0.8;
    const ix = x + gz[0] * sx_ * 0.22, iy = y + gz[1] * sy_ * 0.18 + sy_ * 0.04;
    const g = ctx.createRadialGradient(ix, iy - sy_ * 0.2, 1, ix, iy, sx_ * ir * 1.2);
    g.addColorStop(0, '#7b4a33'); g.addColorStop(1, eyeCol);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ix, iy, sx_ * ir, sy_ * (eyeKind === 'wide' ? 0.66 : 0.86), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b0f0a'; ctx.beginPath(); ctx.ellipse(ix, iy + sy_ * 0.04, sx_ * ir * 0.5, sy_ * 0.42, 0, 0, 7); ctx.fill();
    if (eyeKind === 'star') {                               // kilau bintang ✦
      ctx.fillStyle = '#fff'; const s = sx_ * 0.42; ctx.beginPath();
      for (let k = 0; k < 8; k++) { const a = (Math.PI / 4) * k - Math.PI / 2; const r = k % 2 ? s * 0.25 : s; ctx.lineTo(ix - sx_ * 0.08 + Math.cos(a) * r, iy - sy_ * 0.12 + Math.sin(a) * r * 1.2); }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - sx_ * 0.28, iy - sy_ * 0.3, sx_ * 0.2, sy_ * 0.17, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ix + sx_ * 0.28, iy + sy_ * 0.28, sx_ * 0.09, sy_ * 0.08, 0, 0, 7); ctx.fill();
    }
    if (eyeKind === 'half' || eyeKind === 'sad') {          // kelopak
      ctx.fillStyle = skin; ctx.beginPath();
      const lid = eyeKind === 'half' ? 0.05 : 0.0;
      ctx.moveTo(x - sx_ * 1.2, y - sy_ * 1.2); ctx.lineTo(x + sx_ * 1.2, y - sy_ * 1.2);
      if (eyeKind === 'sad') { ctx.lineTo(x + flip * -sx_ * 1.2, y - sy_ * 0.1 + 0); ctx.lineTo(x + flip * sx_ * 1.2, y - sy_ * 0.75); }
      else { ctx.lineTo(x + sx_ * 1.2, y - sy_ * lid); ctx.lineTo(x - sx_ * 1.2, y - sy_ * lid); }
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // garis kelopak atas tebal + ujung keluar
    ctx.strokeStyle = ink; ctx.lineWidth = W * 0.014; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(x, y, sx_ * 1.02, sy_ * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.lineWidth = W * 0.011;
    ctx.beginPath(); ctx.moveTo(x + flip * sx_ * 0.98, y - sy_ * 0.28); ctx.lineTo(x + flip * sx_ * 1.22, y - sy_ * 0.5); ctx.stroke();
  };
  eye(-1); eye(1);
  const q = new THREE.Color(skin), garis = q.r + q.g + q.b < 0.3 ? '#c4836c' : ink;   // kulit gelap: mulut dan hidung memakai garis lebih terang

  // alis
  if (!face.noBrows) {
    ctx.strokeStyle = face.browColor || '#2a2336'; ctx.lineCap = 'round'; ctx.lineWidth = W * 0.026;
    const by = ey - ry * 1.38;
    const brow = (sx) => {
      const x = cx + sx * ex; let a = 0, up = 0, curve = 0.1;
      const b = f.brows;
      if (b === 'angry') { a = 0.32; } else if (b === 'worried') { a = -0.32; up = -ry * 0.1; }
      else if (b === 'up') { up = -ry * 0.35; curve = 0.18; } else if (b === 'sad') { a = -0.28; }
      const L = rx * 1.15;
      const x0 = x - L, x1 = x + L;
      const dy = Math.tan(a) * L;
      // a>0: ujung dalam turun (marah); sx<0 = kiri layar
      const yi = by + up + dy, yo = by + up - dy * 0.4;
      const inner = sx < 0 ? x1 : x0, outer = sx < 0 ? x0 : x1;
      ctx.beginPath(); ctx.moveTo(outer, yo); ctx.quadraticCurveTo((inner + outer) / 2, by + up - ry * curve * 2.2 + dy * 0.2, inner, yi); ctx.stroke();
    };
    brow(-1); brow(1);
  }
  // hidung
  ctx.strokeStyle = 'rgba(80,40,25,0.55)'; ctx.lineWidth = W * 0.007; ctx.lineCap = 'round';
  if (!face.noNose) { ctx.beginPath(); ctx.arc(cx, H * 0.735, W * 0.014, 0.2, Math.PI - 0.2); ctx.stroke(); }
  // blush
  if (f.blush || face.blush) {
    ctx.fillStyle = 'rgba(235,110,110,0.38)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * W * 0.335, H * 0.76, W * 0.05, H * 0.035, 0, 0, 7); ctx.fill(); }
  }
  // kumis / jenggot tipis
  if (face.mustache) {
    ctx.fillStyle = face.mustache; ctx.beginPath(); const my = H * 0.775;
    ctx.moveTo(cx, my - H * 0.02); ctx.quadraticCurveTo(cx - W * 0.1, my - H * 0.045, cx - W * 0.145, my + H * 0.025);
    ctx.quadraticCurveTo(cx - W * 0.06, my + H * 0.01, cx, my + H * 0.015);
    ctx.quadraticCurveTo(cx + W * 0.06, my + H * 0.01, cx + W * 0.145, my + H * 0.025);
    ctx.quadraticCurveTo(cx + W * 0.1, my - H * 0.045, cx, my - H * 0.02); ctx.fill();
  }
  if (face.stubble) {
    const r = rng(7); ctx.fillStyle = 'rgba(40,25,20,0.55)';
    for (let i = 0; i < 90; i++) { const a = r() * Math.PI, rr = r(); const x = cx + Math.cos(a) * W * 0.3 * rr * (r() > 0.5 ? 1 : -1), y = H * (0.82 + r() * 0.12); ctx.fillRect(x, y, 3, 3); }
  }
  // mulut
  const my = H * 0.835, mw = W * (face.mouthScale || 1) * 0.07;
  ctx.strokeStyle = garis; ctx.lineWidth = W * 0.011; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const m = f.mouth;
  if (m === 'smile' || m === 'smile_small') {
    const s = m === 'smile' ? 1 : 0.7;
    ctx.beginPath(); ctx.moveTo(cx - mw * s, my - H * 0.005); ctx.quadraticCurveTo(cx, my + H * 0.05 * s, cx + mw * s * 1.2, my - H * 0.018); ctx.stroke();
  } else if (m === 'laugh' || m === 'laugh_big') {
    const k = m === 'laugh_big' ? 1.45 : 1.0, w2 = mw * 1.35 * k, h2 = H * 0.075 * k;
    ctx.fillStyle = '#7a1f22'; ctx.beginPath(); ctx.moveTo(cx - w2, my - h2 * 0.25);
    ctx.quadraticCurveTo(cx, my - h2 * 0.1, cx + w2, my - h2 * 0.25); ctx.quadraticCurveTo(cx + w2 * 0.8, my + h2, cx, my + h2 * 1.05);
    ctx.quadraticCurveTo(cx - w2 * 0.8, my + h2, cx - w2, my - h2 * 0.25); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#e8737a'; ctx.beginPath(); ctx.ellipse(cx, my + h2 * 0.95, w2 * 0.6, h2 * 0.55, 0, 0, 7); ctx.fill(); ctx.restore();
  } else if (m === 'o') {
    ctx.fillStyle = '#7a1f22'; ctx.beginPath(); ctx.ellipse(cx, my + H * 0.012, W * 0.021, H * 0.032, 0, 0, 7); ctx.fill(); ctx.stroke();
  } else if (m === 'flat') {
    ctx.beginPath(); ctx.moveTo(cx - mw * 0.9, my); ctx.lineTo(cx + mw * 0.9, my); ctx.stroke();
  } else if (m === 'flat_down') {
    ctx.beginPath(); ctx.moveTo(cx - mw, my + H * 0.01); ctx.quadraticCurveTo(cx, my - H * 0.012, cx + mw, my + H * 0.01); ctx.stroke();
  } else if (m === 'wavy') {
    ctx.beginPath(); ctx.moveTo(cx - mw, my); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(cx - mw + (i + 0.5) * mw / 2, my + (i % 2 ? 1 : -1) * H * 0.014, cx - mw + (i + 1) * mw / 2, my); ctx.stroke();
  } else if (m === 'frown') {
    ctx.beginPath(); ctx.moveTo(cx - mw, my + H * 0.02); ctx.quadraticCurveTo(cx, my - H * 0.03, cx + mw, my + H * 0.02); ctx.stroke();
  }
  // keringat
  if (f.sweat) {
    const x = cx + W * 0.4, y = H * 0.27;
    ctx.fillStyle = '#cfe9f7'; ctx.strokeStyle = '#4f86a8'; ctx.lineWidth = W * 0.006;
    ctx.beginPath(); ctx.moveTo(x, y - H * 0.06); ctx.quadraticCurveTo(x + W * 0.04, y + H * 0.02, x, y + H * 0.045); ctx.quadraticCurveTo(x - W * 0.04, y + H * 0.02, x, y - H * 0.06); ctx.fill(); ctx.stroke();
  }
}

// ------------------------------------------------------------------ tekstur pakaian
function plaidTex(c1, c2) {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c2; ctx.globalAlpha = 0.85; ctx.fillRect(0, 0, w / 2, h); ctx.globalAlpha = 0.55; ctx.fillRect(0, 0, w, h / 2); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
  }, { repeat: [3, 2] });
}
function batikTex(bg, fg) {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); ctx.fillStyle = fg;
    const r = rng(11);
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(k * 1.256) * 11, y + Math.sin(k * 1.256) * 11, 7, 7, 0, 0, 7); ctx.fill(); } }
  }, { repeat: [3, 1.6] });
}
function mountainDecal() {
  return canvasTex(128, 128, (ctx) => {
    ctx.fillStyle = '#efe4c8'; ctx.beginPath(); ctx.moveTo(14, 98); ctx.lineTo(56, 28); ctx.lineTo(84, 70); ctx.lineTo(98, 52); ctx.lineTo(120, 98); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f0b25c'; ctx.beginPath(); ctx.arc(92, 34, 9, 0, 7); ctx.fill();
  });
}
function crestDecal() {
  return canvasTex(64, 64, (ctx) => {
    ctx.fillStyle = '#2f7a4a'; roundRect(ctx, 4, 4, 56, 56, 12); ctx.fill(); ctx.fillStyle = '#f2ecd0';
    ctx.beginPath(); ctx.moveTo(32, 14); ctx.lineTo(50, 32); ctx.lineTo(44, 32); ctx.lineTo(44, 48); ctx.lineTo(20, 48); ctx.lineTo(20, 32); ctx.lineTo(14, 32); ctx.closePath(); ctx.fill();
  });
}

// ------------------------------------------------------------------ pose
export const POSES = {
  idle:       { armL: [0.14, 0], armR: [0.14, 0], legL: 0, legR: 0, head: [0, 0, 0], torso: 0 },
  wave:       { armL: [0.14, 0], armR: [2.55, 0.2], legL: 0, legR: 0, head: [0, 0.1, 0.06], torso: 0 },
  point:      { armL: [0.14, 0], armR: [0.15, 1.45], legL: 0, legR: 0, head: [0, 0, 0], torso: 0 },
  hold_front: { armL: [-0.3, 0.9], armR: [-0.3, 0.9], legL: 0, legR: 0, head: [0.05, 0, 0], torso: 0 },
  hands_up:   { armL: [1.2, 0.5], armR: [1.2, 0.5], legL: 0, legR: 0, head: [-0.05, 0, 0], torso: 0 },
  shrug:      { armL: [0.9, 0.2], armR: [0.9, 0.2], legL: 0, legR: 0, head: [0, 0, 0.1], torso: 0 },
  talk:       { armL: [0.2, 0.2], armR: [0.7, 0.8], legL: 0, legR: 0, head: [0, 0.1, 0], torso: 0 },
  carry:      { armL: [0.14, 0], armR: [0.25, 0.55], legL: 0, legR: 0, head: [0, 0, 0], torso: 0 },
  sit:        { armL: [0.3, 0.3], armR: [0.3, 0.3], legL: 1.5, legR: 1.5, head: [0, 0, 0], torso: 0, rootY: -0.36 },
  kneel:      { armL: [0.3, 0.7], armR: [0.3, 0.7], legL: 1.55, legR: 1.55, head: [0.15, 0, 0], torso: 0.12, rootY: -0.40 },
};

// ------------------------------------------------------------------ pembangun karakter
export function buildChar(spec) {
  const S = spec;
  const skin = S.skin || '#c98f64';
  const face = Object.assign({}, S.face || {});
  const hairSpec = Object.assign({ style: 'ilham', color: '#24223a' }, S.hair || {});
  face.browColor = face.browColor || (hairSpec.style === 'bald' ? '#5a3a2a' : hairSpec.color);
  const top = Object.assign({ color: '#f4f1ea', sleeves: 'short' }, S.top || {});
  const bottom = Object.assign({ type: 'pants', color: '#2d3a6b' }, S.bottom || {});
  if (bottom.texture === 'batik') bottom.texture = batikTex(bottom.color, '#f2efe8');
  const shoeCol = S.shoes || '#3f6fc2';

  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = HIP_Y; root.add(hips);
  const torsoG = new THREE.Group(); torsoG.position.y = TORSO_Y; root.add(torsoG);
  const skinMat = clay(skin);
  const A = { root, hips, torsoG };

  // ---- kaki + sepatu
  A.legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.145, 0, 0); hips.add(leg);
    const L = 0.26;
    let legMesh;
    if (bottom.type === 'pants') {
      legMesh = mk(new THREE.CapsuleGeometry(0.125, L, 6, 14), bottom.texture ? clay('#fff', { map: bottom.texture }) : clay(bottom.color));
    } else if (bottom.type === 'shorts') {
      legMesh = mk(new THREE.CapsuleGeometry(0.115, L, 6, 14), skinMat);
      const sh = mk(new THREE.CapsuleGeometry(0.14, 0.06, 6, 14), clay(bottom.color)); sh.position.y = 0.1; legMesh.add(sh);
      if (bottom.patch && s === 1) {                       // tambalan di lutut
        const patch = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), new THREE.MeshLambertMaterial({ color: '#d9833a' }));
        patch.position.set(0, -0.06, 0.13); legMesh.add(patch);
      }
    } else {
      legMesh = mk(new THREE.CapsuleGeometry(0.105, L, 6, 14), skinMat);
    }
    legMesh.position.y = -L / 2 - 0.02; leg.add(legMesh);
    const shoe = mk(squircle(0.14, 0.085, 0.2, 3, 20), clay(shoeCol)); shoe.position.set(0, -L - 0.07, 0.07); leg.add(shoe);
    const sole = mk(squircle(0.142, 0.03, 0.202, 3, 16), clay(shoeCol), { outline: false }); sole.position.set(0, -L - 0.135, 0.07); leg.add(sole);
    A.legs.push(leg);
  }
  // rok / dress
  if (bottom.type === 'skirt' || bottom.type === 'dress') {
    const h = bottom.type === 'dress' ? 0.66 : 0.34;
    const g = new THREE.CylinderGeometry(0.34, bottom.type === 'dress' ? 0.5 : 0.44, h, 28, 1, true);
    const m = bottom.texture ? clay('#fff', { map: bottom.texture, side: THREE.DoubleSide }) : clay(bottom.color, { side: THREE.DoubleSide });
    const sk = mk(g, m); sk.position.y = bottom.type === 'dress' ? 0.12 : 0.17; hips.add(sk);
    const cap = mk(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 24), m, { outline: false }); cap.position.y = sk.position.y + h / 2; hips.add(cap);
  }

  // ---- badan
  const torsoGeo = withCylUV(squircle(0.315, 0.37, 0.24, 3.0, 32), 2, 0.72);
  let torsoMat = clay(top.color);
  if (top.plaid) torsoMat = clay('#fff', { map: plaidTex(top.plaid[0], top.plaid[1]) });
  const torso = mk(torsoGeo, torsoMat); torsoG.add(torso);
  if (top.decal === 'mountain') {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshLambertMaterial({ map: mountainDecal(), transparent: true }));
    d.position.set(0, 0.06, frontZ(0, 0.06, 0.37, 0.36, 0.27, 3.0) + 0.004); torso.add(d);
  }
  if (top.gambar) {                                       // hiasan depan baju (jas, kancing, renda)
    const t = canvasTex(256, 288, top.gambar);
    const d = new THREE.Mesh(withPlanarUV(squircle(0.315 * 1.012, 0.37 * 1.012, 0.24 * 1.03, 3.0, 32), 0.315, 0.37), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    torso.add(d);
  }
  if (top.pockets) for (const s of [-1, 1]) {
    const p = mk(rbox(0.15, 0.13, 0.03, 0.02), clay(top.pocketColor || top.color), { outline: false }); p.position.set(s * 0.15, 0.08, 0.27); torso.add(p);
  }
  if (top.collar) {
    const c = mk(squircle(0.2, 0.06, 0.15, 2.5, 20), clay(top.collar), { outline: false }); c.position.set(0, 0.35, 0.05); torso.add(c);
  }
  // ---- lengan
  A.arms = [];
  const longSleeve = top.sleeves === 'long';
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.365, 0.22, 0); torsoG.add(pivot);
    const armMat = longSleeve ? torsoMat : skinMat;
    const arm = mk(new THREE.CapsuleGeometry(0.098, 0.26, 6, 14), armMat); arm.position.y = -0.2; pivot.add(arm);
    if (!longSleeve) {                                      // lengan baju puffy
      const sl = mk(squircle(0.17, 0.15, 0.17, 2.4, 20), top.plaid ? torsoMat : clay(top.color)); sl.position.y = -0.02; pivot.add(sl);
    }
    const hand = mk(squircle(0.125, 0.115, 0.12, 2.3, 18), skinMat); hand.position.y = -0.42; hand.userData.hand = true; pivot.add(hand);
    A.arms.push({ pivot, side: s, hand });
  }
  // ---- ransel
  if (S.backpack) {
    const bp = S.backpackColor || '#2a3563', acc = S.backpackAccent || '#e9822f';
    const pack = mk(rbox(0.6, 0.74, 0.3, 0.1, 4), clay(bp)); pack.position.set(0, 0.0, -0.36); torsoG.add(pack);
    for (const s of [-1, 1]) {
      const pk = mk(rbox(0.1, 0.26, 0.2, 0.04), clay(acc)); pk.position.set(s * 0.33, -0.16, -0.36); torsoG.add(pk);
      const st = mk(rbox(0.1, 0.62, 0.06, 0.025), clay(bp), { outline: false }); st.position.set(s * 0.2, 0.06, 0.24); st.rotation.z = s * 0.06; torsoG.add(st);
    }
    const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshLambertMaterial({ map: crestDecal(), transparent: true }));
    cr.position.set(0, 0.12, -0.2); cr.rotation.y = Math.PI; torsoG.add(cr);
  }
  if (S.bag === 'plaid') {                                  // tas kain kotak-kotak di pelukan
    const bag = mk(rbox(0.5, 0.32, 0.26, 0.08), clay('#fff', { map: plaidTex('#c9533e', '#3f5fa8') }));
    bag.position.set(0.05, -0.1, 0.32); torsoG.add(bag);
  }

  // ---- kepala
  const headG = new THREE.Group(); headG.position.set(0, 0.8, 0); torsoG.add(headG);
  const headGeo = squircle(HEAD.w, HEAD.h, HEAD.d, HEAD.n, 44);
  const head = mk(headGeo, skinMat, { thick: 1.0 }); headG.add(head);
  // ear
  if (!S.hijab && !TUTUP_TELINGA.has(hairSpec.gaya)) for (const s of [-1, 1]) { const e = mk(squircle(0.07, 0.1, 0.06, 2.2, 14), skinMat, { thick: 0.8 }); e.position.set(s * (HEAD.w * 1.1 + 0.02), -0.06, -0.02); headG.add(e); }
  // wajah
  const fc = document.createElement('canvas'); fc.width = FACE_W; fc.height = FACE_H;
  const fctx = fc.getContext('2d');
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 4;
  const faceGeo = withPlanarUV(squircle(HEAD.w * 1.004, HEAD.h * 1.004, HEAD.d * 1.004, HEAD.n, 44), HEAD.w, HEAD.h);
  const faceMesh = new THREE.Mesh(faceGeo, new THREE.MeshLambertMaterial({ map: ftex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  headG.add(faceMesh);
  A.face = { state: {}, dirty: true };
  A.setFace = (f) => { A.face.state = Object.assign({}, EXPR.neutral, f); A.face.dirty = true; };
  A.drawIfNeeded = () => {
    if (!A.face.dirty) return; A.face.dirty = false;
    drawFace(fctx, FACE_W, FACE_H, A.face.state, skin, face); ftex.needsUpdate = true;
  };
  A.setFace(EXPR[S.expr || 'neutral'] || EXPR.neutral);

  // kacamata
  if (face.glasses) {
    const gm = new THREE.MeshLambertMaterial({ color: '#6a4a25' });
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 28), gm); r.position.set(s * 0.245 * HEAD.w * 2 * 0.5 * 1.0, -0.035, HEAD.d * 0.93); r.position.x = s * 0.2; headG.add(r);
    }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 6), gm); br.rotation.z = Math.PI / 2; br.position.set(0, 0.0, HEAD.d * 0.95); headG.add(br);
  }

  // ---- rambut / hijab
  const hm = shiny(hairSpec.color, 22, hairSpec.sheen || '#3a3a4c');
  if (S.hijab) buildHijab(headG, S.hijab);
  else buildHair(headG, hairSpec, hm, face, !!S.topi);
  if (S.topi && !S.topi.jerami) {                           // peci
    const g = new THREE.CylinderGeometry(HEAD.w * 0.93, HEAD.w * 1.09, 0.36, 32); g.scale(1, 1, 0.93);
    const p = mk(g, clay(S.topi.color || '#1c1b20')); p.position.set(0, HEAD.h * 0.98, -0.01); p.rotation.x = -0.06; headG.add(p);
    if (S.topi.lambang) { const e = mk(squircle(0.09, 0.08, 0.02, 2.2, 14), clay(S.topi.lambang), { thick: 0.5 }); e.position.set(0, HEAD.h * 1.0, HEAD.w * 0.95); headG.add(e); }
  }

  // ---- pose & animasi
  A.joints = { armL: [0.14, 0], armR: [0.14, 0], legL: 0, legR: 0, head: [0, 0, 0], torso: 0, rootY: 0 };
  A.headG = headG;
  A.apply = (j, t = 0, extra = {}) => {
    const a = A.arms;
    // arm: [out, fwd]; out positif = menjauhi badan
    a[0].pivot.rotation.set(-j.armL[1], 0, -j.armL[0]);
    a[1].pivot.rotation.set(-j.armR[1], 0, j.armR[0]);
    A.legs[0].rotation.x = -j.legL; A.legs[1].rotation.x = -j.legR;
    headG.rotation.set(j.head[0], j.head[1], j.head[2]);
    torsoG.rotation.z = j.torso || 0;
    hips.position.y = HIP_Y + (j.rootY || 0); torsoG.position.y = TORSO_Y + (j.rootY || 0);
    // napas
    const br = 1 + Math.sin(t * 2.4 + (S.phase || 0)) * 0.012;
    torso.scale.set(1, br, 1);
  };
  A.height = 2.0 * (S.height || 1);
  root.scale.setScalar(S.scale || 1);
  return A;
}

// ------------------------------------------------------------------ rambut
// garis rambut depan (y dunia kepala) sebagai fungsi x: tinggi di tengah dahi, turun ke pelipis
function hairlineY(x, base = 0.2) {
  const t = Math.abs(x) / HEAD.w;
  return base - 1.1 * Math.max(0, t - 0.55) ** 1.3;
}
function hairCap(thetaLen, base, tebal = 1.1) {
  const g = squircleCap(HEAD.w * tebal, HEAD.h * (tebal - 0.02), HEAD.d * tebal, HEAD.n, thetaLen, 100);
  const p = g.attributes.position, idx = g.index.array, keep = [], rapat = new Set();
  for (let i = 0; i < idx.length; i += 3) {
    let cx = 0, cy = 0, cz = 0;
    for (let k = 0; k < 3; k++) { cx += p.getX(idx[i + k]); cy += p.getY(idx[i + k]); cz += p.getZ(idx[i + k]); }
    cx /= 3; cy /= 3; cz /= 3;
    if (cz > 0.02 && cy < hairlineY(cx, base)) continue;     // buka dahi & wajah
    for (let k = 0; k < 3; k++) rapat.add(idx[i + k]);
    keep.push(idx[i], idx[i + 1], idx[i + 2]);
  }
  // titik yang masih melewati batas ditarik ke garis rambut supaya tepinya tidak bergerigi
  const [w, h, d, n] = [HEAD.w * tebal, HEAD.h * (tebal - 0.02), HEAD.d * tebal, HEAD.n], sisa = (a, b) => Math.max(0, 1 - Math.abs(a) ** n - Math.abs(b) ** n) ** (1 / n);
  for (const i of rapat) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), batas = hairlineY(x, base); if (z <= 0.02 || y >= batas) continue;
    if (z - 0.02 < batas - y) p.setXYZ(i, Math.sign(x) * w * sisa(y / h, 0.02 / d), y, 0.02); else p.setXYZ(i, x, batas, d * sisa(x / w, batas / h));
  }
  g.setIndex(keep);
  return g;
}
// helai tumpul berbentuk tetesan: pangkal di (0,0,0), menggantung ke bawah (-y)
function lockGeo(w, len, thick = 0.6, taper = 0.82) {
  const g = squircle(w, len / 2, w * thick, 2.3, 20);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < 0) { const k = 1 + (y / (len / 2)) * taper; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  }
  g.translate(0, -len / 2, 0); g.computeVertexNormals();
  return g;
}

function buildHair(headG, h, hm, face, bertopi) {
  const style = h.style;
  if (style === 'bald') return;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const r = rng(h.seed || 5);
  const add = (geo, pos, rot, thick = 0.9) => { const m = mk(geo, hm, { thick }); m.position.copy(pos); if (rot) m.rotation.set(...rot); headG.add(m); return m; };

  if (h.gaya) { const [p, b, t] = TUDUNG[h.gaya] || [0.64, 0.3, 1.09]; add(hairCap(Math.PI * p, b, t), V(0, 0, -0.02), null); return buatRambut(headG, h.gaya, hm, HEAD, bertopi); }

  // dome penutup kepala (miring: depan naik)
  const base = style === 'messy' ? 0.24 : 0.3;
  add(hairCap(Math.PI * (style === 'long' ? 0.66 : 0.62), base), V(0, 0.0, -0.02), null);

  if (bertopi) return;
  // gumpalan besar tumpul di atas/belakang (silhouette "chunky")
  const nC = style === 'bun' || style === 'rapi' ? 0 : 7;
  for (let i = 0; i < nC; i++) {
    const a = (i / nC) * Math.PI * 2 + r() * 0.5, b = 0.25 + r() * 0.75;
    const nx = Math.sin(b) * Math.sin(a), ny = Math.cos(b);
    let nz = Math.sin(b) * Math.cos(a); if (nz > 0.3) nz = -nz * 0.6;
    const px = nx * HEAD.w * 1.0, py = ny * HEAD.h * 0.98 + 0.05, pz = nz * HEAD.d * 1.0;
    const g = lockGeo(0.17 + r() * 0.05, 0.24 + r() * 0.12, 0.9, 0.55);
    g.rotateX(Math.PI);                                           // ujung menunjuk ke luar (+y)
    const m = mk(g, hm, { thick: 0.85 });
    m.position.set(px, py, pz);
    const dir = V(nx, ny + 0.25, nz).normalize();
    m.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    headG.add(m);
  }
  // poni miring: helai menggantung dari garis rambut, menyapu ke satu sisi
  const nF = style === 'messy' ? 7 : 6;
  for (let i = style === 'messy' ? 0 : 1; i < nF - 1; i++) {
    const u = -0.92 + (1.84 * i) / (nF - 1);
    const hairY = hairlineY(u * HEAD.w * 0.76, base) + 0.03;
    const x = u * HEAD.w * 0.76, z = frontZ(x, hairY) + 0.01;
    const len = (style === 'messy' ? 0.24 : 0.15) + 0.04 * Math.sin(i * 1.9 + 0.7) + (u < -0.2 ? 0.07 : 0);
    const m = mk(lockGeo(0.15, len, 0.4, 0.8), hm, { thick: 0.9 });
    m.position.set(x, hairY, z);
    m.rotation.set(0.35, 0, -0.75 + 0.5 * (u + 1) + 0.1 * Math.sin(i * 1.3));
    headG.add(m);
  }
  // ahoge
  if (style === 'ilham' || style === 'messy' || style === 'gray') {
    const pts = [V(0, 0, 0), V(0.0, 0.2, -0.01), V(0.1, 0.38, 0), V(0.27, 0.42, 0.02), V(0.34, 0.29, 0.02)];
    const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.036, 10, false);
    const a = mk(tube, hm, { thick: 0.7 }); a.position.set(-0.02, HEAD.h * 0.98 + 0.01, 0.04); a.rotation.z = -0.08; headG.add(a);
    const tip = mk(new THREE.SphereGeometry(0.036, 10, 10), hm, { thick: 0.7 });
    tip.position.copy(a.position).add(V(0.34 * Math.cos(-0.08), 0.29, 0.02)); headG.add(tip);
  }
  if (style === 'bun') {
    const bun = mk(new THREE.SphereGeometry(0.21, 18, 14), hm); bun.position.set(0, HEAD.h + 0.17, -0.06); headG.add(bun);
    if (h.ekor) { const tail = mk(new THREE.CapsuleGeometry(0.07, 0.28, 6, 10), hm); tail.position.set(0.0, HEAD.h + 0.08, -0.34); tail.rotation.x = 0.7; headG.add(tail); }
  }
  if (style === 'long') {
    const back = mk(squircle(0.5, 0.62, 0.14, 2.6, 24), hm, { thick: 0.9 }); back.position.set(0, -0.42, -0.34); headG.add(back);
    for (const s of [-1, 1]) { const side = mk(squircle(0.1, 0.5, 0.18, 2.4, 18), hm, { thick: 0.9 }); side.position.set(s * (HEAD.w * 0.98), -0.28, -0.12); headG.add(side); }
  }
}

function buildHijab(headG, color) {
  const hm = clay(color, { side: THREE.DoubleSide }), U = 56, L = 26, pos = [], idx = [], tepi = [];
  // kain membungkus kepala bulat: permukaan diputar mengelilingi sumbu wajah, terbuka di bagian muka
  for (let j = 0; j <= L; j++) for (let i = 0; i < U; i++) {
    const f = (i / U) * Math.PI * 2, naik = Math.sin(f), buka = 0.95 - 0.06 * Math.max(0, naik), a = buka + (Math.PI - buka) * (j / L), k = Math.min(1, (a - buka) / 0.55), s = 1.045 + 0.085 * k * k * (3 - 2 * k);
    const p = [Math.sin(a) * Math.cos(f) * HEAD.w * s, Math.sin(a) * naik * HEAD.h * s, Math.cos(a) * HEAD.d * s]; pos.push(...p); if (!j) tepi.push(new THREE.Vector3(...p));
    if (j < L) { const q = j * U + i, r = j * U + ((i + 1) % U); idx.push(q, q + U, r, r, q + U, r + U); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); headG.add(mk(g, hm, { thick: 1.0 }));
  headG.add(mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tepi, true), 72, 0.022, 8, true), hm, { outline: false }));
  // jatuhan kain di bahu, sedikit lebih panjang di depan
  const c = new THREE.LatheGeometry([[0.3, -0.34], [0.41, -0.4], [0.485, -0.48], [0.535, -0.57], [0.55, -0.65], [0.535, -0.67], [0.47, -0.655]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 48, Math.PI), v = c.attributes.position;
  for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i), b = Math.max(0, -0.4 - y) / 0.35, l = 1 + 0.025 * b * Math.sin(Math.atan2(z, x) * 9); v.setXYZ(i, x * l, y - 0.09 * b * Math.max(0, z / 0.6), z * 0.84 * l); }
  c.computeVertexNormals(); headG.add(mk(c, hm, { thick: 1.0 }));
}

export { EXPR, HEAD };
