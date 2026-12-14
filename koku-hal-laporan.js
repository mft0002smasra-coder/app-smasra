/* koku-hal-laporan.js — Slip PAJSK, Keputusan kelas, Senarai TL, Laporan OPR, GPS/IDME, Tetapan & import, mula */
"use strict";

/* ====================== SLIP PAJSK ====================== */
function slipHtml(r) {
  const m = r.murid, R_ = KC.REF, gi = R_.GRED_INFO[r.gred] || {};
  const baris = KC.JENIS.map((j) => { const s = r.subs[j]; return `<tr><td>${E(JN[j])}</td><td>${E(s ? s.unitNama || "" : "TIADA")}</td>${["jawatan", "pelibatan", "komitmen", "khidmat", "kehadiran", "pencapaian"].map((k) => `<td class="c">${s ? E(s[k]) : "–"}</td>`).join("")}<td class="c">${s ? f2(s.total110) : "–"}</td><td class="c"><b>${s ? f2(s.m100) : "–"}</b></td><td class="c">${s ? s.gred : "–"}</td></tr>`; }).join("");
  return `<div class="hal">${kop()}<h1>SLIP PELAPORAN PAJSK ${KK.tahun}</h1><h2>Pentaksiran Aktiviti Jasmani, Sukan dan Kokurikulum</h2>
    <table><tr><th style="width:110px">Nama</th><td>${E(m.nama)}</td><th style="width:70px">Kelas</th><td>${E(m.kelas)}</td></tr><tr><th>No. KP</th><td>${E(m.kp || "–")}</td><th>Rumah</th><td>${E((rumahObj(r.rumah) || {}).nama || "–")}</td></tr></table>
    <table><thead><tr><th>Komponen</th><th>Unit</th><th class="c">Jawatan</th><th class="c">Pelibatan</th><th class="c">Komitmen</th><th class="c">Khidmat</th><th class="c">Kehadiran</th><th class="c">Pencapaian</th><th class="c">/110</th><th class="c">/100</th><th class="c">Gred</th></tr></thead><tbody>${baris}</tbody></table>
    <table><tr><th class="c">Purata 2 terbaik</th><th class="c">Ekstra kurikulum</th><th class="c">GPA</th><th class="c">Gred</th><th class="c">CGPA</th><th class="c">Merit 10%</th></tr>
    <tr><td class="c">${f2(r.avg2)}</td><td class="c">${r.ekstra}${r.ekstraElemen ? "<br><span class='kecil'>" + E(r.ekstraElemen) + "</span>" : ""}</td><td class="c"><b>${r.tl ? "TL" : f2(r.gpa)}</b></td><td class="c"><b>${E(r.gred)}</b></td><td class="c">${f2(r.cgpa)}</td><td class="c">${f2(r.merit)}</td></tr></table>
    ${gi.tahap ? `<p><b>${E(gi.tahap)}.</b> ${E(gi.teks)}</p>` : ""}
    <div class="tt"><div>……………………………<br>Guru kokurikulum</div><div>……………………………<br>${E((KK.T.sekolah && KK.T.sekolah.pengetua) || "Pengetua")}</div></div>
    <p class="kecil">Dijana oleh Sistem Kokurikulum SMASRA pada ${E(tarikhP(hariIni()))}.</p></div>`;
}
PG.slip = (el) => {
  const kl = kelasList(), kelas = KK.q.kelas || kl[0] || "", L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas);
  const pilih = KK.q.murid && KK.kira.get(KK.q.murid) ? KK.kira.get(KK.q.murid) : L[0];
  el.innerHTML = hdr("LAPORAN", "Slip pelaporan PAJSK", "Satu slip setiap murid, atau cetak seluruh kelas sekali gus.", btn("Cetak satu kelas", "cetakSlipKelas") + btnP("Cetak slip ini", "cetakSlip")) +
    `<form class="kk-tapis">${fld("Kelas", selek("kelas", kl, kelas))}${fld("Murid", selek("murid", L.map((r) => [r.murid.k, r.murid.nama]), pilih ? pilih.murid.k : ""))}</form>` +
    (pilih ? `<div class="kk-kertas">${slipHtml(pilih)}</div>` : `<div class="kk-empty">Tiada murid.</div>`);
};
A.cetakSlip = () => { const kl = kelasList(), kelas = KK.q.kelas || kl[0]; const L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas); const r = (KK.q.murid && KK.kira.get(KK.q.murid)) || L[0]; if (r) cetakHtml("Slip PAJSK " + r.murid.nama, slipHtml(r)); };
A.cetakSlipKelas = () => { const kelas = KK.q.kelas || kelasList()[0]; const L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas); if (L.length) cetakHtml("Slip PAJSK " + kelas, L.map(slipHtml).join("")); };

/* ====================== KEPUTUSAN KELAS ====================== */
PG.kelas = (el) => {
  const kl = kelasList(), kelas = KK.q.kelas || kl[0] || "", L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas);
  const tab = {}; ["A", "B", "C", "D", "E", "TL"].forEach((g) => { tab[g] = L.filter((r) => r.gred === g).length; });
  el.innerHTML = hdr("LAPORAN", "Senarai keputusan kelas", "Markah dan gred PAJSK setiap murid dalam satu kelas.", btn("Eksport Excel", "eksportKelas") + btnP("Cetak", "cetakKelas")) +
    `<form class="kk-tapis">${fld("Kelas", selek("kelas", kl, kelas))}</form>` +
    tcard(kelas + " · " + L.length + " murid", ["Bil", "Murid", "Kelab", "Beruniform", "Sukan", "Ekstra", "GPA", "Gred"], L.map((r, i) => Object.assign([i + 1, muridLbl(r.murid), ...KC.JENIS.map((j) => (r.subs[j] ? f2(r.subs[j].m100) : pill("–", "kuning"))), r.ekstra, r.tl ? "TL" : `<b>${f2(r.gpa)}</b>`, pill(r.gred, gredW(r.gred))], { _a: "profilMurid", _id: r.murid.k })), { min: 820, c: [0, 2, 3, 4, 5, 6, 7] }, "",
      "Taburan gred: " + Object.keys(tab).map((g) => g + " " + tab[g]).join(" · "));
};
A.eksportKelas = async () => { const kelas = KK.q.kelas || kelasList()[0]; const L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas);
  await eksportExcel("Keputusan PAJSK " + kelas + " " + KK.tahun, kelas, [["Bil", "Nama", "No. KP", "Kelab", "Beruniform", "Sukan", "Ekstra", "GPA", "Gred"]].concat(L.map((r, i) => [i + 1, r.murid.nama, r.murid.kp, ...KC.JENIS.map((j) => (r.subs[j] ? r.subs[j].m100 : "")), r.ekstra, r.tl ? "TL" : r.gpa, r.gred]))); };
A.cetakKelas = () => { const kelas = KK.q.kelas || kelasList()[0]; const L = Array.from(KK.kira.values()).filter((r) => r.murid.kelas === kelas);
  cetakHtml("Keputusan " + kelas, `<div class="hal">${kop()}<h1>SENARAI KEPUTUSAN PAJSK ${KK.tahun}</h1><h2>KELAS ${E(kelas)}</h2><table><thead><tr><th>Bil</th><th>Nama</th><th class="c">Kelab</th><th class="c">Beruniform</th><th class="c">Sukan</th><th class="c">Ekstra</th><th class="c">GPA</th><th class="c">Gred</th></tr></thead><tbody>${L.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${E(r.murid.nama)}</td>${KC.JENIS.map((j) => `<td class="c">${r.subs[j] ? f2(r.subs[j].m100) : "–"}</td>`).join("")}<td class="c">${r.ekstra}</td><td class="c">${r.tl ? "TL" : f2(r.gpa)}</td><td class="c">${r.gred}</td></tr>`).join("")}</tbody></table><div class="tt"><div>……………………………<br>Guru kelas</div><div>……………………………<br>Penyelaras kokurikulum</div></div></div>`); };

/* ====================== SENARAI TL / BELUM LENGKAP ====================== */
PG.tl = (el) => {
  const R = Array.from(KK.kira.values()), tl = R.filter((r) => r.tl), kurang = R.filter((r) => !r.tl && !r.lengkap);
  const belumTaksir = [];
  KK.D.ahli.forEach((a) => { if (+a.tahun !== +KK.tahun) return; if (!a.jawatan || !(a.komitmen || []).length || !a.khidmat) { const u = KK.unitMap.get(a.unit); belumTaksir.push([KK.muridMap.get(a.murid), u, a]); } });
  const kumpUnit = {}; belumTaksir.forEach((x) => { if (x[1]) kumpUnit[x[1].id] = (kumpUnit[x[1].id] || 0) + 1; });
  el.innerHTML = hdr("LAPORAN", "Senarai Tidak Laksana (TL) & belum lengkap", "Selesaikan sebelum markah dihantar ke IDME. Murid TL ditanda oleh penyelaras di profil murid.", btnP("Cetak", "cetakTl")) +
    kpis([["Murid TL", tl.length, "#94A3B8"], ["Belum ada unit", kurang.length, "#FB7185"], ...KC.JENIS.map((j) => [JN[j], kurang.filter((r) => r.kurang.includes(j)).length, JW[j], "belum berdaftar"])]) +
    tcard("Belum ada unit (" + kurang.length + ")", ["Murid", "Kelas", "Belum ada"], kurang.slice(0, 300).map((r) => Object.assign([muridLbl(r.murid), E(r.murid.kelas), r.kurang.map(jenisPill).join(" ")], { _a: "profilMurid", _id: r.murid.k })), { min: 560, kosong: "Semua murid ada 3 unit." }) +
    tcard("Pentaksiran belum lengkap mengikut unit", ["Unit", "Guru penasihat", "Ahli belum lengkap"], Object.keys(kumpUnit).map((id) => { const u = KK.unitMap.get(id); return [`<a href="#/jawatan?unit=${E(id)}">${E(u.nama)}</a>`, E((u.penasihat || []).map(namaStaf).join(", ")), kumpUnit[id]]; }), { min: 560, c: [2], kosong: "Semua ahli lengkap." }) +
    tcard("Murid TL (" + tl.length + ")", ["Murid", "Kelas", "Alasan"], tl.map((r) => [muridLbl(r.murid), E(r.murid.kelas), E(r.alasanTL)]), { min: 560, kosong: "Tiada murid TL." });
};
A.cetakTl = () => { const R = Array.from(KK.kira.values()).filter((r) => r.tl || !r.lengkap);
  cetakHtml("Senarai TL", `<div class="hal">${kop()}<h1>SENARAI MURID TIDAK LAKSANA / BELUM LENGKAP ${KK.tahun}</h1><table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas</th><th>Status</th></tr></thead><tbody>${R.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${E(r.murid.nama)}</td><td>${E(r.murid.kelas)}</td><td>${r.tl ? "TL: " + E(r.alasanTL) : "Belum ada: " + r.kurang.map((j) => JN[j]).join(", ")}</td></tr>`).join("")}</tbody></table></div>`); };

/* ====================== LAPORAN OPR ====================== */
function oprHtml(u, p) {
  const ahli = ahliUnit(u.id), h = Object.values(p.hadir || {}).filter((x) => x === "H").length, t = Object.keys(p.hadir || {}).length;
  const tidak = Object.keys(p.hadir || {}).filter((k) => p.hadir[k] !== "H").map((k) => (KK.muridMap.get(k) || { nama: k }).nama + (p.hadir[k] === "K" ? " (berkebenaran)" : ""));
  return `<div class="hal">${kop()}<h1>LAPORAN PERJUMPAAN KOKURIKULUM (OPR)</h1><h2>SESI ${KK.tahun}</h2>
    <table>${[["Unit", JN[u.jenis] + " · " + u.nama], ["Perjumpaan kali ke", p.kali], ["Tarikh / masa", hariP(p.tarikh) + ", " + tarikhP(p.tarikh) + (p.masa ? " · " + p.masa : "")], ["Tempat", p.tempat || "–"], ["Aktiviti", p.aktiviti], ["Kehadiran murid", h + " / " + t + " (" + pct(h, t) + "%)"], ["Guru penasihat", (u.penasihat || []).map((e) => namaStaf(e) + (p.hadirGuru && p.hadirGuru[e] ? " (" + ({ H: "hadir", T: "tidak hadir", K: "urusan rasmi" }[p.hadirGuru[e]]) + ")" : "")).join(", ")]].map((x) => `<tr><th style="width:150px">${E(x[0])}</th><td>${E(x[1])}</td></tr>`).join("")}</table>
    <b>Rumusan / refleksi</b><p>${E(p.rumusan || "–")}</p>
    ${tidak.length ? `<b>Tidak hadir</b><p>${E(tidak.join(", "))}</p>` : ""}
    ${(p.gambar || []).length ? `<div class="gbr">${p.gambar.slice(0, 4).map((g) => `<img src="${E(g)}" alt="">`).join("")}</div>` : ""}
    <div class="tt"><div>……………………………<br>Guru penasihat</div><div>……………………………<br>Penyelaras kokurikulum</div></div></div>`;
}
PG.opr = (el) => {
  const u = unitAktif(true);
  if (!u) return (el.innerHTML = hdr("LAPORAN", "Laporan OPR") + `<div class="kk-empty">Tiada unit.</div>`);
  const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+a.kali || 0) - (+b.kali || 0));
  const p = pj.find((x) => x.id === KK.q.p) || pj[pj.length - 1];
  el.innerHTML = hdr("LAPORAN", "Laporan perjumpaan (OPR)", "Laporan satu muka surat dijana daripada rekod perjumpaan.", btn("Cetak semua perjumpaan", "cetakOprSemua") + btnP("Cetak", "cetakOpr")) +
    `<div class="kk-tapis"><label class="kk-fld"><span>Unit</span>${pilihUnitSel(u.id, true)}</label>${pj.length ? `<label class="kk-fld"><span>Perjumpaan</span><select data-a="tukarOpr">${opt(pj.map((x) => [x.id, "Kali ke-" + x.kali + " · " + tarikhP(x.tarikh)]), p ? p.id : "")}</select></label>` : ""}</div>` +
    (p ? `<div class="kk-kertas">${oprHtml(u, p)}</div>` : `<div class="kk-empty">Unit ini belum ada rekod perjumpaan.</div>`);
};
ONCHANGE.tukarOpr = (el) => pergi("opr", { unit: KK.q.unit || unitAktif(true).id, p: el.value });
A.cetakOpr = () => { const u = unitAktif(true); const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+a.kali || 0) - (+b.kali || 0)); const p = pj.find((x) => x.id === KK.q.p) || pj[pj.length - 1]; if (p) cetakHtml("OPR " + u.nama, oprHtml(u, p)); };
A.cetakOprSemua = () => { const u = unitAktif(true); const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+a.kali || 0) - (+b.kali || 0)); if (pj.length) cetakHtml("OPR " + u.nama, pj.map((p) => oprHtml(u, p)).join("")); };

/* ====================== GPS & IDME ====================== */
PG.gps = (el) => {
  const R = Array.from(KK.kira.values());
  const semua = KC.gps(R), tingList = Array.from(new Set(KK.murid.map((m) => m.t))).filter(Boolean).sort();
  const perT = tingList.map((t) => { const L = R.filter((r) => r.murid.t === t); const g = KC.gps(L).find((x) => x.kod === "semua"); return ["Tingkatan " + t, g.n, g.bil.A, g.bil.B, g.bil.C, g.bil.D, g.bil.E, L.filter((r) => r.tl).length, `<b>${f2(g.gps)}</b>`]; });
  el.innerHTML = hdr("LAPORAN", "Eksport GPS & IDME", "Gred Purata Sekolah (MOEIS Aspek 5.2): Σ(bilangan murid × nilai gred) ÷ murid ditaksir, A = 1 … E = 5. Nilai lebih rendah lebih baik. Murid TL tidak dikira.",
    btn("Muat turun GPS (Excel)", "eksportGpsXl") + btnP("Muat turun data IDME (Excel)", "eksportIdme")) +
    kpis(semua.map((g, i) => [g.label.replace("GPS dalam ", "GPS "), f2(g.gps), ["#F472B6", "#A78BFA", "#34D399", "#22D3EE"][i], g.n + " murid ditaksir"])) +
    tcard("GPS keseluruhan mengikut tingkatan", ["Tingkatan", "Ditaksir", "A", "B", "C", "D", "E", "TL", "GPS"], perT, { min: 720, c: [1, 2, 3, 4, 5, 6, 7, 8] }) +
    tcard("GPS mengikut komponen", ["Komponen", "A", "B", "C", "D", "E", "GPS"], semua.map((g) => [E(g.label), g.bil.A, g.bil.B, g.bil.C, g.bil.D, g.bil.E, `<b>${f2(g.gps)}</b>`]), { min: 620, c: [1, 2, 3, 4, 5, 6] }, "",
      "Fail IDME mengandungi satu baris setiap murid: unit, skor 110 (peratus), ekstra kurikulum, GPA dan CGPA. Semak templat IDME semasa sebelum dimuat naik.");
};
A.eksportGpsXl = async () => {
  const R = Array.from(KK.kira.values()), rows = [["Skop", "Komponen", "A", "B", "C", "D", "E", "Ditaksir", "GPS"]];
  const tingList = Array.from(new Set(KK.murid.map((m) => m.t))).filter(Boolean).sort();
  [["Semua tingkatan", R]].concat(tingList.map((t) => ["Tingkatan " + t, R.filter((r) => r.murid.t === t)])).forEach(([s, L]) => KC.gps(L).forEach((g) => rows.push([s, g.label, g.bil.A, g.bil.B, g.bil.C, g.bil.D, g.bil.E, g.n, g.gps])));
  await eksportExcel("GPS kokurikulum " + KK.tahun, "GPS", rows);
};
A.eksportIdme = async () => {
  const head = ["NAMA", "NO. KAD PENGENALAN", "KELAS", "KELAB/PERSATUAN", "SKOR KELAB", "BADAN BERUNIFORM", "SKOR BERUNIFORM", "SUKAN/PERMAINAN", "SKOR SUKAN", "EKSTRA KURIKULUM", "GPA", "CGPA", "GRED"];
  const sk = (s) => (s ? s.total110 + " (" + s.m100 + "%)" : "");
  const rows = Array.from(KK.kira.values()).map((r) => [r.murid.nama, r.murid.kp, r.murid.kelas, ...KC.JENIS.flatMap((j) => [r.subs[j] ? r.subs[j].unitNama || "" : "", sk(r.subs[j])]), r.ekstraElemen ? r.ekstraElemen + " | " + r.ekstra : r.ekstra, r.tl ? "TL" : r.gpa, r.cgpa, r.gred]);
  await eksportExcel("Data IDME kokurikulum " + KK.tahun, "IDME", [head].concat(rows));
};

/* ====================== TETAPAN & IMPORT ====================== */
PG.tetapan = (el) => {
  if (!isPny()) return (el.innerHTML = hdr("SISTEM", "Tetapan & import") + tiadaAkses());
  const s = KK.T.sekolah || {}, per = KK.T.peranan || {}, mata = Object.assign({}, KC.MATA_LALAI, KK.T.mata || {});
  const RH = rumahList();
  el.innerHTML = hdr("SISTEM", "Tetapan & import", "Tetapan sekolah, peranan pengguna, rumah sukan, mata kejohanan dan import data.") +
    `<div class="kk-grid2">
      <form class="kk-card" id="kk-t-sek"><div class="kk-card-h"><h2>Sekolah & sesi</h2></div>
        ${fld("Nama sekolah", inp("nama", s.nama || sekolahNama()))}${fld("Alamat (untuk slip & laporan)", inp("alamat", s.alamat))}
        <div class="kk-row">${fld("Sesi aktif", inp("sesi", s.sesi || KK.tahun, 'type="number"'))}${fld("Masa perjumpaan (setiap Rabu)", inp("masaKoku", s.masaKoku || "2.30 – 5.30 ptg"))}</div>
        ${fld("Pautan PPD (hantar OPR pertandingan luar)", inp("pautanPPD", s.pautanPPD, 'placeholder="https://… borang atau folder PPD"'))}
        ${fld("Nama pengetua (tandatangan slip)", inp("pengetua", s.pengetua))}<button class="kk-btn pri" type="submit">Simpan</button></form>
      <form class="kk-card" id="kk-t-per"><div class="kk-card-h"><h2>Peranan</h2></div>
        <p class="kk-dim">Admin App, Pentadbir, Pengetua, PK dan staf berjawatan Kokurikulum sentiasa ada akses penuh. Pilih guru daripada senarai staf (DatabaseSTAFF). Guru penasihat ditetapkan di halaman <a href="#/penasihat">Guru penasihat</a>.</p>
        ${fld("Penyelaras Koku (akses penuh)", pilihGuru("penyelaras", per.penyelaras))}
        ${fld("Urus setia sukan (rumah & kejohanan)", pilihGuru("sukan", per.sukan))}
        ${fld("Guru SEGAK", pilihGuru("segak", per.segak))}
        <button class="kk-btn pri" type="submit">Simpan peranan</button></form>
      <form class="kk-card" id="kk-t-rumah"><div class="kk-card-h"><h2>Rumah sukan</h2>${btn("Tambah rumah", "tambahRumah")}</div>
        <div id="kk-rumah-list">${(RH.length ? RH : []).map((h, i) => barisRumah(h, i)).join("") || `<p class="kk-dim">Belum ada rumah.</p>`}</div>
        <button class="kk-btn pri" type="submit">Simpan rumah sukan</button></form>
      <form class="kk-card" id="kk-t-mata"><div class="kk-card-h"><h2>Mata kejohanan</h2></div>
        <div class="kk-row">${fld("Emas", inp("emas", mata.emas, 'type="number" min="0"'))}${fld("Perak", inp("perak", mata.perak, 'type="number" min="0"'))}${fld("Gangsa", inp("gangsa", mata.gangsa, 'type="number" min="0"'))}</div>
        ${fld("Merentas desa (kedudukan 1, 2, 3 …)", inp("md", (mata.md || []).join(", ")))}<button class="kk-btn pri" type="submit">Simpan mata</button></form>
    </div>
    ${kadSesi()}
    ${kadPadamSesi()}
    ${kadAgihan()}
    ${kadLengkap()}
    <section class="kk-card"><div class="kk-card-h"><h2>Import lain (IDME / sistem lama)</h2></div>
      <p class="kk-dim">Untuk memindahkan data daripada IDME atau sistem koku lama (V1–V7, Koku + Sukan). Sistem mengesan lajur <b>No. KP / IC</b>, <b>Kelab</b>, <b>Beruniform / Badan</b>, <b>Sukan</b>, dan jika ada <b>Rumah</b>, <b>Jawatan</b>, <b>GPA</b>. Murid dipadankan dengan Data Murid melalui No. KP. Unit yang belum wujud dicipta sendiri. Anda akan melihat pratonton sebelum apa-apa disimpan.</p>
      <div class="kk-row">${fld("Data ini untuk sesi", `<input type="number" id="kk-imp-tahun" value="${KK.tahun}">`)}<label class="kk-btn pri kk-file">Pilih fail Excel / CSV<input type="file" id="kk-imp-fail" accept=".xlsx,.xls,.csv" hidden></label></div>
      <div id="kk-imp-pra"></div></section>`;
  const simpanBorang = (id, fn) => { $(id).onsubmit = async (e) => { e.preventDefault(); try { await fn(Object.fromEntries(new FormData(e.target)), e.target); render(); } catch (err) { toast(err.message, 5000); } }; };
  const emel = (t) => String(t || "").split(/[\s,;]+/).map((x) => x.toLowerCase().trim()).filter(Boolean);
  simpanBorang("#kk-t-sek", (d) => simpanTetapan({ sekolah: { tahunMurid: (KK.T.sekolah || {}).tahunMurid || "", nama: d.nama, alamat: d.alamat, sesi: +d.sesi || KK.tahun, masaKoku: d.masaKoku, pengetua: d.pengetua, pautanPPD: /^https:\/\//.test(d.pautanPPD || "") ? d.pautanPPD : "" } }));
  simpanBorang("#kk-t-per", (d) => simpanTetapan({ peranan: { penyelaras: emel(d.penyelaras), sukan: emel(d.sukan), segak: emel(d.segak) } }));
  simpanBorang("#kk-t-mata", (d) => simpanTetapan({ mata: { emas: +d.emas || 0, perak: +d.perak || 0, gangsa: +d.gangsa || 0, md: String(d.md).split(/[\s,]+/).filter(Boolean).map(Number) } }));
  simpanBorang("#kk-t-rumah", (d, f) => {
    const asal = new Map((KK.T.rumah || []).map((h) => [h.id, h]));
    const list = $$(".kk-rumah-b", f).map((b) => {
      const h = JSON.parse(JSON.stringify(asal.get(b.dataset.id) || { id: b.dataset.id }));
      h.nama = b.querySelector("[data-r=nama]").value.trim(); h.warna = b.querySelector("[data-r=warna]").value;
      const g = b.querySelector(".kk-pg input[type=hidden]");
      h.sesi = h.sesi || {}; h.sesi[KK.tahun] = Object.assign({}, rumahSesi(h, KK.tahun), { ketua: b.querySelector("[data-r=ketua]").value.trim().toLowerCase(), guru: g ? g.value.split(",").filter(Boolean) : (rumahSesi(h, KK.tahun).guru || []) });
      return h;
    }).filter((h) => h.nama);
    return simpanTetapan({ rumah: list });
  });
  $("#kk-imp-fail").onchange = (e) => importFail(e.target.files[0]).catch((err) => toast(err.message, 6000));
  $("#kk-ag-fail").onchange = (e) => { prosesAgihan(e.target.files[0]).catch((err) => toast(err.message, 6000)); e.target.value = ""; };
  pasangKadLengkap();
  pasangKadSesi();
};
const barisRumah = (h, i) => `<div class="kk-rumah-b" data-id="${E(h.id)}"><div class="kk-row">${fld("Nama", `<input data-r="nama" value="${E(h.nama)}">`)}${fld("Warna", `<input data-r="warna" type="color" value="${E(h.warna || "#22D3EE")}">`, "sempit")}${fld("Ketua rumah " + KK.tahun, pilihSatuGuru('data-r="ketua"', h.ketua))}</div>
  ${fld("Guru rumah " + KK.tahun, pilihGuru("guru_" + h.id, h.guru))}</div>`;
A.tambahRumah = () => { const box = $("#kk-rumah-list"); if (box.querySelector("p")) box.innerHTML = ""; box.insertAdjacentHTML("beforeend", barisRumah({ id: uid(), nama: "", warna: ["#F87171", "#60A5FA", "#34D399", "#FBBF24", "#A78BFA", "#F472B6"][box.children.length % 6] }, box.children.length)); };

async function importFail(file) {
  if (!file) return;
  await sediaXlsx();
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const tahun = +$("#kk-imp-tahun").value || KK.tahun;
  const norm = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  const hasil = { baris: 0, padan: 0, takPadan: [], ahli: [], unitBaru: {}, rumah: [], gpa: [] };
  const unitNama = new Map(tahun === KK.tahun ? KK.D.unit.map((u) => [u.jenis + "|" + norm(u.nama).toUpperCase(), u]) : []);
  const rumahNama = new Map(rumahList().map((h) => [norm(h.nama).toUpperCase(), h]));
  const rumahBaru = {};
  const unitDari = (jenis, nama) => {
    nama = norm(nama).replace(/\s*\((SM|SR)\)\s*$/i, ""); if (!nama || nama === "-") return null;
    const key = jenis + "|" + nama.toUpperCase(); if (unitNama.has(key)) return unitNama.get(key);
    const akt = KC.REF.aktivitiList(KC.JENIS_NAMA[jenis]).find((a) => a.toUpperCase() === nama.toUpperCase() || nama.toUpperCase().includes(a.toUpperCase())) || "";
    const u = { id: uid(), tahun, jenis, nama: nama.replace(/\w\S*/g, (w) => w.charAt(0) + w.slice(1).toLowerCase()), aktiviti: akt, penasihat: [], kuota: "", tingkatan: [], aktif: true, bukaPilihan: true };
    unitNama.set(key, u); hasil.unitBaru[u.id] = u; return u;
  };
  wb.SheetNames.forEach((sn) => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
    let mula = -1, L = null;
    for (let i = 0; i < Math.min(rows.length, 15) && mula < 0; i++) {
      const b = rows[i].map((v) => norm(v).toUpperCase());
      const cari = (re) => b.findIndex((v) => re.test(v));
      const ic = cari(/PENGENALAN|^NO\.? ?(KP|K\/P|IC)|^IC$|MYKID/);
      if (ic < 0) continue;
      L = { ic, kelab: cari(/^KELAB|PERSATUAN/), uni: cari(/BERUNIFORM|^BADAN|^UNIT BERUNIFORM/), sukan: cari(/^SUKAN|PERMAINAN/), rumah: cari(/^RUMAH/), gpa: cari(/^GPA$/), jawatan: cari(/^JAWATAN/) };
      if (L.kelab >= 0 || L.uni >= 0 || L.sukan >= 0 || L.rumah >= 0 || L.gpa >= 0) mula = i + 1;
    }
    if (mula < 0) return;
    let kini = null;
    for (let i = mula; i < rows.length; i++) {
      const r = rows[i], icv = r[L.ic];
      const kp = typeof icv === "number" ? String(Math.round(icv)).padStart(12, "0") : kpOf(icv);
      if (kp && kp.length >= 6) { hasil.baris++; const m = KK.murid.find((x) => x.kp === kp); kini = m || null; if (!m) { hasil.takPadan.push(kp); continue; } hasil.padan++; }
      else if (!kini) continue;   // baris sambungan (format IDME: satu murid beberapa baris)
      const m = kini;
      [["kelab", L.kelab], ["beruniform", L.uni], ["sukan", L.sukan]].forEach(([j, c]) => {
        if (c < 0) return; const v = norm(r[c]); if (!v || /^[\d.]+(\s*\(.*\))?$/.test(v) || /AKTIVITI KOKURIKULUM/i.test(v)) return;
        if (hasil.ahli.some((a) => a.murid === m.k && a.jenis === j)) return;
        const u = unitDari(j, v); if (!u) return;
        hasil.ahli.push({ id: tahun + "|" + m.k + "|" + j, tahun, murid: m.k, jenis: j, unit: u.id, jawatan: L.jawatan >= 0 && norm(r[L.jawatan]) ? norm(r[L.jawatan]) : "Ahli Biasa", komitmen: [], khidmat: "", sumber: "import" });
      });
      if (L.rumah >= 0 && norm(r[L.rumah]) && !hasil.rumah.some((x) => x.murid === m.k)) {
        const nm = norm(r[L.rumah]).toUpperCase(); let h = rumahNama.get(nm) || rumahBaru[nm];
        if (!h) { h = rumahBaru[nm] = { id: uid(), nama: norm(r[L.rumah]), warna: ["#F87171", "#60A5FA", "#34D399", "#FBBF24", "#A78BFA", "#F472B6"][Object.keys(rumahBaru).length % 6] }; }
        hasil.rumah.push({ id: m.k, murid: m.k, rumah: h.id });
      }
      if (L.gpa >= 0 && r[L.gpa] !== "" && !isNaN(+r[L.gpa]) && tahun < KK.tahun && !hasil.gpa.some((x) => x.murid === m.k)) hasil.gpa.push({ id: tahun + "|" + m.k, tahun, murid: m.k, gpa: +r[L.gpa], kelas: m.kelas });
    }
  });
  KK._import = { hasil, rumahBaru, tahun };
  const ub = Object.values(hasil.unitBaru);
  $("#kk-imp-pra").innerHTML = hasil.baris ? `<div class="kk-pra">
    ${kpis([["Murid dalam fail", hasil.baris, "#22D3EE"], ["Dipadankan", hasil.padan, "#34D399"], ["Tidak dijumpai", hasil.takPadan.length, "#FB7185", "No. KP tiada dalam Data Murid"], ["Keahlian", hasil.ahli.length, "#A78BFA", "sesi " + tahun]])}
    <p class="kk-p">${ub.length} unit baharu akan dicipta${ub.length ? ": " + ub.slice(0, 12).map((u) => E(u.nama)).join(", ") + (ub.length > 12 ? "…" : "") : ""}. ${hasil.rumah.length} murid akan diberi rumah sukan${Object.keys(rumahBaru).length ? " (" + Object.keys(rumahBaru).length + " rumah baharu)" : ""}. ${hasil.gpa.length ? hasil.gpa.length + " GPA tahun " + tahun + " akan disimpan untuk CGPA." : ""}</p>
    <p class="kk-dim">Keahlian sedia ada bagi murid yang sama dan jenis yang sama akan diganti dengan data fail.</p>
    ${btnP("Sahkan import", "sahImport")}</div>` : `<div class="kk-empty">Tiada lajur No. KP dijumpai dalam fail ini.</div>`;
}
A.sahImport = async (el) => {
  const I = KK._import; if (!I) return;
  el.disabled = true; el.textContent = "Mengimport…";
  try {
    if (Object.keys(I.rumahBaru).length) await simpanTetapan({ rumah: rumahList().concat(Object.values(I.rumahBaru)) });
    const ub = Object.values(I.hasil.unitBaru);
    if (ub.length) await simpan("unit", ub, false);
    for (let i = 0; i < I.hasil.ahli.length; i += 800) await simpan("ahli", I.hasil.ahli.slice(i, i + 800), false);
    for (let i = 0; i < I.hasil.rumah.length; i += 800) await simpan("info", I.hasil.rumah.slice(i, i + 800), false);
    for (let i = 0; i < I.hasil.gpa.length; i += 800) await simpan("gpa", I.hasil.gpa.slice(i, i + 800), false);
    KK._import = null; toast("Import selesai.", 5000);
    if (I.tahun !== KK.tahun) await muatData(KK.tahun);
    render();
  } catch (err) { toast(err.message, 6000); el.disabled = false; el.textContent = "Sahkan import"; }
};

/* ====================== MULA ====================== */
async function kokuInit(user) {
  KK.user = user;
  document.documentElement.classList.add("kk-html");
  document.body.classList.add("lp-no-header");
  const w = document.querySelector("body > .wrap"); if (w) w.style.display = "none";
  const root = $("#kk-root");
  if (!apiOk()) { root.innerHTML = `<div class="kk-empty kk-pasang"><b>Modul Kokurikulum belum disambungkan.</b><br>Pasang pelayan Code-Koku.gs, kemudian tampal URL Web App ke <code>koku-config.js</code>.</div>`; return; }
  root.innerHTML = `<div class="kk-empty">Memuatkan data kokurikulum…</div>`;
  try { await muatData(); } catch (err) { root.innerHTML = `<div class="kk-empty">Gagal memuatkan data kokurikulum: ${E(err.message)}<br><button class="kk-btn" onclick="location.reload()">Cuba lagi</button></div>`; return; }
  pasangDelegasi(); pasangTapis(); layout(); render();
}
