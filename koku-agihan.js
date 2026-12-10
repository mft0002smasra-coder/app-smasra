/* koku-agihan.js — Muat naik "Agihan Unit Kokurikulum Murid" (Excel), tapak data untuk diisi, dan salin ke sesi baharu */
"use strict";

/* ---------- nama unit & rumah piawai (ejaan berbeza dalam fail digabungkan) ---------- */
const KANON = [
  ["beruniform", "Persatuan Bulan Sabit Merah", "Bulan Sabit Merah Malaysia (BSMM)", ["PERS BULAN SABIT MERAH", "PERSATUAN BULAN SABIT MERAH", "BULAN SABIT MERAH", "PBSM", "BSMM"]],
  ["beruniform", "Kadet Remaja Sekolah", "Kadet Remaja Sekolah", ["KADET REMAJA SEKOLAH", "KRS"]],
  ["beruniform", "Kadet Polis", "Kor Kadet Polis", ["KADET POLIS", "POLIS", "KOR KADET POLIS"]],
  ["beruniform", "Kadet Bomba", "Kadet Bomba dan Penyelamat Malaysia", ["KADET BOMBA", "BOMBA", "KADET BOMBA DAN PENYELAMAT"]],
  ["beruniform", "Puteri Islam (PPIM)", "Pergerakan Puteri Islam Malaysia (PPIM)", ["PER PUTERI ISLAM MALAYSIA", "PERGERAKAN PUTERI ISLAM MALAYSIA", "PUTERI ISLAM", "PPIM", "PUTERI ISLAM MALAYSIA"]],
  ["beruniform", "Pengakap", "Persekutuan Pengakap Malaysia", ["PENGAKAP", "PERSEKUTUAN PENGAKAP MALAYSIA"]],
  ["beruniform", "Pandu Puteri", "Persatuan Pandu Puteri Malaysia", ["PANDU PUTERI"]],
  ["beruniform", "St. John Ambulans", "St. John Ambulans Malaysia (SJAM)", ["ST JOHN AMBULANS", "SJAM"]],
  ["kelab", "TV PSS", "TV Pusat Sumber Sekolah (TVPSS)", ["TV PSS", "TVPSS", "TV PUSAT SUMBER SEKOLAH"]],
  ["kelab", "Bahasa Melayu", "Bahasa Melayu", ["BAHASA MELAYU", "BM"]],
  ["kelab", "STEM", "Sains, Teknologi, Kejuruteraan dan Matematik (STEM)/Solar", ["STEM"]],
  ["kelab", "Doktor Muda", "Doktor Muda", ["DOKTOR MUDA", "DOKTER MUDA"]],
  ["kelab", "Bahasa Inggeris", "Bahasa Inggeris", ["BAHASA INGGERIS", "BI", "ENGLISH"]],
  ["kelab", "Falak Astronomi", "Astronomi/Falak", ["FALAK ASTRONOMI", "FALAK", "ASTRONOMI"]],
  ["kelab", "Keusahawanan & Kerjaya", "Usahawan Muda/Tunas Niaga", ["KEUSAHAWANAN KERJAYA", "KEUSAHAWANAN", "KEUSAHAWANAN DAN KERJAYA"]],
  ["kelab", "Sejarah, Geografi & Malaysiaku", "Malaysiaku", ["SEJ GEO MALAYSIAKU", "MALAYSIAKU", "SEJARAH GEOGRAFI MALAYSIAKU"]],
  ["kelab", "Bahasa Arab & Dini", "Bahasa Arab", ["BAHASA ARAB DINI", "DINI BAHASA ARAB", "DINI", "BAHASA ARAB"]],
  ["sukan", "Bola Tampar", "Bola Tampar", ["BOLA TAMPAR"]],
  ["sukan", "Bola Sepak", "Bola Sepak", ["BOLA SEPAK"]],
  ["sukan", "Bola Jaring", "Bola Jaring", ["BOLA JARING", "BOLW JARING"]],
  ["sukan", "Bola Baling", "Bola Baling", ["BOLA BALING"]],
  ["sukan", "Memanah", "Memanah", ["MEMANAH"]],
  ["sukan", "Olahraga", "Olahraga", ["OLAHRAGA"]]
];
const KANON_RUMAH = [["Al-Ayubi", "#22C55E", ["AL AYUBI"]], ["At-Thoriq", "#3B82F6", ["AT THORIQ"]], ["Al-Fateh", "#EF4444", ["AL FATEH"]], ["Khaled Al-Waled", "#EAB308", ["KHALED", "KHALED AL WALED", "KHALID AL WALID"]]];
const nT = (s) => String(s == null ? "" : s).toUpperCase().replace(/[^A-Z0-9]+/g, " ").replace(/\s+/g, " ").trim();
const nNama = (s) => nT(String(s || "").replace(/^'+/, "")).replace(/\bBT\b/g, "BINTI").replace(/\bB\b/g, "BIN").replace(/\bMOHAMAD\b|\bMOHAMED\b|\bMUHAMAD\b/g, "MUHAMMAD");
const nNama2 = (s) => nNama(s).replace(/\b(BIN|BINTI|A L|A P)\b/g, " ").replace(/\s+/g, " ").trim();
const AG_JENIS = [["rumah", /RUMAH/], ["beruniform", /BERUNIFORM|^BADAN|^UNIT BERUNIFORM/], ["kelab", /^KELAB|PERSATUAN/], ["sukan", /^SUKAN|PERMAINAN/]];

function kanonUnit(jenis, teks) {
  const t = nT(teks); if (!t || t === "TIADA" || t === "") return null;
  const k = KANON.find((x) => x[0] === jenis && x[3].includes(t));
  if (k) return { nama: k[1], aktiviti: k[2], asal: teks };
  const akt = KC.REF.aktivitiList(KC.JENIS_NAMA[jenis]).find((a) => nT(a) === t) || "";
  return { nama: String(teks).trim().toLowerCase().replace(/(^|\s|[-/(])\S/g, (c) => c.toUpperCase()), aktiviti: akt, asal: teks };
}
function kanonRumah(teks) {
  const t = nT(teks); if (!t) return null;
  const k = KANON_RUMAH.find((x) => x[2].includes(t) || nT(x[0]) === t);
  return k ? { nama: k[0], warna: k[1] } : { nama: String(teks).trim(), warna: "#94A3B8" };
}

/* ---------- baca fail ---------- */
function bacaAgihan(wb) {
  const out = [];
  wb.SheetNames.forEach((sn) => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
    let ting = +((sn.match(/(\d)/) || [])[1] || 0), h = -1, col = null;
    for (let i = 0; i < Math.min(rows.length, 12); i++) {
      const b = rows[i].map((v) => nT(v));
      const tt = b.join(" ").match(/TINGKATAN (\d)/); if (tt && !ting) ting = +tt[1];
      const iN = b.findIndex((v) => v === "NAMA" || v === "NAMA MURID");
      if (iN < 0) continue;
      col = { nama: iN, kp: b.findIndex((v) => /^(NO )?(KP|K P|IC|MYKID|NO PENGENALAN|KAD PENGENALAN)/.test(v) || v === "NO KAD PENGENALAN"), kelas: b.findIndex((v) => v === "KELAS") };
      const guna = new Set([iN, col.kp, col.kelas]);
      AG_JENIS.forEach(([k, re]) => { col[k] = b.findIndex((v, j) => !guna.has(j) && re.test(v)); if (col[k] >= 0) guna.add(col[k]); });
      h = i; break;
    }
    if (h < 0) return;
    for (let i = h + 1; i < rows.length; i++) {
      const r = rows[i], nama = String(r[col.nama] || "").replace(/^'+/, "").trim();
      if (!nama || nT(nama) === "NAMA") continue;
      const kpv = col.kp >= 0 ? r[col.kp] : "";
      out.push({ helaian: sn, baris: i + 1, ting, nama, kp: typeof kpv === "number" ? String(Math.round(kpv)).padStart(12, "0") : kpOf(kpv), kelas: col.kelas >= 0 ? String(r[col.kelas]).trim() : "",
        rumah: col.rumah >= 0 ? r[col.rumah] : "", beruniform: col.beruniform >= 0 ? r[col.beruniform] : "", kelab: col.kelab >= 0 ? r[col.kelab] : "", sukan: col.sukan >= 0 ? r[col.sukan] : "" });
    }
  });
  return out;
}
function padankan(rows) {
  const ikutKp = new Map(KK.murid.filter((m) => m.kp).map((m) => [m.kp, m]));
  const ikut1 = new Map(), ikut2 = new Map();
  KK.murid.forEach((m) => { [[ikut1, nNama(m.nama)], [ikut2, nNama2(m.nama)]].forEach(([mp, k]) => { if (!mp.has(k)) mp.set(k, []); mp.get(k).push(m); }); });
  const pilih = (l, t) => (!l || !l.length ? null : l.length === 1 ? l[0] : l.find((m) => m.t === t) || l.find((m) => m.t === t + 1) || null);
  return rows.map((r) => {
    let m = r.kp && ikutKp.get(r.kp);
    if (!m) m = pilih(ikut1.get(nNama(r.nama)), r.ting) || pilih(ikut2.get(nNama2(r.nama)), r.ting);
    return Object.assign({}, r, { m: m || null });
  });
}

/* ---------- kad dalam Tetapan ---------- */
function kadAgihan() {
  const t = KK.tahun;
  return `<section class="kk-card" id="kk-agihan"><div class="kk-card-h"><h2>Agihan unit kokurikulum murid (Excel)</h2></div>
    <p class="kk-dim">Untuk Setiausaha Koku. Muat turun tapak data, isi <b>Rumah Sukan, Badan Beruniform, Kelab Persatuan</b> dan <b>Sukan Permainan</b> bagi setiap murid, kemudian muat naik semula. Format fail "Agihan Unit Kokurikulum Murid" sedia ada (satu helaian setiap tingkatan) juga diterima. Murid dipadankan melalui No. KP, atau nama jika tiada No. KP. Ejaan unit yang berbeza (cth. PBSM / Pers. Bulan Sabit Merah) digabungkan sendiri.</p>
    <div class="kk-row">${fld("Data dalam fail ini untuk sesi", `<input type="number" id="kk-ag-tahun" value="${t}">`)}
      <button type="button" class="kk-btn" data-a="tapakAgihan">Muat turun tapak data</button>
      <label class="kk-btn pri kk-file">Muat naik fail agihan<input type="file" id="kk-ag-fail" accept=".xlsx,.xls" hidden></label></div>
    <div id="kk-ag-pra"></div></section>
  <section class="kk-card"><div class="kk-card-h"><h2>Bawa unit & ahli ke sesi baharu</h2></div>
    <p class="kk-dim">Salin unit (berserta guru penasihat & kuota) dan keahlian murid sesi ${t} ke sesi ${t + 1}. Murid kekal dalam unit yang sama dan naik satu tingkatan apabila Guru Data Murid mengemas kini kelas. Rumah sukan kekal. Rekod sedia ada dalam sesi ${t + 1} tidak ditimpa.</p>
    ${fld("Salin murid yang kini berada di (tingkatan dalam Data Murid)", `<div class="kk-chk">${[1, 2, 3, 4, 5, 6].map((x) => `<label><input type="checkbox" name="ss${x}" ${x <= 4 ? "checked" : ""}> T${x}</label>`).join("")}</div>`)}
    <p class="kk-dim kk-kecil">Lalai: T1–T4 (menjadi T2–T5). Tingkatan 5 dan 6 tidak disalin. Tingkatan 1 dan 6 sesi baharu dibiarkan kosong sehingga Guru Data Murid memuat naik murid baharu.</p>
    <button type="button" class="kk-btn pri" data-a="salinSesi">Salin ke sesi ${t + 1}</button></section>`;
}

A.tapakAgihan = async () => {
  await sediaXlsx();
  const tahun = +$("#kk-ag-tahun").value || KK.tahun, wb = XLSX.utils.book_new();
  const unitNama = (k, j) => { const a = ahliMurid(k, j); return a ? (KK.unitMap.get(a.unit) || {}).nama || "" : ""; };
  const tings = Array.from(new Set(KK.murid.map((m) => m.t))).filter(Boolean).sort();
  [1, 2, 3, 4, 5, 6].filter((t) => tings.includes(t) || t <= 5).forEach((t) => {
    const L = KK.murid.filter((m) => m.t === t);
    const aoa = [["AGIHAN UNIT KOKURIKULUM MURID TINGKATAN " + t + " TAHUN " + tahun], ["BIL.", "NAMA", "NO. KP", "KELAS", "RUMAH SUKAN", "BADAN BERUNIFORM", "KELAB PERSATUAN", "SUKAN PERMAINAN"]]
      .concat(L.map((m, i) => [i + 1, m.nama, m.kp, m.kelas, (rumahObj(rumahOf(m.k)) || {}).nama || "", unitNama(m.k, "beruniform"), unitNama(m.k, "kelab"), unitNama(m.k, "sukan")]));
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 5 }, { wch: 44 }, { wch: 15 }, { wch: 16 }, { wch: 18 }, { wch: 30 }, { wch: 30 }, { wch: 20 }];
    ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }];
    XLSX.utils.book_append_sheet(wb, ws, "ting " + t);
  });
  const senarai = (j) => Array.from(new Set(KANON.filter((k) => k[0] === j).map((k) => k[1]).concat(KK.D.unit.filter((u) => u.jenis === j).map((u) => u.nama))));
  const cols = [(rumahList().length ? rumahList().map((h) => h.nama) : KANON_RUMAH.map((h) => h[0])), senarai("beruniform"), senarai("kelab"), senarai("sukan")];
  const n = Math.max(...cols.map((c) => c.length));
  const ws2 = XLSX.utils.aoa_to_sheet([["RUMAH SUKAN", "BADAN BERUNIFORM", "KELAB PERSATUAN", "SUKAN PERMAINAN"]].concat(Array.from({ length: n }, (_, i) => cols.map((c) => c[i] || ""))));
  ws2["!cols"] = [{ wch: 20 }, { wch: 32 }, { wch: 32 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws2, "SENARAI UNIT");
  XLSX.writeFile(wb, "Tapak-agihan-unit-kokurikulum-" + tahun + ".xlsx");
};

async function prosesAgihan(file) {
  if (!file) return;
  await sediaXlsx();
  const tahun = +$("#kk-ag-tahun").value || KK.tahun;
  const rows = padankan(bacaAgihan(XLSX.read(await file.arrayBuffer(), { type: "array" })));
  const box = $("#kk-ag-pra");
  if (!rows.length) { box.innerHTML = `<div class="kk-empty">Tiada lajur NAMA dijumpai. Pastikan baris tajuk mengandungi NAMA, RUMAH SUKAN, BADAN BERUNIFORM, KELAB PERSATUAN dan SUKAN PERMAINAN.</div>`; return; }
  const padan = rows.filter((r) => r.m), tak = rows.filter((r) => !r.m);
  const ring = { beruniform: {}, kelab: {}, sukan: {}, rumah: {} };
  padan.forEach((r) => {
    KC.JENIS.forEach((j) => { const k = kanonUnit(j, r[j]); if (!k) return; const x = ring[j][k.nama] || (ring[j][k.nama] = { n: 0, asal: new Set(), aktiviti: k.aktiviti }); x.n++; x.asal.add(nT(k.asal)); });
    const h = kanonRumah(r.rumah); if (h) { const x = ring.rumah[h.nama] || (ring.rumah[h.nama] = { n: 0, asal: new Set(), warna: h.warna }); x.n++; x.asal.add(nT(r.rumah)); }
  });
  KK._agihan = { tahun, rows: padan, ring };
  const senarai = (j, label) => `<div class="kk-ag-j"><b>${E(label)}</b>${Object.keys(ring[j]).sort().map((nm) => { const x = ring[j][nm], asal = Array.from(x.asal).filter((a) => a !== nT(nm)); return `<div class="kk-li"><span>${E(nm)}${asal.length ? ` <small class="kk-dim">← ${E(asal.join(", "))}</small>` : ""}</span><b>${x.n}</b></div>`; }).join("") || `<p class="kk-dim">Tiada.</p>`}</div>`;
  box.innerHTML = `<div class="kk-pra">
    ${kpis([["Murid dalam fail", rows.length, "#22D3EE"], ["Dipadankan", padan.length, "#34D399", "dengan Data Murid"], ["Tidak dijumpai", tak.length, "#FB7185", tak.length ? "lihat senarai di bawah" : ""], ["Sesi", tahun, "#A78BFA"]])}
    <div class="kk-grid2">${senarai("rumah", "Rumah sukan")}${senarai("beruniform", "Badan beruniform")}${senarai("kelab", "Kelab & persatuan")}${senarai("sukan", "Sukan & permainan")}</div>
    ${tak.length ? `<details class="kk-card" style="margin-top:12px"><summary><b>${tak.length} nama tidak dijumpai dalam Data Murid</b> (tidak akan dimuat naik)</summary>
      <p class="kk-dim">Semak ejaan, atau tambah No. KP dalam lajur NO. KP (ada dalam tapak data) dan muat naik semula.</p>${tak.map((r) => `<div class="kk-li"><span>${E(r.nama)}</span><small class="kk-dim">${E(r.helaian)} · baris ${r.baris}</small></div>`).join("")}
      <button type="button" class="kk-btn" data-a="eksportTakPadan">Muat turun senarai (Excel)</button></details>` : ""}
    <div class="kk-chk" style="margin-top:12px"><label><input type="checkbox" id="kk-ag-salin" checked> Salin juga ke sesi ${tahun + 1} (T1–T4 naik satu tingkatan; T5 & T6 tidak disalin)</label></div>
    <p class="kk-dim">Unit yang belum wujud dalam sesi ${tahun} akan dicipta. Keahlian sedia ada bagi jenis yang sama digantikan; jawatan dan komitmen dikekalkan jika unitnya sama.</p>
    ${btnP("Sahkan & simpan " + padan.length + " murid", "sahAgihan")}</div>`;
  KK._agihanTak = tak;
}
A.eksportTakPadan = () => eksportExcel("Nama tidak dijumpai", "Tidak dijumpai", [["Helaian", "Baris", "Nama", "Tingkatan (fail)"]].concat((KK._agihanTak || []).map((r) => [r.helaian, r.baris, r.nama, r.ting])));

/** Pastikan unit wujud bagi sesi; pulang peta jenis|nama -> unit. */
async function sediaUnit(tahun, unitSesi, keperluan) {
  const peta = new Map(unitSesi.map((u) => [u.jenis + "|" + nT(u.nama), u]));
  KANON.forEach((k) => { const u = unitSesi.find((x) => x.jenis === k[0] && k[3].includes(nT(x.nama))); if (u && !peta.has(k[0] + "|" + nT(k[1]))) peta.set(k[0] + "|" + nT(k[1]), u); });
  const baru = [];
  keperluan.forEach(({ jenis, nama, aktiviti }) => {
    const key = jenis + "|" + nT(nama); if (peta.has(key)) return;
    const u = { id: uid(), tahun, jenis, nama, aktiviti: aktiviti || "", penasihat: [], kuota: "", tingkatan: [], aktif: true, bukaPilihan: true };
    peta.set(key, u); baru.push(u);
  });
  for (let i = 0; i < baru.length; i += 500) await apiPost({ action: "simpan", jadual: "unit", rekod: baru.slice(i, i + 500) });
  return peta;
}
async function dataSesi(tahun) {
  if (+tahun === +KK.tahun) return { unit: KK.D.unit, ahli: KK.D.ahli };
  const j = await apiGet({ action: "muat", emel: KK.user.email, tahun });
  if (!j.ok) throw new Error(j.message || "Gagal memuatkan sesi " + tahun);
  return { unit: j.data.unit || [], ahli: j.data.ahli || [] };
}
async function simpanAhliSesi(tahun, senarai, ganti) {
  // senarai: [{ murid, jenis, unit }]
  const S = await dataSesi(tahun), lama = new Map(S.ahli.filter((a) => +a.tahun === +tahun).map((a) => [a.id, a]));
  const rek = [];
  senarai.forEach((x) => {
    const id = tahun + "|" + x.murid + "|" + x.jenis, a = lama.get(id);
    if (a && (!ganti || a.unit === x.unit)) return;
    rek.push({ id, tahun, murid: x.murid, jenis: x.jenis, unit: x.unit, jawatan: "Ahli Biasa", komitmen: [], khidmat: "", sumber: "import" });
  });
  for (let i = 0; i < rek.length; i += 500) await apiPost({ action: "simpan", jadual: "ahli", rekod: rek.slice(i, i + 500) });
  return rek.length;
}

A.sahAgihan = async (el) => {
  const G = KK._agihan; if (!G) return;
  el.disabled = true; el.textContent = "Menyimpan…";
  try {
    const salin = $("#kk-ag-salin") && $("#kk-ag-salin").checked;
    // 1. rumah sukan
    const RH = rumahList().slice(), petaRumah = new Map(RH.map((h) => [nT(h.nama), h]));
    KANON_RUMAH.forEach((k) => { const h = RH.find((x) => k[2].includes(nT(x.nama))); if (h && !petaRumah.has(nT(k[0]))) petaRumah.set(nT(k[0]), h); });
    let ubahRumah = false;
    Object.keys(G.ring.rumah).forEach((nm) => { if (!petaRumah.has(nT(nm))) { const h = { id: uid(), nama: nm, warna: G.ring.rumah[nm].warna }; RH.push(h); petaRumah.set(nT(nm), h); ubahRumah = true; } });
    if (ubahRumah) await simpanTetapan({ rumah: RH });
    const info = G.rows.map((r) => { const h = kanonRumah(r.rumah); return h ? { id: r.m.k, murid: r.m.k, rumah: petaRumah.get(nT(h.nama)).id } : null; }).filter(Boolean);
    for (let i = 0; i < info.length; i += 500) await simpan("info", info.slice(i, i + 500), false);
    // 2. unit & ahli bagi sesi fail
    const sesiList = [G.tahun].concat(salin ? [G.tahun + 1] : []);
    let jum = 0;
    for (const tahun of sesiList) {
      const S = await dataSesi(tahun);
      const perlu = []; KC.JENIS.forEach((j) => Object.keys(G.ring[j]).forEach((nm) => perlu.push({ jenis: j, nama: nm, aktiviti: G.ring[j][nm].aktiviti })));
      const peta = await sediaUnit(tahun, S.unit.filter((u) => +u.tahun === +tahun), perlu);
      const rows = tahun === G.tahun ? G.rows : G.rows.filter((r) => r.ting >= 1 && r.ting <= 4);
      const senarai = [];
      rows.forEach((r) => KC.JENIS.forEach((j) => { const k = kanonUnit(j, r[j]); if (k) senarai.push({ murid: r.m.k, jenis: j, unit: peta.get(j + "|" + nT(k.nama)).id }); }));
      jum += await simpanAhliSesi(tahun, senarai, tahun === G.tahun);
    }
    KK._agihan = null;
    await muatData(KK.tahun); render();
    toast(`Agihan disimpan: ${G.rows.length} murid, ${jum} keahlian${salin ? " (sesi " + G.tahun + " & " + (G.tahun + 1) + ")" : ""}.`, 7000);
  } catch (err) { toast(err.message, 7000); el.disabled = false; el.textContent = "Sahkan & simpan"; }
};

A.salinSesi = (el) => {
  const box = el.closest(".kk-card"), tings = [1, 2, 3, 4, 5, 6].filter((t) => box.querySelector(`[name=ss${t}]`).checked);
  const dari = KK.tahun, ke = KK.tahun + 1;
  const ahli = KK.D.ahli.filter((a) => +a.tahun === +dari && KK.muridMap.has(a.murid) && tings.includes(KK.muridMap.get(a.murid).t));
  sahkan(`Salin <b>${KK.D.unit.length}</b> unit dan <b>${ahli.length}</b> keahlian (murid T${tings.join(", T")}) daripada sesi ${dari} ke sesi ${ke}? Rekod sedia ada dalam sesi ${ke} tidak ditimpa.`, async () => {
    const S = await dataSesi(ke);
    const ada = new Map(S.unit.filter((u) => +u.tahun === +ke).map((u) => [u.jenis + "|" + nT(u.nama), u]));
    const baru = [], petaId = {};
    KK.D.unit.forEach((u) => { const key = u.jenis + "|" + nT(u.nama); let x = ada.get(key); if (!x) { x = Object.assign({}, u, { id: uid(), tahun: ke }); delete x.dikemaskini; delete x.oleh; baru.push(x); } petaId[u.id] = x.id; });
    for (let i = 0; i < baru.length; i += 500) await apiPost({ action: "simpan", jadual: "unit", rekod: baru.slice(i, i + 500) });
    const n = await simpanAhliSesi(ke, ahli.map((a) => ({ murid: a.murid, jenis: a.jenis, unit: petaId[a.unit] })).filter((x) => x.unit), false);
    toast(`Sesi ${ke}: ${baru.length} unit baharu, ${n} keahlian disalin. Tukar Sesi di atas untuk melihatnya.`, 7000);
  }, "Salin");
};
