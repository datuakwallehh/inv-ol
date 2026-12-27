# Undangan digital

## Memakai
1. Klik dua kali `Mulai.command`. Halaman admin terbuka di browser: http://localhost:4173/admin
2. Pertama kali, buat kata sandi admin sendiri (minimal 8 huruf atau angka).
3. Halaman pertama berisi semua undangan. Tekan **Buat undangan baru** untuk pasangan berikutnya, atau **Kelola** untuk membuka yang sudah ada. Isi, tamu, tautan, dan ucapan tiap pasangan terpisah. **Hapus** membuang satu undangan beserta tamu dan jawabannya untuk selamanya.
4. Tab **Isi undangan**: isi data, lalu tekan **Simpan**. Undangan langsung ikut berubah. Yang wajib hanya nama panggilan, tanggal, jam mulai, dan nama tempat.
   Di bagian **Venue**, pilih **Outdoor, taman kolam** (pelaminan di tengah kolam), **Outdoor, pesta kebun** (pelaminan di halaman rumput, tanpa kolam), atau **Indoor, gedung**. Bisa diganti kapan saja, isi undangan tetap sama.
   Di bagian **Waktu**, pilih **Senja**, **Siang cerah**, atau **Malam penuh lampu**. Ini hanya mengubah cahaya di venue, bukan jam acara.
   Di bagian **Tema bunga**, pilih Putih klasik, Rustik, Tropis, Hujan wisteria, Mawar merah, Padang bunga, atau Peoni pastel. Jenis bunga, warna, dan susunannya ikut berganti, begitu juga warna dinding, karpet, dan taplak di gedung. Dengan Putih klasik, warna ruangan mengikuti dekorasi adat yang dipilih.
   Di bagian **Dekorasi adat**, pilih satu dari 14 suku atau **Tanpa adat**. Pelaminan, hiasan, dan busana tokoh mempelai ikut berganti, di semua venue.
   Di bagian **Karakter mempelai**, pilih warna kulit (delapan pilihan dari putih sampai hitam) model rambut (tujuh untuk pria, delapan untuk wanita), dan kerudung untuk mempelai wanita berikut warnanya. Saat kerudung dipakai, pilihan rambut wanita disembunyikan. Kerudung dipakai bersama busana dan hiasan kepala adat yang dipilih. Gambar di atasnya langsung berubah dan bisa diputar.
   Di bagian **Bacaan dan doa**, pilih agama mempelai. Islam menampilkan Q.S. Ar-Rum ayat 21 dan doa pengantin; Kristen, Katolik, Hindu, Buddha, dan Khonghucu punya bacaannya sendiri. Semua teks bisa diubah, atau pilih **Tulis sendiri**. Bacaan pertama tampil di lembar Kedua mempelai, bacaan kedua dibacakan Pak Surya dan punya bagian sendiri di Daftar isi.
   Tanggal, jam, nama tempat, dan alamat dari bagian **Acara** tampil di papan pengumuman, di halaman pembuka, dan di bagian Tanggal dan lokasi, lengkap dengan tombol peta dan kalender.
5. Tab **Tamu**, ada dua cara yang bisa dipakai bersamaan:
   - **Satu tautan untuk semua tamu**: tekan **Buat tautan**, lalu kirim ke siapa saja. Tamu mengetik namanya sendiri dan otomatis masuk ke daftar. Kalau tersebar terlalu luas, tekan **Matikan** atau **Ganti tautan**. Tamu yang sudah mengisi nama tetap bisa membuka undangannya.
   - **Tautan pribadi**: tulis satu nama per baris, lalu kirim tautan tiap tamu lewat **Salin pesan** atau **Kirim WhatsApp**.
6. Tab **Jawaban dan ucapan**: lihat siapa yang datang, sembunyikan ucapan, atau unduh untuk Excel.

## Siapa yang bisa membuka
- Pemegang tautan pribadi. Tautan pribadi yang diteruskan ke orang lain tetap bisa dibuka orang itu.
- Siapa pun yang memegang tautan bersama selama masih menyala, setelah mengisi nama. Undangan mengenali tamu dari browser yang ia pakai: di HP atau browser lain ia mengisi nama lagi, dan namanya bisa muncul dua kali. Hapus salah satunya, atau kirim tautan pribadinya lewat **Lainnya**, **Salin tautan**.
- Menghapus tamu mematikan tautan pribadinya. Tautan yang salah menampilkan "Tautan tidak dikenali".

## Data
Semua tersimpan di folder `data` (database dan `unggahan`). Untuk cadangan, matikan undangan lalu salin folder itu. Jangan membagikannya, isinya daftar tamu dan rekening semua pasangan. Satu kata sandi admin membuka semua undangan, jadi jangan berikan kepada pasangan.

## Salinan di Google Sheets
Pilihan, tidak wajib. Data utama tetap di folder `data`. Yang disalin hanya nama tamu, kehadiran, jumlah orang, ucapan, dan waktu menjawab. Rekening, kata sandi, dan tautan pribadi tidak ikut.

1. Di halaman Semua undangan, bagian **Salinan di Google Sheets**, tekan **Hubungkan** dan ikuti langkahnya. Cukup sekali untuk semua pasangan.
2. File tiap pasangan dibuat otomatis setelah ada tamu pertama. Buka lewat **Kelola**, tab **Jawaban dan ucapan**, **Buka di Google Sheets**.
3. Untuk membagikannya ke mempelai, pakai tombol Share di file itu. Berikan akses lihat saja.

Salinannya satu arah: perubahan di Sheets akan tertimpa, jadi ubah data tamu lewat admin. Perubahan dikirim sekitar 10 detik kemudian, paling sering semenit sekali per undangan. Kalau Google atau internet bermasalah, tamu tetap bisa menjawab dan salinannya dicoba lagi otomatis. Kode yang dipasang di Google berisi kunci rahasia, jangan dibagikan. Menghapus undangan di admin tidak menghapus file Sheets-nya.

## Memasang di internet
Perlu hosting yang bisa menjalankan Node.js 22 atau lebih baru, dengan penyimpanan tetap dan HTTPS. Hosting yang hanya menerima halaman statis tidak cukup.
- Perintah: `node server.mjs`
- Pengaturan: `HOST=0.0.0.0`, `PORT` dari hosting, `DATA_DIR` ke penyimpanan tetap, `ADMIN_PASSWORD` untuk kata sandi awal, dan `PERCAYA_PROXY=1` hanya bila hosting memakai proxy.
- Kamera photobox hanya menyala lewat HTTPS atau di `localhost`.

## Mengubah tampilan
Bacaan bawaan tiap agama dan sumbernya ada di `bacaan.mjs`. Kode ketiga venue ada di `src` (`taman.js`, `kebun.js`, dan `gedung.js`), perlengkapan yang dipakai bersama kedua venue outdoor di `src/halaman.js`, cahaya siang, senja, dan malam di `src/suasana.js`, prasmanan, panggung musik, gerobak, dan tikar di `src/sudut.js`, tamu lain di `src/tamu.js`, kejutan tiap lentera di `src/kejutan.js`, dekorasi adat di `src/adat.js` dan `src/motif.js`, nama dan cirinya di `daftar-adat.mjs`, tema bunga di `src/bunga.js` dan `daftar-bunga.mjs`, pilihan karakter mempelai di `src/tokoh.js` dan `daftar-karakter.mjs`, lalu digabung menjadi `app.js` dan `karakter.js` (gambar pratinjau di admin). Halaman admin: `admin.html`, `admin.css`, `admin.js`.
