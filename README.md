# Undangan Digital

Dua aplikasi dalam satu repo:

| Folder | Isi | Alamat di komputer sendiri |
| --- | --- | --- |
| `undangan-digital/` | Undangan pernikahan 3D dan halaman admin | http://localhost:4173 (admin: `/admin`) |
| `undangan-jualan/app/` | Website jualan dengan foto dan demo tiap kombinasi | http://localhost:4190 |

## Menjalankan

Perlu [Node.js](https://nodejs.org) versi 22.16 atau lebih baru. Tidak ada paket lain yang perlu dipasang.

```sh
node undangan-digital/server.mjs
node undangan-jualan/app/server.mjs
```

Di Mac, bisa juga klik dua kali `Mulai.command` di folder masing-masing.

## Data

Data undangan, tamu, dan ucapan disimpan di `undangan-digital/data/`. Folder itu dibuat otomatis saat pertama dijalankan dan sengaja tidak ikut ke GitHub. Cadangkan sendiri secara terpisah.

Petunjuk lengkap ada di `PETUNJUK.md` pada tiap aplikasi.
