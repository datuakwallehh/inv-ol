#!/bin/zsh
# Klik dua kali untuk menyalakan undangan di komputer ini.
cd "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
URL="http://localhost:4173/admin"
if curl -fs -o /dev/null "http://localhost:4173/api/admin/status"; then open "$URL"; echo "Undangan sudah menyala. Halaman admin dibuka di browser."; exit 0; fi
if ! command -v node >/dev/null; then echo "Node.js belum terpasang. Unduh versi 22 atau lebih baru di https://nodejs.org, lalu klik dua kali file ini lagi."; exit 1; fi
( sleep 2; open "$URL" ) &
echo "Undangan menyala selama jendela ini terbuka."
exec node --no-warnings server.mjs
