// Salinan daftar tamu undangan ke Google Sheets.
// Kode ini berjalan di akun Google-mu sendiri dan hanya menerima kiriman yang membawa KUNCI di bawah.
// KUNCI sama dengan kata sandi: jangan bagikan kode ini kepada orang lain.
const KUNCI = '%KUNCI%';
const LEMBAR = 'Tamu';

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return jawab({ ok: false, salah: 'kiriman' }); }
  if (!d || d.kunci !== KUNCI) return jawab({ ok: false, salah: 'kunci' });
  if (d.aksi === 'cek') return jawab({ ok: true });
  const giliran = LockService.getScriptLock();
  if (!giliran.tryLock(20000)) return jawab({ ok: false, salah: 'sibuk' });
  try {
    const catatan = PropertiesService.getScriptProperties(), nama = 'undangan ' + d.kode, id = d.baru ? null : catatan.getProperty(nama);
    let file;
    if (id) {
      try { file = SpreadsheetApp.openById(id); } catch (x) { return jawab({ ok: false, salah: 'berkas' }); }
    } else {
      file = SpreadsheetApp.create(d.judul);
      file.getSheets()[0].setName(LEMBAR);
      catatan.setProperty(nama, file.getId());
    }
    tulis(file.getSheetByName(LEMBAR) || file.insertSheet(LEMBAR), d.baris);
    SpreadsheetApp.flush();
    return jawab({ ok: true, url: file.getUrl() });
  } catch (x) {
    return jawab({ ok: false, salah: 'galat', pesan: String(x) });
  } finally {
    giliran.releaseLock();
  }
}

// Baris baru ditulis dulu, sisa baris lama dikosongkan sesudahnya.
function tulis(lembar, baris) {
  const kurang = baris.length - lembar.getMaxRows(), lebar = baris[0].length;
  if (kurang > 0) lembar.insertRowsAfter(lembar.getMaxRows(), kurang);
  // tanda petik di depan membuat Sheets menyimpannya sebagai tulisan biasa, bukan rumus
  lembar.getRange(1, 1, baris.length, lebar).setValues(baris.map((b) => b.map((v) => (typeof v === 'string' && v ? "'" + v : v))));
  const sisa = lembar.getMaxRows() - baris.length;
  if (sisa > 0) lembar.getRange(baris.length + 1, 1, sisa, lebar).clearContent();
  if (lembar.getFrozenRows() < 1) {
    lembar.setFrozenRows(1);
    lembar.getRange(1, 1, 1, lebar).setFontWeight('bold');
    lembar.setColumnWidth(1, 220);
    lembar.setColumnWidth(4, 420);
  }
}

function jawab(v) {
  return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);
}
