/**
 * eDAFTAR SURAT - Sistem Daftar Surat Masuk Sekolah (Google Apps Script)
 * ---------------------------------------------------------------------
 * Berasaskan eDaftar Surat SMA (JAIM) Al-Asyraf. Boleh digunakan oleh mana-mana sekolah:
 * nama sekolah, logo, singkatan nombor fail, warna, senarai staf dan kata laluan
 * ditetapkan dalam tab TETAPAN di dalam sistem (peranan ADMIN). Tiada kod perlu diubah.
 *
 * PEMASANGAN RINGKAS (lihat PANDUAN.md untuk langkah bergambar)
 *  1. Muat naik fail "Templat eDaftar Surat.xlsx" ke Google Drive, kemudian buka sebagai Google Sheets
 *     (File > Save as Google Sheets).
 *  2. Dalam Google Sheet itu: Extensions > Apps Script.
 *  3. Gantikan Code.gs dengan fail ini. Tambah fail HTML bernama "Index" dan tampal Index.html.
 *     Project Settings > tandakan "Show appsscript.json", kemudian tampal appsscript.json.
 *  4. Pilih fungsi  pasang  > Run > benarkan akses. Lihat Execution log untuk kata laluan sementara.
 *  5. Deploy > New deployment > Web app: Execute as = Me, Who has access = (ikut keperluan). Salin URL.
 *  6. Buka URL, log masuk sebagai ADMIN, tetapkan nama sekolah, logo, singkatan dan tukar kata laluan.
 */

/* ========================= Pemalar ========================= */
var VERSI = "2.5";
var TAB = { SURAT: "SURAT", KODING: "KODING", STAF: "STAF", TETAPAN: "TETAPAN", LOG: "LOG" };
var HEAD_SURAT = ["TARIKH DAFTAR", "NO. SURAT", "TARIKH TERIMA", "NO. RUJUKAN", "TARIKH SURAT", "DARIPADA", "PERKARA", "DIRUJUK KEPADA", "PAUTAN FAIL", "KOD FAIL", "DIDAFTAR OLEH", "ID"];
var C = { LOG: 0, NO: 1, TERIMA: 2, RUJ: 3, TSURAT: 4, DARI: 5, PERKARA: 6, RUJUK: 7, URL: 8, KOD: 9, OLEH: 10, ID: 11 };
var LALAI = {
  NAMA_SEKOLAH: "NAMA SEKOLAH ANDA",
  SINGKATAN: "SEKOLAH",
  ALAMAT: "",
  LOGO_URL: "",
  WARNA_UTAMA: "#0B2E6B",
  WARNA_AKSEN: "#FFD24A",
  FORMAT_NO_SURAT: "BBMMYY",
  ZON_MASA: "Asia/Kuala_Lumpur"
};
var PERANAN = { USER: 1, PENTADBIR: 2, ADMIN: 3 };

/* ========================= Pemasangan ========================= */
function pasang() {
  var ss = ss_();
  var p = PropertiesService.getScriptProperties();
  p.setProperty("SS_ID", ss.getId());
  tabs_(ss);
  // Tetapan lalai
  var t = tetapanMentah_();
  Object.keys(LALAI).forEach(function (k) { if (t[k] === undefined) tulisTetapan_(k, LALAI[k]); });
  // Folder simpanan fail surat
  folder_();
  // Kata laluan sementara
  var out = [];
  ["ADMIN", "PENTADBIR"].forEach(function (r) {
    if (!p.getProperty("PW_" + r)) { var k = janaKata_(); setKata_(r, k); out.push(r + " = " + k); }
  });
  try { ss.setSpreadsheetTimeZone(tetapan_().ZON_MASA); } catch (e) {}
  Logger.log("Pemasangan selesai (versi " + VERSI + ").");
  if (out.length) Logger.log("KATA LALUAN SEMENTARA (tukar dalam tab TETAPAN selepas log masuk):\n" + out.join("\n"));
  else Logger.log("Kata laluan sedia ada dikekalkan. Jalankan setSemulaKataLaluanAdmin() jika terlupa.");
  Logger.log("Langkah seterusnya: Deploy > New deployment > Web app.");
}

/** Jika terlupa kata laluan ADMIN: jalankan fungsi ini dari editor Apps Script. */
function setSemulaKataLaluanAdmin() {
  var k = janaKata_(); setKata_("ADMIN", k);
  Logger.log("Kata laluan ADMIN baharu: " + k);
}

function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty("SS_ID");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  var a = SpreadsheetApp.getActiveSpreadsheet();
  if (!a) throw new Error("Skrip ini mesti dicipta dari dalam Google Sheet (Extensions > Apps Script), kemudian jalankan pasang().");
  return a;
}
function sh_(nama) { return ss_().getSheetByName(nama); }

function tabs_(ss) {
  var buat = function (nama, head) {
    var s = ss.getSheetByName(nama);
    if (!s) { s = ss.insertSheet(nama); }
    if (head && s.getLastRow() === 0) {
      s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold").setBackground("#0B2E6B").setFontColor("#ffffff");
      s.setFrozenRows(1);
    }
    return s;
  };
  var su = buat(TAB.SURAT, HEAD_SURAT);
  // lengkapkan lajur jika sheet lama
  var h = su.getRange(1, 1, 1, Math.max(su.getLastColumn(), 1)).getValues()[0];
  if (h.length < HEAD_SURAT.length || String(h[C.ID]) !== "ID") su.getRange(1, 1, 1, HEAD_SURAT.length).setValues([HEAD_SURAT]);
  su.getRange("B:B").setNumberFormat("@"); su.getRange("D:D").setNumberFormat("@");
  buat(TAB.KODING, ["FUNGSI", "AKTIVITI", "SUB-AKTIVITI", "TRANSAKSI / FAIL", "KETERANGAN"]);
  buat(TAB.STAF, ["NAMA STAF", "JAWATAN / UNIT", "EMEL (PILIHAN)"]);
  buat(TAB.TETAPAN, ["KUNCI", "NILAI", "KETERANGAN"]);
  buat(TAB.LOG, ["MASA", "PERANAN", "TINDAKAN", "BUTIRAN"]);
}

function folder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("FOLDER_ID");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var nama = "eDaftar Surat - " + (tetapan_().SINGKATAN || "Sekolah");
  var f = DriveApp.createFolder(nama);
  try { var parent = DriveApp.getFileById(ss_().getId()).getParents(); if (parent.hasNext()) f.moveTo(parent.next()); } catch (e) {}
  p.setProperty("FOLDER_ID", f.getId());
  return f;
}

/* ========================= Tetapan ========================= */
var KETERANGAN_TETAPAN = {
  NAMA_SEKOLAH: "Nama penuh sekolah (dipaparkan di skrin log masuk dan kepala sistem)",
  SINGKATAN: "Singkatan sekolah untuk nombor fail, cth. SMASRA (Nombor Fail : SMASRA.100-1/4/7)",
  ALAMAT: "Alamat sekolah (pilihan)",
  LOGO_URL: "Pautan gambar logo (dimuat naik melalui tab Tetapan)",
  WARNA_UTAMA: "Warna utama sistem (kod hex)",
  WARNA_AKSEN: "Warna aksen / garis kepala (kod hex)",
  FORMAT_NO_SURAT: "Cadangan No. Surat: BBMMYY = bilangan dalam bulan + bulan + tahun (cth. 291226). KOSONG = tiada cadangan.",
  ZON_MASA: "Zon masa"
};
function tetapanMentah_() {
  var s = sh_(TAB.TETAPAN), o = {};
  if (!s || s.getLastRow() < 2) return o;
  s.getRange(2, 1, s.getLastRow() - 1, 2).getValues().forEach(function (r) { if (r[0]) o[String(r[0]).trim()] = r[1]; });
  return o;
}
function tetapan_() {
  var c = CacheService.getScriptCache(), x = c.get("TETAPAN");
  if (x) return JSON.parse(x);
  var t = tetapanMentah_(), o = {};
  Object.keys(LALAI).forEach(function (k) { o[k] = t[k] !== undefined && t[k] !== "" ? String(t[k]) : LALAI[k]; });
  c.put("TETAPAN", JSON.stringify(o), 600);
  return o;
}
function tulisTetapan_(k, v) {
  var s = sh_(TAB.TETAPAN), n = s.getLastRow();
  var keys = n > 1 ? s.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  var i = keys.indexOf(k);
  if (i >= 0) s.getRange(i + 2, 2).setValue(v);
  else s.appendRow([k, v, KETERANGAN_TETAPAN[k] || ""]);
  CacheService.getScriptCache().remove("TETAPAN");
}

/* ========================= Keselamatan ========================= */
function hash_(t, garam) {
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, garam + "|" + t, Utilities.Charset.UTF_8);
  for (var i = 0; i < 500; i++) b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b.concat(Utilities.newBlob(garam).getBytes()));
  return Utilities.base64Encode(b);
}
function janaKata_() {
  var a = "abcdefghjkmnpqrstuvwxyz23456789", s = "";
  for (var i = 0; i < 10; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}
function setKata_(peranan, kata) {
  var g = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty("PW_" + peranan, g + "$" + hash_(kata, g));
}
function semakKata_(peranan, kata) {
  var v = PropertiesService.getScriptProperties().getProperty("PW_" + peranan);
  if (!v) return false;
  var p = v.split("$");
  return hash_(String(kata), p[0]) === p[1];
}
function sesi_(token, minima) {
  if (!token || !/^[a-f0-9-]{30,}$/.test(token)) throw new Error("SESI_TAMAT");
  var c = CacheService.getScriptCache(), r = c.get("TOK_" + token);
  if (!r) throw new Error("SESI_TAMAT");
  c.put("TOK_" + token, r, 21600);
  if (PERANAN[r] < PERANAN[minima || "USER"]) throw new Error("Anda tiada kebenaran untuk tindakan ini.");
  return r;
}
function log_(peranan, tindakan, butiran) {
  try { sh_(TAB.LOG).appendRow([new Date(), peranan, tindakan, String(butiran || "").slice(0, 500)]); } catch (e) {}
}

/* ========================= Web App ========================= */
function doGet() {
  var t = tetapan_();
  var out = HtmlService.createTemplateFromFile("Index").evaluate()
    .setTitle("eDaftar Surat " + (t.SINGKATAN || ""))
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  // Apps Script hanya terima favicon yang pautannya berakhir dengan .png/.ico/.jpg/.gif.
  // Pautan logo Drive (lh3.googleusercontent.com/d/ID) tiada sambungan, jadi tambah "#.png".
  var lalai = "https://ssl.gstatic.com/docs/script/images/favicon.ico";
  var logo = /^https:\/\//.test(t.LOGO_URL || "") ? String(t.LOGO_URL) : "";
  if (logo && !/\.(png|ico|jpe?g|gif)(\?.*)?$/i.test(logo)) logo = logo.replace(/#.*$/, "") + "#.png";
  try { out.setFaviconUrl(logo || lalai); } catch (e) { try { out.setFaviconUrl(lalai); } catch (e2) {} }
  return out;
}
function getScriptUrl() { return ScriptApp.getService().getUrl(); }

/** Maklumat awam untuk skrin log masuk (tanpa sesi). */
function maklumatAwam() {
  var t = tetapan_();
  return { nama: t.NAMA_SEKOLAH, singkatan: t.SINGKATAN, alamat: t.ALAMAT, logo: t.LOGO_URL, warna: t.WARNA_UTAMA, aksen: t.WARNA_AKSEN, versi: VERSI };
}

function login(peranan, kata) {
  peranan = String(peranan || "USER").toUpperCase();
  if (!PERANAN[peranan]) return { ok: false, mesej: "Peranan tidak sah." };
  var c = CacheService.getScriptCache();
  if (peranan !== "USER") {
    var kk = "GAGAL_" + peranan, n = +(c.get(kk) || 0);
    if (n >= 5) return { ok: false, mesej: "Terlalu banyak cubaan gagal. Cuba lagi selepas 15 minit." };
    if (!semakKata_(peranan, kata)) { c.put(kk, String(n + 1), 900); return { ok: false, mesej: peranan === "ADMIN" ? "KATA LALUAN ADMIN SALAH!" : "KATA LALUAN PENTADBIR SALAH!" }; }
    c.remove(kk);
    log_(peranan, "Log masuk", "");
  }
  var token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  c.put("TOK_" + token, peranan, 21600);
  return { ok: true, token: token, peranan: peranan };
}
function keluar(token) { try { CacheService.getScriptCache().remove("TOK_" + token); } catch (e) {} return getScriptUrl(); }

/* ========================= Data surat ========================= */
/** Kod fail tanpa awalan sekolah: "SMASRA.100-1/4/7", "smasra. 100-1/4/7" dan "100-1/4/7" semuanya -> "100-1/4/7". */
function kod_(v) {
  var t = String(v == null ? "" : v).trim(); if (!t) return "";
  var m = t.match(/(\d{3}-\d+(?:\/\d+)*)/);
  return m ? m[1] : t.replace(/^[A-Za-z][A-Za-z0-9()&\-]*\.\s*/, "");
}
/** No. Surat sebagai teks; nombor 5 digit (sifar hadapan hilang, cth. 11226) dipulihkan kepada 011226 bagi format BBMMYY. */
function noSurat_(v) {
  var t = String(v == null ? "" : v).trim();
  if (/^\d{5}$/.test(t) && tetapan_().FORMAT_NO_SURAT === "BBMMYY") t = "0" + t;
  return t;
}
function isTarikh_(v) { return Object.prototype.toString.call(v) === "[object Date]"; }
function zon_() { return tetapan_().ZON_MASA || "Asia/Kuala_Lumpur"; }
/** Tarikh tanpa masa yang tersimpan sebagai lewat malam (cth. 20:00 hari sebelumnya akibat penukaran zon masa) dibundarkan ke hari berikutnya. */
function bulatHari_(d) {
  if (!isTarikh_(d) || isNaN(d.getTime())) return d;
  return d.getHours() >= 18 ? new Date(d.getTime() + 12 * 3600e3) : d;
}
function tkh_(d) {
  if (!d) return "";
  var x = isTarikh_(d) ? bulatHari_(d) : new Date(d);
  return isNaN(x.getTime()) ? String(d) : Utilities.formatDate(x, zon_(), "dd/MM/yyyy");
}
function isoTkh_(d) {
  if (!d) return "";
  var x = isTarikh_(d) ? bulatHari_(d) : new Date(d);
  return isNaN(x.getTime()) ? "" : Utilities.formatDate(x, zon_(), "yyyy-MM-dd");
}
function keTarikh_(iso) {
  if (!iso) return "";
  var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0) : "";
}
function semuaSurat_() {
  var s = sh_(TAB.SURAT), n = s.getLastRow();
  if (n < 2) return [];
  var v = s.getRange(2, 1, n - 1, HEAD_SURAT.length).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    if (r[C.NO] === "" && r[C.PERKARA] === "") continue;
    out.push({ baris: i + 2, r: r });
  }
  return out;
}
function paparSurat_(x) {
  var r = x.r;
  return { id: String(r[C.ID] || ("B" + x.baris)), no: noSurat_(r[C.NO]), terima: tkh_(tarikhBetul_(r)), terimaIso: isoTkh_(tarikhBetul_(r)), rujukan: String(r[C.RUJ]), tsurat: tkh_(r[C.TSURAT]), tsuratIso: isoTkh_(r[C.TSURAT]),
    daripada: String(r[C.DARI]), perkara: String(r[C.PERKARA]), dirujuk: String(r[C.RUJUK]), url: /^https?:\/\//.test(String(r[C.URL])) ? String(r[C.URL]) : "", kod: kod_(r[C.KOD]), oleh: String(r[C.OLEH] || "") };
}
/**
 * Tarikh terima yang sebenar bagi satu baris. Membaiki masalah biasa data lama:
 *  - tarikh disimpan sebagai teks (MM/dd/yyyy atau dd/MM/yyyy)
 *  - hari & bulan tertukar (cth. 01/12 dibaca sebagai 12 Januari)
 *  - tahun 2 digit (24 -> 2024)
 *  - tarikh terima kosong -> guna tarikh daftar
 * Petunjuk: tarikh daftar (lajur A) dan No. Surat format BBMMYY (cth. 011226 = Dis 2026).
 */
function tarikhBetul_(r) {
  var calon = calonTarikh_(r[C.TERIMA]);
  var log = calonTarikh_(r[C.LOG])[0] || null;
  if (!calon.length) return log;
  if (calon.length === 1) return calon[0];
  // Rekod yang didaftar melalui sistem ini (bukan import) sentiasa tepat
  if (isTarikh_(r[C.TERIMA]) && /^(ADMIN|PENTADBIR)$/.test(String(r[C.OLEH] || ""))) return calon[0];
  var m = String(r[C.NO]).trim().match(/^(\d{1,3})(\d{2})(\d{2})$/);
  if (m && +m[2] >= 1 && +m[2] <= 12) {
    for (var i = 0; i < calon.length; i++) if (calon[i].getMonth() + 1 === +m[2] && calon[i].getFullYear() % 100 === +m[3]) return calon[i];
  }
  if (log) {
    var jarak = function (d) { return Math.abs(d.getTime() - log.getTime()); };
    var terbaik = calon[0];
    for (var j = 1; j < calon.length; j++) if (jarak(calon[j]) + 15 * 864e5 < jarak(terbaik)) terbaik = calon[j];
    return terbaik;
  }
  return calon[0];
}
/** Senarai tafsiran tarikh yang mungkin; yang pertama ialah tafsiran asal. */
function calonTarikh_(v) {
  var out = [], d;
  var betulTahun = function (x) { if (x.getFullYear() < 100) { x = new Date(x.getTime()); x.setFullYear(x.getFullYear() + 2000); } return x; };
  if (isTarikh_(v)) {
    if (isNaN(v.getTime())) return [];
    d = betulTahun(bulatHari_(v)); out.push(d);
    if (d.getDate() <= 12 && d.getDate() !== d.getMonth() + 1) out.push(new Date(d.getFullYear(), d.getDate() - 1, d.getMonth() + 1, 12));
    return out;
  }
  var t = String(v == null ? "" : v).trim(); if (!t) return [];
  var m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return [new Date(+m[1], +m[2] - 1, +m[3], 12)];
  m = t.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) {
    var a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += 2000;
    if (a <= 12 && b <= 31) out.push(new Date(y, a - 1, b, 12));      // MM/dd (format sistem asal)
    if (b <= 12 && a <= 31 && a !== b) out.push(new Date(y, b - 1, a, 12)); // dd/MM
    return out.filter(function (x) { return !isNaN(x.getTime()); });
  }
  d = new Date(t);
  return isNaN(d.getTime()) ? [] : [betulTahun(d)];
}
function tahunSurat_(r) { return tarikhBetul_(r); }

function senaraiTahun(token) {
  sesi_(token, "USER");
  var set = {};
  semuaSurat_().forEach(function (x) { var d = tahunSurat_(x.r); if (d) set[d.getFullYear()] = 1; });
  var y = Object.keys(set).sort(function (a, b) { return b - a; });
  return y.length ? y : [String(new Date().getFullYear())];
}

/** Carian surat (semua peranan) dan buku daftar (PENTADBIR/ADMIN). */
function cariSurat(token, tahun, bulan, kata, mod) {
  sesi_(token, mod === "BUKU" ? "PENTADBIR" : "USER");
  var kw = String(kata || "").toLowerCase().trim();
  var hasil = semuaSurat_().reverse().filter(function (x) {
    var d = tahunSurat_(x.r);
    if (tahun && tahun !== "SEMUA") { if (!d || String(d.getFullYear()) !== String(tahun)) return false; }
    if (bulan && bulan !== "SEMUA") { if (!d || ("0" + (d.getMonth() + 1)).slice(-2) !== bulan) return false; }
    if (kw) {
      var t = x.r.map(function (c) { return isTarikh_(c) ? tkh_(c) : String(c); }).join(" ").toLowerCase();
      if (t.indexOf(kw) === -1) return false;
    }
    return true;
  });
  if (mod === "BUKU") {
    hasil.sort(function (a, b) {
      var da = tahunSurat_(a.r), db = tahunSurat_(b.r), d = (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
      return d || (a.baris - b.baris);
    });
  }
  var had = mod === "BUKU" ? 5000 : 1500;
  return { jumlah: hasil.length, terhad: hasil.length > had, data: hasil.slice(0, had).map(paparSurat_) };
}

/* ========================= Muat semua data (cache pelayar) ========================= */
function iso_(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
/** Satu baris dalam bentuk ringkas untuk pelayar: [id, no, terimaIso, rujukan, tsuratIso, daripada, perkara, dirujuk, url, kod] */
function barisRingkas_(x) {
  var r = x.r, d = tarikhBetul_(r), ts = calonTarikh_(r[C.TSURAT])[0], u = String(r[C.URL]);
  return [String(r[C.ID] || ("B" + x.baris)), noSurat_(r[C.NO]), d ? iso_(d) : "", String(r[C.RUJ]), ts ? iso_(ts) : "", String(r[C.DARI]),
    String(r[C.PERKARA]), String(r[C.RUJUK]), pautanRingkas_(u), kod_(r[C.KOD])];
}
/** Pautan Drive diringkaskan kepada "~ID" untuk kurangkan saiz data (pelayar bina semula). */
function pautanRingkas_(u) {
  if (!/^https?:\/\//.test(u)) return "";
  var m = u.match(/drive\.google\.com\/(?:open\?id=|file\/d\/|uc\?(?:export=\w+&)?id=)([-\w]{20,})/);
  return m ? "~" + m[1] : u;
}
function hapusCacheData_() { try { CacheService.getScriptCache().remove("DATA_N"); } catch (e) {} }
/** Pastikan setiap baris ada ID tetap (supaya edit/padam tepat walaupun baris beralih). */
function pastikanId_() {
  var s = sh_(TAB.SURAT), n = s.getLastRow(); if (n < 2) return;
  var rg = s.getRange(2, C.ID + 1, n - 1, 1), v = rg.getValues(), ubah = false;
  var isi = s.getRange(2, C.NO + 1, n - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (!v[i][0] && String(isi[i][0]) !== "") { v[i][0] = Utilities.getUuid(); ubah = true; }
  if (ubah) rg.setValues(v);
}
/** Cap masa kemas kini terakhir fail Sheet (supaya perubahan terus dalam Sheet dikesan). */
function capSheet_() { try { return String(DriveApp.getFileById(ss_().getId()).getLastUpdated().getTime()); } catch (e) { return ""; } }
function dataJson_(paksa) {
  var c = CacheService.getScriptCache(), n = +(c.get("DATA_N") || 0), cap = capSheet_();
  if (paksa || (cap && c.get("DATA_CAP") !== cap)) n = 0;
  if (n) {
    var keys = []; for (var i = 0; i < n; i++) keys.push("DATA_" + i);
    var m = c.getAll(keys);
    if (Object.keys(m).length === n) return keys.map(function (k) { return m[k]; }).join("");
  }
  pastikanId_();
  var json = JSON.stringify(semuaSurat_().map(barisRingkas_));
  var SAIZ = 45000, o = {}, bil = Math.ceil(json.length / SAIZ);
  for (var j = 0; j < bil; j++) o["DATA_" + j] = json.substr(j * SAIZ, SAIZ);
  try { c.putAll(o, 21600); c.put("DATA_N", String(bil), 21600); c.put("DATA_CAP", capSheet_(), 21600); } catch (e) {}
  return json;
}
/** Satu panggilan: semua surat + koding untuk ditapis terus dalam pelayar. */
function muatSemua(token, paksa) {
  var peranan = sesi_(token, "USER");
  var out = '{"surat":' + dataJson_(!!paksa) + ',"koding":' + JSON.stringify(koding_()) + ',"henti":' + JSON.stringify(HENTI);
  if (peranan === "ADMIN") out += ',"staf":' + JSON.stringify(staf_()) + ',"hariIni":"' + Utilities.formatDate(new Date(), zon_(), "yyyy-MM-dd") + '"';
  return out + "}";
}

/* ========================= Koding fail ========================= */
function koding_() {
  var c = CacheService.getScriptCache(), x = c.get("KODING");
  if (x) return JSON.parse(x);
  var s = sh_(TAB.KODING), n = s.getLastRow();
  var v = n > 1 ? s.getRange(2, 1, n - 1, 5).getValues().map(function (r) { return r.map(function (c) { return String(c).trim(); }); }).filter(function (r) { return r.join("") !== ""; }) : [];
  try { c.put("KODING", JSON.stringify(v), 1800); } catch (e) {}
  return v;
}
function cariKoding(token, kata) {
  sesi_(token, "USER");
  var d = koding_(), kw = String(kata || "").toLowerCase().trim();
  var r = kw ? d.filter(function (x) { return x.join(" ").toLowerCase().indexOf(kw) !== -1; }) : d;
  return r.slice(0, 400).map(function (x) {
    var k = 0;
    for (var j = 0; j < 4; j++) if (/^\d+(-[\d\/]+)?$/.test(x[j])) k = j;
    return { fungsi: x[0], aktiviti: x[1], sub: x[2], transaksi: x[3], kod: x[k], teks: x[k + 1] || "" };
  });
}
function teksKod_(kod, d) {
  for (var i = 0; i < d.length; i++) for (var j = 0; j < 4; j++) if (d[i][j] === kod) return d[i][j + 1] || "";
  return "";
}
function senaraiFungsi(token) {
  sesi_(token, "PENTADBIR");
  var d = koding_(), set = [], nama = {};
  d.forEach(function (r) { if (r[0] && set.indexOf(r[0]) === -1) set.push(r[0]); if (r[0] && r[1] && !/^\d/.test(r[1]) && !nama[r[0]]) nama[r[0]] = r[1]; });
  return set.map(function (f) { return { kod: f, nama: nama[f] || "" }; });
}
function failMengikutFungsi(token, fungsi) {
  sesi_(token, "PENTADBIR");
  var d = koding_(), set = {};
  semuaSurat_().forEach(function (x) { var k = kod_(x.r[C.KOD]); if (k && k.split("-")[0] === String(fungsi)) set[k] = 1; });
  return Object.keys(set).sort(function (a, b) { return a.localeCompare(b, undefined, { numeric: true }); }).map(function (k) { return { kod: k, teks: teksKod_(k, d) }; });
}
function suratMengikutKod(token, kod) {
  sesi_(token, "PENTADBIR");
  var n = 0;
  return semuaSurat_().filter(function (x) { return kod_(x.r[C.KOD]) === String(kod); }).map(function (x) {
    var p = paparSurat_(x); p.bil = ("00" + (++n)).slice(-3); return p;
  });
}

/* ========================= Cadangan kod fail automatik ========================= */
var HENTI = ("dan yang untuk bagi di ke dari daripada dengan pada oleh atau serta dalam kepada telah akan ini itu adalah sebagai secara " +
  "tahun bil no jld sesi kali the and of for to in on mengenai berkenaan tentang hal perkara surat makluman pemakluman permohonan " +
  "negeri melaka kementerian pendidikan malaysia jabatan " +
  "jaim sma asyraf al smasra").split(" ");
function token_(t) {
  var o = {}, w = String(t || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/);
  var prev = "";
  for (var i = 0; i < w.length; i++) {
    var x = w[i];
    if (x.length >= 3 && !/^\d+$/.test(x) && HENTI.indexOf(x) === -1) { o[x] = 1; if (prev) o[prev + "_" + x] = 1; prev = x; }
  }
  return Object.keys(o);
}
function kodSah_(k) { return /^\d{3}-\d+(\/\d+)*$/.test(String(k || "").trim()); }
/** Cadang kod fail berdasarkan surat lepas yang serupa (sejarah) dan teks koding. */
function cadangKod_(perkara, daripada, rujukan) {
  var q = token_(perkara + " " + (daripada || ""));
  if (!q.length) return [];
  var docs = [], df = {}, kd = koding_();
  semuaSurat_().forEach(function (x, i) {
    var k = kod_(x.r[C.KOD]); if (!kodSah_(k)) return;
    docs.push({ k: k, t: token_(x.r[C.PERKARA] + " " + x.r[C.DARI]), w: 1, i: i });
  });
  var nSej = docs.length;
  kd.forEach(function (r) {
    for (var j = 3; j >= 1; j--) if (kodSah_(r[j])) { docs.push({ k: r[j], t: token_(r[j + 1] || ""), w: 0.6, i: -1 }); break; }
  });
  docs.forEach(function (d) { d.t.forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });
  var N = docs.length, qs = {}; q.forEach(function (t) { qs[t] = 1; });
  var hasil = [];
  docs.forEach(function (d) {
    var sk = 0;
    for (var j = 0; j < d.t.length; j++) if (qs[d.t[j]]) sk += Math.log((N + 1) / (df[d.t[j]] + 0.5));
    if (sk > 0) { sk = sk / Math.sqrt(d.t.length + 2) * d.w * (d.i >= 0 ? 1 + 0.3 * d.i / Math.max(nSej, 1) : 1); hasil.push({ k: d.k, s: sk }); }
  });
  hasil.sort(function (a, b) { return b.s - a.s; });
  var agg = {}, n = 0;
  for (var i = 0; i < hasil.length && n < 50; i++, n++) agg[hasil[i].k] = (agg[hasil[i].k] || 0) + hasil[i].s * (1 - i / 55);
  var top = Object.keys(agg).map(function (k) { return { kod: k, s: agg[k] }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
  var jum = top.reduce(function (a, b) { return a + b.s; }, 0) || 1;
  return top.map(function (x) { return { kod: x.kod, teks: teksKod_(x.kod, kd), yakin: Math.round(100 * x.s / jum) }; });
}
function cadangKod(token, perkara, daripada, rujukan) {
  sesi_(token, "ADMIN");
  return cadangKod_(perkara, daripada, rujukan);
}

/* ========================= Daftar surat (ADMIN) ========================= */
function staf_() {
  var s = sh_(TAB.STAF), n = s.getLastRow();
  return n > 1 ? s.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }).filter(String) : [];
}
function cadanganNoSurat_() {
  if (tetapan_().FORMAT_NO_SURAT !== "BBMMYY") return "";
  var akhir = Utilities.formatDate(new Date(), zon_(), "MMyy"), maks = 0;
  semuaSurat_().forEach(function (x) {
    var m = noSurat_(x.r[C.NO]).match(/^(\d{1,4})(\d{4})$/);
    if (m && m[2] === akhir) maks = Math.max(maks, +m[1]);
  });
  return ("0" + (maks + 1)).slice(-2) + akhir;
}
function maklumatDaftar(token) {
  sesi_(token, "ADMIN");
  return { staf: staf_(), cadanganNo: cadanganNoSurat_(), hariIni: Utilities.formatDate(new Date(), zon_(), "yyyy-MM-dd") };
}
function simpanFail_(fail, no) {
  if (!fail || !fail.base64) return "";
  var bytes = Utilities.base64Decode(fail.base64);
  if (bytes.length > 15 * 1024 * 1024) throw new Error("Saiz fail melebihi 15 MB.");
  var nama = (String(no || "surat") + " - " + String(fail.fileName || "fail")).replace(/[\\\/:*?"<>|]+/g, "_").slice(0, 150);
  var f = folder_().createFile(Utilities.newBlob(bytes, fail.mimeType || "application/octet-stream", nama));
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return f.getUrl();
}
function sahSurat_(o) {
  var wajib = [["noSurat", "No. Surat"], ["tarikhPenerimaan", "Tarikh terima"], ["daripada", "Daripada"], ["perkara", "Perkara"]];
  for (var i = 0; i < wajib.length; i++) if (!String(o[wajib[i][0]] || "").trim()) throw new Error(wajib[i][1] + " diperlukan.");
}
function simpanSurat(token, o) {
  var peranan = sesi_(token, "ADMIN");
  sahSurat_(o);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var no = noSurat_(o.noSurat);
    if (semuaSurat_().some(function (x) { return noSurat_(x.r[C.NO]) === noSurat_(no); })) throw new Error("No. Surat " + no + " sudah wujud. Semak semula.");
    var url = simpanFail_(o.fail, no) || String(o.pautan || "").trim();
    var s = sh_(TAB.SURAT);
    var row = [new Date(), no, keTarikh_(o.tarikhPenerimaan), String(o.noRujukan || ""), keTarikh_(o.tarikhSurat), String(o.daripada), String(o.perkara), String(o.dirujukKepada || ""), url || "Tiada Fail", kod_(o.kodFail), peranan, Utilities.getUuid()];
    var baru = s.getLastRow() + 1;
    s.getRange(baru, C.NO + 1).setNumberFormat("@");
    s.getRange(baru, 1, 1, row.length).setValues([row]);
    hapusCacheData_();
    log_(peranan, "Daftar surat", no);
    return { ok: true, mesej: "Surat " + no + " berjaya didaftarkan.", cadanganNo: cadanganNoSurat_(), baris: barisRingkas_({ baris: baru, r: row }) };
  } finally { lock.releaseLock(); }
}
function cariBaris_(id, asal) {
  var s = sh_(TAB.SURAT), all = semuaSurat_(), i;
  for (i = 0; i < all.length; i++) if (String(all[i].r[C.ID]) === String(id) || "B" + all[i].baris === String(id)) return { s: s, x: all[i] };
  // ID tidak sepadan (cth. data Sheet diubah terus): cari ikut No. Surat + Perkara asal
  if (asal && (asal.no || asal.perkara)) {
    var no = noSurat_(asal.no), pk = String(asal.perkara || "").trim(), jumpa = [];
    for (i = 0; i < all.length; i++) if (noSurat_(all[i].r[C.NO]) === no && String(all[i].r[C.PERKARA]).trim() === pk) jumpa.push(all[i]);
    if (jumpa.length === 1) return { s: s, x: jumpa[0] };
  }
  throw new Error("Rekod tidak dijumpai dalam Sheet. Tekan butang muat semula (atas kanan) dan cuba lagi.");
}
function kemaskiniSurat(token, id, o, asal) {
  var peranan = sesi_(token, "ADMIN");
  sahSurat_(o);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var f = cariBaris_(id, asal), r = f.x.r.slice();
    var url = simpanFail_(o.fail, o.noSurat);
    r[C.NO] = noSurat_(o.noSurat); r[C.TERIMA] = keTarikh_(o.tarikhPenerimaan); r[C.RUJ] = String(o.noRujukan || ""); r[C.TSURAT] = keTarikh_(o.tarikhSurat);
    r[C.DARI] = String(o.daripada); r[C.PERKARA] = String(o.perkara); r[C.RUJUK] = String(o.dirujukKepada || ""); r[C.KOD] = kod_(o.kodFail);
    if (url) r[C.URL] = url; else if (o.pautan !== undefined && String(o.pautan).trim()) r[C.URL] = String(o.pautan).trim();
    if (!r[C.ID]) r[C.ID] = Utilities.getUuid();
    f.s.getRange(f.x.baris, C.NO + 1).setNumberFormat("@");
    f.s.getRange(f.x.baris, 1, 1, HEAD_SURAT.length).setValues([r]);
    hapusCacheData_();
    log_(peranan, "Kemas kini surat", r[C.NO]);
    return { ok: true, mesej: "Rekod " + r[C.NO] + " dikemas kini.", idLama: String(id), baris: barisRingkas_({ baris: f.x.baris, r: r }) };
  } finally { lock.releaseLock(); }
}
function padamSurat(token, id, asal) {
  var peranan = sesi_(token, "ADMIN");
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var f = cariBaris_(id, asal);
    log_(peranan, "Padam surat", f.x.r[C.NO] + " | " + f.x.r[C.PERKARA]);
    f.s.deleteRow(f.x.baris);
    hapusCacheData_();
    return { ok: true, mesej: "Rekod dipadam." };
  } finally { lock.releaseLock(); }
}

/* ========================= Tetapan (ADMIN) ========================= */
function dapatTetapan(token) {
  sesi_(token, "ADMIN");
  var t = tetapan_();
  var f = folder_();
  return { tetapan: t, staf: staf_(), bilSurat: semuaSurat_().length, bilKoding: koding_().length, sheetUrl: ss_().getUrl(), folderUrl: f.getUrl(), folderNama: f.getName(), versi: VERSI };
}
/** Tetapkan folder Google Drive untuk simpan fail surat (pautan atau ID folder). */
function tetapFolder(token, url) {
  var peranan = sesi_(token, "ADMIN");
  var m = String(url || "").match(/folders\/([-\w]{20,})/) || String(url || "").match(/^\s*([-\w]{20,})\s*$/) || String(url || "").match(/[?&]id=([-\w]{20,})/);
  if (!m) throw new Error("Pautan folder tidak sah. Salin pautan folder dari Google Drive (https://drive.google.com/drive/folders/...).");
  var f;
  try { f = DriveApp.getFolderById(m[1]); f.getName(); } catch (e) { throw new Error("Folder tidak dapat dibuka. Pastikan akaun yang deploy sistem ini ada akses Editor pada folder itu."); }
  PropertiesService.getScriptProperties().setProperty("FOLDER_ID", m[1]);
  log_(peranan, "Tukar folder fail surat", f.getName());
  return { ok: true, mesej: "Fail surat akan disimpan dalam folder \"" + f.getName() + "\".", folderUrl: f.getUrl(), folderNama: f.getName() };
}

function simpanTetapan(token, o) {
  var peranan = sesi_(token, "ADMIN");
  Object.keys(LALAI).forEach(function (k) {
    if (o[k] === undefined || k === "LOGO_URL") return;
    var v = String(o[k]).trim();
    if ((k === "WARNA_UTAMA" || k === "WARNA_AKSEN") && v && !/^#[0-9a-fA-F]{6}$/.test(v)) throw new Error("Warna mesti dalam format #RRGGBB.");
    tulisTetapan_(k, k === "SINGKATAN" ? v.toUpperCase() : v);
  });
  if (o.LOGO_URL !== undefined) {
    var u = String(o.LOGO_URL).trim();
    if (u && !/^https:\/\//.test(u)) throw new Error("Pautan logo mesti bermula dengan https://");
    tulisTetapan_("LOGO_URL", u);
  }
  log_(peranan, "Simpan tetapan", "");
  return { ok: true, mesej: "Tetapan disimpan.", awam: maklumatAwam() };
}
function muatNaikLogo(token, fail) {
  var peranan = sesi_(token, "ADMIN");
  if (!fail || !fail.base64) throw new Error("Tiada fail.");
  if (!/^image\/(png|jpeg|gif|webp)$/.test(fail.mimeType || "")) throw new Error("Logo mesti gambar PNG, JPG, GIF atau WEBP.");
  var bytes = Utilities.base64Decode(fail.base64);
  if (bytes.length > 3 * 1024 * 1024) throw new Error("Saiz logo mesti kurang daripada 3 MB.");
  var f = folder_().createFile(Utilities.newBlob(bytes, fail.mimeType, "LOGO - " + (fail.fileName || "logo")));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var url = "https://lh3.googleusercontent.com/d/" + f.getId();
  tulisTetapan_("LOGO_URL", url);
  log_(peranan, "Muat naik logo", "");
  return { ok: true, url: url, mesej: "Logo dikemas kini." };
}
function simpanStaf(token, senarai) {
  var peranan = sesi_(token, "ADMIN");
  var l = String(senarai || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(String);
  var s = sh_(TAB.STAF), n = s.getLastRow();
  var lama = n > 1 ? s.getRange(2, 1, n - 1, 3).getValues() : [];
  var map = {}; lama.forEach(function (r) { map[String(r[0]).trim()] = r; });
  if (n > 1) s.getRange(2, 1, n - 1, 3).clearContent();
  if (l.length) s.getRange(2, 1, l.length, 3).setValues(l.map(function (x) { return map[x] ? map[x] : [x, "", ""]; }));
  log_(peranan, "Kemas kini staf", l.length + " nama");
  return { ok: true, mesej: l.length + " nama staf disimpan." };
}
function tukarKataLaluan(token, untuk, lama, baru) {
  var peranan = sesi_(token, "ADMIN");
  untuk = String(untuk).toUpperCase();
  if (untuk !== "ADMIN" && untuk !== "PENTADBIR") throw new Error("Peranan tidak sah.");
  if (untuk === "ADMIN" && !semakKata_("ADMIN", lama)) throw new Error("Kata laluan ADMIN semasa salah.");
  if (String(baru || "").length < 6) throw new Error("Kata laluan baharu sekurang-kurangnya 6 aksara.");
  setKata_(untuk, String(baru));
  log_(peranan, "Tukar kata laluan", untuk);
  return { ok: true, mesej: "Kata laluan " + untuk + " ditukar." };
}

/**
 * Import data daripada Google Sheet eDaftar Surat lama (sistem asal).
 * Menyokong tab "Form Responses 1" (A=Tarikh log, B=No. Surat ... J=Kod) dan "DATA MASTER" (A=No. Surat ... I=Kod),
 * serta "CARI KODING"/"KODING" dan senarai staf dalam "PASSWORD" lajur B.
 */
function importSheetLama(token, idAtauUrl) {
  var peranan = sesi_(token, "ADMIN");
  var m = String(idAtauUrl || "").match(/[-\w]{25,}/);
  if (!m) throw new Error("Masukkan ID atau pautan Google Sheet lama.");
  var lamaSs;
  try { lamaSs = SpreadsheetApp.openById(m[0]); } catch (e) { throw new Error("Tidak dapat membuka Sheet itu. Pastikan akaun pemilik skrip ini ada akses."); }
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var hasil = [];
    var ada = {}; semuaSurat_().forEach(function (x) { ada[noSurat_(x.r[C.NO]) + "|" + String(x.r[C.RUJ]).trim()] = 1; });
    var src = lamaSs.getSheetByName("Form Responses 1") || lamaSs.getSheetByName("DATA MASTER") || lamaSs.getSheetByName("SURAT");
    if (src && src.getLastRow() > 1) {
      var v = src.getDataRange().getValues(), head = v[0].map(function (h) { return String(h).toUpperCase().trim(); });
      var off = /NO\.? ?SURAT/.test(head[0]) ? -1 : 0;   // DATA MASTER bermula dengan NO. SURAT
      var baru = [];
      for (var i = 1; i < v.length; i++) {
        var r = v[i], g = function (c) { return c + off < 0 ? "" : r[c + off]; };
        var no = String(g(C.NO)).trim(), perkara = String(g(C.PERKARA)).trim();
        if (!no && !perkara) continue;
        if (ada[no + "|" + String(g(C.RUJ)).trim()]) continue;
        ada[no + "|" + String(g(C.RUJ)).trim()] = 1;
        var log = off < 0 ? g(C.TERIMA) : g(C.LOG);
        var tt = tarikhBetul_([log, no, g(C.TERIMA)]);
        baru.push([log || tt || "", no, tt || g(C.TERIMA), String(g(C.RUJ)), g(C.TSURAT), String(g(C.DARI)), perkara, String(g(C.RUJUK)), String(g(C.URL)), kod_(g(C.KOD)), "IMPORT", Utilities.getUuid()]);
      }
      if (baru.length) { var s = sh_(TAB.SURAT); s.getRange(s.getLastRow() + 1, 1, baru.length, HEAD_SURAT.length).setValues(baru); }
      hasil.push(baru.length + " surat diimport daripada tab \"" + src.getName() + "\"");
    } else hasil.push("Tiada tab Form Responses 1 / DATA MASTER");
    var kod = lamaSs.getSheetByName("CARI KODING") || lamaSs.getSheetByName("KODING");
    if (kod && kod.getLastRow() > 1 && koding_().length === 0) {
      var kv = kod.getRange(2, 1, kod.getLastRow() - 1, 5).getValues().filter(function (r) { return r.join("") !== ""; });
      sh_(TAB.KODING).getRange(2, 1, kv.length, 5).setValues(kv);
      CacheService.getScriptCache().remove("KODING");
      hasil.push(kv.length + " baris koding diimport");
    }
    var pw = lamaSs.getSheetByName("PASSWORD");
    if (pw && pw.getLastRow() > 0 && staf_().length === 0) {
      var st = pw.getRange("B1:B" + pw.getLastRow()).getValues().map(function (r) { return String(r[0]).trim(); }).filter(String);
      if (st.length) { sh_(TAB.STAF).getRange(2, 1, st.length, 1).setValues(st.map(function (x) { return [x]; })); hasil.push(st.length + " nama staf diimport"); }
    }
    hapusCacheData_();
    log_(peranan, "Import sheet lama", hasil.join("; "));
    return { ok: true, mesej: hasil.join(". ") + "." };
  } finally { lock.releaseLock(); }
}

/** Baiki tarikh terima dalam tab SURAT (teks -> tarikh, hari/bulan tertukar, tahun 2 digit). */
function baikiTarikh(token) {
  var peranan = sesi_(token, "ADMIN");
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var s = sh_(TAB.SURAT), n = s.getLastRow(); if (n < 2) return { ok: true, mesej: "Tiada rekod." };
    var rg = s.getRange(2, 1, n - 1, C.TSURAT + 1), v = rg.getValues(), bil = 0, z = zon_();
    var hari = function (d) { var t = Utilities.formatDate(d, z, "yyyy-MM-dd").split("-"); return new Date(+t[0], +t[1] - 1, +t[2], 12); };
    var sama = function (a, b) { return isTarikh_(a) && Utilities.formatDate(a, z, "yyyyMMddHH") === Utilities.formatDate(b, z, "yyyyMMddHH"); };
    var all = s.getRange(2, 1, n - 1, HEAD_SURAT.length).getValues();
    for (var i = 0; i < all.length; i++) {
      if (all[i][C.NO] === "" && all[i][C.PERKARA] === "") continue;
      var ubah = false, d = tarikhBetul_(all[i]);
      if (d) { var b = hari(d); if (!sama(all[i][C.TERIMA], b)) { v[i][C.TERIMA] = b; ubah = true; } }
      [C.LOG, C.TSURAT].forEach(function (c) {
        var x = all[i][c];
        if (isTarikh_(x) && !isNaN(x.getTime()) && +Utilities.formatDate(x, z, "H") >= 18) { v[i][c] = hari(bulatHari_(x)); ubah = true; }
      });
      var noB = noSurat_(all[i][C.NO]);
      if (typeof all[i][C.NO] === "number" || noB !== String(all[i][C.NO])) { v[i][C.NO] = noB; ubah = true; }
      if (ubah) bil++;
    }
    if (bil) { s.getRange("B:B").setNumberFormat("@"); rg.setValues(v); }
    // Kod fail tanpa awalan sekolah, dan ID tetap
    var rk = s.getRange(2, C.KOD + 1, n - 1, 1), vk = rk.getValues(), bk = 0;
    for (var k = 0; k < vk.length; k++) { var kb = kod_(vk[k][0]); if (kb !== String(vk[k][0])) { vk[k][0] = kb; bk++; } }
    if (bk) rk.setValues(vk);
    pastikanId_();
    hapusCacheData_();
    bil += bk;
    log_(peranan, "Baiki tarikh", bil + " rekod");
    return { ok: true, mesej: bil ? bil + " data dibaiki (tarikh, No. Surat, kod fail)." : "Semua data sudah betul." };
  } finally { lock.releaseLock(); }
}

/** Untuk HtmlService: sertakan fail lain (tidak digunakan secara lalai). */
function include(n) { return HtmlService.createHtmlOutputFromFile(n).getContent(); }
