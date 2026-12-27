#!/bin/bash
# Klik dua kali: halaman jualan juga bisa dibuka dari HP di Wi-Fi yang sama.
cd "$(dirname "$0")" || exit 1
export WIFI=1
exec ./Mulai.command
