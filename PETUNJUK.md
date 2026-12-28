# Petunjuk: halaman jualan undangan digital 3D

Halaman ini berjalan di komputer Anda sendiri. Belum ada yang diterbitkan ke internet.

## Menyalakan

1. Pasang Node.js (versi LTS) dari https://nodejs.org kalau belum ada.
2. Klik dua kali **Mulai.command**. Browser terbuka sendiri di `http://127.0.0.1:4200/`.
   - Jika macOS menolak karena berkas dari luar: klik kanan Mulai.command, pilih **Buka**, lalu **Buka** lagi.
   - Jika tidak bisa diklik dua kali, buka Terminal di folder ini lalu ketik `node server.mjs`.
3. Biarkan jendela hitam tetap terbuka selama halaman dipakai. Untuk mematikan, tekan **Ctrl+C** atau tutup jendelanya.

Supaya HP di Wi-Fi yang sama bisa membuka: klik dua kali **Mulai-WiFi.command**, lalu buka alamat yang tertulis di jendelanya. Siapa pun di Wi-Fi itu yang tahu alamatnya bisa melihat halaman. Untuk kembali ke komputer ini saja, matikan lalu pakai **Mulai.command**.

Port lain (bila 4200 terpakai): `PORT=4300 node server.mjs`. Jangan pakai port 4190, karena Safari dan iPhone memblokirnya. Port 4173 tidak boleh dipakai karena milik undangan asli.

## Mengisi harga, nomor WhatsApp, dan nama merek

Semuanya ada di satu berkas: **setelan.json**. Buka dengan TextEdit atau editor teks lain, ubah, simpan. **Tidak perlu menyalakan ulang**: muat ulang halaman di browser, perubahan langsung terbaca.

Selama masih kosong, halaman menyembunyikan bagian harga, dan tombol pesan menjelaskan bahwa kontak belum diisi.

### Isi bawaan (semua kosong)

```json
{
  "merek": "",
  "whatsapp": "",
  "paket": []
}
```

### Contoh pengisian

Semua nama, harga, dan nomor di bawah ini **CONTOH**. Ganti dengan milik Anda sendiri.

```json
{
  "merek": "Nama Usaha CONTOH",
  "whatsapp": "0812 0000 0000",
  "paket": [
    {
      "nama": "Paket Contoh A",
      "harga": "Rp 000.000",
      "isi": ["Butir isi contoh satu", "Butir isi contoh dua"]
    },
    {
      "nama": "Paket Contoh B",
      "harga": "Rp 000.000",
      "isi": ["Butir isi contoh satu"]
    }
  ]
}
```

### Aturan isian

| Kolom | Isi | Catatan |
|---|---|---|
| `merek` | nama usaha, tulisan | Maksimal 80 huruf. Kosongkan bila belum ada. |
| `whatsapp` | nomor seluler Indonesia | Boleh `0812...`, `+62 812...`, atau `62812...`, dengan spasi atau tanda hubung. Otomatis dirapikan menjadi `62812...`. |
| `paket` | daftar paket | Maksimal 12. Kosongkan `[]` bila belum mau menampilkan harga. |
| `paket[].nama` | nama paket | Wajib. Paket tanpa nama dilewati. |
| `paket[].harga` | harga, ditulis apa adanya | Contoh format: `"Rp 000.000"`. Kosongkan bila tidak mau menampilkan. |
| `paket[].isi` | daftar butir isi paket | Setiap butir berupa tulisan. |

Semua tulisan memakai tanda kutip ganda `"..."`, dipisah koma, dan tidak ada koma setelah butir terakhir.

### Bila ada yang salah

Server tidak berhenti. Nilai yang salah diabaikan, dan alasannya ditulis di jendela hitam yang tadi dibuka, diawali `[setelan]`. Contoh: nomor yang bukan nomor seluler Indonesia akan dikosongkan, sedangkan JSON yang rusak (lupa koma atau kutip) membuat setelan terakhir yang benar tetap dipakai.

Untuk memastikan hasilnya, buka `http://127.0.0.1:4200/api/setelan`.

## Pesanan

Halaman ini **tidak punya formulir pesanan dan tidak menyimpan data pengunjung**. Pesanan masuk lewat WhatsApp Anda sendiri, dari nomor yang Anda isi di atas.

## Tes otomatis (untuk pengembang)

```
node --test tes/server.test.mjs
```

Tes memakai port 4192 dan folder sementara, jadi tidak menyentuh isi `publik/`, `adegan/`, maupun `setelan.json` yang asli.

## Berkas

| Berkas | Fungsi |
|---|---|
| `server.mjs` | server |
| `setelan.json` | harga, nomor, merek |
| `Mulai.command` | klik dua kali untuk menyalakan |
| `publik/` | halaman jualan, disajikan di `/` |
| `adegan/` | demo 3D dan gambar, disajikan di `/adegan/` |
