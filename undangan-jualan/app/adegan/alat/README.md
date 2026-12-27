# Alat untuk halaman contoh 3D (/adegan/)

Semua dijalankan dari folder `app/adegan/` dengan Node 22 dan Chrome (macOS). Tidak ada paket tambahan, tidak ada layanan berbayar, dan `undangan-digital` hanya dibaca.

| Perintah | Fungsi |
|---|---|
| `node alat/bangun.mjs` | Menyalin `index.html`, `app.js`, `gaya.css`, dan `aset/font` dari `undangan-digital`, membetulkan jalur ke `/adegan/`, dan menambal satu hal di `app.js` (musik tidak menyala sendiri saat Masuk). Jangan sunting hasilnya dengan tangan; ubah `bangun.mjs`. |
| `node alat/pilihan.mjs` | Membuat `pilihan.json` dari `daftar-adat.mjs`, `daftar-bunga.mjs`, `daftar-waktu.mjs`, `daftar-karakter.mjs`. |
| `node alat/foto.mjs` | Membuat gambar **semua gabungan** tempat x adat x bunga x waktu (945) ke `gambar/` dari mesin 3D asli, 960x630, sekitar 130 KB per gambar. Nama: `<tempat>-<adat atau tanpa>[-<bunga>][-<waktu>].jpg`, bunga dan waktu bawaan tidak ditulis. Pilihan: `--venue=taman`, `--bagian=utama` (45 gambar), `--hanya=taman-jawa,gedung-bali-rustik-malam`, `--lanjut` (lewati yang sudah ada), `--keluar=/folder/lain`. Jendela kecil lebih cepat dan hasilnya sama: `LEBAR=480 TINGGI=320`. Tiga tempat boleh jalan bersamaan dengan `PORT` berbeda (4191, 4201, 4211), total sekitar 30 menit. Potret ke folder lain dulu, baru dipindahkan ke `gambar/`. |
| `alat/pasangan-foto.mjs` | Daftar pasangan contoh di gambar (warna kulit, rambut, kerudung), satu pasangan untuk tiap tempat + adat. |
| `node alat/lembar.mjs` | Lembar ringkasan semua gambar (45 per lembar, satu lembar untuk tiap bunga + waktu) di `/tmp/asep-lembar/` untuk dilihat dengan mata. |
| `node alat/uji-demo.mjs` | Menguji demo di 390x844 dan 1280x800 untuk tiga venue (catatan contoh, kabar `siap`, tanpa galat CSP, musik diam, RSVP tidak terkirim). Tangkapan layar ke `/tmp/asep-uji-demo/`. |
| `PORT=4191 node alat/server-uji.mjs` | Server uji kecil dengan CSP yang sama seperti produksi. |

## Kalau ada adat, bunga, atau waktu baru di undangan-digital

1. `node alat/pilihan.mjs`
2. Tambahkan kuncinya ke daftar putih di `demo.js` (ADAT, BUNGA, WAKTU).
3. `node alat/bangun.mjs`
4. Isi pasangan contohnya di `alat/pasangan-foto.mjs` (kalau adat atau tempat baru), lalu `node alat/foto.mjs --lanjut`, lalu `node alat/lembar.mjs` dan lihat hasilnya.
5. `node alat/uji-demo.mjs`

## Sudut kamera

`alat/sudut-foto.mjs` berisi sudut per venue atau per kombinasi `venue-adat`. Tanpa isian dipakai sudut bawaan mesin (sudah menyesuaikan adat dan bunga). Taman dipotret agak dekat (pelaminan sekitar setengah lebar gambar) dengan tepi kolam dan ujung jembatan masih terlihat; sudut paviliun (tanpa adat, bunga, waktu) punya kunci sendiri: `taman-tanpa`, `taman-bunga`, `taman-waktu`. Di gedung, tamu yang terpanggang jadi satu benda disembunyikan lewat `kotak` karena kepalanya mengintip di pojok kiri bawah.

`foto.mjs` juga menyembunyikan anak yang berlari mengelilingi venue (posisinya bergantung waktu) supaya gambar selalu sama. `foto.mjs` menambal `app.js` hanya di memori (membuka `window.__dunia.foto`); berkas di disk tidak berubah.

## Karakter mempelai

`node alat/bangun.mjs` juga menyalin `karakter.js` (boneka 3D di halaman jualan) dan menulis `daftar-karakter.js` (daftar pilihan untuk `demo.js`). Kalau pilihan karakter di undangan-digital berubah, jalankan `alat/pilihan.mjs` dan `alat/bangun.mjs`.
