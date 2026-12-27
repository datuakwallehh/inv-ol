// sudut-foto.mjs - sudut kamera untuk gambar kombinasi. Bentuk: { lihat: [x,y,z], dari: [x,y,z], f }.
// Tanpa isian = memakai sudut foto bawaan mesin (src/venue.js, bidikan "paviliun" atau "pelaminan"), yang sudah ikut menyesuaikan diri dengan adat dan bunga.
// Kunci "venue" berlaku untuk semua adat di venue itu, kunci "venue-adat" untuk satu kombinasi saja.
// Daftar ditulis di sini supaya hasilnya bisa diulang persis.
export const SUDUT = {
  // taman: lebih dekat supaya pelaminan mengisi sekitar setengah lebar, tapi tepi kolam dan ujung jembatan masih terlihat
  taman: { dari: [0, 6.6, 12.4], lihat: [0, 2.0, -1.0], f: 22 },
  // tanpa adat, bunga, dan waktu: paviliun bundar, sedikit lebih rendah dan dekat supaya rangkaian bunga di tiang terbaca
  'taman-tanpa': { dari: [0, 6.9, 12.6], lihat: [0, 2.7, -0.3], f: 25 },
  'taman-bunga': { dari: [0, 6.6, 12.3], lihat: [0, 2.95, -0.3], f: 25 },
  'taman-waktu': { dari: [0, 6.9, 12.6], lihat: [0, 2.7, -0.3], f: 25 },
  // gedung: tamu-tamu dipanggang jadi satu benda yang pusatnya sekitar (0.5, 0.9, 1.6). Salah satunya hanya terlihat kepalanya di pojok kiri bawah, jadi benda itu disembunyikan saat dipotret (tidak ada tamu lain yang masuk bingkai)
  // kebun: sama, benda tamu gabungan berpusat sekitar (0, 0.96, 3.1), yang masuk bingkai hanya potongan kepala di pojok kanan bawah
  kebun: { kotak: [[-0.4, 0.4, 2.8, 3.4, 0.8, 1.15]] },
  gedung: { kotak: [[0.3, 0.7, 1.4, 1.8, 0.8, 1.2]] },
};
export const sudutUntuk = (venue, adat) => SUDUT[`${venue}-${adat}`] || SUDUT[venue] || null;
