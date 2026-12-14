/* koku-org.js — Muat naik "Data Kokurikulum Lengkap" (unit, guru penasihat, tempat, rumah sukan, penyelaras,
   jawatankuasa, bidang tugas, ko-akademik) dan halaman Organisasi koku. */
"use strict";

const ORG_JENIS = [["kelab", /KELAB|PERSATUAN/], ["beruniform", /BERUNIFORM|BADAN/], ["sukan", /SUKAN.*PERMAINAN|PERMAINAN|^SUKAN$/], ["rumah", /RUMAH/]];
const orgJenis = (t) => { const s = nT(t); if (["KELAB", "BERUNIFORM", "SUKAN", "RUMAH"].includes(s)) return s.toLowerCase(); const j = ORG_JENIS.find((x) => x[1].test(s)); return j ? j[0] : ""; };
const ORG_SEKSYEN = { jawatankuasa: "Jawatankuasa", penyelaras: "Penyelaras", bidangTugas: "Bidang tugas", koAkademik: "Ko-akademik" };

/* ---------- padanan nama guru -> emel staf ---------- */
const GELARAN = /^(EN|PN|CIK|DR|PROF|USTAZ|USTAZAH|UST|HJ|HAJI|HJH|HAJAH|TN|TUAN|PUAN|ENCIK|SDR|SDRI|IR|TS|CG|CIKGU)\b\s*/;
function nGuru(s) {
  let t = nNama(String(s || "").replace(/[’'`]/g, "")); let lama;
  do { lama = t; t = t.replace(GELARAN, ""); } while (t !== lama);
  return t.replace(/\s*\(.*$/, "").trim();
}
function petaStaf() {
  if (KK._petaStaf && KK._petaStaf.n === KK.staff.length) return KK._petaStaf;
  const a = new Map(), b = new Map(), tok = [];
  KK.staff.forEach((s) => {
    const k1 = nGuru(s.nama), k2 = nNama2(k1);
    if (k1 && !a.has(k1)) a.set(k1, s); if (k2 && !b.has(k2)) b.set(k2, s);
    tok.push([new Set(k2.split(" ").filter((x) => x.length > 1)), s]);
  });
  return (KK._petaStaf = { n: KK.staff.length, a, b, tok });
}
/** Pulang staf {nama, emel} bagi nama guru (dengan/tanpa gelaran, bin/binti, ejaan Muhammad/Mohamad), atau null. */
function padanStaf(nama) {
  const t = String(nama || "").trim(); if (!t) return null;
  if (/@/.test(t)) return KK.staff.find((s) => s.emel === t.toLowerCase()) || null;
  const P = petaStaf(), k1 = nGuru(t), k2 = nNama2(k1);
  if (P.a.has(k1)) return P.a.get(k1);
  if (P.b.has(k2)) return P.b.get(k2);
  const q = new Set(k2.split(" ").filter((x) => x.length > 1)); if (q.size < 2) return null;
  let best = null, sk = 0, kedua = 0;
  P.tok.forEach(([s, st]) => {
    let n = 0; q.forEach((x) => { if (s.has(x)) n++; });
    const j = n / (q.size + s.size - n);
    if (j > sk) { kedua = sk; sk = j; best = st; } else if (j > kedua) kedua = j;
  });
  return sk >= 0.67 && sk - kedua >= 0.15 ? best : null;
}

/* ---------- padanan unit ---------- */
const ALIAS_TAMBAHAN = { "USAHAWAN KERJAYA": "Keusahawanan & Kerjaya", "USAHAWAN MUDA": "Keusahawanan & Kerjaya", "BOLA SEPAK FUTSAL": "Bola Sepak", "FUTSAL": "Bola Sepak",
  "PERSATUAN BULAN SABIT MERAH PBSM": "Persatuan Bulan Sabit Merah", "PERGERAKAN PUTERI ISLAM MALAYSIA PPIM": "Puteri Islam (PPIM)", "TV PUSAT SUMBER SEKOLAH TV PSS": "TV PSS" };
function kunciUnit(nama) {
  const s = String(nama || ""), k = new Set([nT(s), nT(s.replace(/\(.*?\)/g, ""))]);
  (s.match(/\(([^)]+)\)/g) || []).forEach((x) => k.add(nT(x)));
  k.delete(""); return k;
}
function namaKanon(jenis, nama) {
  for (const key of kunciUnit(nama)) {
    if (ALIAS_TAMBAHAN[key]) return ALIAS_TAMBAHAN[key];
    const k = KANON.find((x) => x[0] === jenis && (x[3].includes(key) || nT(x[1]) === key)); if (k) return k[1];
  }
  return "";
}
function cariUnitSama(jenis, nama, units) {
  const kn = namaKanon(jenis, nama), keys = kunciUnit(nama); if (kn) keys.add(nT(kn));
  const sama = units.filter((u) => u.jenis === jenis);
  let u = sama.find((x) => keys.has(nT(x.nama)) || (kn && namaKanon(jenis, x.nama) === kn));
  if (u) return u;
  const q = new Set(nT(String(nama).replace(/\(.*?\)/g, "")).split(" ").filter((x) => x.length > 2));
  let best = null, sk = 0;
  sama.forEach((x) => { const s = new Set(nT(x.nama).split(" ").filter((y) => y.length > 2)); let n = 0; q.forEach((y) => { if (s.has(y)) n++; }); const j = n / ((q.size + s.size - n) || 1); if (j > sk) { sk = j; best = x; } });
  return sk >= 0.6 ? best : null;
}

/* ---------- baca fail ---------- */
function helaian(wb, nama) {
  const sn = wb.SheetNames.find((s) => nT(s) === nT(nama)); if (!sn) return [];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" }).map((r) => r.map((v) => String(v == null ? "" : v).trim()));
  const h = rows.findIndex((r, i) => i < 6 && r.filter(Boolean).length >= 2 && !/^\d+$/.test(r[0]) && rows[i + 1] !== undefined);
  return rows.slice(h + 1).filter((r) => r.some(Boolean));
}
function bacaLengkap(wb) {
  const D = { unit: new Map(), org: { jawatankuasa: [], penyelaras: [], bidangTugas: [], koAkademik: [] } };
  const ambil = (jenisT, nama) => { const jenis = orgJenis(jenisT); if (!jenis || !nama) return null; const k = jenis + "|" + nT(nama); if (!D.unit.has(k)) D.unit.set(k, { jenis, nama: String(nama).trim(), tempat: "", pemantau: "", guru: [] }); return D.unit.get(k); };
  helaian(wb, "Unit").forEach((r) => {
    const u = ambil(r[0], r[1]); if (!u) return;
    u.tempat = r[2] || ""; u.pemantau = r[3] || "";
    u._ketua = String(r[4] || "").split(/\n|,(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
    u._lain = String(r[5] || "").split(/\n/).map((x) => x.trim()).filter(Boolean);
  });
  const gp = helaian(wb, "Guru Penasihat");
  gp.forEach((r) => { const u = ambil(r[0], r[1]); if (u && r[2]) u.guru.push({ nama: r[2], ketua: /KETUA/.test(nT(r[3])) }); });
  D.unit.forEach((u) => { if (!u.guru.length && (u._ketua || u._lain)) u.guru = (u._ketua || []).map((n) => ({ nama: n, ketua: true })).concat((u._lain || []).map((n) => ({ nama: n, ketua: false }))); delete u._ketua; delete u._lain; });
  helaian(wb, "Penyelaras").forEach((r) => { if (r[1] || r[2]) D.org.penyelaras.push({ jenis: orgJenis(r[0]) || r[0], label: r[0], penyelaras: r[1], pembantu: r[2] }); });
  helaian(wb, "Jawatankuasa").forEach((r) => { if (r[2] || r[3]) D.org.jawatankuasa.push({ jk: r[0], susunan: +r[1] || 0, jawatan: r[2], nama: r[3] }); });
  helaian(wb, "Bidang Tugas").forEach((r) => { if (r[3]) D.org.bidangTugas.push({ kumpulan: r[0], tajuk: r[1], tugas: r[3] }); });
  helaian(wb, "Ko-Akademik").forEach((r) => { if (r[1]) D.org.koAkademik.push({ kategori: r[0], nama: r[1], pembimbing: String(r[2] || "").split(/\n/).map((x) => x.trim()).filter(Boolean) }); });
  D.unit = Array.from(D.unit.values());
  return D;
}

/* ---------- kad dalam Tetapan ---------- */
function kadLengkap() {
  return `<section class="kk-card" id="kk-lengkap"><div class="kk-card-h"><h2>Muat naik data kokurikulum lengkap (Excel)</h2></div>
    <p class="kk-dim">Untuk fail <b>Data Kokurikulum (ekstrak)</b> atau fail yang dimuat turun di sini. Dikemas kini: <b>guru penasihat</b> setiap unit (ketua didahulukan), <b>tempat</b> dan <b>pemantau</b> unit, <b>ketua & guru rumah sukan</b>, serta halaman <b>Organisasi koku</b> (penyelaras, jawatankuasa, bidang tugas, ko-akademik). Nama guru dipadankan dengan senarai staf secara automatik. Keahlian murid tidak disentuh. Anda akan melihat pratonton sebelum apa-apa disimpan.</p>
    <div class="kk-row">${fld("Data ini untuk sesi", `<input type="number" id="kk-lk-tahun" value="${KK.tahun}">`)}
      <button type="button" class="kk-btn" data-a="eksportLengkap">Muat turun data semasa</button>
      <label class="kk-btn pri kk-file">Muat naik fail lengkap<input type="file" id="kk-lk-fail" accept=".xlsx,.xls" hidden></label></div>
    <div id="kk-lk-pra"></div></section>`;
}
function pasangKadLengkap() { const f = $("#kk-lk-fail"); if (f) f.onchange = (e) => { prosesLengkap(e.target.files[0]).catch((err) => toast(err.message, 6000)); e.target.value = ""; }; }

async function prosesLengkap(file) {
  if (!file) return;
  await sediaXlsx();
  const tahun = +$("#kk-lk-tahun").value || KK.tahun;
  const D = bacaLengkap(XLSX.read(await file.arrayBuffer(), { type: "array" }));
  const box = $("#kk-lk-pra");
  const nOrg = Object.values(D.org).reduce((a, b) => a + b.length, 0);
  if (!D.unit.length && !nOrg) { box.innerHTML = `<div class="kk-empty">Tiada data dikenali. Fail mesti ada helaian <b>Unit</b> / <b>Guru Penasihat</b>, dan/atau <b>Penyelaras</b>, <b>Jawatankuasa</b>, <b>Bidang Tugas</b>, <b>Ko-Akademik</b>.</div>`; return; }
  const S = await dataSesi(tahun), unitSesi = S.unit.filter((u) => +u.tahun === +tahun);
  const tak = new Map(); let padan = 0;
  D.unit.forEach((u) => {
    u.guru.forEach((g) => { g.s = padanStaf(g.nama); if (g.s) padan++; else tak.set(g.nama, (tak.get(g.nama) || []).concat(u.nama)); });
    if (u.jenis === "rumah") { const k = kanonRumah(u.nama), RH = rumahList(); u.ada = RH.find((h) => nT(h.nama) === nT(k.nama) || KANON_RUMAH.some((x) => x[0] === k.nama && x[2].includes(nT(h.nama)))) || null; }
    else u.ada = cariUnitSama(u.jenis, u.nama, unitSesi);
  });
  KK._lengkap = { tahun, D, S };
  const unitBiasa = D.unit.filter((u) => u.jenis !== "rumah"), rumah = D.unit.filter((u) => u.jenis === "rumah");
  const baris = (u) => `<div class="kk-li"><span>${E(u.nama)}${u.ada ? (nT(u.ada.nama) !== nT(u.nama) ? ` <small class="kk-dim">→ ${E(u.ada.nama)}</small>` : "") : ` ${pill("Baharu", "cyan")}`}</span><small class="kk-dim">${u.guru.filter((g) => g.s).length}/${u.guru.length} guru</small></div>`;
  const kump = (j, label) => { const L = D.unit.filter((u) => u.jenis === j); return L.length ? `<div class="kk-ag-j"><b>${E(label)}</b>${L.map(baris).join("")}</div>` : ""; };
  box.innerHTML = `<div class="kk-pra">
    ${kpis([["Unit", unitBiasa.length, "#22D3EE", unitBiasa.filter((u) => !u.ada).length + " baharu"], ["Rumah sukan", rumah.length, "#FBBF24"], ["Guru dipadankan", padan + " / " + (padan + Array.from(tak.values()).reduce((a, b) => a + b.length, 0)), "#34D399", "dengan senarai staf"], ["Organisasi", nOrg, "#A78BFA", "rekod"], ["Sesi", tahun, "#94A3B8"]])}
    <div class="kk-grid2">${kump("kelab", "Kelab & persatuan")}${kump("beruniform", "Badan beruniform")}${kump("sukan", "Sukan & permainan")}${kump("rumah", "Rumah sukan")}</div>
    ${nOrg ? `<p class="kk-dim">Organisasi: ${Object.keys(ORG_SEKSYEN).map((k) => `${ORG_SEKSYEN[k]} <b>${D.org[k].length}</b>`).join(" · ")}. Data organisasi sesi ${tahun} sedia ada akan digantikan.</p>` : ""}
    ${tak.size ? `<details class="kk-card" style="margin-top:12px"><summary><b>${tak.size} nama guru tidak dijumpai dalam senarai staf</b></summary>
      <p class="kk-dim">Nama ini tetap dipaparkan pada unit, tetapi guru tersebut tidak dapat log masuk sebagai penasihat sehingga emelnya ditambah melalui <b>Sunting unit</b>. Semak ejaan dalam DatabaseSTAFF.</p>
      ${Array.from(tak.entries()).map(([n, us]) => `<div class="kk-li"><span>${E(n)}</span><small class="kk-dim">${E(us.join(", "))}</small></div>`).join("")}</details>` : ""}
    <div class="kk-chk" style="margin-top:12px"><label><input type="checkbox" id="kk-lk-ganti" checked> Gantikan guru penasihat sedia ada (nyahtanda untuk tambah sahaja)</label></div>
    ${btnP("Sahkan & simpan", "sahLengkap")}</div>`;
}

A.sahLengkap = async (el) => {
  const G = KK._lengkap; if (!G) return;
  const ganti = !$("#kk-lk-ganti") || $("#kk-lk-ganti").checked;
  el.disabled = true; el.textContent = "Menyimpan…";
  try {
    const { tahun, D } = G, rek = [];
    const emelGuru = (u) => { const L = u.guru.slice().sort((a, b) => b.ketua - a.ketua); return { emel: Array.from(new Set(L.filter((g) => g.s).map((g) => g.s.emel))), ketua: (L.find((g) => g.ketua && g.s) || {}).s, takPadan: L.filter((g) => !g.s).map((g) => g.nama) }; };
    // 1. unit
    D.unit.filter((u) => u.jenis !== "rumah").forEach((u) => {
      const g = emelGuru(u), lama = u.ada;
      const pen = ganti || !lama ? g.emel : Array.from(new Set((lama.penasihat || []).concat(g.emel)));
      if (lama) rek.push(Object.assign({}, lama, { tempat: u.tempat || lama.tempat || "", pemantau: u.pemantau || lama.pemantau || "", penasihat: pen, ketua: g.ketua ? g.ketua.emel : (lama.ketua || ""), penasihatNama: g.takPadan }));
      else { const k = kanonUnit(u.jenis, u.nama) || {}; rek.push({ id: uid(), tahun, jenis: u.jenis, nama: u.nama, aktiviti: k.aktiviti || "", penasihat: pen, ketua: g.ketua ? g.ketua.emel : "", penasihatNama: g.takPadan, tempat: u.tempat, pemantau: u.pemantau, kuota: "", tingkatan: [], aktif: true, bukaPilihan: true }); }
    });
    rek.forEach((r) => { delete r.dikemaskini; delete r.oleh; });
    for (let i = 0; i < rek.length; i += 200) await apiPost({ action: "simpan", jadual: "unit", rekod: rek.slice(i, i + 200) });
    // 2. rumah sukan (tetapan, berkongsi semua sesi)
    const RH = (KK.T.rumah || []).map((h) => JSON.parse(JSON.stringify(h))); let ubahRumah = false;
    D.unit.filter((u) => u.jenis === "rumah").forEach((u) => {
      const g = emelGuru(u), k = kanonRumah(u.nama);
      let h = u.ada ? RH.find((x) => x.id === u.ada.id) : null;
      if (!h) { h = { id: uid(), nama: k.nama, warna: k.warna }; RH.push(h); }
      const lama = rumahSesi(h, tahun); h.sesi = h.sesi || {};
      h.sesi[tahun] = { ketua: g.ketua ? g.ketua.emel : (lama.ketua || ""), guru: ganti ? g.emel : Array.from(new Set((lama.guru || []).concat(g.emel))) };
      if (u.tempat) h.tempat = u.tempat;
      ubahRumah = true;
    });
    if (ubahRumah) await apiPost({ action: "simpanTetapan", tetapan: { rumah: RH } });
    // 3. organisasi
    const org = Object.keys(ORG_SEKSYEN).filter((k) => D.org[k].length).map((k) => ({ id: "org|" + tahun + "|" + k, tahun, jenis: k, data: D.org[k] }));
    if (org.length) {
      try { await apiPost({ action: "simpan", jadual: "org", rekod: org }); }
      catch (e) { if (/tidak dikenali/i.test(e.message)) throw new Error("Unit dan guru penasihat sudah disimpan, tetapi data Organisasi gagal: pelayan Koku perlu dikemas kini (Code-Koku.gs versi terbaru) dan Deploy semula."); throw e; }
    }
    KK._lengkap = null;
    await muatData(KK.tahun); render();
    toast(`Disimpan: ${rek.length} unit, ${D.unit.filter((u) => u.jenis === "rumah").length} rumah sukan${org.length ? ", " + org.length + " bahagian organisasi" : ""} (sesi ${tahun}).`, 7000);
  } catch (err) { toast(err.message, 9000); el.disabled = false; el.textContent = "Sahkan & simpan"; }
};

/* ---------- muat turun data semasa dalam format yang sama ---------- */
A.eksportLengkap = async () => {
  await sediaXlsx();
  const wb = XLSX.utils.book_new(), L = KK.D.unit.slice().sort(susunUnit), RH = rumahList();
  const nm = (e) => namaStaf(e), sh = (nama, aoa, w) => { const ws = XLSX.utils.aoa_to_sheet(aoa); ws["!cols"] = w.map((x) => ({ wch: x })); XLSX.utils.book_append_sheet(wb, ws, nama); };
  const JL = { kelab: "Kelab & Persatuan", beruniform: "Badan Beruniform", sukan: "Sukan & Permainan", rumah: "Rumah Sukan" };
  const ketuaDulu = (pen, k) => (pen || []).slice().sort((a, b) => (b === k) - (a === k));
  sh("Unit", [["Unit Kokurikulum & Guru Penasihat " + KK.tahun], ["Jenis", "Unit", "Tempat", "Pemantau", "Ketua Guru Penasihat", "Guru Penasihat", "Bil. Guru"]]
    .concat(L.map((u) => { const p = ketuaDulu(u.penasihat, u.ketua); return [JL[u.jenis], u.nama, u.tempat || "", u.pemantau || "", u.ketua ? nm(u.ketua) : "", p.filter((e) => e !== u.ketua).map(nm).concat(u.penasihatNama || []).join("\n"), p.length + (u.penasihatNama || []).length]; }))
    .concat(RH.map((h) => [JL.rumah, h.nama, h.tempat || "", "", h.ketua ? nm(h.ketua) : "", (h.guru || []).filter((e) => e !== h.ketua).map(nm).join("\n"), (h.guru || []).length])), [20, 34, 30, 24, 34, 40, 9]);
  sh("Guru Penasihat", [["Senarai Guru Penasihat " + KK.tahun], ["Jenis", "Unit", "Nama Guru", "Peranan"]]
    .concat(L.flatMap((u) => ketuaDulu(u.penasihat, u.ketua).map((e) => [JL[u.jenis], u.nama, nm(e), e === u.ketua ? "Ketua Guru Penasihat" : "Guru Penasihat"]).concat((u.penasihatNama || []).map((n) => [JL[u.jenis], u.nama, n, "Guru Penasihat"]))))
    .concat(RH.flatMap((h) => ketuaDulu(h.guru || (h.ketua ? [h.ketua] : []), h.ketua).map((e) => [JL.rumah, h.nama, nm(e), e === h.ketua ? "Ketua Guru Penasihat" : "Guru Penasihat"]))), [20, 34, 44, 22]);
  const O = orgSesi();
  sh("Penyelaras", [["Penyelaras & Pembantu Penyelaras"], ["Jenis", "Penyelaras", "Pembantu"]].concat(O.penyelaras.map((p) => [p.label || JL[p.jenis] || p.jenis, p.penyelaras, p.pembantu])), [22, 40, 40]);
  sh("Jawatankuasa", [["Jawatankuasa Kokurikulum"], ["Jawatankuasa", "Susunan", "Jawatan", "Nama"]].concat(O.jawatankuasa.map((j) => [j.jk, j.susunan, j.jawatan, j.nama])), [40, 9, 34, 56]);
  sh("Bidang Tugas", [["Bidang Tugas"], ["Kumpulan", "Tajuk", "Bil", "Tugas"]].concat(bilTugas(O.bidangTugas).map((b) => [b.kumpulan, b.tajuk, b.bil, b.tugas])), [40, 22, 6, 90]);
  sh("Ko-Akademik", [["Ko-Akademik & Pembimbing"], ["Kategori", "Pertandingan", "Pembimbing"]].concat(O.koAkademik.map((k) => [k.kategori, k.nama, (k.pembimbing || []).join("\n")])), [26, 44, 46]);
  XLSX.writeFile(wb, "Data-Kokurikulum-Lengkap-" + KK.tahun + ".xlsx");
};

/* ---------- halaman Organisasi koku ---------- */
function orgSesi() {
  const o = { jawatankuasa: [], penyelaras: [], bidangTugas: [], koAkademik: [] };
  (KK.D.org || []).filter((r) => +r.tahun === +KK.tahun && o[r.jenis]).forEach((r) => { o[r.jenis] = r.data || []; });
  return o;
}
function bilTugas(L) { let k = null, n = 0; return L.map((b) => { const key = b.kumpulan + "|" + b.tajuk; if (key !== k) { k = key; n = 0; } return Object.assign({ bil: ++n }, b); }); }
function kumpul(L, f) { const m = new Map(); L.forEach((x) => { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return Array.from(m.entries()); }
const JN_ORG = { kelab: "Kelab & Persatuan", beruniform: "Badan Beruniform", sukan: "Sukan & Permainan", rumah: "Rumah Sukan" };

PG.organisasi = (el) => {
  const O = orgSesi(), ada = Object.values(O).some((x) => x.length), RH = rumahList();
  const tab = KK.q.t && ORG_SEKSYEN[KK.q.t] ? KK.q.t : "jawatankuasa";
  const tabs = `<div class="kk-tabs" role="tablist">${Object.keys(ORG_SEKSYEN).map((k) => `<a href="#/organisasi?t=${k}" class="${k === tab ? "on" : ""}" role="tab">${E(ORG_SEKSYEN[k])} <small>${O[k].length}</small></a>`).join("")}</div>`;
  let isi = "";
  if (tab === "jawatankuasa") isi = kumpul(O.jawatankuasa, (j) => j.jk).map(([jk, L]) => tcard(jk, ["Bil", "Jawatan", "Nama"], L.slice().sort((a, b) => a.susunan - b.susunan).map((j, i) => [i + 1, E(j.jawatan), E(j.nama)]), { min: 520, c: [0] })).join("");
  if (tab === "penyelaras") isi = tcard("Penyelaras " + KK.tahun, ["Bahagian", "Penyelaras", "Pembantu penyelaras"], O.penyelaras.map((p) => [E(p.label || JN_ORG[p.jenis] || p.jenis), E(p.penyelaras), E(p.pembantu)]), { min: 560 }) +
    (RH.length ? tcard("Rumah sukan", ["Rumah", "Ketua", "Guru rumah"], RH.map((h) => [`<span class="kk-dotl"><i class="kk-dot" style="background:${E(h.warna)}"></i>${E(h.nama)}</span>`, E(h.ketua ? namaStaf(h.ketua) : "–"), E((h.guru || []).filter((e) => e !== h.ketua).map(namaStaf).join(", ") || "–")]), { min: 560 }) : "");
  if (tab === "koAkademik") isi = kumpul(O.koAkademik, (k) => k.kategori).map(([kat, L]) => tcard(kat, ["Bil", "Pertandingan", "Guru pembimbing"], L.map((k, i) => [i + 1, E(k.nama), E((k.pembimbing || []).join(", "))]), { min: 560, c: [0] })).join("");
  if (tab === "bidangTugas") isi = kumpul(bilTugas(O.bidangTugas), (b) => b.kumpulan).map(([kp, L]) => card(kp, kumpul(L, (b) => b.tajuk).map(([tj, M]) => `${tj ? `<h3 class="kk-sub">${E(tj)}</h3>` : ""}<ol class="kk-ol">${M.map((b) => `<li>${E(b.tugas)}</li>`).join("")}</ol>`).join(""))).join("");
  el.innerHTML = hdr("UTAMA", "Organisasi koku " + KK.tahun, "Penyelaras, jawatankuasa, bidang tugas dan ko-akademik.", ada ? btn("Eksport Excel", "eksportLengkap") + btnP("Cetak", "cetakOrg") : "") +
    (ada ? tabs + (isi || `<div class="kk-empty">Tiada data ${E(ORG_SEKSYEN[tab].toLowerCase())} bagi sesi ${KK.tahun}.</div>`)
      : `<div class="kk-empty">Belum ada data organisasi bagi sesi ${KK.tahun}. ${isPny() ? `Muat naik fail <b>Data Kokurikulum Lengkap</b> di <a href="#/tetapan">Tetapan & import</a>.` : "Minta Penyelaras Koku memuat naiknya."}</div>`);
};
A.cetakOrg = () => {
  const O = orgSesi(), t = KK.tahun, RH = rumahList();
  const jk = kumpul(O.jawatankuasa, (j) => j.jk).map(([n, L]) => `<h2><b>${E(n.toUpperCase())}</b></h2><table><thead><tr><th class="c" style="width:36px">Bil</th><th style="width:38%">Jawatan</th><th>Nama</th></tr></thead><tbody>${L.slice().sort((a, b) => a.susunan - b.susunan).map((j, i) => `<tr><td class="c">${i + 1}</td><td>${E(j.jawatan)}</td><td>${E(j.nama)}</td></tr>`).join("")}</tbody></table>`).join("");
  const py = O.penyelaras.length ? `<h2><b>PENYELARAS</b></h2><table><thead><tr><th>Bahagian</th><th>Penyelaras</th><th>Pembantu</th></tr></thead><tbody>${O.penyelaras.map((p) => `<tr><td>${E(p.label || JN_ORG[p.jenis] || p.jenis)}</td><td>${E(p.penyelaras)}</td><td>${E(p.pembantu)}</td></tr>`).join("")}</tbody></table>` : "";
  const rh = RH.length ? `<h2><b>RUMAH SUKAN</b></h2><table><thead><tr><th>Rumah</th><th>Ketua</th><th>Guru rumah</th></tr></thead><tbody>${RH.map((h) => `<tr><td>${E(h.nama)}</td><td>${E(h.ketua ? namaStaf(h.ketua) : "")}</td><td>${E((h.guru || []).filter((e) => e !== h.ketua).map(namaStaf).join(", "))}</td></tr>`).join("")}</tbody></table>` : "";
  const ka = O.koAkademik.length ? `<h2><b>KO-AKADEMIK</b></h2><table><thead><tr><th class="c">Bil</th><th>Kategori</th><th>Pertandingan</th><th>Guru pembimbing</th></tr></thead><tbody>${O.koAkademik.map((k, i) => `<tr><td class="c">${i + 1}</td><td>${E(k.kategori)}</td><td>${E(k.nama)}</td><td>${E((k.pembimbing || []).join(", "))}</td></tr>`).join("")}</tbody></table>` : "";
  const bt = kumpul(bilTugas(O.bidangTugas), (b) => b.kumpulan).map(([kp, L]) => `<h2><b>${E(kp)}</b></h2>${kumpul(L, (b) => b.tajuk).map(([tj, M]) => `${tj ? `<p><b>${E(tj)}</b></p>` : ""}<ol>${M.map((b) => `<li>${E(b.tugas)}</li>`).join("")}</ol>`).join("")}`).join("");
  cetakHtml("Organisasi kokurikulum " + t,
    `<div class="hal">${kop()}<h1>ORGANISASI KOKURIKULUM ${t}</h1>${jk}${py}${rh}</div>` +
    (ka ? `<div class="hal">${kop()}<h1>KO-AKADEMIK ${t}</h1>${ka}</div>` : "") +
    (bt ? `<div class="hal">${kop()}<h1>BIDANG TUGAS KOKURIKULUM ${t}</h1>${bt}</div>` : ""));
};
