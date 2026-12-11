const { buat } = require("./mock");
const assert = require("assert");
let lulus = 0; const t = (n, f) => { try { f(); lulus++; console.log("ok  ", n); } catch (e) { console.log("GAGAL", n, "\n   ", e.message); process.exitCode = 1; } };
const g = buat();
t("pasang cipta tab & kata laluan", () => {
  g.pasang();
  ["SURAT", "KODING", "STAF", "TETAPAN", "LOG"].forEach((n) => assert(g.SS.AKTIF.getSheetByName(n), n));
  assert(g.props.PW_ADMIN && g.props.PW_PENTADBIR && g.props.FOLDER_ID);
  assert(g._log.some((l) => /ADMIN = /.test(l)));
});
const kataAdmin = g._log.join("\n").match(/ADMIN = (\w+)/)[1], kataPent = g._log.join("\n").match(/PENTADBIR = (\w+)/)[1];
t("pasang kali kedua kekal kata laluan", () => { const p = g.props.PW_ADMIN; g.pasang(); assert.strictEqual(g.props.PW_ADMIN, p); });
t("maklumatAwam lalai", () => { const a = g.maklumatAwam(); assert.strictEqual(a.nama, "NAMA SEKOLAH ANDA"); assert.strictEqual(a.singkatan, "SEKOLAH"); });
t("login salah / betul", () => {
  assert.strictEqual(g.login("ADMIN", "x").ok, false);
  assert(g.login("ADMIN", kataAdmin).ok); assert(g.login("PENTADBIR", kataPent).ok); assert(g.login("USER", "").ok);
  assert.strictEqual(g.login("PENTADBIR", kataAdmin).ok, false);
});
const A = g.login("ADMIN", kataAdmin).token, P = g.login("PENTADBIR", kataPent).token, U = g.login("USER").token;
t("kebenaran", () => {
  assert.throws(() => g.simpanSurat(U, {}), /kebenaran/);
  assert.throws(() => g.simpanSurat(P, {}), /kebenaran/);
  assert.throws(() => g.dapatTetapan(P), /kebenaran/);
  assert.throws(() => g.cariSurat(U, "", "", "", "BUKU"), /kebenaran/);
  assert.throws(() => g.cariSurat("palsu", "", "", ""), /SESI_TAMAT/);
});
t("tetapan simpan + singkatan uppercase + warna sah", () => {
  g.simpanTetapan(A, { NAMA_SEKOLAH: "SMK Contoh", SINGKATAN: "smkc", WARNA_UTAMA: "#112233" });
  const a = g.maklumatAwam(); assert.strictEqual(a.nama, "SMK Contoh"); assert.strictEqual(a.singkatan, "SMKC"); assert.strictEqual(a.warna, "#112233");
  assert.throws(() => g.simpanTetapan(A, { WARNA_AKSEN: "merah" }), /#RRGGBB/);
  assert.throws(() => g.simpanTetapan(A, { LOGO_URL: "javascript:alert(1)" }), /https/);
});
t("muat naik logo", () => { const r = g.muatNaikLogo(A, { base64: Buffer.from("png").toString("base64"), mimeType: "image/png", fileName: "l.png" }); assert(/lh3.googleusercontent.com\/d\/F/.test(r.url)); assert.strictEqual(g.maklumatAwam().logo, r.url); });
t("logo bukan gambar ditolak", () => assert.throws(() => g.muatNaikLogo(A, { base64: "eA==", mimeType: "text/html" }), /gambar/));
t("staf", () => { g.simpanStaf(A, "Cikgu A\nCikgu B\n\n"); assert.strictEqual(g.maklumatDaftar(A).staf.join("|"), "Cikgu A|Cikgu B"); });
t("daftar surat + cadangan no + duplikat", () => {
  const m = g.maklumatDaftar(A); assert(/^01\d{4}$/.test(m.cadanganNo), m.cadanganNo);
  const r = g.simpanSurat(A, { noSurat: m.cadanganNo, tarikhPenerimaan: m.hariIni, tarikhSurat: "2026-12-01", noRujukan: "JPN.100/1", daripada: "JPN Melaka", perkara: "Mesyuarat <b>Kokurikulum</b>", dirujukKepada: "Cikgu A", kodFail: "100-1/4/7", fail: { base64: Buffer.from("pdf").toString("base64"), mimeType: "application/pdf", fileName: "a.pdf" } });
  assert(r.ok); assert(/^02/.test(r.cadanganNo));
  assert.throws(() => g.simpanSurat(A, { noSurat: m.cadanganNo, tarikhPenerimaan: m.hariIni, daripada: "x", perkara: "y" }), /sudah wujud/);
  assert.throws(() => g.simpanSurat(A, { noSurat: "Z1", daripada: "x", perkara: "y" }), /Tarikh terima/);
  const row = g.SS.AKTIF.getSheetByName("SURAT").data[1];
  assert(Object.prototype.toString.call(row[2])==="[object Date]"); assert.strictEqual(row[9], "100-1/4/7"); assert(/drive.google.com/.test(row[8])); assert.strictEqual(row[10], "ADMIN");
});
t("koding + fail surat", () => {
  const k = g.SS.AKTIF.getSheetByName("KODING");
  k.getRange(2, 1, 3, 5).setValues([[100, "PENGURUSAN", "", "", ""], [100, "100-1", "100-1/4", "100-1/4/7", "Mesyuarat Kokurikulum"], [200, "200-1", "200-1/1", "200-1/1/1", "Kewangan"]]);
  g.cache.KODING && delete g.cache.KODING;
  const ck = g.cariKoding(U, "kokurikulum"); assert.strictEqual(ck.length, 1); assert.strictEqual(ck[0].kod, "100-1/4/7"); assert.strictEqual(ck[0].teks, "Mesyuarat Kokurikulum");
  assert.strictEqual(g.senaraiFungsi(P).map((f) => f.kod).join(), "100,200");
  assert.strictEqual(g.senaraiFungsi(P)[0].nama, "PENGURUSAN");
  const f = g.failMengikutFungsi(P, "100"); assert.strictEqual(JSON.stringify(f), JSON.stringify([{ kod: "100-1/4/7", teks: "Mesyuarat Kokurikulum" }]));
  const s = g.suratMengikutKod(P, "100-1/4/7"); assert.strictEqual(s.length, 1); assert.strictEqual(s[0].bil, "001");
});
t("carian + tahun + buku", () => {
  const y = String(new Date().getFullYear());
  assert.strictEqual(g.senaraiTahun(U).join(), y);
  assert.strictEqual(g.cariSurat(U, "SEMUA", "SEMUA", "kokurikulum").jumlah, 1);
  assert.strictEqual(g.cariSurat(U, "2001", "SEMUA", "").jumlah, 0);
  const b = g.cariSurat(P, y, ("0" + (new Date().getMonth() + 1)).slice(-2), "", "BUKU"); assert.strictEqual(b.jumlah, 1);
  assert(/^\d{4}-\d\d-\d\d$/.test(b.data[0].terimaIso));
});
t("kemaskini + padam", () => {
  const x = g.cariSurat(A, "SEMUA", "SEMUA", "").data[0];
  g.kemaskiniSurat(A, x.id, { noSurat: x.no, tarikhPenerimaan: x.terimaIso, daripada: "KPM", perkara: "Dikemas kini", kodFail: "200-1/1/1" });
  const y = g.cariSurat(A, "SEMUA", "SEMUA", "").data[0]; assert.strictEqual(y.daripada, "KPM"); assert(y.url, "url kekal");
  g.simpanSurat(A, { noSurat: "T2", tarikhPenerimaan: "2025-03-04", daripada: "x", perkara: "padam saya" });
  const z = g.cariSurat(A, "SEMUA", "SEMUA", "padam saya").data[0]; g.padamSurat(A, z.id);
  assert.strictEqual(g.cariSurat(A, "SEMUA", "SEMUA", "padam saya").jumlah, 0);
  assert(g.senaraiTahun(U).length === 1);
});
t("tukar kata laluan", () => {
  assert.throws(() => g.tukarKataLaluan(A, "ADMIN", "salah", "baru123"), /semasa salah/);
  g.tukarKataLaluan(A, "PENTADBIR", "", "pentadbir1"); assert(g.login("PENTADBIR", "pentadbir1").ok);
  assert.throws(() => g.tukarKataLaluan(A, "PENTADBIR", "", "123"), /6 aksara/);
});
t("had cubaan login", () => { for (let i = 0; i < 5; i++) g.login("ADMIN", "x"); assert(/Terlalu banyak/.test(g.login("ADMIN", kataAdmin).mesej)); delete g.cache.GAGAL_ADMIN; });
t("import sheet lama (Form Responses 1)", () => {
  const lama = g.spreadsheet("LAMA1234567890123456789012345"); g.SS[lama.getId()] = lama;
  const fr = lama.insertSheet("Form Responses 1");
  fr.getRange(1, 1, 3, 10).setValues([["Timestamp", "No surat", "T terima", "Ruj", "T surat", "Dari", "Perkara", "Rujuk", "Url", "Kod"], [new Date(2024, 0, 5), "010124", new Date(2024, 0, 5), "R1", new Date(2024, 0, 2), "PPD", "Lama 1", "Guru", "https://x", "100-1/4/7"], ["", "", "", "", "", "", "", "", "", ""]]);
  const pw = lama.insertSheet("PASSWORD"); pw.getRange(1, 1, 2, 3).setValues([["admin", "Guru Lama", "p"], ["", "Guru Dua", ""]]);
  const r = g.importSheetLama(A, "https://docs.google.com/spreadsheets/d/" + lama.getId() + "/edit"); assert(/1 surat/.test(r.mesej), r.mesej);
  assert(!/staf/.test(r.mesej), "staf sedia ada tidak ditimpa");
  const r2 = g.importSheetLama(A, lama.getId()); assert(/0 surat/.test(r2.mesej));
  assert.strictEqual(g.cariSurat(U, "2024", "01", "").jumlah, 1);
});
t("import DATA MASTER (tanpa tarikh log)", () => {
  const lama = g.spreadsheet("LAMA2234567890123456789012345"); g.SS[lama.getId()] = lama;
  const dm = lama.insertSheet("DATA MASTER");
  dm.getRange(1, 1, 2, 9).setValues([["NO. SURAT", "TARIKH PENERIMAAN", "NO. RUJUKAN SURAT", "TARIKH SURAT", "DARIPADA SIAPA", " ", "DIRUJUK KEPADA", "SURAT", "No Fail Surat"], ["0523", new Date(2023, 4, 9), "R9", new Date(2023, 4, 1), "JAIM", "Perkara DM", "PK", "https://y", "200-1/1/1"]]);
  g.importSheetLama(A, lama.getId());
  const x = g.cariSurat(U, "2023", "05", "").data[0]; assert.strictEqual(x.no, "0523"); assert.strictEqual(x.kod, "200-1/1/1"); assert.strictEqual(x.perkara, "Perkara DM"); assert.strictEqual(x.url, "https://y");
});
t("pautan bukan http tidak dipaparkan", () => { const s = g.SS.AKTIF.getSheetByName("SURAT"); s.data[1][8] = "javascript:alert(1)"; assert.strictEqual(g.cariSurat(U, "SEMUA", "SEMUA", "").data.find((d) => d.url && /javascript/.test(d.url)), undefined); });
t("tetapFolder", () => {
  const r = g.tetapFolder(A, "https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz?usp=sharing"); assert.strictEqual(g.props.FOLDER_ID, "1AbCdEfGhIjKlMnOpQrStUvWxYz"); assert(/Folder 1AbC/.test(r.mesej));
  assert.throws(() => g.tetapFolder(A, "bukan pautan"), /tidak sah/);
  assert.throws(() => g.tetapFolder(A, "TIADA_AKSES_xxxxxxxxxxxxxxx"), /akses Editor/);
  assert.throws(() => g.tetapFolder(P, "1AbCdEfGhIjKlMnOpQrStUvWxYz"), /kebenaran/);
  assert.strictEqual(g.dapatTetapan(A).folderNama, "Folder 1AbCdEfGhIjKlMnOpQrStUvWxYz");
});
t("cadangKod daripada sejarah", () => {
  g.simpanSurat(A, { noSurat: "K1", tarikhPenerimaan: "2026-01-05", daripada: "PPD", perkara: "Kejohanan olahraga MSSD peringkat daerah", kodFail: "600-5/4/3" });
  g.simpanSurat(A, { noSurat: "K2", tarikhPenerimaan: "2026-02-05", daripada: "PPD", perkara: "Kejohanan bola sepak MSSD", kodFail: "600-5/4/3" });
  const c = g.cadangKod(A, "Penyertaan kejohanan olahraga MSSD 2027", "PPD");
  assert.strictEqual(c[0].kod, "600-5/4/3");
  assert.strictEqual(g.cadangKod(A, "dan yang", "").length, 0);
  assert.throws(() => g.cadangKod(U, "x"), /kebenaran/);
});
t("tarikh data lama: teks, tertukar, kosong", () => {
  const s = g.SS.AKTIF.getSheetByName("SURAT");
  const D = (y, m, d) => new Date(y, m - 1, d, 0, 0, 0);
  const asas = s.getLastRow();
  s.getRange(asas + 1, 1, 5, 12).setValues([
    [D(2026, 12, 2), "011226", D(2026, 1, 12), "", "", "X", "tertukar A", "", "", "", "IMPORT", "a1"],   // 01/12 dibaca 12 Jan
    [D(2026, 12, 15), "121226", "12/15/2026", "", "", "X", "teks MMdd", "", "", "", "IMPORT", "a2"],   // teks
    [D(2026, 12, 20), "151226", "", "", "", "X", "kosong", "", "", "", "IMPORT", "a3"],                 // terima kosong
    [D(2026, 12, 3), "XYZ", D(2026, 3, 12), "", "", "X", "tertukar tanpa no", "", "", "", "IMPORT", "a4"], // petunjuk tarikh daftar
    [D(2026, 12, 4), "031226", D(2026, 3, 12), "", "", "X", "sistem baru", "", "", "", "ADMIN", "a5"]     // rekod v2: jangan ubah
  ]);
  const b = g.cariSurat(P, "2026", "12", "", "BUKU");
  const p = b.data.map((x) => x.perkara);
  ["tertukar A", "teks MMdd", "kosong", "tertukar tanpa no"].forEach((k) => assert(p.includes(k), "tiada: " + k));
  assert(!p.includes("sistem baru"));
  assert.strictEqual(b.data.find((x) => x.perkara === "tertukar A").terima, "01/12/2026");
  // tertib menaik
  const iso = b.data.map((x) => x.terimaIso); assert.strictEqual(iso.join(), iso.slice().sort().join());
  const r = g.baikiTarikh(A); assert(/dibaiki/.test(r.mesej), r.mesej);
  assert(/sudah betul/.test(g.baikiTarikh(A).mesej));
  s.data.splice(asas, 5);
});
t("tarikh lewat malam (xlsx v2.0) dibundarkan", () => {
  const s = g.SS.AKTIF.getSheetByName("SURAT"), asas = s.getLastRow();
  const L = new Date(2026, 10, 30, 20, 0, 25); // sepatutnya 1 Dis 2026
  s.getRange(asas + 1, 1, 1, 12).setValues([[L, "011226", L, "", L, "X", "lewat malam", "", "", "", "IMPORT", "M1"]]);
  const x = g.cariSurat(P, "2026", "12", "lewat malam", "BUKU").data[0];
  assert(x, "tidak muncul di Disember"); assert.strictEqual(x.terima, "01/12/2026"); assert.strictEqual(x.tsurat, "01/12/2026");
  g.baikiTarikh(A); const r = s.data[asas]; assert.strictEqual(r[2].getDate(), 1); assert.strictEqual(r[2].getHours(), 12); assert.strictEqual(r[0].getDate(), 1);
  assert(/sudah betul/.test(g.baikiTarikh(A).mesej));
  s.data.splice(asas, 1);
});
t("doGet dengan logo Drive tidak ralat", () => {
  const o = g.doGet(); assert(/lh3\.googleusercontent\.com\/d\/.+#\.png$/.test(o.favicon), o.favicon);
  g.simpanTetapan(A, { LOGO_URL: "https://contoh.my/logo.png" }); assert.strictEqual(g.doGet().favicon, "https://contoh.my/logo.png");
});
t("muatSemua + cache + kemas kini", () => {
  const d1 = JSON.parse(g.muatSemua(U)); assert(Array.isArray(d1.surat) && d1.surat.length > 0); assert(!d1.staf, "USER tiada staf");
  assert(d1.surat.every((r) => r[0] && !/^B\d/.test(r[0])), "semua ada ID tetap");
  assert(g.cache.DATA_N, "cache dicipta");
  const dA = JSON.parse(g.muatSemua(A)); assert(Array.isArray(dA.staf));
  const r = g.simpanSurat(A, { noSurat: "C1", tarikhPenerimaan: "2026-06-07", daripada: "x", perkara: "cache uji" });
  assert(!g.cache.DATA_N, "cache dibuang selepas simpan"); assert.strictEqual(r.baris[1], "C1"); assert.strictEqual(r.baris[2], "2026-06-07");
  const d2 = JSON.parse(g.muatSemua(U)); assert.strictEqual(d2.surat.length, d1.surat.length + 1);
  const k = g.kemaskiniSurat(A, r.baris[0], { noSurat: "C1", tarikhPenerimaan: "2026-06-08", daripada: "y", perkara: "cache uji 2" }); assert.strictEqual(k.baris[2], "2026-06-08");
  g.padamSurat(A, r.baris[0]); assert.strictEqual(JSON.parse(g.muatSemua(U)).surat.length, d1.surat.length);
});
t("kod dengan/tanpa awalan sekolah, No. Surat hilang sifar, edit ikut asal", () => {
  const s = g.SS.AKTIF.getSheetByName("SURAT"), asas = s.getLastRow();
  s.getRange(asas + 1, 1, 2, 12).setValues([
    [new Date(2026, 11, 1), 11226, new Date(2026, 11, 1), "R", "", "JPN", "awalan uji satu", "", "", "SMASRA.600-5/4/3", "", ""],
    [new Date(2026, 11, 2), "021226", new Date(2026, 11, 2), "R", "", "JPN", "awalan uji dua", "", "", "smasra. 700-1/2", "", ""]
  ]);
  g._dikemaskini = 999; // Sheet diubah terus -> cache tidak sah
  const d = JSON.parse(g.muatSemua(A)).surat;
  const a = d.find((r) => r[6] === "awalan uji satu"), b = d.find((r) => r[6] === "awalan uji dua");
  assert.strictEqual(a[9], "600-5/4/3"); assert.strictEqual(b[9], "700-1/2");
  assert.strictEqual(a[1], g.maklumatAwam() && "011226");
  assert(g.failMengikutFungsi(P, "600").some((f) => f.kod === "600-5/4/3"));
  assert(g.suratMengikutKod(P, "600-5/4/3").some((x) => x.perkara === "awalan uji satu"));
  assert.throws(() => g.simpanSurat(A, { noSurat: "011226", tarikhPenerimaan: "2026-12-03", daripada: "x", perkara: "y" }), /sudah wujud/);
  // ID dalam pelayar tidak lagi wujud dalam Sheet (cth. data ditampal semula)
  const k = g.kemaskiniSurat(A, "ID-LAMA-HILANG", { noSurat: "011226", tarikhPenerimaan: "2026-12-01", daripada: "JPN", perkara: "awalan uji satu", kodFail: "SMASRA.600-5/4/4" }, { no: "011226", perkara: "awalan uji satu" });
  assert(k.ok); assert.strictEqual(k.baris[9], "600-5/4/4");
  assert.throws(() => g.kemaskiniSurat(A, "TIADA", { noSurat: "1", tarikhPenerimaan: "2026-12-01", daripada: "x", perkara: "y" }, { no: "1", perkara: "tiada" }), /tidak dijumpai/);
  const r = g.baikiTarikh(A); assert(/dibaiki/.test(r.mesej), r.mesej);
  const rows = s.data.filter((x) => /awalan uji/.test(x[6]));
  assert.strictEqual(rows[1][9], "700-1/2"); assert.strictEqual(rows[0][1], "011226");
  s.data = s.data.filter((x) => !/awalan uji/.test(x[6]));
});
t("setSemulaKataLaluanAdmin", () => { g.setSemulaKataLaluanAdmin(); const k = g._log.pop().match(/: (\w+)$/)[1]; assert(g.login("ADMIN", k).ok); });
console.log(`\n${lulus} lulus`);
