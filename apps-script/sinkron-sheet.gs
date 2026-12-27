/**
 * Sinkronisasi otomatis booking Agung Edukasi ke Google Sheet.
 * Cara pasang ada di tab "Petunjuk" pada spreadsheet dan di README.md.
 *
 * Properti Skrip yang dibutuhkan (Setelan Project > Properti Skrip):
 *   SUPABASE_URL       contoh: https://xxxxx.supabase.co
 *   SUPABASE_ANON_KEY  anon / publishable key (sama dengan di Vercel)
 *   TOKEN_SHEET        hasil: select nilai from public.rahasia where nama = 'token_sheet';
 *
 * Kolom A sampai L dikelola sistem dan ditimpa tiap sinkronisasi.
 * Kolom M sampai O (TEAM 1 sampai 3) diisi manual dan tidak pernah disentuh.
 * Kolom P menyimpan ID sistem sebagai kunci pencocokan baris, jadi baris boleh diurutkan atau difilter.
 */
var NAMA_TAB = 'Rekap Booking';
var KOLOM_SISTEM = 12;   // A sampai L
var KOLOM_ID = 16;       // P
var STATUS = { pending: 'Antrean', deal: 'Deal', ditolak: 'Ditolak' };
var BAYAR = { belum_bayar: 'Belum bayar', dp: 'DP', lunas: 'Lunas', dibatalkan: 'Dibatalkan' };

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Agung Edukasi')
    .addItem('Sinkron sekarang', 'sinkron')
    .addItem('Pasang sinkron otomatis', 'pasang')
    .addToUi();
}

/** Jalankan sekali: membuat pemicu tiap 1 menit, lalu langsung sinkron. */
function pasang() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'sinkron') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('sinkron').timeBased().everyMinutes(1).create();
  sinkron();
}

function tanggalDariIso(iso) {
  var p = String(iso).slice(0, 10).split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

function ambilData() {
  var props = PropertiesService.getScriptProperties();
  var url = props.getProperty('SUPABASE_URL');
  var key = props.getProperty('SUPABASE_ANON_KEY');
  var token = props.getProperty('TOKEN_SHEET');
  if (!url || !key || !token) throw new Error('Properti skrip belum lengkap: SUPABASE_URL, SUPABASE_ANON_KEY, TOKEN_SHEET.');
  var res = UrlFetchApp.fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/rekap_booking', {
    method: 'post',
    contentType: 'application/json',
    headers: { apikey: key, Authorization: 'Bearer ' + key },
    payload: JSON.stringify({ token: token }),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error('Supabase menolak permintaan (' + res.getResponseCode() + '): ' + res.getContentText().slice(0, 200));
  return JSON.parse(res.getContentText());
}

function sinkron() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;   // sinkron lain sedang berjalan
  try {
    var data = ambilData();
    var sh = SpreadsheetApp.getActive().getSheetByName(NAMA_TAB);
    if (!sh) throw new Error('Tab "' + NAMA_TAB + '" tidak ditemukan.');

    var terakhir = sh.getLastRow();
    var jumlah = Math.max(0, terakhir - 1);
    var ids = jumlah ? sh.getRange(2, KOLOM_ID, jumlah, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    var blok = jumlah ? sh.getRange(2, 1, jumlah, KOLOM_SISTEM).getValues() : [];
    var posisi = {};
    ids.forEach(function (id, i) { if (id) posisi[id] = i; });

    var baru = [];
    data.forEach(function (b) {
      var baris = [
        b.kode || '-', STATUS[b.status] || b.status, tanggalDariIso(b.tanggal), b.lembaga, b.jenjang, b.pic, String(b.wa),
        b.program || '', b.pax, b.status === 'deal' ? (BAYAR[b.pembayaran] || b.pembayaran) : '-',
        b.catatan_bayar || '', new Date(b.dibuat)
      ];
      if (posisi.hasOwnProperty(b.id)) blok[posisi[b.id]] = baris;
      else baru.push(baris.concat(['', '', '', b.id]));
    });

    if (blok.length) sh.getRange(2, 1, blok.length, KOLOM_SISTEM).setValues(blok);
    if (baru.length) sh.getRange(terakhir + 1, 1, baru.length, KOLOM_ID).setValues(baru);
    SpreadsheetApp.getActive().toast('Sinkron selesai: ' + data.length + ' booking.', 'Agung Edukasi', 3);
  } finally {
    lock.releaseLock();
  }
}
