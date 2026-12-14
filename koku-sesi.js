/* koku-sesi.js — Pengasingan data mengikut sesi (tahun).
   - Senarai murid setiap sesi disimpan (jadual "murid"), supaya kelas/tingkatan 2026 tidak bercampur dengan 2027.
   - Sesi tanpa senarai tersimpan dipaparkan sebagai ANGGARAN (naik tingkatan daripada DatabaseMurid).
   - Guru & ketua rumah sukan disimpan mengikut sesi.
   - Sediakan sesi baharu: salin unit, guru penasihat, keahlian (murid naik tingkatan), organisasi, guru rumah. */
"use strict";

/** Sesi yang diwakili oleh DatabaseMurid (lalai: tahun kalendar semasa). */
const tahunDB = () => +((KK.T.sekolah || {}).tahunMurid) || new Date().getFullYear();

/** Naik/turun tingkatan sebanyak d tahun. Pulang kelas baharu, atau "" jika murid sudah tamat / belum masuk. */
function anjakKelas(kelas, d) {
  const k = String(kelas || "").trim(), t = ting(k);
  if (!d) return k;
  if (!t) return "";
  if (t === 6) {
    if (d === 1 && /RENDAH|BAWAH|\bR\b/.test(k)) return k.replace(/RENDAH|BAWAH/, "ATAS").replace(/\bR\b/, "A");
    if (d === -1 && /ATAS|\bA\b/.test(k)) return k.replace(/ATAS/, "RENDAH").replace(/\bA\b/, "R");
    return "";
  }
  const b = t + d;
  return b >= 1 && b <= 5 ? k.replace(/^\s*\d/, String(b)) : "";
}
function anjakSenarai(list, d) {
  return list.map((m) => { const kelas = anjakKelas(m.kelas, d); return kelas ? Object.assign({}, m, { kelas }) : null; }).filter(Boolean);
}

/** Dipanggil oleh muatData(): pilih senarai murid bagi KK.tahun. */
function pilihMuridSesi() {
  const DB = KK.muridDB || [], R = (KK.D.murid || []).filter((r) => +r.tahun === +KK.tahun);
  if (+KK.tahun === tahunDB()) { KK.sumberMurid = "db"; KK.murid = DB.map((m) => Object.assign({}, m)); return; }
  if (R.length) { KK.sumberMurid = "simpan"; KK.murid = R.map((r) => ({ k: r.k, kp: r.kp || "", nama: r.nama, kelas: r.kelas, j: r.j || "" })); return; }
  KK.sumberMurid = "anggaran"; KK.murid = anjakSenarai(DB, KK.tahun - tahunDB());
}

/** Penyelaras: simpan/kemas kini senarai murid sesi semasa daripada DatabaseMurid (latar belakang, hanya perubahan). */
async function segerakMuridSesi() {
  if (!isPny() || KK.sumberMurid !== "db" || KK._segerak === KK.tahun || !(KK.muridDB || []).length) return;
  KK._segerak = KK.tahun;
  try {
    const R = new Map((KK.D.murid || []).filter((r) => +r.tahun === +KK.tahun).map((r) => [r.k, r]));
    const ubah = [], ada = new Set();
    KK.murid.forEach((m) => {
      ada.add(m.k); const r = R.get(m.k);
      if (!r || r.nama !== m.nama || r.kelas !== m.kelas || (r.j || "") !== (m.j || "") || (r.kp || "") !== (m.kp || "")) ubah.push({ id: KK.tahun + "|" + m.k, tahun: KK.tahun, k: m.k, kp: m.kp || "", nama: m.nama, kelas: m.kelas, j: m.j || "" });
    });
    let keluar = Array.from(R.values()).filter((r) => !ada.has(r.k)).map((r) => r.id);
    if (keluar.length > Math.max(20, R.size * 0.3)) keluar = [];   // perubahan terlalu besar: jangan buang (mungkin DatabaseMurid sedang dikemas kini)
    for (let i = 0; i < ubah.length; i += 500) await apiPost({ action: "simpan", jadual: "murid", rekod: ubah.slice(i, i + 500) });
    if (keluar.length) await apiPost({ action: "buang", jadual: "murid", ids: keluar });
    if (ubah.length || keluar.length) {
      const m = new Map((KK.D.murid || []).map((r) => [r.id, r])); ubah.forEach((r) => m.set(r.id, r)); keluar.forEach((id) => m.delete(id)); KK.D.murid = Array.from(m.values());
    }
  } catch (e) { if (!/tidak dikenali/i.test(e.message)) console.warn("Segerak murid:", e.message); }
}

/** Simpan senarai murid untuk satu sesi (ganti sepenuhnya). */
async function simpanSenaraiMurid(tahun, list) {
  const S = tahun === KK.tahun ? KK.D : await dataSesi(tahun);
  const lama = (S.murid || []).filter((r) => +r.tahun === +tahun);
  const rek = list.map((m) => ({ id: tahun + "|" + m.k, tahun, k: m.k, kp: m.kp || "", nama: m.nama, kelas: m.kelas, j: m.j || "" }));
  const kekal = new Set(rek.map((r) => r.id)), buangIds = lama.filter((r) => !kekal.has(r.id)).map((r) => r.id);
  for (let i = 0; i < rek.length; i += 500) await apiPost({ action: "simpan", jadual: "murid", rekod: rek.slice(i, i + 500) });
  for (let i = 0; i < buangIds.length; i += 500) await apiPost({ action: "buang", jadual: "murid", ids: buangIds.slice(i, i + 500) });
  return rek.length;
}

/* ---------- jalur makluman di atas setiap halaman ---------- */
function jalurSesi() {
  if (KK.sumberMurid !== "anggaran") return "";
  const d = KK.tahun - tahunDB(), arah = d > 0 ? `naik ${d} tingkatan` : `turun ${-d} tingkatan`;
  return `<div class="kk-jalur"><b>Sesi ${KK.tahun}: senarai murid belum disimpan.</b> Dipaparkan anggaran (${arah} daripada DatabaseMurid sesi ${tahunDB()}${d > 0 ? "; T5 tamat, murid T1/T6 baharu belum ada" : ""}).
    ${isPny() ? `<span class="kk-jalur-b">${btn("Simpan senarai ini", "simpanAnggaran")}<a class="kk-btn" href="#/tetapan">Muat naik senarai murid</a></span>` : ""}</div>`;
}
A.simpanAnggaran = (el) => sahkan(`Simpan <b>${KK.murid.length}</b> murid sebagai senarai murid sesi ${KK.tahun}?`, async () => {
  const n = await simpanSenaraiMurid(KK.tahun, KK.murid); await muatData(KK.tahun); render(); toast(`Senarai murid sesi ${KK.tahun} disimpan (${n} murid).`);
}, "Simpan");

/* ---------- rumah sukan mengikut sesi ---------- */
/** Guru/ketua rumah bagi sesi t (atau sesi terdekat sebelumnya). */
function rumahSesi(h, t) {
  const s = h.sesi || {}, ys = Object.keys(s).map(Number).filter((y) => y <= t).sort((a, b) => b - a);
  if (s[t]) return s[t];
  if (ys.length) return s[ys[0]];
  return { ketua: h.ketua || "", guru: h.guru || [] };
}

/* ---------- kad Tetapan: Sesi & senarai murid ---------- */
function kadSesi() {
  const t = KK.tahun, R = (KK.D.murid || []).filter((r) => +r.tahun === +t).length;
  const sumber = { db: `DatabaseMurid (langsung) &middot; salinan sesi: <b>${R}</b> murid`, simpan: `senarai tersimpan (<b>${R}</b> murid)`, anggaran: `<b>anggaran</b> &middot; belum disimpan` }[KK.sumberMurid];
  const tg = [1, 2, 3, 4, 6].map((x) => `<label><input type="checkbox" name="sb${x}"${x <= 4 ? " checked" : ""}> T${x}&rarr;${x < 5 ? "T" + (x + 1) : "T6 Atas"}</label>`).join("") + `<span class="kk-dim kk-kecil">(T5 tamat sekolah)</span>`;
  return `<section class="kk-card" id="kk-sesi"><div class="kk-card-h"><h2>Sesi & senarai murid</h2></div>
    <p class="kk-dim">Setiap sesi mempunyai senarai murid, unit, guru penasihat, keahlian dan organisasi sendiri. Sesi ${t}: murid daripada ${sumber}.</p>
    <div class="kk-row">${fld("DatabaseMurid mewakili sesi", `<input type="number" id="kk-tdb" value="${tahunDB()}">`)}${btn("Simpan", "simpanTahunDB")}</div>
    <p class="kk-dim kk-kecil">Tukar kepada tahun baharu selepas DatabaseMurid dikemas kini dengan kelas baharu (biasanya Januari). Senarai murid sesi lama kekal seperti asal.</p>
    <div class="kk-row" style="margin-top:8px">${btn("Muat turun senarai murid " + t, "eksportMuridSesi")}
      <label class="kk-btn kk-file">Muat naik senarai murid ${t}<input type="file" id="kk-sm-fail" accept=".xlsx,.xls,.csv" hidden></label>
      ${KK.sumberMurid !== "db" ? btn("Salin daripada DatabaseMurid", "muridDariDB") : ""}</div>
    <p class="kk-dim kk-kecil">Fail Excel dengan lajur NAMA, KELAS, NO KP (pilihan) dan JANTINA (pilihan). Senarai sesi ${t} akan digantikan.</p>
    <hr class="kk-hr"><h3 class="kk-sub">Sediakan sesi ${t + 1} daripada sesi ${t}</h3>
    <p class="kk-dim">Tandakan keahlian murid tingkatan mana yang dibawa (kebiasaannya T1&ndash;T4). Murid naik tingkatan. Disalin: senarai murid, unit (dengan guru penasihat, tempat, pemantau), keahlian murid tingkatan yang ditanda, organisasi koku dan guru rumah sukan. Rekod sedia ada dalam sesi ${t + 1} tidak ditimpa. Murid T1 dan T6 baharu dimuat naik kemudian.</p>
    <div class="kk-chk">${tg}</div>
    ${btnP("Sediakan sesi " + (t + 1), "sediakanSesi")}</section>`;
}
function pasangKadSesi() {
  const f = $("#kk-sm-fail"); if (f) f.onchange = (e) => { muatNaikMurid(e.target.files[0]).catch((err) => toast(err.message, 7000)); e.target.value = ""; };
}
A.simpanTahunDB = async () => {
  const y = +$("#kk-tdb").value; if (!(y > 2000)) return toast("Tahun tidak sah.");
  await simpanTetapan({ sekolah: Object.assign({}, KK.T.sekolah || {}, { tahunMurid: y }) }); await muatData(KK.tahun); render();
};
A.eksportMuridSesi = () => eksportExcel("Senarai murid " + KK.tahun, ["Bil", "Nama", "Kelas", "Tingkatan", "No KP", "Jantina"], KK.murid.map((m, i) => [i + 1, m.nama, m.kelas, ting(m.kelas), m.kp || "", m.j || ""]));
A.muridDariDB = () => sahkan(`Gantikan senarai murid sesi ${KK.tahun} dengan <b>${(KK.muridDB || []).length}</b> murid daripada DatabaseMurid (kelas semasa, tanpa anjakan)?`, async () => {
  const n = await simpanSenaraiMurid(KK.tahun, KK.muridDB || []); await muatData(KK.tahun); render(); toast(`${n} murid disimpan untuk sesi ${KK.tahun}.`);
}, "Gantikan");
async function muatNaikMurid(file) {
  if (!file) return;
  await sediaXlsx();
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" }), L = [], seen = new Set();
  wb.SheetNames.forEach((sn) => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
    const h = rows.findIndex((r, i) => i < 10 && r.some((c) => /^NAMA/.test(nT(c))) && r.some((c) => /^KELAS/.test(nT(c))));
    if (h < 0) return;
    const H = rows[h].map(nT), iN = H.findIndex((x) => /^NAMA/.test(x)), iK = H.findIndex((x) => /^KELAS/.test(x)), iP = H.findIndex((x) => /(NO )?(KP|IC|PENGENALAN|MYKID)/.test(x)), iJ = H.findIndex((x) => /JANTINA/.test(x));
    rows.slice(h + 1).forEach((r) => {
      const nama = String(r[iN] || "").trim().toUpperCase().replace(/\s+/g, " "), kelas = String(r[iK] || "").trim().toUpperCase().replace(/\s+/g, " ");
      if (!nama || !kelas || !ting(kelas)) return;
      const kp = iP >= 0 ? String(r[iP] || "").toUpperCase().replace(/[^A-Z0-9]/g, "") : "", k = kp && kp.length >= 6 ? kp : "N:" + nama;
      if (seen.has(k)) return; seen.add(k);
      let j = iJ >= 0 ? nT(r[iJ]) : ""; j = /^P|PEREMPUAN/.test(j) ? "P" : /^L|LELAKI/.test(j) ? "L" : / BINTI | BT /.test(" " + nama + " ") ? "P" : / BIN | B /.test(" " + nama + " ") ? "L" : "";
      L.push({ k, kp, nama, kelas, j });
    });
  });
  if (!L.length) throw new Error("Tiada murid dikenali. Fail perlu ada baris tajuk dengan lajur NAMA dan KELAS.");
  const bil = [1, 2, 3, 4, 5, 6].map((t) => "T" + t + ": " + L.filter((m) => ting(m.kelas) === t).length).join(" · ");
  sahkan(`Gantikan senarai murid sesi <b>${KK.tahun}</b> dengan <b>${L.length}</b> murid?<br><small>${bil}</small>`, async () => {
    const n = await simpanSenaraiMurid(KK.tahun, L); await muatData(KK.tahun); render(); toast(`${n} murid disimpan untuk sesi ${KK.tahun}.`);
  }, "Gantikan");
}

/* ---------- sediakan sesi baharu ---------- */
A.sediakanSesi = (el) => {
  const box = el.closest(".kk-card"), tings = [1, 2, 3, 4, 6].filter((t) => box.querySelector(`[name=sb${t}]`).checked);
  const dari = KK.tahun, ke = KK.tahun + 1;
  const naik = anjakSenarai(KK.murid, 1), naikMap = new Map(naik.map((m) => [m.k, m]));
  const ahli = KK.D.ahli.filter((a) => +a.tahun === +dari && naikMap.has(a.murid) && KK.muridMap.has(a.murid) && tings.includes(KK.muridMap.get(a.murid).t));
  const org = (KK.D.org || []).filter((r) => +r.tahun === +dari);
  sahkan(`Sediakan sesi <b>${ke}</b> daripada sesi ${dari}?<br>&bull; ${naik.length} murid (naik tingkatan)<br>&bull; ${KK.D.unit.length} unit dengan guru penasihat<br>&bull; ${ahli.length} keahlian (T${tings.join(", T")})<br>&bull; ${org.length} bahagian organisasi &bull; guru rumah sukan<br><small>Rekod sedia ada dalam sesi ${ke} tidak ditimpa.</small>`, async () => {
    const S = await dataSesi(ke), lap = [];
    // 1. senarai murid (hanya jika sesi baharu belum ada senarai)
    if (!(S.murid || []).some((r) => +r.tahun === +ke) && +ke !== tahunDB()) { lap.push((await simpanSenaraiMurid(ke, naik)) + " murid"); }
    // 2. unit
    const ada = new Map(S.unit.filter((u) => +u.tahun === +ke).map((u) => [u.jenis + "|" + nT(u.nama), u]));
    const baru = [], petaId = {};
    KK.D.unit.forEach((u) => { const key = u.jenis + "|" + nT(u.nama); let x = ada.get(key); if (!x) { x = Object.assign({}, u, { id: uid(), tahun: ke }); delete x.dikemaskini; delete x.oleh; baru.push(x); } petaId[u.id] = x.id; });
    for (let i = 0; i < baru.length; i += 500) await apiPost({ action: "simpan", jadual: "unit", rekod: baru.slice(i, i + 500) });
    lap.push(baru.length + " unit baharu");
    // 3. keahlian
    const n = await simpanAhliSesi(ke, ahli.map((a) => ({ murid: a.murid, jenis: a.jenis, unit: petaId[a.unit] })).filter((x) => x.unit), false);
    lap.push(n + " keahlian");
    // 4. organisasi
    const orgAda = new Set((S.org || []).filter((r) => +r.tahun === +ke).map((r) => r.jenis));
    const orgBaru = org.filter((r) => !orgAda.has(r.jenis)).map((r) => ({ id: "org|" + ke + "|" + r.jenis, tahun: ke, jenis: r.jenis, data: r.data }));
    if (orgBaru.length) { try { await apiPost({ action: "simpan", jadual: "org", rekod: orgBaru }); lap.push(orgBaru.length + " bahagian organisasi"); } catch (e) { lap.push("organisasi gagal: " + e.message); } }
    // 5. guru rumah
    const RH = (KK.T.rumah || []).map((h) => { const x = JSON.parse(JSON.stringify(h)); x.sesi = x.sesi || {}; if (!x.sesi[ke]) x.sesi[ke] = rumahSesi(h, dari); return x; });
    if (RH.length) { await apiPost({ action: "simpanTetapan", tetapan: { rumah: RH } }); KK.T.rumah = RH; }
    toast(`Sesi ${ke} disediakan: ${lap.join(", ")}. Tukar Sesi di atas untuk melihatnya.`, 9000);
  }, "Sediakan");
};

/* ---------- padam semua data satu sesi (Admin App sahaja) ---------- */
const JADUAL_SESI = KK_JADUAL.filter((j) => !["info", "gpa", "unit"].includes(j)).concat(["unit"]);   // unit terakhir (pelayan menolak buang unit yang masih ada ahli)   // info (rumah murid) & gpa dikongsi semua sesi
function kadPadamSesi() {
  if (!KK.P.admin) return "";
  const pil = senaraiSesi();
  return `<section class="kk-card" id="kk-padam-sesi"><div class="kk-card-h"><h2>Padam data satu sesi</h2></div>
    <p class="kk-dim">Untuk Admin App. Membuang <b>semua</b> rekod sesi yang dipilih: senarai murid, unit, keahlian, perjumpaan, pencapaian, program, SEGAK, sukan tahunan, pilihan, bukti dan organisasi, serta guru rumah sukan sesi itu. Rumah sukan murid dan GPA terkumpul tidak disentuh. Tindakan ini tidak boleh dibatalkan.</p>
    <div class="kk-row">${fld("Sesi", `<select id="kk-ps-tahun">${opt(pil, KK.tahun + 1 <= Math.max(...pil) ? KK.tahun + 1 : KK.tahun)}</select>`)}
      <button type="button" class="kk-btn bahaya" data-a="padamSesi">Semak & padam</button></div></section>`;
}
A.padamSesi = async () => {
  const tahun = +$("#kk-ps-tahun").value; if (!tahun) return;
  toast("Menyemak data sesi " + tahun + "…");
  const S = await dataSesi(tahun), bil = {};
  JADUAL_SESI.forEach((j) => { bil[j] = (S[j] || []).filter((r) => +r.tahun === tahun).length; });
  const jum = Object.values(bil).reduce((a, b) => a + b, 0);
  const RH = (KK.T.rumah || []).filter((h) => h.sesi && h.sesi[tahun]).length;
  if (!jum && !RH) return toast("Tiada data dalam sesi " + tahun + ".");
  const senarai = Object.keys(bil).filter((j) => bil[j]).map((j) => `${E(j)}: <b>${bil[j]}</b>`).join(" &middot; ");
  modal("Padam data sesi " + tahun, `<p class="kk-p">Rekod yang akan dibuang:<br>${senarai || "–"}${RH ? ` &middot; guru rumah: <b>${RH}</b> rumah` : ""}</p>
    <p class="kk-p">Taip <b>${tahun}</b> untuk mengesahkan.</p>${fld("Sahkan", `<input name="sah" autocomplete="off" inputmode="numeric">`)}`, async (f) => {
    if (String(f.querySelector("[name=sah]").value).trim() !== String(tahun)) throw new Error("Taip " + tahun + " untuk mengesahkan.");
    for (const j of JADUAL_SESI) {
      const ids = (S[j] || []).filter((r) => +r.tahun === tahun).map((r) => r.id);
      for (let i = 0; i < ids.length; i += 500) await apiPost({ action: "buang", jadual: j, ids: ids.slice(i, i + 500) });
    }
    if (RH) { const R = (KK.T.rumah || []).map((h) => { const x = JSON.parse(JSON.stringify(h)); if (x.sesi) delete x.sesi[tahun]; return x; }); await apiPost({ action: "simpanTetapan", tetapan: { rumah: R } }); KK.T.rumah = R; }
    await muatData(KK.tahun); render();
    toast(`Data sesi ${tahun} dipadam (${jum} rekod).`, 7000);
  }, { simpan: "Padam sesi " + tahun });
};
