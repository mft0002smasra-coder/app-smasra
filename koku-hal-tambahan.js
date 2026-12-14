/* koku-hal-tambahan.js — OPR pertandingan luar, laporan kehadiran, senarai ahli & guru penasihat, laporan SEGAK, cetak senarai murid */
"use strict";

/* ====================== OPR PERTANDINGAN LUAR ====================== */
const pautanPPD = () => (KK.T.sekolah && KK.T.sekolah.pautanPPD) || "";
const oprLuar = () => (KK.D.program || []).filter((p) => p.kategori === "pertandingan");
PG.oprluar = (el) => {
  if (KK.q.id || KK.q.baru) return borangOprLuar(el, KK.q.id ? oprLuar().find((x) => x.id === KK.q.id) : null);
  const L = oprLuar().sort((a, b) => String(b.mula).localeCompare(String(a.mula)));
  const ppd = pautanPPD();
  const rows = L.map((o) => Object.assign([E(o.tajuk) + `<br><small class="kk-dim">${E(o.penganjur || "")}</small>`, tarikhP(o.mula), E(o.peringkat || ""), E((KK.unitMap.get(o.unit) || {}).nama || ""), (o.peserta || []).length,
    (o.peserta || []).some((x) => x.kedudukan && x.kedudukan !== "Penyertaan") ? pill((o.peserta || []).filter((x) => x.kedudukan && x.kedudukan !== "Penyertaan").length + " menang", "kuning") : "–",
    o.status === "hantar" ? pill("Dihantar" + (o.ppd ? " · PPD" : ""), "hijau") : pill("Draf", "kuning")], { _a: "bukaOprLuar", _id: o.id }));
  el.innerHTML = hdr("AKTIVITI", "OPR pertandingan luar " + KK.tahun, "Laporan satu muka surat (One Page Report) bagi setiap pertandingan atau program luar sekolah. Peserta dan keputusan terus direkod ke Pencapaian dan dikira dalam PAJSK.",
    (ppd ? `<a class="kk-btn" href="${E(ppd)}" target="_blank" rel="noopener">Buka pautan PPD ↗</a>` : (isPny() ? `<a class="kk-btn" href="#/tetapan">Tetapkan pautan PPD</a>` : "")) + ((isPny() || unitSaya().length) ? `<a class="kk-btn pri" href="#/oprluar?baru=1">OPR baharu</a>` : "")) +
    kpis([["Pertandingan", L.length, "#22D3EE"], ["Peserta", L.reduce((a, o) => a + (o.peserta || []).length, 0), "#A78BFA"], ["Kemenangan", L.reduce((a, o) => a + (o.peserta || []).filter((x) => x.kedudukan && x.kedudukan !== "Penyertaan").length, 0), "#FCD34D"], ["Belum dihantar ke PPD", L.filter((o) => !o.ppd).length, "#FB7185"]]) +
    tcard("Senarai OPR", ["Pertandingan", "Tarikh", "Peringkat", "Unit", "Peserta", "Keputusan", "Status"], rows, { min: 860, c: [4], kosong: "Belum ada OPR pertandingan luar bagi sesi " + KK.tahun + "." });
};
A.bukaOprLuar = (el) => pergi("oprluar", { id: el.dataset.id });
function borangOprLuar(el, o) {
  const us = (isPny() ? KK.D.unit : unitSaya()).slice().sort(susunUnit);
  if (!us.length) return (el.innerHTML = `<a class="kk-back" href="#/oprluar">← Senarai OPR</a><div class="kk-empty">Hanya guru penasihat atau penyelaras boleh mengisi OPR.</div>`);
  o = o || { mula: hariIni(), peringkat: "Zon/Daerah", pelibatan: "Pelibatan I", unit: us[0].id, peserta: [], pengiring: [KK.user.email.toLowerCase()], gambar: [] };
  const bol = isPny() || bolehUnit(KK.unitMap.get(o.unit)), ro = bol ? "" : "disabled";
  KK._peserta = JSON.parse(JSON.stringify(o.peserta || []));
  const ppd = pautanPPD();
  el.innerHTML = `<a class="kk-back" href="#/oprluar">← Senarai OPR</a>` + hdr("OPR PERTANDINGAN LUAR", o.tajuk || "OPR baharu", o.status === "hantar" ? "Laporan sudah dihantar. Anda masih boleh membetulkannya." : "",
    o.id ? btn("Cetak OPR", "cetakOprLuar") : "") +
    `<form id="kk-ol" class="kk-grid-side2">
      <section class="kk-card"><div class="kk-card-h"><h2>Butiran pertandingan</h2></div>
        ${fld("Nama pertandingan / program", inp("tajuk", o.tajuk, "required " + ro))}
        <div class="kk-row">${fld("Tarikh mula", inp("mula", o.mula, 'type="date" required ' + ro))}${fld("Tarikh tamat", inp("tamat", o.tamat || "", 'type="date" ' + ro))}</div>
        <div class="kk-row">${fld("Tempat", inp("tempat", o.tempat, ro))}${fld("Penganjur", inp("penganjur", o.penganjur, 'placeholder="cth. PPD Melaka Tengah" ' + ro))}</div>
        <div class="kk-row">${fld("Peringkat", selek("peringkat", KC.PERINGKAT.filter((x) => x !== "Sekolah"), o.peringkat, undefined, ro))}${fld("Jenis pelibatan", selek("pelibatan", KC.REF.PELIBATAN_JENIS, o.pelibatan, undefined, ro))}</div>
        ${fld("Unit / komponen", selek("unit", us.map((u) => [u.id, JN[u.jenis].split(" ")[0] + " · " + u.nama]), o.unit, undefined, ro))}
        ${fld("Guru pengiring (emel, pisahkan dengan koma)", `<textarea name="pengiring" rows="2" ${ro}>${E((o.pengiring || []).join(", "))}</textarea>`)}
        ${bol ? fld("Tambah guru pengiring", `<select data-i="tambahPengiring"><option value="">Pilih staf…</option>${KK.staff.map((s) => `<option value="${E(s.emel)}">${E(s.nama)}</option>`).join("")}</select>`) : ""}
        ${fld("Objektif / aktiviti", `<textarea name="aktiviti" rows="2" ${ro}>${E(o.aktiviti || "")}</textarea>`)}
        ${fld("Rumusan / refleksi", `<textarea name="rumusan" rows="3" ${ro}>${E(o.rumusan || "")}</textarea>`)}
        ${fld("Pautan gambar (pilihan)", inp("gambar", (o.gambar || []).join(" "), 'placeholder="Muat naik di bawah atau tampal pautan" ' + ro))}
        ${bol ? `<label class="kk-btn kk-file">Muat naik gambar<input type="file" accept="image/*" data-i="gambarOl" hidden></label>` : ""}
      </section>
      <div class="kk-col">
        <section class="kk-card"><div class="kk-card-h"><h2>Peserta & keputusan</h2></div>
          ${bol ? fld("Tambah peserta", cariMuridHtml("peserta", "oprluar")) : ""}<div id="kk-ol-p"></div></section>
        <section class="kk-card"><div class="kk-card-h"><h2>Hantar ke PPD</h2></div>
          <p class="kk-dim">${ppd ? `Selepas OPR dicetak atau disimpan sebagai PDF, hantar melalui pautan PPD: <a href="${E(ppd)}" target="_blank" rel="noopener">${E(ppd)}</a>` : "Pautan PPD belum ditetapkan oleh penyelaras (Tetapan & import → Sekolah & sesi)."}</p>
          ${fld("Pautan PPD untuk OPR ini (pilihan)", inp("pautanPPD", o.pautanPPD || "", 'placeholder="https://… (pautan borang / folder PPD yang dihantar)" ' + ro))}
          <div class="kk-chk"><label><input type="checkbox" name="ppd" ${o.ppd ? "checked" : ""} ${ro}> Sudah dihantar ke PPD</label></div>
          ${ppd ? `<a class="kk-btn" href="${E(ppd)}" target="_blank" rel="noopener">Buka pautan PPD ↗</a>` : ""}</section>
        ${bol ? `<div class="kk-aksi"><button type="submit" class="kk-btn" data-status="draf">Simpan draf</button><button type="submit" class="kk-btn pri" data-status="hantar">Simpan & hantar</button>${o.id ? `<button type="button" class="kk-btn bahaya" data-a="buangOprLuar" data-id="${E(o.id)}">Buang</button>` : ""}</div>` : ""}
      </div>
    </form>`;
  KK._tapisCari = KK._tapisCari || {}; KK._lepasCari = KK._lepasCari || {};
  KK._tapisCari.oprluar = (m) => !KK._peserta.some((x) => x.murid === m.k);
  KK._lepasCari.oprluar = (m, box) => { KK._peserta.push({ murid: m.k, kedudukan: "Penyertaan", acara: "" }); box.querySelector("input[type=search]").value = ""; lukisPeserta(bol); };
  lukisPeserta(bol);
  const f = $("#kk-ol");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), st = (e.submitter && e.submitter.dataset.status) || "draf";
    if (!d.tajuk || !d.mula) return toast("Isi nama pertandingan dan tarikh.");
    const pen = String(d.pengiring || "").split(/[\s,;]+/).map((x) => x.toLowerCase().trim()).filter(Boolean);
    const rek = Object.assign({}, o.id ? o : { id: uid(), tahun: KK.tahun, kategori: "pertandingan" }, {
      tajuk: d.tajuk, mula: d.mula, tamat: d.tamat || "", tempat: d.tempat || "", penganjur: d.penganjur || "", peringkat: d.peringkat, pelibatan: d.pelibatan, unit: d.unit,
      pengiring: pen, aktiviti: d.aktiviti || "", rumusan: d.rumusan || "", gambar: String(d.gambar || "").split(/\s+/).filter((x) => /^https:\/\//.test(x)).slice(0, 4),
      pautanPPD: /^https:\/\//.test(d.pautanPPD || "") ? d.pautanPPD : "", ppd: !!d.ppd, peserta: KK._peserta, status: st, awam: false
    });
    const u = KK.unitMap.get(d.unit);
    const pc = KK._peserta.map((x) => ({ id: "opr|" + rek.id + "|" + x.murid, tahun: KK.tahun, murid: x.murid, unit: d.unit, jenis: u.jenis, nama: d.tajuk + (x.acara ? " (" + x.acara + ")" : ""), peringkat: d.peringkat, tarikh: d.mula, pelibatan: d.pelibatan, kedudukan: x.kedudukan || "Penyertaan", sijil: x.sijil || "", opr: rek.id }));
    const lama = KK.D.pencapaian.filter((p) => p.opr === rek.id && !KK._peserta.some((x) => x.murid === p.murid)).map((p) => p.id);
    $$("button[type=submit]", f).forEach((b) => { b.disabled = true; });
    try {
      await simpan("program", [rek], false);
      if (pc.length) await simpan("pencapaian", pc, false);
      if (lama.length) await buang("pencapaian", lama, "");
      toast(st === "hantar" ? "OPR disimpan dan dihantar." : "Draf OPR disimpan.");
      pergi("oprluar", { id: rek.id });
    } catch (err) { toast(err.message, 5000); $$("button[type=submit]", f).forEach((b) => { b.disabled = false; }); }
  };
}
function lukisPeserta(bol) {
  const box = $("#kk-ol-p"); if (!box) return;
  box.innerHTML = KK._peserta.length ? KK._peserta.map((x, i) => { const m = KK.muridMap.get(x.murid) || { nama: x.murid, kelas: "" };
    return `<div class="kk-hrow"><div class="kk-two"><b>${E(m.nama)}</b><small>${E(m.kelas)}</small></div>
      ${bol ? `<input class="kk-in lebar" data-i="pesertaAcara" data-n="${i}" value="${E(x.acara || "")}" placeholder="Acara (pilihan)" aria-label="Acara ${E(m.nama)}">
      <select data-i="pesertaKed" data-n="${i}" aria-label="Keputusan ${E(m.nama)}">${opt(KC.KEDUDUKAN, x.kedudukan || "Penyertaan")}</select>
      <button type="button" class="kk-link bahaya" data-a="buangPesertaOl" data-n="${i}" aria-label="Buang">✕</button>` : `<span>${E(x.kedudukan || "Penyertaan")}</span>`}</div>`; }).join("")
    : `<p class="kk-dim">Belum ada peserta. Cari nama murid di atas.</p>`;
}
ONCHANGE.pesertaKed = (el) => { KK._peserta[+el.dataset.n].kedudukan = el.value; };
ONCHANGE.pesertaAcara = (el) => { KK._peserta[+el.dataset.n].acara = el.value; };
A.buangPesertaOl = (el) => { KK._peserta.splice(+el.dataset.n, 1); lukisPeserta(true); };
ONCHANGE.tambahPengiring = (el) => { if (!el.value) return; const t = el.closest("form").pengiring; const l = t.value.split(/[\s,;]+/).filter(Boolean); if (!l.includes(el.value)) l.push(el.value); t.value = l.join(", "); el.value = ""; };
ONCHANGE.gambarOl = async (el) => {
  const f = el.closest("form");
  try { const url = await muatNaikFail(el.files[0], f.unit.value, "opr"); if (url) f.gambar.value = (f.gambar.value + " " + url).trim(); } catch (e) { toast(e.message, 5000); }
  el.value = "";
};
A.buangOprLuar = (el) => sahkan("Buang OPR ini? Rekod pencapaian peserta daripada OPR ini juga dibuang.", async () => {
  const id = el.dataset.id, pc = KK.D.pencapaian.filter((p) => p.opr === id).map((p) => p.id);
  if (pc.length) await buang("pencapaian", pc, "");
  await buang("program", [id], "OPR dibuang."); pergi("oprluar");
}, "Buang");
function oprLuarHtml(o) {
  const u = KK.unitMap.get(o.unit) || {};
  const pes = (o.peserta || []).map((x, i) => { const m = KK.muridMap.get(x.murid) || { nama: x.murid, kelas: "" }; return `<tr><td class="c">${i + 1}</td><td>${E(m.nama)}</td><td>${E(m.kelas)}</td><td>${E(x.acara || "")}</td><td>${E(x.kedudukan || "Penyertaan")}</td></tr>`; }).join("");
  return `<div class="hal">${kop()}<h1>LAPORAN SATU MUKA SURAT (OPR)</h1><h2>PERTANDINGAN / PROGRAM LUAR · SESI ${KK.tahun}</h2>
    <table>${[["Program", o.tajuk], ["Tarikh", tarikhP(o.mula) + (o.tamat && o.tamat !== o.mula ? " – " + tarikhP(o.tamat) : "")], ["Tempat", o.tempat || "–"], ["Penganjur", o.penganjur || "–"], ["Peringkat", o.peringkat], ["Unit", (JN[u.jenis] || "") + " · " + (u.nama || "")], ["Guru pengiring", (o.pengiring || []).map(namaStaf).join(", ") || "–"], ["Bilangan peserta", (o.peserta || []).length]].map((x) => `<tr><th style="width:140px">${E(x[0])}</th><td>${E(x[1])}</td></tr>`).join("")}</table>
    ${o.aktiviti ? `<b>Objektif / aktiviti</b><p>${E(o.aktiviti)}</p>` : ""}
    <b>Peserta & keputusan</b><table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas</th><th>Acara</th><th>Keputusan</th></tr></thead><tbody>${pes || `<tr><td colspan="5">–</td></tr>`}</tbody></table>
    <b>Rumusan / refleksi</b><p>${E(o.rumusan || "–")}</p>
    ${(o.gambar || []).length ? `<div class="gbr">${o.gambar.slice(0, 4).map((g) => `<img src="${E(g)}" alt="">`).join("")}</div>` : ""}
    <div class="tt"><div>……………………………<br>Disediakan oleh (guru pengiring)</div><div>……………………………<br>Penyelaras kokurikulum</div></div></div>`;
}
A.cetakOprLuar = () => { const o = oprLuar().find((x) => x.id === KK.q.id); if (o) cetakHtml("OPR " + o.tajuk, oprLuarHtml(o)); };

/* ====================== LAPORAN KEHADIRAN (GURU & MURID) ====================== */
PG.kehadiran = (el) => {
  const u = unitAktif(true);
  if (!u) return (el.innerHTML = hdr("LAPORAN", "Kehadiran perjumpaan") + `<div class="kk-empty">Tiada unit.</div>`);
  const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+a.kali || 0) - (+b.kali || 0));
  const ahli = ahliUnit(u.id), guru = Array.from(new Set((u.penasihat || []).concat(...pj.map((p) => Object.keys(p.hadirGuru || {})))));
  const sel = (v) => (v === "H" ? `<span class="kk-hd h-H">H</span>` : v === "K" ? `<span class="kk-hd h-K">K</span>` : v === "T" ? `<span class="kk-hd h-T">T</span>` : `<span class="kk-dim">·</span>`);
  const head = ["Nama"].concat(pj.map((p) => "K" + p.kali)).concat(["Hadir", "%"]);
  const baris = (nama, sub, nilai) => { const h = nilai.filter((x) => x === "H").length, n = nilai.filter(Boolean).length; return [`<div class="kk-two"><b>${E(nama)}</b><small>${E(sub)}</small></div>`].concat(nilai.map(sel)).concat([`<b>${h}</b>/${n}`, n ? pct(h, n) + "%" : "–"]); };
  const rowsG = guru.map((e) => baris(namaStaf(e), "Guru penasihat", pj.map((p) => (p.hadirGuru || {})[e] || "")));
  const rowsM = ahli.map((a) => baris(a.m.nama, a.m.kelas, pj.map((p) => (p.hadir || {})[a.murid] || "")));
  const c = pj.map((_, i) => i + 1).concat([pj.length + 1, pj.length + 2]);
  el.innerHTML = hdr("LAPORAN", "Kehadiran guru & murid", "Kehadiran setiap kali perjumpaan kokurikulum. H = hadir, T = tidak hadir, K = berkebenaran / urusan rasmi.", btn("Eksport Excel", "eksportKehadiran") + btnP("Cetak", "cetakKehadiran")) +
    `<div class="kk-tapis"><label class="kk-fld"><span>Unit</span>${pilihUnitSel(u.id, true)}</label></div>` +
    (pj.length ? `<div class="kk-tarikh-k">${pj.map((p) => `<span><b>K${E(p.kali)}</b> ${E(hariP(p.tarikh))}, ${E(tarikhP(p.tarikh))}</span>`).join("")}</div>` : "") +
    tcard("Guru penasihat", head, rowsG, { min: 360 + pj.length * 44, c, kosong: "Tiada guru penasihat." }) +
    tcard("Murid (" + ahli.length + ")", head, rowsM, { min: 360 + pj.length * 44, c, kosong: "Tiada ahli." }, "", pj.length ? "" : "Belum ada perjumpaan direkodkan.");
};
function dataKehadiran(u) {
  const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+a.kali || 0) - (+b.kali || 0));
  const guru = Array.from(new Set((u.penasihat || []).concat(...pj.map((p) => Object.keys(p.hadirGuru || {})))));
  return { pj, guru, ahli: ahliUnit(u.id) };
}
A.eksportKehadiran = async () => {
  const u = unitAktif(true), K = dataKehadiran(u);
  const head = ["Nama", "Kelas / peranan"].concat(K.pj.map((p) => "Kali " + p.kali + " (" + p.tarikh + ")")).concat(["Jumlah hadir"]);
  const row = (n, s, v) => [n, s].concat(v).concat([v.filter((x) => x === "H").length]);
  const rows = [head].concat(K.guru.map((e) => row(namaStaf(e), "Guru penasihat", K.pj.map((p) => (p.hadirGuru || {})[e] || "")))).concat(K.ahli.map((a) => row(a.m.nama, a.m.kelas, K.pj.map((p) => (p.hadir || {})[a.murid] || ""))));
  await eksportExcel("Kehadiran " + u.nama + " " + KK.tahun, "Kehadiran", rows);
};
A.cetakKehadiran = () => {
  const u = unitAktif(true), K = dataKehadiran(u);
  const th = K.pj.map((p) => `<th class="c">${E(p.kali)}<br><span class="kecil">${E(String(p.tarikh).slice(5))}</span></th>`).join("");
  const tr = (n, s, v, i) => `<tr><td class="c">${i}</td><td>${E(n)}</td><td>${E(s)}</td>${v.map((x) => `<td class="c">${E(x || "")}</td>`).join("")}<td class="c">${v.filter((x) => x === "H").length}</td></tr>`;
  cetakHtml("Kehadiran " + u.nama, `<div class="hal">${kop()}<h1>REKOD KEHADIRAN KOKURIKULUM ${KK.tahun}</h1><h2>${E((JN[u.jenis] || "").toUpperCase())} · ${E(u.nama.toUpperCase())}</h2>
    <table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas / peranan</th>${th}<th class="c">Hadir</th></tr></thead><tbody>
    ${K.guru.map((e, i) => tr(namaStaf(e), "Guru penasihat", K.pj.map((p) => (p.hadirGuru || {})[e] || ""), i + 1)).join("")}
    ${K.ahli.map((a, i) => tr(a.m.nama, a.m.kelas, K.pj.map((p) => (p.hadir || {})[a.murid] || ""), i + 1)).join("")}</tbody></table>
    <p class="kecil">H = hadir, T = tidak hadir, K = berkebenaran / urusan rasmi. Perjumpaan setiap hari Rabu, ${E((KK.T.sekolah && KK.T.sekolah.masaKoku) || "2.30 – 5.30 ptg")}.</p></div>`);
};

/* ====================== SENARAI AHLI & GURU PENASIHAT ====================== */
function senaraiAhliHtml(u) {
  const ahli = ahliUnit(u.id);
  return `<div class="hal">${kop()}<h1>SENARAI AHLI ${E((JN[u.jenis] || "").toUpperCase())} ${KK.tahun}</h1><h2>${E(u.nama.toUpperCase())}</h2>
    <p>Guru penasihat: ${E((u.penasihat || []).map(namaStaf).join(", ") || "–")}</p>
    <table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas</th><th>Jantina</th><th>Jawatan</th></tr></thead><tbody>${ahli.map((a, i) => `<tr><td class="c">${i + 1}</td><td>${E(a.m.nama)}</td><td>${E(a.m.kelas)}</td><td class="c">${E(a.m.j || "")}</td><td>${E(a.jawatan || "Ahli Biasa")}</td></tr>`).join("") || `<tr><td colspan="5">Tiada ahli.</td></tr>`}</tbody></table>
    <p class="kecil">Jumlah ahli: ${ahli.length} (L ${ahli.filter((a) => a.m.j === "L").length}, P ${ahli.filter((a) => a.m.j === "P").length})</p></div>`;
}
A.cetakAhliUnit = () => { const u = KK.unitMap.get(KK.q.id); if (u) cetakHtml("Senarai ahli " + u.nama, senaraiAhliHtml(u)); };
A.eksportAhliUnit = async () => { const u = KK.unitMap.get(KK.q.id); if (!u) return;
  await eksportExcel("Senarai ahli " + u.nama + " " + KK.tahun, u.nama, [["Bil", "Nama", "No. KP", "Kelas", "Jantina", "Jawatan"]].concat(ahliUnit(u.id).map((a, i) => [i + 1, a.m.nama, a.m.kp, a.m.kelas, a.m.j, a.jawatan || "Ahli Biasa"]))); };
A.cetakSemuaUnit = () => { const j = KK.q.jenis || ""; const L = KK.D.unit.filter((u) => !j || u.jenis === j).sort(susunUnit); if (L.length) cetakHtml("Senarai ahli semua unit", L.map(senaraiAhliHtml).join("")); };
A.eksportSemuaUnit = async () => {
  await sediaXlsx(); const wb = XLSX.utils.book_new(), nama = {};
  KK.D.unit.slice().sort(susunUnit).forEach((u) => { let n = u.nama.replace(/[\\/?*\[\]:]/g, "").slice(0, 28) || "Unit"; while (nama[n]) n = n.slice(0, 26) + "_" + Object.keys(nama).length; nama[n] = 1;
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[JN[u.jenis] + " · " + u.nama], ["Guru penasihat: " + (u.penasihat || []).map(namaStaf).join(", ")], [], ["Bil", "Nama", "No. KP", "Kelas", "Jantina", "Jawatan"]].concat(ahliUnit(u.id).map((a, i) => [i + 1, a.m.nama, a.m.kp, a.m.kelas, a.m.j, a.jawatan || "Ahli Biasa"]))), n); });
  XLSX.writeFile(wb, "Senarai-ahli-koku-" + KK.tahun + ".xlsx");
};
PG.penasihat = (el) => {
  const L = KK.D.unit.slice().sort(susunUnit);
  const rows = []; L.forEach((u) => { const p = (u.penasihat || []).slice().sort((a, b) => (b === u.ketua) - (a === u.ketua)), x = u.penasihatNama || []; if (!p.length && !x.length) rows.push([jenisPill(u.jenis), E(u.nama), pill("Belum ditetapkan", "merah"), "", ahliUnit(u.id).length]); else p.map((e) => [E(namaStaf(e)) + (e === u.ketua ? " " + pill("Ketua", "kuning") : ""), E(e)]).concat(x.map((n) => [E(n), pill("Tiada dalam senarai staf", "merah")])).forEach((g, i) => rows.push([i ? "" : jenisPill(u.jenis), i ? "" : `<a href="#/unit?id=${E(u.id)}">${E(u.nama)}</a>${u.tempat ? `<br><small class="kk-dim">${E(u.tempat)}</small>` : ""}`, g[0], g[1], i ? "" : ahliUnit(u.id).length])); });
  const guru = new Set(L.flatMap((u) => u.penasihat || []));
  const ed = isPny();
  if (ed) { let i = -1; L.forEach((u) => { const n = Math.max(1, (u.penasihat || []).length + (u.penasihatNama || []).length); i += 1; rows[i].push(`<button type="button" class="kk-btn kecil" data-a="suntingPenasihat" data-id="${E(u.id)}">Sunting</button>`); for (let k = 1; k < n; k++) rows[++i].push(""); }); }
  el.innerHTML = hdr("UTAMA", "Guru penasihat " + KK.tahun, ed ? "Tekan Sunting untuk memilih guru penasihat dan ketua setiap unit daripada senarai staf." : "Senarai guru penasihat setiap unit.", btn("Eksport Excel", "eksportPenasihat") + btnP("Cetak", "cetakPenasihat")) +
    kpis([["Guru penasihat", guru.size, "#22D3EE"], ["Unit", L.length, "#A78BFA"], ["Unit tanpa penasihat", L.filter((u) => !(u.penasihat || []).length).length, "#FB7185"]]) +
    tcard(null, ["Jenis", "Unit", "Guru penasihat", "Emel", "Ahli"].concat(ed ? [""] : []), rows, { min: 720, c: [4], kosong: "Belum ada unit." });
};
A.suntingPenasihat = (el) => {
  if (!isPny()) return;
  const u = KK.D.unit.find((x) => x.id === el.dataset.id); if (!u) return;
  const x = u.penasihatNama || [];
  modal("Guru penasihat · " + u.nama, `${fld("Guru penasihat", pilihGuru("penasihat", u.penasihat, { ketua: "ketua" }))}
    ${fld("Ketua guru penasihat", `<select name="ketua"><option value="">–</option>${(u.penasihat || []).map((e) => `<option value="${E(e)}"${e === u.ketua ? " selected" : ""}>${E(namaStaf(e))}</option>`).join("")}</select>`)}
    ${x.length ? `<div class="kk-chk"><p class="kk-dim kk-kecil" style="width:100%">Nama daripada fail import yang tiada dalam senarai staf (tanda untuk kekalkan):</p>${x.map((n, i) => `<label><input type="checkbox" name="nx${i}" checked> ${E(n)}</label>`).join("")}</div>` : ""}`, async (f) => {
    const d = Object.fromEntries(new FormData(f)), pen = String(d.penasihat || "").split(",").filter(Boolean);
    const rek = Object.assign({}, u, { penasihat: pen, ketua: pen.includes(d.ketua) ? d.ketua : "", penasihatNama: x.filter((n, i) => d["nx" + i]) });
    delete rek.dikemaskini; delete rek.oleh;
    await simpan("unit", [rek], "Guru penasihat " + u.nama + " dikemas kini."); render();
  });
};
A.cetakPenasihat = () => { const L = KK.D.unit.slice().sort(susunUnit); let n = 0;
  cetakHtml("Guru penasihat", `<div class="hal">${kop()}<h1>SENARAI GURU PENASIHAT KOKURIKULUM ${KK.tahun}</h1><table><thead><tr><th>Bil</th><th>Jenis</th><th>Unit</th><th>Guru penasihat</th><th class="c">Ahli</th></tr></thead><tbody>${L.map((u) => `<tr><td class="c">${++n}</td><td>${E(JN[u.jenis])}</td><td>${E(u.nama)}</td><td>${E((u.penasihat || []).slice().sort((a, b) => (b === u.ketua) - (a === u.ketua)).map((e) => namaStaf(e) + (e === u.ketua ? " (Ketua)" : "")).concat(u.penasihatNama || []).join(", ") || "–")}</td><td class="c">${ahliUnit(u.id).length}</td></tr>`).join("")}</tbody></table></div>`); };
A.eksportPenasihat = async () => eksportExcel("Guru penasihat koku " + KK.tahun, "Penasihat", [["Jenis", "Unit", "Guru penasihat", "Emel", "Bil ahli"]].concat(KK.D.unit.slice().sort(susunUnit).flatMap((u) => ((u.penasihat || []).length ? u.penasihat : [""]).map((e) => [JN[u.jenis], u.nama, e ? namaStaf(e) : "", e, ahliUnit(u.id).length]))));

/* ====================== LAPORAN SEGAK ====================== */
function barisSegak(siri, kelas) {
  const norma = KK.T.segakNorma || KC.segakNormaLalai();
  return KK.murid.filter((m) => !kelas || m.kelas === kelas).map((m) => { const r = (KK.D.segak || []).find((s) => s.id === KK.tahun + "|" + siri + "|" + m.k); return { m, r: r || {}, n: KC.nilaiSegak(r || null, m.t, m.j, norma) }; });
}
A.cetakSegak = () => { const siri = KK.q.siri || "1", kelas = KK.q.kelas || kelasList()[0]; const L = barisSegak(siri, kelas);
  cetakHtml("SEGAK " + kelas, `<div class="hal">${kop()}<h1>KEPUTUSAN SEGAK ${KK.tahun} · SIRI ${E(siri)}</h1><h2>KELAS ${E(kelas)}</h2>
  <table><thead><tr><th>Bil</th><th>Nama</th><th class="c">J</th><th class="c">Tinggi</th><th class="c">Berat</th><th class="c">BMI</th><th>Status BMI</th>${KC.SEGAK_KOMPONEN.map((d) => `<th class="c">${E(d.label)}</th>`).join("")}<th class="c">Skor</th><th class="c">Gred</th></tr></thead><tbody>
  ${L.map((x, i) => `<tr><td class="c">${i + 1}</td><td>${E(x.m.nama)}</td><td class="c">${E(x.m.j || "")}</td><td class="c">${E(x.r.tinggi ?? "")}</td><td class="c">${E(x.r.berat ?? "")}</td><td class="c">${x.n.bmi === null ? "" : x.n.bmi.toFixed(1)}</td><td>${E(x.n.bmiKat)}</td>${KC.SEGAK_KOMPONEN.map((d) => `<td class="c">${E(x.r[d.k] ?? "")}</td>`).join("")}<td class="c">${x.n.jumlah ?? ""}</td><td class="c">${x.n.gred ? x.n.gred.k : ""}</td></tr>`).join("")}</tbody></table></div>`); };
A.eksportSegak = async () => { const siri = KK.q.siri || "1";
  await eksportExcel("SEGAK " + KK.tahun + " siri " + siri, "SEGAK", [["Nama", "No. KP", "Kelas", "Jantina", "Tinggi (cm)", "Berat (kg)", "BMI", "Status BMI"].concat(KC.SEGAK_KOMPONEN.map((d) => d.label + " (" + d.unit + ")")).concat(["Skor /25", "Gred"])]
    .concat(barisSegak(siri, "").map((x) => [x.m.nama, x.m.kp, x.m.kelas, x.m.j, x.r.tinggi ?? "", x.r.berat ?? "", x.n.bmi ?? "", x.n.bmiKat].concat(KC.SEGAK_KOMPONEN.map((d) => x.r[d.k] ?? "")).concat([x.n.jumlah ?? "", x.n.gred ? x.n.gred.k : ""])))); };
function ringkasanSegakHtml(siri) {
  const kel = kelasList().map((k) => { const L = barisSegak(siri, k), d = L.filter((x) => x.n.jumlah !== null), g = (c) => d.filter((x) => x.n.gred && x.n.gred.k === c).length;
    return [E(k), L.length, d.length, g("A"), g("B"), g("C"), g("D"), L.filter((x) => x.n.bmiKat === "Normal").length, L.filter((x) => x.n.bmiKat === "Obes").length]; });
  return tcard("Ringkasan SEGAK mengikut kelas (siri " + siri + ")", ["Kelas", "Murid", "Diuji", "A", "B", "C", "D", "BMI normal", "Obes"], kel, { min: 680, c: [1, 2, 3, 4, 5, 6, 7, 8] });
}

/* ====================== SENARAI MURID (cetak) ====================== */
function muridTapisan() {
  const q = KK.q; let L = Array.from(KK.kira.values());
  if (q.ting) L = L.filter((r) => String(r.murid.t) === q.ting);
  if (q.kelas) L = L.filter((r) => r.murid.kelas === q.kelas);
  if (q.status === "kurang") L = L.filter((r) => !r.lengkap);
  if (q.status === "lengkap") L = L.filter((r) => r.lengkap);
  if (q.status === "tl") L = L.filter((r) => r.tl);
  if (q.cari) { const c = q.cari.toUpperCase(), kc = kpOf(c); L = L.filter((r) => r.murid.nama.includes(c) || (kc.length >= 4 && r.murid.kp.includes(kc))); }
  return L;
}
A.cetakMurid = () => {
  const L = muridTapisan(), q = KK.q, tajuk = q.kelas ? "KELAS " + q.kelas : q.ting ? "TINGKATAN " + q.ting : "SEMUA MURID";
  const un = (r, j) => { const a = ahliMurid(r.murid.k, j); return a ? (KK.unitMap.get(a.unit) || {}).nama || "" : "–"; };
  cetakHtml("Senarai murid", `<div class="hal">${kop()}<h1>SENARAI MURID DAN UNIT KOKURIKULUM ${KK.tahun}</h1><h2>${E(tajuk)}</h2>
    <table><thead><tr><th>Bil</th><th>Nama</th><th>Kelas</th><th class="c">J</th><th>Kelab & Persatuan</th><th>Badan Beruniform</th><th>Sukan & Permainan</th></tr></thead><tbody>
    ${L.map((r, i) => `<tr><td class="c">${i + 1}</td><td>${E(r.murid.nama)}</td><td>${E(r.murid.kelas)}</td><td class="c">${E(r.murid.j || "")}</td><td>${E(un(r, "kelab"))}</td><td>${E(un(r, "beruniform"))}</td><td>${E(un(r, "sukan"))}</td></tr>`).join("")}</tbody></table><p class="kecil">Jumlah: ${L.length} murid.</p></div>`);
};
