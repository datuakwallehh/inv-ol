#!/bin/bash
# Klik dua kali untuk menyalakan halaman jualan di komputer ini.
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js belum terpasang di komputer ini."
  echo "Pasang dulu dari https://nodejs.org (pilih versi LTS), lalu klik dua kali berkas ini lagi."
  read -n 1 -s -r -p "Tekan sembarang tombol untuk menutup..."
  exit 1
fi

PORT="${PORT:-4200}"
export PORT
( sleep 1.5; open "http://127.0.0.1:${PORT}/" ) &

echo "Menyalakan halaman jualan. Biarkan jendela ini terbuka."
echo "Untuk mematikan: tekan Ctrl+C atau tutup jendela ini."
echo
node server.mjs
echo
read -n 1 -s -r -p "Server berhenti. Tekan sembarang tombol untuk menutup..."
