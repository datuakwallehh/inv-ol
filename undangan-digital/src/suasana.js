// suasana.js - warna ruangan mengikuti tema bunga atau adat, dan cahaya mengikuti pilihan waktu.
// Nama pilihan waktu untuk halaman admin ada di daftar-waktu.mjs.
import * as THREE from 'three';
import { KARPET } from './adat.js';

// dinding: [atas, bawah]; lis: panel dan tirai; kain: taplak, kursi, papan; tua: bidang gelap di belakang tulisan
const TEMA = {
  rustik: { dinding: ['#7a5236', '#97683f'], papan: true, lis: '#efe3cc', kain: '#b98f5c', tua: '#5b3b26', gelap: '#3d281a', dasar: '#3a2618', karpet: ['#8a5f3a', '#9b6f47'], emas: '#c07f3c', atap: '#96603a', lantai: [226, 202, 164] },
  tropis: { dinding: ['#e2a45c', '#f0c583'], lis: '#fbf1dc', kain: '#1f8562', tua: '#17573a', gelap: '#1c4a35', dasar: '#17432f', karpet: ['#1f6f4f', '#2a8260'], emas: '#e0a030', atap: '#c9983f', lantai: [238, 226, 200] },
  wisteria: { dinding: ['#8878bb', '#b0a1d4'], lis: '#f6f0f6', kain: '#8572b6', tua: '#4a3b70', gelap: '#3a3058', dasar: '#352a52', karpet: ['#6c5a9a', '#7a68a8'], emas: '#d9b56a', atap: '#7c6aa8', lantai: [232, 226, 232] },
  merah: { dinding: ['#5a1220', '#821e30'], lis: '#ecd9b0', kain: '#92202f', tua: '#4a0e1a', gelap: '#33101a', dasar: '#2c0a12', karpet: ['#8f1828', '#a32233'], emas: '#d9a336', atap: '#8a1c2d', lantai: [232, 214, 188] },
  padang: { dinding: ['#86b184', '#b7d3a2'], lis: '#fbf6e3', kain: '#eebc4e', tua: '#3f6b49', gelap: '#33583e', dasar: '#38603f', karpet: ['#6f9d5c', '#7fae6a'], emas: '#e2a63a', atap: '#cf8f42', lantai: [240, 232, 208] },
  pastel: { dinding: ['#eeb094', '#f7d0ba'], lis: '#fff6ec', kain: '#eda59c', tua: '#9c5257', gelap: '#7a4a48', dasar: '#8a5a50', karpet: ['#e2a598', '#ecb9aa'], emas: '#d9a868', atap: '#d98f85', lantai: [246, 232, 220] },
};
const DASAR = { dinding: ['#1b4f4a', '#2d6f68'], lis: '#e8dbba', kain: '#2b6d68', tua: '#1d544e', gelap: '#17403f', dasar: '#12322f', karpet: ['#1f5b55', '#286a63'], emas: '#d9a336', atap: '#2b6d68', lantai: [228, 218, 194] };

const hsl = {}, hex = (h, s, l) => '#' + new THREE.Color().setHSL(h, s, l).getHexString();
/** Warna satu ruangan. Tema bunga didahulukan; tanpa tema, dinding dan kain mengambil warna karpet adat. */
export function palet(bunga, adat) {
  let p = DASAR;
  if (TEMA[bunga]) p = TEMA[bunga];
  else if (KARPET[adat]) {
    const k = KARPET[adat], pokok = adat === 'batak' ? k[1] : k[0]; new THREE.Color(pokok).getHSL(hsl); const { h } = hsl, s = Math.min(hsl.s, 0.62);
    p = { ...DASAR, dinding: [hex(h, s * 0.86, 0.2), hex(h, s * 0.8, 0.33)], kain: hex(h, s * 0.88, 0.31), tua: hex(h, s * 0.9, 0.2), gelap: hex(h, s * 0.8, 0.14), dasar: hex(h, s * 0.8, 0.1), karpet: k };
  }
  // warna bawaan yang tertulis di kode venue diganti lewat peta ini
  const ganti = (kain) => (p === DASAR ? {} : { '#2b6d68': kain, '#1d544e': p.tua, '#17403f': p.gelap, '#12322f': p.dasar, '#d9a336': p.emas, '#e8dbba': p.lis });
  return { ...p, tema: !!TEMA[bunga], gedung: ganti(p.kain), taman: TEMA[bunga] ? ganti(p.atap) : {} };
}

// kali dan daun: pengali warna untuk gambar bunga dan daun, karena gambar itu tidak terkena lampu
export const WAKTU = {
  '': { kali: [1, 1, 1], daun: [1, 1, 1], pendar: 1, kunang: 46, langit: ['#1d4a55', '#5e8f86', '#e6c98c'], semak: '#17403f' },
  siang: {
    kali: [1.12, 1.1, 1.04], daun: [1.75, 1.55, 0.95], pendar: 0.4, kunang: 0, langit: ['#63b4dd', '#a9dcec', '#eaf6ea'], semak: '#4c9a55', kabut: '#b9dfe2',
    rumput: ['#6fae58', 'rgba(70,140,70,.30)', 'rgba(178,214,110,.30)', 'rgba(206,232,140,.40)', 'rgba(88,158,76,.5)', 'rgba(62,128,70,.35)'], air: ['#62bccb', '#4aa9bd', '#6cc4c4', '#b4e2cd'],
    taman: { langit: ['#ffffff', '#9dbb8c', 2.7], utama: ['#fff1d2', 2.5], lampu: 2, isian: 0.7, senter: 0 }, gedung: { langit: ['#fffaf2', '#b9b4a0', 2.35], utama: ['#fff0d4', 1.75], lampu: 5, isian: 0.75, senter: 2 },
  },
  malam: {
    kali: [0.6, 0.62, 0.78], daun: [0.36, 0.5, 0.74], pendar: 1.35, kunang: 90, langit: ['#0a1730', '#16304f', '#2b4c66'], semak: '#0b2230', bulan: true, kabut: '#0c1c30',
    air: ['#123c5c', '#0e2f4c', '#154462', '#225a6c'],
    taman: { langit: ['#8fa6dc', '#1f3140', 1.35], utama: ['#a9bfff', 0.95], lampu: 17, isian: 0.62, senter: 14 }, gedung: { langit: ['#ffdcb0', '#4a4250', 1.12], utama: ['#ffcf98', 0.95], lampu: 19, isian: 0.62, senter: 11 },
  },
};
