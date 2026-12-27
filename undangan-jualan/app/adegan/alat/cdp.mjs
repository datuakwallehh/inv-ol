// cdp.mjs - pengendali Chrome tanpa paket tambahan: menjalankan Chrome tanpa jendela dan bicara lewat DevTools Protocol.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

export async function bukaChrome({ lebar = 1280, tinggi = 800, port = 9391, skala = 1, ponsel = false } = {}) {
  const profil = mkdtempSync(join(tmpdir(), 'asep-chrome-'));
  const proses = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`, `--window-size=${lebar},${tinggi}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', '--mute-audio', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
  let daftar; for (let i = 0; i < 60; i++) { try { daftar = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (daftar.length) break; } catch {} await tidur(250); }
  const hal = daftar?.find((t) => t.type === 'page'); if (!hal) { proses.kill(); throw new Error('Chrome tidak mau terbuka'); }
  const ws = new WebSocket(hal.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('Tidak tersambung ke Chrome')); });
  let n = 0; const tunggu = new Map(), acara = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && tunggu.has(d.id)) { const [ok, no] = tunggu.get(d.id); tunggu.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } else if (d.method) acara.push(d); };
  const kirim = (method, params = {}) => new Promise((ok, no) => { const id = ++n; tunggu.set(id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  await kirim('Page.enable'); await kirim('Runtime.enable');
  const atur = (w, h, s = 1, hp = false) => kirim('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: s, mobile: hp });
  await atur(lebar, tinggi, skala, ponsel);
  const api = {
    kirim, atur, acara, tidur,
    async buka(url) { await kirim('Page.navigate', { url }); await tidur(200); },
    async jalankan(ekspresi) { const r = await kirim('Runtime.evaluate', { expression: ekspresi, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async tungguSampai(ekspresi, ms = 30000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (await api.jalankan(ekspresi)) return true; } catch {} await tidur(150); } throw new Error(`Menunggu terlalu lama: ${ekspresi}`); },
    async layar(berkas) { const { data } = await kirim('Page.captureScreenshot', { format: 'png' }); const { writeFileSync } = await import('node:fs'); writeFileSync(berkas, Buffer.from(data, 'base64')); },
    async tutup() { try { ws.close(); } catch {} proses.kill(); await tidur(300); try { rmSync(profil, { recursive: true, force: true }); } catch {} },
  };
  return api;
}
