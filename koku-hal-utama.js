/* koku-hal-utama.js — Koku saya, Dashboard, Data murid, Unit & keahlian, Pemilihan koku */
"use strict";

/* ====================== KOKU SAYA ====================== */
PG.saya = (el) => {
  const us = unitSaya().sort(susunUnit);
  const kad = us.map((u) => {
    const ahli = ahliUnit(u.id), pj = KK.D.perjumpaan.filter((p) => p.unit === u.id);
    const hadirN = pj.reduce((a, p) => a + Object.values(p.hadir || {}).filter((x) => x === "H").length, 0), jumN = pj.reduce((a, p) => a + Object.keys(p.hadir || {}).length, 0);
    const draf = pj.filter((p) => p.status !== "hantar").length;
    const belumTaksir = ahli.filter((a) => !a.jawatan || !(a.komitmen || []).filter(Boolean).length || !a.khidmat).length;
    return `<section class="kk-card kk-unit-saya" style="--w:${JW[u.jenis]}">
      <div class="kk-eyebrow" style="color:${JW[u.jenis]}">${E(JN[u.jenis].toUpperCase())} · GURU PENASIHAT</div>
      <h2>${E(u.nama)}</h2>
      <div class="kk-stat3"><span><b>${ahli.length}</b> ahli</span><span><b>${pj.length}</b> perjumpaan</span><span><b>${jumN ? pct(hadirN, jumN) + "%" : "–"}</b> hadir</span></div>
      <div class="kk-tugas">
        ${draf ? `<div>${pill(draf + " laporan perjumpaan belum dihantar", "kuning")}</div>` : ""}
        ${belumTaksir ? `<div>${pill(belumTaksir + " ahli belum lengkap jawatan / komitmen / khidmat", "cyan")}</div>` : `<div>${pill("Pentaksiran lengkap", "hijau")}</div>`}
      </div>
      <div class="kk-aksi">
        <a class="kk-btn pri" href="#/perjumpaan?unit=${E(u.id)}&baru=1">Perjumpaan hari ini</a>
        <a class="kk-btn" href="#/unit?id=${E(u.id)}">Ahli</a>
        <a class="kk-btn" href="#/jawatan?unit=${E(u.id)}">Taksir</a>
        <a class="kk-btn" href="#/pencapaian?unit=${E(u.id)}">Pencapaian</a>
      </div></section>`;
  }).join("");
  el.innerHTML = hdr("KOKU SAYA", "Assalamualaikum, " + (KK.P.nama || KK.user.nama || ""), "Unit yang anda menjadi guru penasihat bagi sesi " + KK.tahun + ".") +
    (us.length ? `<div class="kk-grid2">${kad}</div>` : `<div class="kk-empty">Anda belum ditetapkan sebagai guru penasihat mana-mana unit bagi sesi ${KK.tahun}. Penyelaras Koku boleh menambah anda di halaman <a href="#/unit">Unit & keahlian</a>.</div>`) +
    (KK.mode === "app" ? menuIos() : "") +
    `<div class="kk-grid3 kk-web-only" style="margin-top:14px">
      <a class="kk-card kk-pintas" href="#/program"><b>Program & kalendar</b><small>Perjumpaan, kem, pertandingan</small></a>
      <a class="kk-card kk-pintas" href="#/pingat"><b>Kejohanan sukan</b><small>Pungutan pingat rumah</small></a>
      <a class="kk-card kk-pintas" href="#/slip"><b>Slip PAJSK</b><small>Semak & cetak slip murid</small></a>
    </div>`;
};

/* ====================== DASHBOARD ====================== */
PG.dashboard = (el) => {
  const R = Array.from(KK.kira.values());
  const lengkap = R.filter((r) => r.lengkap).length, kurang = R.length - lengkap;
  const gpas = R.filter((r) => r.gpa !== null && r.lengkap).map((r) => r.gpa);
  const purata = gpas.length ? gpas.reduce((a, b) => a + b, 0) / gpas.length : null;
  const jenisKad = KC.JENIS.map((j) => {
    const us = KK.D.unit.filter((u) => u.jenis === j);
    const subs = R.map((r) => r.subs[j]).filter(Boolean);
    const m = subs.length ? subs.reduce((a, s) => a + s.m100, 0) / subs.length : 0;
    const pj = KK.D.perjumpaan.filter((p) => us.some((u) => u.id === p.unit));
    const h = pj.reduce((a, p) => a + Object.values(p.hadir || {}).filter((x) => x === "H").length, 0), n = pj.reduce((a, p) => a + Object.keys(p.hadir || {}).length, 0);
    const belum = R.filter((r) => !r.subs[j]).length;
    return `<section class="kk-card"><div class="kk-card-h"><h2>${E(JN[j])}</h2><b style="color:${JW[j]};font-size:13px">${us.length} unit</b></div>
      <small class="kk-dim">Purata markah PAJSK</small><div class="kk-big" style="color:${JW[j]}">${f2(m)}<small> / 100</small></div>${bar(m, JW[j])}
      <p class="kk-dim" style="margin:10px 0 0">Kehadiran purata <b class="kk-t">${n ? pct(h, n) + "%" : "–"}</b> · Belum berdaftar <b style="color:#FBBF24">${belum}</b></p></section>`;
  }).join("");
  const kelas = kelasList().map((k) => { const rs = R.filter((r) => r.murid.kelas === k); const l = rs.filter((r) => r.lengkap).length; return [k, pct(l, rs.length), l + "/" + rs.length]; });
  const warnaP = (p) => (p >= 90 ? "#34D399" : p >= 60 ? "#22D3EE" : p >= 40 ? "#FBBF24" : "#FB7185");
  const pjTerkini = unitBoleh().slice(0, 30).map((u) => {
    const p = KK.D.perjumpaan.filter((x) => x.unit === u.id).sort((a, b) => String(b.tarikh).localeCompare(String(a.tarikh)))[0];
    return [E(u.nama), p ? tarikhP(p.tarikh) : "–", p ? (p.status === "hantar" ? pill("Dihantar", "hijau") : pill("Draf", "kuning")) : pill("Belum ada", "merah")];
  });
  const ping = KC.pingat(rumahList(), KK.D.acara, KK.D.keputusan, rumahPeta(), KK.T.mata);
  el.innerHTML = hdr("SESI " + KK.tahun, "Dashboard Kokurikulum", "", `<a class="kk-btn" href="#/kelas">Keputusan kelas</a><a class="kk-btn pri" href="#/slip">Slip PAJSK</a>`) +
    kpis([["Murid", R.length, "#22D3EE", "daripada Data Murid app-smasra"], ["Lengkap 3 unit", lengkap, "#34D399", pct(lengkap, R.length) + "% murid"], ["Belum lengkap", kurang, "#FBBF24", "perlu diagih unit"], ["Purata GPA koku", purata === null ? "–" : f2(purata), "#A78BFA", purata === null ? "" : "merit 10%: " + f2(purata / 10)]]) +
    `<div class="kk-grid3">${jenisKad}</div>
    <div class="kk-grid2">
      ${card("Murid lengkap 3 unit mengikut kelas", kelas.length ? kelas.map((k) => `<div class="kk-barrow"><span>${E(k[0])}</span>${bar(k[1], warnaP(k[1]))}<b style="color:${warnaP(k[1])}">${k[1]}%</b></div>`).join("") : `<div class="kk-kosong">Tiada data murid.</div>`, `<a href="#/murid?status=kurang">Lihat murid</a>`)}
      <div class="kk-col">
        ${tcard("Laporan perjumpaan terkini", ["Unit", "Tarikh", "Status"], pjTerkini, { kosong: "Belum ada unit." }, `<a href="#/perjumpaan">Buka</a>`)}
        ${rumahList().length ? card("Kejohanan · kedudukan rumah", ping.map((r, i) => `<div class="kk-barrow3"><b class="kk-dim">${i + 1}</b><span><i class="kk-dot" style="background:${E(r.rumah.warna)}"></i>${E(r.rumah.nama)}</span><b>${r.jumlah} mata</b></div>`).join(""), `<a href="#/pingat">Pingat</a>`) : ""}
      </div>
    </div>`;
};

/* ====================== DATA MURID ====================== */
PG.murid = (el) => {
  const q = KK.q, R = Array.from(KK.kira.values());
  let L = R;
  if (q.ting) L = L.filter((r) => String(r.murid.t) === q.ting);
  if (q.kelas) L = L.filter((r) => r.murid.kelas === q.kelas);
  if (q.status === "kurang") L = L.filter((r) => !r.lengkap);
  if (q.status === "lengkap") L = L.filter((r) => r.lengkap);
  if (q.status === "tl") L = L.filter((r) => r.tl);
  if (q.cari) { const c = q.cari.toUpperCase(), kc = kpOf(c); L = L.filter((r) => r.murid.nama.includes(c) || (kc.length >= 4 && r.murid.kp.includes(kc))); }
  const had = +(q.n || 100), tunjuk = L.slice(0, had);
  const unitSel = (r, j) => { const s = r.subs[j]; const a = ahliMurid(r.murid.k, j); return a ? E((KK.unitMap.get(a.unit) || {}).nama || "?") : pill("Belum", "kuning"); };
  const rows = tunjuk.map((r) => Object.assign([muridLbl(r.murid), E(r.murid.kelas), E(r.murid.j || "–"), unitSel(r, "kelab"), unitSel(r, "beruniform"), unitSel(r, "sukan"),
    (() => { const h = rumahObj(rumahOf(r.murid.k)); return h ? `<span class="kk-dotl"><i class="kk-dot" style="background:${E(h.warna)}"></i>${E(h.nama)}</span>` : "–"; })(),
    r.tl ? pill("TL", "kelabu") : `<b>${f2(r.gpa)}</b>`], { _a: "profilMurid", _id: r.murid.k }));
  const tingList = Array.from(new Set(KK.murid.map((m) => m.t))).filter(Boolean).sort().map((t) => [t, "Tingkatan " + t]);
  el.innerHTML = hdr("UTAMA", "Data murid " + KK.tahun, KK.sumberMurid === "db" ? "Senarai murid dibaca terus daripada <b>Data Murid app-smasra</b> (sesi " + KK.tahun + "). Untuk menukar nama atau kelas, kemas kini di modul Data Murid." : KK.sumberMurid === "simpan" ? "Senarai murid <b>sesi " + KK.tahun + "</b> yang tersimpan (kelas pada sesi itu). Boleh dikemas kini di Tetapan &rarr; Sesi & senarai murid." : "Senarai murid <b>anggaran</b> bagi sesi " + KK.tahun + ".", btn("Cetak senarai", "cetakMurid") + btn("Eksport Excel", "eksportMurid")) +
    kpis([["Jumlah murid", KK.murid.length, "#22D3EE"], ["Lengkap 3 unit", R.filter((r) => r.lengkap).length, "#34D399"], ["Kurang unit", R.filter((r) => !r.lengkap).length, "#FBBF24"], ["Tiada No. KP", KK.murid.filter((m) => !m.kp).length, "#FB7185", "semak di Data Murid"]]) +
    `<form class="kk-tapis" data-tapis="murid">
      ${fld("Tingkatan", selek("ting", tingList, q.ting, "Semua"))}
      ${fld("Kelas", selek("kelas", kelasList(), q.kelas, "Semua kelas"))}
      ${fld("Status", selek("status", [["kurang", "Kurang unit"], ["lengkap", "Lengkap 3 unit"], ["tl", "Tidak Laksana (TL)"]], q.status, "Semua"))}
      ${fld("Cari", inp("cari", q.cari, 'type="search" placeholder="Nama atau No. KP"'), "lebar")}
      <button class="kk-btn pri" type="submit">Tapis</button></form>` +
    tcard("Senarai murid (" + L.length + ")", ["Murid", "Kelas", "J", "Kelab & Persatuan", "Badan Beruniform", "Sukan & Permainan", "Rumah", "GPA"], rows, { min: 1000, c: [2, 7] }, "",
      L.length > had ? `Menunjukkan ${had} daripada ${L.length}. <a href="#/murid?${new URLSearchParams(Object.assign({}, q, { n: had + 200 }))}">Tunjuk lagi</a>` : "Klik nama untuk buka profil kokurikulum murid.");
};
function pasangTapis() {
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form.kk-tapis"); if (!f) return;
    e.preventDefault();
    const q = {}; new FormData(f).forEach((v, k) => { if (v) q[k] = v; });
    if (KK.q.unit && !q.unit) q.unit = KK.q.unit;
    pergi(KK.route, q);
  });
  document.addEventListener("change", (e) => { const f = e.target.closest("form.kk-tapis"); if (f && e.target.tagName === "SELECT") f.requestSubmit(); });
}
A.eksportMurid = async () => {
  const head = ["Nama", "No. KP", "Kelas", "Jantina", "Kelab & Persatuan", "Badan Beruniform", "Sukan & Permainan", "Rumah", "GPA", "CGPA"];
  const rows = muridTapisan().map((r) => [r.murid.nama, r.murid.kp, r.murid.kelas, r.murid.j, ...KC.JENIS.map((j) => { const a = ahliMurid(r.murid.k, j); return a ? (KK.unitMap.get(a.unit) || {}).nama || "" : ""; }), (rumahObj(rumahOf(r.murid.k)) || {}).nama || "", r.tl ? "TL" : r.gpa, r.cgpa]);
  await eksportExcel("Data murid koku " + KK.tahun + (KK.q.ting ? " T" + KK.q.ting : "") + (KK.q.kelas ? " " + KK.q.kelas : ""), "Murid", [head].concat(rows));
};
A.profilMurid = (el) => {
  const r = KK.kira.get(el.dataset.id); if (!r) return;
  const m = r.murid, inf = (KK.D.info || []).find((x) => x.murid === m.k) || {};
  const eks = KK.D.ekstra.filter((x) => x.murid === m.k && +x.tahun === +KK.tahun);
  const pnc = KK.D.pencapaian.filter((x) => x.murid === m.k && +x.tahun === +KK.tahun);
  const unitBaris = KC.JENIS.map((j) => { const s = r.subs[j], a = ahliMurid(m.k, j); return [jenisPill(j), a ? E((KK.unitMap.get(a.unit) || {}).nama || "?") + `<br><small class="kk-dim">${E(a.jawatan || "")}</small>` : pill("Belum berdaftar", "kuning"), s ? `<b>${f2(s.m100)}</b>` : "–", s ? pill(s.gred, gredW(s.gred)) : "–"]; });
  const R_ = KC.REF;
  const isi = `<div class="kk-prof">${muridLbl(m)}<div class="kk-gpa"><small>GPA ${KK.tahun}</small><b>${r.tl ? "TL" : f2(r.gpa)}</b><small>CGPA ${f2(r.cgpa)} · Merit ${f2(r.merit)}</small></div></div>
    ${jadual(["Komponen", "Unit", "/100", "Gred"], unitBaris, { c: [2, 3] })}
    <h3 class="kk-h3">Pencapaian (${pnc.length})</h3>${pnc.length ? pnc.map((p) => `<div class="kk-li">${E(p.nama)} · ${E(p.peringkat)} · ${E(p.kedudukan || p.pelibatan)}</div>`).join("") : `<p class="kk-dim">Tiada rekod.</p>`}
    <h3 class="kk-h3">Ekstra kurikulum · markah ${r.ekstra}${r.ekstraElemen ? " (" + E(r.ekstraElemen) + ")" : ""}</h3>
    ${eks.map((x) => `<div class="kk-li"><span>${E(x.elemen)} · ${E(x.butiran)}</span>${isPny() ? `<button type="button" class="kk-link" data-a="buangEkstra" data-id="${E(x.id)}" data-k="${E(m.k)}">Buang</button>` : ""}</div>`).join("") || `<p class="kk-dim">Tiada rekod.</p>`}
    ${isPny() ? `<div class="kk-row">${fld("Elemen", selek("elemen", R_.EKSTRA_ELEMEN, "", "Pilih elemen", 'data-i="ekstraEl"'))}${fld("Butiran", `<select name="butiran"><option value="">Pilih elemen dahulu</option></select>`)}</div>` : ""}
    <div class="kk-row">
      ${fld("Rumah sukan", selek("rumah", rumahList().map((h) => [h.id, h.nama]), inf.rumah || "", "Tiada", isSukan() ? "" : "disabled"))}
      ${isPny() ? fld("Tidak Laksana (TL) " + KK.tahun, selek("tl", [["", "Tidak"], ["1", "Ya, TL"]], inf.tl && +inf.tlTahun === +KK.tahun ? "1" : "")) : ""}
    </div>
    ${isPny() ? fld("Alasan TL", inp("alasanTL", inf.alasanTL || "", 'placeholder="cth. Sakit berpanjangan (surat doktor)"')) : ""}`;
  const f = modal("Profil kokurikulum", isi, async (f) => {
    const d = Object.fromEntries(new FormData(f));
    if (isPny() && d.elemen && d.butiran) await simpan("ekstra", [{ id: uid(), tahun: KK.tahun, murid: m.k, elemen: d.elemen, butiran: d.butiran }], false);
    const rek = { id: m.k, murid: m.k };
    if (isSukan()) rek.rumah = d.rumah || "";
    if (isPny()) { rek.tl = d.tl === "1"; rek.tlTahun = KK.tahun; rek.alasanTL = d.alasanTL || ""; }
    if (isSukan() || isPny()) await simpan("info", [rek]);
    render();
  }, { lebar: true, tanpaFokus: true });
};
ONCHANGE.ekstraEl = (el) => {
  const b = el.closest("form").querySelector("[name=butiran]");
  const l = KC.REF.EKSTRA_BUTIRAN[el.value] || [];
  b.innerHTML = opt(l.map((x) => [x[0], x[0] + (x[1] ? " (" + x[1] + ")" : "")]), "", "Pilih butiran");
};
A.buangEkstra = async (el) => { await buang("ekstra", [el.dataset.id]); tutupModal(); A.profilMurid({ dataset: { id: el.dataset.k } }); };

/* ====================== UNIT & KEAHLIAN ====================== */
PG.unit = (el) => {
  if (KK.q.id && KK.unitMap.get(KK.q.id)) return unitDetail(el, KK.unitMap.get(KK.q.id));
  const j = KK.q.jenis || "";
  const us = KK.D.unit.filter((u) => !j || u.jenis === j).sort(susunUnit);
  const kad = us.map((u) => {
    const n = ahliUnit(u.id).length, k = +u.kuota || 0;
    return `<a class="kk-card kk-unitkad" href="#/unit?id=${E(u.id)}" style="--w:${JW[u.jenis]}"><div class="kk-eyebrow" style="color:${JW[u.jenis]}">${E(JN[u.jenis].toUpperCase())}</div><b>${E(u.nama)}</b>
      <small>Penasihat: ${E((u.penasihat || []).map(namaStaf).join(", ") || "belum ditetapkan")}</small>
      <div class="kk-sb"><span>${n}${k ? " / " + k : ""} ahli</span>${k ? (n >= k ? pill("Penuh", "merah") : pill(k - n + " tempat", "hijau")) : ""}${u.aktif === false ? pill("Tidak aktif", "kelabu") : ""}</div>${k ? bar(pct(n, k), JW[u.jenis]) : ""}</a>`;
  }).join("");
  el.innerHTML = hdr("UTAMA", "Unit & keahlian", "Unit kokurikulum sekolah, guru penasihat, kuota dan ahli. Nama aktiviti ikut senarai rasmi PAJSK.", btn("Cetak senarai ahli", "cetakSemuaUnit") + btn("Eksport Excel", "eksportSemuaUnit") + (isPny() ? btnP("Unit baharu", "unitBaru") : "")) +
    kpis(KC.JENIS.map((x) => [JN[x], KK.D.unit.filter((u) => u.jenis === x).length + " unit", JW[x], KK.D.ahli.filter((a) => a.jenis === x && +a.tahun === +KK.tahun).length + " ahli"]).concat([["Guru penasihat", new Set(KK.D.unit.flatMap((u) => u.penasihat || [])).size, "#22D3EE"]])) +
    `<form class="kk-tapis">${fld("Jenis", selek("jenis", KC.JENIS.map((x) => [x, JN[x]]), j, "Semua jenis"))}</form>` +
    (us.length ? `<div class="kk-grid3">${kad}</div>` : `<div class="kk-empty">Belum ada unit bagi sesi ${KK.tahun}.${isPny() ? " Tekan <b>Unit baharu</b>, atau import daripada Excel di Tetapan & import." : ""}</div>`);
};
function borangUnit(u) {
  u = u || { jenis: "kelab", kuota: "", penasihat: [], tingkatan: [], aktif: true, bukaPilihan: true };
  const grp = (j) => KC.REF.aktivitiGroups(KC.JENIS_NAMA[j]);
  const aktOpt = (j, v) => Object.keys(grp(j)).map((g) => `<optgroup label="${E(g)}">${grp(j)[g].map((a) => `<option${a === v ? " selected" : ""}>${E(a)}</option>`).join("")}</optgroup>`).join("");
  return `<div class="kk-row">${fld("Jenis", selek("jenis", KC.JENIS.map((x) => [x, JN[x]]), u.jenis, undefined, 'data-i="unitJenis"'))}
    ${fld("Aktiviti (senarai PAJSK)", `<select name="aktiviti"><option value="">Lain-lain / tiada dalam senarai</option>${aktOpt(u.jenis, u.aktiviti)}</select>`)}</div>
    ${fld("Nama unit (seperti dipaparkan)", inp("nama", u.nama, 'required placeholder="cth. Kelab Bahasa Arab"'))}
    ${fld("Guru penasihat (emel, pisahkan dengan koma)", `<textarea name="penasihat" rows="2" placeholder="nama@moe-dl.edu.my">${E((u.penasihat || []).join(", "))}</textarea>`)}
    ${(u.penasihatNama || []).length ? `<p class="kk-dim kk-kecil">Dalam fail import tetapi tiada dalam senarai staf: ${E(u.penasihatNama.join(", "))}</p>` : ""}
    ${fld("Ketua guru penasihat", `<select name="ketua"><option value="">–</option>${(u.penasihat || []).map((e) => `<option value="${E(e)}"${e === u.ketua ? " selected" : ""}>${E(namaStaf(e))}</option>`).join("")}</select>`)}
    ${fld("Tambah penasihat daripada senarai staf", `<select data-i="tambahPenasihat"><option value="">Pilih staf…</option>${KK.staff.map((s) => `<option value="${E(s.emel)}">${E(s.nama)}</option>`).join("")}</select>`)}
    <div class="kk-row">${fld("Tempat perjumpaan", inp("tempat", u.tempat, 'placeholder="cth. Makmal Sains 1"'))}${fld("Pemantau", inp("pemantau", u.pemantau, 'placeholder="cth. GKMP Sains & Matematik"'))}</div>
    <div class="kk-row">${fld("Kuota ahli (kosong = tiada had)", inp("kuota", u.kuota, 'type="number" min="0"'))}
    ${fld("Tingkatan (kosong = semua)", `<div class="kk-chk">${[1, 2, 3, 4, 5].map((t) => `<label><input type="checkbox" name="t${t}" ${(u.tingkatan || []).includes(t) ? "checked" : ""}> T${t}</label>`).join("")}</div>`)}</div>
    <div class="kk-chk"><label><input type="checkbox" name="aktif" ${u.aktif !== false ? "checked" : ""}> Unit aktif</label><label><input type="checkbox" name="bukaPilihan" ${u.bukaPilihan !== false ? "checked" : ""}> Dibuka untuk pemilihan murid</label></div>`;
}
ONCHANGE.unitJenis = (el) => {
  const f = el.closest("form"), j = el.value, g = KC.REF.aktivitiGroups(KC.JENIS_NAMA[j]);
  f.aktiviti.innerHTML = `<option value="">Lain-lain / tiada dalam senarai</option>` + Object.keys(g).map((x) => `<optgroup label="${E(x)}">${g[x].map((a) => `<option>${E(a)}</option>`).join("")}</optgroup>`).join("");
};
ONCHANGE.tambahPenasihat = (el) => {
  if (!el.value) return; const t = el.closest("form").penasihat;
  const l = t.value.split(/[\s,;]+/).filter(Boolean); if (!l.includes(el.value)) l.push(el.value);
  t.value = l.join(", "); el.value = "";
};
function bacaBorangUnit(f, lama) {
  const d = Object.fromEntries(new FormData(f));
  if (!d.nama.trim() && d.aktiviti) d.nama = d.aktiviti;
  if (!String(d.nama || "").trim()) throw new Error("Nama unit diperlukan.");
  const pen = String(d.penasihat || "").split(/[\s,;]+/).map((x) => x.toLowerCase().trim()).filter(Boolean);
  const salah = pen.filter((e) => !KK.staff.some((s) => s.emel === e));
  if (salah.length) throw new Error("Emel bukan staf berdaftar: " + salah.join(", "));
  return Object.assign({}, lama || { id: uid(), tahun: KK.tahun }, {
    jenis: d.jenis, aktiviti: d.aktiviti || "", nama: d.nama.trim(), penasihat: pen, kuota: d.kuota ? +d.kuota : "",
    ketua: pen.includes(d.ketua) ? d.ketua : "", tempat: String(d.tempat || "").trim(), pemantau: String(d.pemantau || "").trim(),
    tingkatan: [1, 2, 3, 4, 5].filter((t) => d["t" + t]), aktif: !!d.aktif, bukaPilihan: !!d.bukaPilihan
  });
}
A.unitBaru = () => modal("Unit baharu", borangUnit(), async (f) => { const u = bacaBorangUnit(f); await simpan("unit", [u], "Unit ditambah."); pergi("unit", { id: u.id }); }, { lebar: true });
A.unitSunting = () => {
  const u = KK.unitMap.get(KK.q.id); if (!u) return;
  modal("Sunting unit", borangUnit(u), async (f) => { await simpan("unit", [bacaBorangUnit(f, u)]); render(); },
    { lebar: true, buang: async () => { await buang("unit", [u.id], "Unit dibuang."); pergi("unit"); } });
};
function unitDetail(el, u) {
  const ahli = ahliUnit(u.id), bol = bolehUnit(u);
  const rows = ahli.map((a) => [muridLbl(a.m), E(a.jawatan || "Ahli Biasa"), a.sumber === "pilihan" ? pill("Pilihan murid", "cyan") : a.sumber === "agih" ? pill("Diagih", "ungu") : pill("Guru", "kelabu"),
    bol ? `<button type="button" class="kk-link" data-a="pindahAhli" data-id="${E(a.id)}">Pindah</button> · <button type="button" class="kk-link bahaya" data-a="buangAhli" data-id="${E(a.id)}">Keluarkan</button>` : ""]);
  el.innerHTML = `<a class="kk-back" href="#/unit">← Semua unit</a>` + hdr(JN[u.jenis].toUpperCase(), u.nama, `Penasihat: ${E((u.penasihat || []).map((e) => namaStaf(e) + (e === u.ketua ? " (Ketua)" : "")).concat(u.penasihatNama || []).join(", ") || "belum ditetapkan")}${u.tempat ? " · " + E(u.tempat) : ""}${u.kuota ? " · Kuota " + u.kuota : ""}${u.tingkatan && u.tingkatan.length ? " · T" + u.tingkatan.join(", T") : ""}`,
    btn("Cetak senarai", "cetakAhliUnit") + btn("Eksport Excel", "eksportAhliUnit") + (isPny() ? btn("Sunting unit", "unitSunting") : "") + (bol ? btnP("Tambah ahli", "tambahAhli") : "")) +
    tcard("Ahli (" + ahli.length + (u.kuota ? " / " + u.kuota : "") + ")", ["Murid", "Jawatan", "Sumber", ""], rows, { min: 620, kosong: "Belum ada ahli." }, `<a href="#/jawatan?unit=${E(u.id)}">Jawatan & pentaksiran ›</a>`);
}
A.tambahAhli = () => {
  const u = KK.unitMap.get(KK.q.id); if (!u) return;
  const ada = new Set(KK.D.ahli.filter((a) => a.jenis === u.jenis && +a.tahun === +KK.tahun).map((a) => a.murid));
  const calon = KK.murid.filter((m) => !ada.has(m.k) && (!u.tingkatan || !u.tingkatan.length || u.tingkatan.includes(m.t)));
  const kelasC = Array.from(new Set(calon.map((m) => m.kelas)));
  const isi = `<p class="kk-dim">Murid yang belum ada unit ${E(JN[u.jenis])} bagi sesi ${KK.tahun}. Tanda murid, kemudian Simpan.</p>
    ${fld("Kelas", `<select data-i="ahliKelas">${opt(kelasC, kelasC[0] || "")}</select>`)}<div class="kk-chklist" id="kk-calon"></div>`;
  modal("Tambah ahli · " + u.nama, isi, async (f) => {
    const pilih = $$("#kk-calon input[type=checkbox]:checked:not([data-i])", f).map((c) => c.value).filter((k) => KK.muridMap.has(k));
    if (!pilih.length) throw new Error("Tiada murid ditanda.");
    await simpan("ahli", pilih.map((k) => ({ id: KK.tahun + "|" + k + "|" + u.jenis, tahun: KK.tahun, murid: k, jenis: u.jenis, unit: u.id, jawatan: "Ahli Biasa", komitmen: [], khidmat: "", sumber: "guru" })), pilih.length + " ahli ditambah.");
    render();
  }, { lebar: true, tanpaFokus: true });
  KK._calon = calon; ONCHANGE.ahliKelas({ value: kelasC[0] || "" });
};
ONCHANGE.ahliKelas = (el) => {
  const box = $("#kk-calon"); if (!box) return;
  const l = (KK._calon || []).filter((m) => m.kelas === el.value);
  box.innerHTML = l.length ? `<label class="kk-semua"><input type="checkbox" data-i="tandaSemua"> Tanda semua (${l.length})</label>` + l.map((m) => `<label><input type="checkbox" value="${E(m.k)}"> ${E(m.nama)}</label>`).join("") : `<p class="kk-dim">Semua murid kelas ini sudah ada unit.</p>`;
};
ONCHANGE.tandaSemua = (el) => { $$("input[type=checkbox]", el.closest(".kk-chklist")).forEach((c) => { c.checked = el.checked; }); };
A.buangAhli = (el) => {
  const a = KK.D.ahli.find((x) => x.id === el.dataset.id); const m = a && KK.muridMap.get(a.murid);
  sahkan(`Keluarkan <b>${E(m ? m.nama : a.murid)}</b> daripada unit ini? Rekod kehadiran lama kekal.`, async () => { await buang("ahli", [a.id], "Ahli dikeluarkan."); render(); }, "Keluarkan");
};
A.pindahAhli = (el) => {
  const a = KK.D.ahli.find((x) => x.id === el.dataset.id); if (!a) return;
  const list = (isPny() ? KK.D.unit : unitSaya()).filter((u) => u.jenis === a.jenis && u.id !== a.unit);
  if (!list.length) return toast("Tiada unit lain yang boleh dipilih.");
  modal("Pindah ahli", fld("Unit baharu", selek("unit", list.map((u) => [u.id, u.nama]), "")), async (f) => {
    await simpan("ahli", [Object.assign({}, a, { unit: f.unit.value, sumber: "guru" })], "Ahli dipindahkan."); render();
  });
};

/* ====================== PEMILIHAN KOKU ====================== */
PG.pilihan = (el) => {
  if (!isPny()) return (el.innerHTML = hdr("UTAMA", "Pemilihan koku") + tiadaAkses());
  const p = KK.T.pilihan || {};
  const bil = {}; KK.D.ahli.forEach((a) => { if (+a.tahun === +KK.tahun) bil[a.unit] = (bil[a.unit] || 0) + 1; });
  const R = Array.from(KK.kira.values()), belum = R.filter((r) => !r.lengkap && !r.tl);
  const dariPilihan = KK.D.ahli.filter((a) => +a.tahun === +KK.tahun && a.sumber === "pilihan");
  const pautan = new URL("koku-pilih.html", location.href).href;
  const unitRows = KK.D.unit.slice().sort(susunUnit).map((u) => [E(u.nama), jenisPill(u.jenis), bil[u.id] || 0, u.kuota || "∞", u.bukaPilihan === false ? pill("Ditutup", "kelabu") : u.kuota && (bil[u.id] || 0) >= +u.kuota ? pill("Penuh", "merah") : pill("Dibuka", "hijau")]);
  el.innerHTML = hdr("UTAMA", "Pemilihan koku " + (p.tahun || KK.tahun), "Murid memilih sendiri melalui pautan di bawah menggunakan No. KP. Tempat diberi ikut siapa dahulu sehingga kuota penuh. Murid yang tidak memilih boleh diagih automatik.",
    btn("Salin pautan murid", "salinPautan") + btnP("Agih baki automatik", "agihBaki")) +
    kpis([["Memilih sendiri", new Set(dariPilihan.map((a) => a.murid)).size, "#34D399", "murid"], ["Belum lengkap 3 unit", belum.length, "#FBBF24"], ["Unit penuh", KK.D.unit.filter((u) => u.kuota && (bil[u.id] || 0) >= +u.kuota).length, "#FB7185", "daripada " + KK.D.unit.length], ["Status", p.buka ? "Dibuka" : "Ditutup", p.buka ? "#34D399" : "#94A3B8", p.tutup ? "tutup " + tarikhP(p.tutup) : ""]]) +
    `<div class="kk-grid-side">
      <form class="kk-card" id="kk-pilih-tet"><div class="kk-card-h"><h2>Tetapan pendaftaran</h2></div>
        <div class="kk-chk"><label><input type="checkbox" name="buka" ${p.buka ? "checked" : ""}> Pendaftaran dibuka</label></div>
        <div class="kk-row">${fld("Sesi", inp("tahun", p.tahun || KK.tahun, 'type="number"'))}${fld("Tarikh mula", inp("mula", p.mula, 'type="date"'))}${fld("Tarikh tutup", inp("tutup", p.tutup, 'type="date"'))}</div>
        ${fld("Tingkatan dibenarkan", `<div class="kk-chk">${[1, 2, 3, 4, 5].map((t) => `<label><input type="checkbox" name="t${t}" ${(p.tingkatan || []).includes(t) ? "checked" : ""}> T${t}</label>`).join("")}</div>`)}
        ${fld("Pengumuman kepada murid", `<textarea name="pengumuman" rows="2">${E(p.pengumuman || "")}</textarea>`)}
        <p class="kk-dim">Pautan murid: <code class="kk-code">${E(pautan)}</code></p>
        <button class="kk-btn pri" type="submit">Simpan tetapan</button></form>
      ${tcard("Kuota mengikut unit", ["Unit", "Jenis", "Ahli", "Kuota", "Status"], unitRows, { c: [2, 3], min: 520 })}
    </div>` +
    tcard("Belum lengkap 3 unit (" + belum.length + ")", ["Murid", "Kelas", "Belum ada"], belum.slice(0, 200).map((r) => [muridLbl(r.murid), E(r.murid.kelas), r.kurang.map(jenisPill).join(" ")]), { min: 560 });
  $("#kk-pilih-tet").onsubmit = async (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    await simpanTetapan({ pilihan: { buka: !!d.buka, tahun: +d.tahun || KK.tahun, mula: d.mula || "", tutup: d.tutup || "", tingkatan: [1, 2, 3, 4, 5].filter((t) => d["t" + t]), pengumuman: d.pengumuman || "", jenis: KC.JENIS } });
    render();
  };
};
A.salinPautan = async () => {
  const u = new URL("koku-pilih.html", location.href).href;
  try { await navigator.clipboard.writeText(u); toast("Pautan disalin: " + u); } catch (e) { toast(u, 8000); }
};
A.agihBaki = () => {
  const bil = {}; KK.D.ahli.forEach((a) => { if (+a.tahun === +KK.tahun) bil[a.unit] = (bil[a.unit] || 0) + 1; });
  const baru = [], tak = [];
  Array.from(KK.kira.values()).filter((r) => !r.tl).forEach((r) => {
    r.kurang.forEach((j) => {
      const calon = KK.D.unit.filter((u) => u.jenis === j && u.aktif !== false && (!u.tingkatan || !u.tingkatan.length || u.tingkatan.includes(r.murid.t)) && (!u.kuota || (bil[u.id] || 0) < +u.kuota));
      if (!calon.length) { tak.push(r.murid.nama + " (" + JN[j] + ")"); return; }
      calon.sort((a, b) => ((bil[a.id] || 0) / (+a.kuota || 999)) - ((bil[b.id] || 0) / (+b.kuota || 999)));
      const u = calon[0]; bil[u.id] = (bil[u.id] || 0) + 1;
      baru.push({ id: KK.tahun + "|" + r.murid.k + "|" + j, tahun: KK.tahun, murid: r.murid.k, jenis: j, unit: u.id, jawatan: "Ahli Biasa", komitmen: [], khidmat: "", sumber: "agih" });
    });
  });
  if (!baru.length) return toast(tak.length ? "Tiada tempat kosong untuk " + tak.length + " pilihan." : "Semua murid sudah lengkap 3 unit.");
  sahkan(`<b>${baru.length}</b> tempat akan diagih kepada unit yang paling banyak tempat kosong.${tak.length ? `<br><br>${tak.length} tidak dapat diagih kerana semua unit penuh.` : ""}`, async () => {
    for (let i = 0; i < baru.length; i += 500) await simpan("ahli", baru.slice(i, i + 500), false);
    toast(baru.length + " tempat diagih."); render();
  }, "Agih sekarang");
};
function rumahPeta() { const o = {}; (KK.D.info || []).forEach((i) => { if (i.rumah) o[i.murid] = i.rumah; }); return o; }
