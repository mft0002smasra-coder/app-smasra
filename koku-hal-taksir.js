/* koku-hal-taksir.js — Markah PAJSK, GPA/CGPA & merit, SEGAK & BMI, Sijil & bukti */
"use strict";

/* ====================== MARKAH PAJSK ====================== */
PG.pajsk = (el) => {
  const u = unitAktif(true);
  if (!u) return (el.innerHTML = hdr("PENTAKSIRAN", "Markah PAJSK") + `<div class="kk-empty">Tiada unit.</div>`);
  const ahli = ahliUnit(u.id), bol = bolehUnit(u);
  let lengkap = 0;
  const rows = ahli.map((a) => {
    const r = KK.kira.get(a.murid), s = r && r.subs[u.jenis];
    if (!s) return [muridLbl(a.m), "–", "–", "–", "–", "–", "–", "–", "–", "–"];
    if (a.jawatan && (a.komitmen || []).length && a.khidmat) lengkap++;
    const manual = a.hadirManual !== undefined && a.hadirManual !== null && a.hadirManual !== "";
    return [muridLbl(a.m), s.jawatan, s.pelibatan, s.komitmen, s.khidmat,
      `${s.kehadiran} <small class="kk-dim">(${s.bilHadir}x${manual ? `, <button type="button" class="kk-link" data-a="hadirManual" data-id="${E(a.id)}">manual</button>` : bol ? `, <button type="button" class="kk-link" data-a="hadirManual" data-id="${E(a.id)}">ubah</button>` : ""})</small>`,
      s.pencapaian, `<b>${f2(s.total110)}</b>`, `<b class="kk-cyan">${f2(s.m100)}</b>`, pill(s.gred, gredW(s.gred))];
  });
  el.innerHTML = hdr("PENTAKSIRAN · " + JN[u.jenis].toUpperCase(), "Markah PAJSK · " + u.nama, "Jawatan, komitmen dan khidmat diisi di <a href=\"#/jawatan?unit=" + E(u.id) + "\">Jawatan & pelibatan</a>. Kehadiran dikira daripada rekod perjumpaan. Pelibatan dan pencapaian daripada rekod pertandingan. Skor 110 ditukar kepada 100.",
    btn("Cetak senarai", "cetakPajsk") + `<a class="kk-btn pri" href="#/jawatan?unit=${E(u.id)}">Isi jawatan & komitmen</a>`) +
    `<div class="kk-tapis"><label class="kk-fld"><span>Unit</span>${pilihUnitSel(u.id, true)}</label></div>` +
    kpis([["Ahli", ahli.length, JW[u.jenis]], ["Lengkap diisi", lengkap, "#34D399"], ["Belum lengkap", ahli.length - lengkap, "#FBBF24"], ["Purata /100", (() => { const v = ahli.map((a) => { const r = KK.kira.get(a.murid); return r && r.subs[u.jenis] ? r.subs[u.jenis].m100 : null; }).filter((x) => x !== null); return v.length ? f2(v.reduce((x, y) => x + y, 0) / v.length) : "–"; })(), "#22D3EE"]]) +
    tcard(null, ["Murid", "Jawatan /10", "Pelibatan /20", "Komitmen /10", "Khidmat /10", "Kehadiran /40", "Pencapaian /20", "Jumlah /110", "Markah /100", "Gred"], rows, { min: 1080, c: [1, 2, 3, 4, 5, 6, 7, 8, 9], kosong: "Belum ada ahli." }, "", "Gred: A ≥ 80, B ≥ 60, C ≥ 40, D ≥ 20, E < 20. Kehadiran: setiap perjumpaan dihadiri = 3.33 markah, maksimum 12 kali.");
};
A.hadirManual = (el) => {
  const a = KK.D.ahli.find((x) => x.id === el.dataset.id); if (!a) return;
  modal("Bilangan kehadiran", `<p class="kk-p">Biasanya dikira sendiri daripada rekod perjumpaan. Isi hanya jika rekod perjumpaan tidak lengkap (cth. kehadiran direkod di luar sistem). Kosongkan untuk kembali ke kiraan automatik.</p>${fld("Bilangan perjumpaan dihadiri (0–12)", inp("n", a.hadirManual == null ? "" : a.hadirManual, 'type="number" min="0" max="12"'))}`,
    async (f) => { const v = f.n.value; const r = Object.assign({}, a, { hadirManual: v === "" ? "" : Math.max(0, Math.min(12, +v)) }); await simpan("ahli", [r]); render(); });
};
A.cetakPajsk = () => {
  const u = unitAktif(true); if (!u) return;
  const rows = ahliUnit(u.id).map((a, i) => { const s = (KK.kira.get(a.murid) || { subs: {} }).subs[u.jenis] || {}; return `<tr><td class="c">${i + 1}</td><td>${E(a.m.nama)}</td><td>${E(a.m.kelas)}</td><td>${E(a.jawatan || "")}</td>${["jawatan", "pelibatan", "komitmen", "khidmat", "kehadiran", "pencapaian", "total110", "m100", "gred"].map((k) => `<td class="c">${E(s[k] == null ? "–" : k === "m100" || k === "total110" ? f2(s[k]) : s[k])}</td>`).join("")}</tr>`; }).join("");
  cetakHtml("Markah PAJSK " + u.nama, `<div class="hal">${kop()}<h1>SENARAI MARKAH PAJSK ${KK.tahun}</h1><h2>${E(JN[u.jenis].toUpperCase())} · ${E(u.nama.toUpperCase())}</h2>
    <table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas</th><th>Jawatan</th><th>Jaw</th><th>Pel</th><th>Kom</th><th>Khi</th><th>Keh</th><th>Pen</th><th>/110</th><th>/100</th><th>Gred</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="tt"><div>……………………………<br>Guru penasihat</div><div>……………………………<br>Penyelaras kokurikulum</div></div></div>`);
};

/* ====================== GPA, CGPA & MERIT ====================== */
PG.gpa = (el) => {
  const q = KK.q;
  const tingList = Array.from(new Set(KK.murid.map((m) => m.t))).filter(Boolean).sort();
  const t = q.ting || String(tingList[tingList.length - 1] || "");
  let L = Array.from(KK.kira.values()).filter((r) => !t || String(r.murid.t) === t);
  if (q.kelas) L = L.filter((r) => r.murid.kelas === q.kelas);
  const terkunci = (KK.D.gpa || []).filter((g) => +g.tahun === +KK.tahun).length;
  const rows = L.map((r) => Object.assign([muridLbl(r.murid), ...KC.JENIS.map((j) => (r.subs[j] ? f2(r.subs[j].m100) : pill("–", "kuning"))), r.ekstra, r.tl ? pill("TL", "kelabu") : `<b class="kk-cyan">${f2(r.gpa)}</b>`, pill(r.gred, gredW(r.gred)), f2(r.cgpa), `<b>${f2(r.merit)}</b>`], { _a: "profilMurid", _id: r.murid.k }));
  el.innerHTML = hdr("PENTAKSIRAN", "GPA, CGPA & merit 10%", "GPA = purata dua sub-komponen terbaik + Ekstra Kurikulum (maks 10). CGPA = (CGPA tahun lepas + GPA tahun ini) ÷ 2. Merit = 10% daripada CGPA, untuk kemasukan IPT. Klik nama untuk menambah Ekstra Kurikulum.",
    btn("Eksport Excel", "eksportGpa") + (isPny() ? btnP("Simpan GPA " + KK.tahun + " untuk CGPA", "kunciGpa") : "")) +
    `<form class="kk-tapis">${fld("Tingkatan", selek("ting", tingList.map((x) => [x, "Tingkatan " + x]), t, "Semua"))}${fld("Kelas", selek("kelas", kelasList().filter((k) => !t || String(ting(k)) === t), q.kelas, "Semua kelas"))}</form>` +
    (isPny() ? `<p class="kk-dim">${terkunci ? `${terkunci} rekod GPA ${KK.tahun} telah disimpan. Simpan semula selepas markah dibetulkan.` : `GPA ${KK.tahun} belum disimpan. Simpan pada akhir tahun supaya CGPA tahun depan boleh dikira.`}</p>` : "") +
    tcard("Keputusan (" + L.length + " murid)", ["Murid", "Kelab", "Beruniform", "Sukan", "Ekstra", "GPA", "Gred", "CGPA", "Merit 10%"], rows, { min: 980, c: [1, 2, 3, 4, 5, 6, 7, 8] });
};
A.kunciGpa = () => {
  const rek = Array.from(KK.kira.values()).filter((r) => r.lengkap || r.tl).map((r) => ({ id: KK.tahun + "|" + r.murid.k, tahun: KK.tahun, murid: r.murid.k, gpa: r.tl ? "" : r.gpa, kelas: r.murid.kelas }));
  sahkan(`Simpan GPA ${KK.tahun} bagi <b>${rek.length}</b> murid yang lengkap 3 unit (atau TL)? Nilai ini digunakan untuk mengira CGPA tahun berikutnya.`, async () => {
    for (let i = 0; i < rek.length; i += 800) await simpan("gpa", rek.slice(i, i + 800), false);
    toast("GPA " + KK.tahun + " disimpan."); render();
  }, "Simpan GPA");
};
A.eksportGpa = async () => {
  const head = ["Nama", "No. KP", "Kelas", "Kelab & Persatuan", "Markah", "Badan Beruniform", "Markah", "Sukan & Permainan", "Markah", "Ekstra", "GPA", "Gred", "CGPA", "Merit 10%"];
  const rows = Array.from(KK.kira.values()).map((r) => [r.murid.nama, r.murid.kp, r.murid.kelas, ...KC.JENIS.flatMap((j) => [r.subs[j] ? r.subs[j].unitNama || "" : "", r.subs[j] ? r.subs[j].m100 : ""]), r.ekstra, r.tl ? "TL" : r.gpa, r.gred, r.cgpa, r.merit]);
  await eksportExcel("GPA koku " + KK.tahun, "GPA", [head].concat(rows));
};

/* ====================== SEGAK & BMI ====================== */
PG.segak = (el) => {
  const q = KK.q, kl = kelasList(), kelas = q.kelas || kl[0] || "", siri = q.siri || "1";
  const norma = KK.T.segakNorma || KC.segakNormaLalai(), bol = isSegak();
  const murid = KK.murid.filter((m) => m.kelas === kelas);
  const rek = (k) => (KK.D.segak || []).find((s) => s.id === KK.tahun + "|" + siri + "|" + k) || {};
  const semua = KK.murid.map((m) => KC.nilaiSegak((KK.D.segak || []).find((s) => s.id === KK.tahun + "|" + siri + "|" + m.k), m.t, m.j, norma));
  const diuji = semua.filter((x) => x.jumlah !== null);
  const c = (k, v, step) => `<input class="kk-in" data-k="${k}" value="${E(v == null ? "" : v)}" inputmode="decimal" ${bol ? "" : "disabled"} aria-label="${E(k)}">`;
  const rows = murid.map((m) => {
    const r = rek(m.k), n = KC.nilaiSegak(r.id ? r : null, m.t, m.j, norma);
    return `<tr data-m="${E(m.k)}"><td>${muridLbl(m)}</td><td class="c">${E(m.j || "–")}</td><td class="c">${c("tinggi", r.tinggi)}</td><td class="c">${c("berat", r.berat)}</td><td class="c" data-o="bmi">${n.bmi === null ? "–" : n.bmi.toFixed(1) + `<br><small class="kk-dim">${E(n.bmiKat)}</small>`}</td>
      ${KC.SEGAK_KOMPONEN.map((d) => `<td class="c">${c(d.k, r[d.k])}</td>`).join("")}<td class="c" data-o="jum">${n.jumlah === null ? "–" : `<b>${n.jumlah}</b>/25`}</td><td class="c" data-o="gred">${n.gred ? pill(n.gred.k + " · " + n.gred.label, { A: "hijau", B: "cyan", C: "kuning", D: "merah" }[n.gred.k]) : "–"}</td></tr>`;
  }).join("");
  el.innerHTML = hdr("PENTAKSIRAN", "SEGAK & BMI", "Ujian Standard Kecergasan Fizikal Kebangsaan, dua siri setahun. Skor setiap komponen 1–5 (jumlah 25) mengikut norma umur dan jantina. Norma boleh disunting di Tetapan.", btn("Cetak kelas", "cetakSegak") + btn("Eksport Excel", "eksportSegak") + (bol ? btnP("Simpan kelas ini", "simpanSegak") : "")) +
    kpis([["Sudah diuji (siri " + siri + ")", diuji.length, "#22D3EE", "daripada " + KK.murid.length], ["Cemerlang / Baik", pct(diuji.filter((x) => x.gred && "AB".includes(x.gred.k)).length, diuji.length) + "%", "#34D399"], ["BMI normal", pct(semua.filter((x) => x.bmiKat === "Normal").length, semua.filter((x) => x.bmi !== null).length) + "%", "#A78BFA"], ["Obes", semua.filter((x) => x.bmiKat === "Obes").length, "#FB7185", "murid"]]) +
    `<form class="kk-tapis">${fld("Kelas", selek("kelas", kl, kelas))}${fld("Siri", selek("siri", [["1", "Siri 1"], ["2", "Siri 2"]], siri))}</form>` +
    `<section class="kk-card kk-tcard"><div class="kk-tbl-wrap"><table class="kk-tbl" id="kk-segak" style="min-width:1150px"><thead><tr><th>Murid</th><th class="c">J</th><th class="c">Tinggi (cm)</th><th class="c">Berat (kg)</th><th class="c">BMI</th>${KC.SEGAK_KOMPONEN.map((d) => `<th class="c">${E(d.label)}<br><small>${E(d.unit)}</small></th>`).join("")}<th class="c">Skor</th><th class="c">Gred</th></tr></thead><tbody>${rows || `<tr><td colspan="11" class="kk-kosong">Tiada murid.</td></tr>`}</tbody></table></div>
    <div class="kk-kaki">Jantina diambil daripada Data Murid (atau BIN/BINTI). Murid tanpa jantina dikira sebagai lelaki.</div></section>` + ringkasanSegakHtml(siri);
  KK._ubahSegak = new Set();
  $("#kk-segak").addEventListener("input", (e) => {
    const tr = e.target.closest("tr[data-m]"); if (!tr) return;
    KK._ubahSegak.add(tr.dataset.m);
    const m = KK.muridMap.get(tr.dataset.m), r = {}; $$("input[data-k]", tr).forEach((i) => { r[i.dataset.k] = i.value; });
    const n = KC.nilaiSegak(r, m.t, m.j, norma);
    tr.querySelector("[data-o=bmi]").innerHTML = n.bmi === null ? "–" : n.bmi.toFixed(1) + `<br><small class="kk-dim">${E(n.bmiKat)}</small>`;
    tr.querySelector("[data-o=jum]").innerHTML = n.jumlah === null ? "–" : `<b>${n.jumlah}</b>/25`;
    tr.querySelector("[data-o=gred]").innerHTML = n.gred ? pill(n.gred.k + " · " + n.gred.label, { A: "hijau", B: "cyan", C: "kuning", D: "merah" }[n.gred.k]) : "–";
  });
};
A.simpanSegak = async () => {
  const siri = KK.q.siri || "1", ids = Array.from(KK._ubahSegak || []);
  if (!ids.length) return toast("Tiada perubahan.");
  const rek = ids.map((k) => { const tr = $(`#kk-segak tr[data-m="${CSS.escape(k)}"]`), r = { id: KK.tahun + "|" + siri + "|" + k, tahun: KK.tahun, siri: +siri, murid: k };
    $$("input[data-k]", tr).forEach((i) => { const v = i.value.trim().replace(",", "."); r[i.dataset.k] = v === "" ? "" : isNaN(+v) ? "" : +v; }); return r; });
  await simpan("segak", rek, rek.length + " rekod SEGAK disimpan."); KK._ubahSegak.clear();
};

/* ====================== SIJIL & BUKTI ====================== */
PG.bukti = (el) => {
  const L = (KK.D.bukti || []).slice().sort((a, b) => String(b.dikemaskini || "").localeCompare(String(a.dikemaskini || "")));
  const dariPc = KK.D.pencapaian.filter((p) => p.sijil);
  const perlu = KK.D.pencapaian.filter((p) => !p.sijil);
  const kad = L.map((b) => `<a class="kk-card kk-bukti" href="${E(b.url)}" target="_blank" rel="noopener">${/lh3\.googleusercontent/.test(b.url) ? `<img src="${E(b.url)}" alt="" loading="lazy">` : `<div class="kk-bukti-ph">PDF</div>`}<b>${E(b.tajuk)}</b><small>${E(b.jenisBukti || "")} · ${E((KK.unitMap.get(b.unit) || {}).nama || "")}${b.murid ? " · " + E((KK.muridMap.get(b.murid) || {}).nama || "") : ""}</small></a>`).join("");
  el.innerHTML = hdr("PENTAKSIRAN", "Sijil & bukti", "Salinan sijil, surat lantikan dan gambar aktiviti sebagai bukti PAJSK. Fail disimpan dalam folder Drive Kokurikulum sekolah.", (isPny() || unitSaya().length) ? btnP("Muat naik bukti", "buktiBaru") : "") +
    kpis([["Fail bukti", L.length, "#22D3EE"], ["Sijil pertandingan", dariPc.length, "#34D399"], ["Pencapaian tanpa sijil", perlu.length, "#FB7185"]]) +
    (kad ? `<div class="kk-grid4">${kad}</div>` : `<div class="kk-empty">Belum ada fail bukti.</div>`) +
    tcard("Pencapaian tanpa sijil", ["Murid", "Pertandingan", "Peringkat", ""], perlu.map((p) => [muridLbl(KK.muridMap.get(p.murid) || { nama: p.murid, kelas: "" }), E(p.nama), E(p.peringkat), `<button type="button" class="kk-link" data-a="suntingPencapaian" data-id="${E(p.id)}">Muat naik sijil</button>`]), { min: 620, kosong: "Semua pencapaian ada sijil." });
};
A.buktiBaru = () => {
  const us = (isPny() ? KK.D.unit : unitSaya()).slice().sort(susunUnit);
  modal("Muat naik bukti", `${fld("Unit", selek("unit", us.map((u) => [u.id, u.nama]), KK.q.unit || ""))}${fld("Tajuk", inp("tajuk", "", 'required placeholder="cth. Gambar Kem PPIM"'))}
    <div class="kk-row">${fld("Jenis bukti", selek("jenisBukti", KC.REF.BUKTI_JENIS, "Gambar"))}${fld("Murid (pilihan)", cariMuridHtml("murid"))}</div>
    ${fld("Fail (gambar atau PDF, maks 8 MB)", `<input type="file" name="fail" accept="image/*,application/pdf" required>`)}`,
  async (f) => {
    const d = new FormData(f), fail = f.fail.files[0];
    if (!fail) throw new Error("Pilih fail.");
    if (!d.get("tajuk")) throw new Error("Tajuk diperlukan.");
    const url = await muatNaikFail(fail, d.get("unit"), "bukti");
    await simpan("bukti", [{ id: uid(), tahun: KK.tahun, unit: d.get("unit"), tajuk: d.get("tajuk"), jenisBukti: d.get("jenisBukti"), murid: d.get("murid") || "", url }], "Bukti disimpan."); render();
  }, { lebar: true });
};
