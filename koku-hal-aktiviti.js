/* koku-hal-aktiviti.js — Perjumpaan & kehadiran, Program & kalendar, Pencapaian, Jawatan & pelibatan */
"use strict";

/* ====================== PERJUMPAAN & KEHADIRAN ====================== */
const STATUS_H = { H: ["Hadir", "hijau"], T: ["Tidak hadir", "merah"], K: ["Berkebenaran", "kuning"] };
const STATUS_G = { H: ["Hadir", "hijau"], T: ["Tidak hadir", "merah"], K: ["Urusan rasmi", "kuning"] };
PG.perjumpaan = (el) => {
  const u = unitAktif(isPny());
  if (!u) return (el.innerHTML = hdr("AKTIVITI", "Perjumpaan & kehadiran") + `<div class="kk-empty">${isPny() ? "Belum ada unit." : "Anda belum ditetapkan sebagai guru penasihat mana-mana unit."}</div>`);
  if (KK.q.baru || KK.q.id) return borangPerjumpaan(el, u, KK.q.id ? KK.D.perjumpaan.find((p) => p.id === KK.q.id) : null);
  const pj = KK.D.perjumpaan.filter((p) => p.unit === u.id).sort((a, b) => (+b.kali || 0) - (+a.kali || 0) || String(b.tarikh).localeCompare(String(a.tarikh)));
  const n = ahliUnit(u.id).length, bol = bolehUnit(u);
  const rows = pj.map((p) => { const h = Object.values(p.hadir || {}).filter((x) => x === "H").length, t = Object.keys(p.hadir || {}).length;
    const g = Object.values(p.hadirGuru || {}), gh = g.filter((x) => x === "H").length;
    return Object.assign([`<b>${E(p.kali || "–")}</b>`, hariP(p.tarikh) + ", " + tarikhP(p.tarikh), E(p.aktiviti || ""), `${h} / ${t} <small class="kk-dim">(${pct(h, t)}%)</small>`, g.length ? gh + " / " + g.length : "–", p.status === "hantar" ? pill("Dihantar", "hijau") : pill("Draf", "kuning")], { _a: "bukaPerjumpaan", _id: p.id }); });
  el.innerHTML = hdr("AKTIVITI", "Perjumpaan & kehadiran", "Laporan perjumpaan mingguan (OPR) dan kehadiran ahli. Bilangan perjumpaan yang dihadiri terus dikira ke markah Kehadiran PAJSK (maksimum 12 kali = 40 markah).",
    `<a class="kk-btn" href="#/opr?unit=${E(u.id)}">Cetak OPR</a>` + (bol ? `<a class="kk-btn pri" href="#/perjumpaan?unit=${E(u.id)}&baru=1">Perjumpaan baharu</a>` : "")) +
    `<div class="kk-tapis"><label class="kk-fld"><span>Unit</span>${pilihUnitSel(u.id, isPny())}</label></div>` +
    kpis([["Ahli", n, JW[u.jenis]], ["Perjumpaan", pj.length, "#22D3EE"], ["Dihantar", pj.filter((p) => p.status === "hantar").length, "#34D399"], ["Purata kehadiran", (() => { const a = pj.reduce((s, p) => s + Object.values(p.hadir || {}).filter((x) => x === "H").length, 0), b = pj.reduce((s, p) => s + Object.keys(p.hadir || {}).length, 0); return b ? pct(a, b) + "%" : "–"; })(), "#A78BFA"]]) +
    tcard(u.nama, ["Kali", "Tarikh", "Aktiviti", "Murid hadir", "Guru hadir", "Status"], rows, { min: 620, kosong: "Belum ada perjumpaan direkodkan." });
};
A.bukaPerjumpaan = (el) => pergi("perjumpaan", { unit: KK.q.unit || (KK.D.perjumpaan.find((p) => p.id === el.dataset.id) || {}).unit, id: el.dataset.id });
function borangPerjumpaan(el, u, p) {
  const bol = bolehUnit(u), ahli = ahliUnit(u.id);
  const kali = p ? p.kali : (Math.max(0, ...KK.D.perjumpaan.filter((x) => x.unit === u.id).map((x) => +x.kali || 0)) + 1);
  const hadir = Object.assign({}, p ? p.hadir : {});
  if (!p) ahli.forEach((a) => { hadir[a.murid] = "H"; });
  KK._hadir = hadir;
  const ro = !bol ? "disabled" : "";
  const guru = (u.penasihat || []).slice();
  const hadirGuru = Object.assign({}, p ? p.hadirGuru || {} : {});
  guru.forEach((e) => { if (!hadirGuru[e]) hadirGuru[e] = p && p.hadirGuru ? "T" : "H"; });
  KK._hadirGuru = hadirGuru;
  const barisGuru = guru.map((e) => `<div class="kk-hrow"><div class="kk-two"><b>${E(namaStaf(e))}</b><small>Guru penasihat</small></div>
    <button type="button" class="kk-hbtn h-${hadirGuru[e]}" data-a="kitarHadirGuru" data-e="${E(e)}" ${ro}>${E(STATUS_G[hadirGuru[e]][0])}</button></div>`).join("");
  const baris = ahli.map((a) => `<div class="kk-hrow"><div class="kk-two"><b>${E(a.m.nama)}</b><small>${E(a.m.kelas)}${a.jawatan && a.jawatan !== "Ahli Biasa" ? " · " + E(a.jawatan) : ""}</small></div>
    <button type="button" class="kk-hbtn h-${hadir[a.murid] || "T"}" data-a="kitarHadir" data-k="${E(a.murid)}" ${ro}>${E(STATUS_H[hadir[a.murid] || "T"][0])}</button></div>`).join("");
  el.innerHTML = `<a class="kk-back" href="#/perjumpaan?unit=${E(u.id)}">← Senarai perjumpaan</a>` +
    hdr(JN[u.jenis].toUpperCase() + " · " + u.nama, "Perjumpaan kali ke-" + kali, p && p.status === "hantar" ? "Laporan ini sudah dihantar" + (p.oleh ? " oleh " + E(p.oleh) : "") + ". Anda masih boleh membetulkannya." : "") +
    `<form id="kk-pj" class="kk-grid-side2">
      <section class="kk-card"><div class="kk-card-h"><h2>Butiran perjumpaan</h2></div>
        <div class="kk-row">${fld("Kali ke", inp("kali", kali, 'type="number" min="1" required ' + ro))}${fld("Tarikh", inp("tarikh", p ? p.tarikh : hariIni(), 'type="date" required ' + ro))}</div>
        <div class="kk-row">${fld("Masa", inp("masa", p ? p.masa : (KK.T.sekolah && KK.T.sekolah.masaKoku) || "2.30 – 5.30 ptg", ro))}${fld("Tempat", inp("tempat", p ? p.tempat : "", ro))}</div>
        ${fld("Aktiviti", inp("aktiviti", p ? p.aktiviti : "", 'required placeholder="cth. Latihan pidato" ' + ro))}
        ${fld("Rumusan / refleksi", `<textarea name="rumusan" rows="4" ${ro}>${E(p ? p.rumusan : "")}</textarea>`)}
        ${fld("Pautan gambar (pilihan)", inp("gambar", p ? (p.gambar || []).join(" ") : "", 'placeholder="Muat naik di bawah atau tampal pautan" ' + ro))}
        ${bol ? `<label class="kk-btn kk-file">Muat naik gambar<input type="file" accept="image/*" data-i="gambarPj" hidden></label>` : ""}
        ${bol ? `<div class="kk-aksi kk-aksi-b"><button type="submit" class="kk-btn" data-status="draf">Simpan draf</button><button type="submit" class="kk-btn pri" data-status="hantar">Hantar laporan</button>${p ? `<button type="button" class="kk-btn bahaya" data-a="buangPj" data-id="${E(p.id)}">Buang</button>` : ""}</div>` : ""}
      </section>
      <section class="kk-card"><div class="kk-card-h"><h2>Kehadiran ahli (${ahli.length})</h2>${bol ? `<button type="button" class="kk-link" data-a="semuaHadir">Tanda semua hadir</button>` : ""}</div>
        <div class="kk-hring" id="kk-hring"></div>${baris || `<p class="kk-dim">Unit ini belum ada ahli. Tambah ahli di <a href="#/unit?id=${E(u.id)}">Unit & keahlian</a>.</p>`}</section>
      <section class="kk-card"><div class="kk-card-h"><h2>Kehadiran guru penasihat (${guru.length})</h2></div>${barisGuru || `<p class="kk-dim">Unit ini belum ada guru penasihat.</p>`}</section>
    </form>`;
  ringkasHadir();
  const f = $("#kk-pj");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const st = (e.submitter && e.submitter.dataset.status) || "draf", d = Object.fromEntries(new FormData(f));
    if (!d.tarikh || !d.aktiviti) return toast("Isi tarikh dan aktiviti.");
    const rek = Object.assign({}, p || { id: uid(), tahun: KK.tahun, unit: u.id }, {
      kali: +d.kali || kali, tarikh: d.tarikh, masa: d.masa, tempat: d.tempat, aktiviti: d.aktiviti, rumusan: d.rumusan,
      gambar: String(d.gambar || "").split(/\s+/).filter((x) => /^https:\/\//.test(x)).slice(0, 4), hadir: KK._hadir, hadirGuru: KK._hadirGuru, status: st
    });
    $$("button[type=submit]", f).forEach((b) => { b.disabled = true; });
    try { await simpan("perjumpaan", [rek], st === "hantar" ? "Laporan dihantar." : "Draf disimpan."); pergi("perjumpaan", { unit: u.id }); }
    catch (err) { toast(err.message, 5000); $$("button[type=submit]", f).forEach((b) => { b.disabled = false; }); }
  };
}
function ringkasHadir() {
  const v = Object.values(KK._hadir || {}), box = $("#kk-hring"); if (!box) return;
  box.innerHTML = ["H", "T", "K"].map((k) => `<div class="kk-hs h-${k}"><b>${v.filter((x) => x === k).length}</b><span>${STATUS_H[k][0]}</span></div>`).join("");
}
A.kitarHadir = (el) => {
  const k = el.dataset.k, s = { H: "T", T: "K", K: "H" }[KK._hadir[k] || "T"];
  KK._hadir[k] = s; el.className = "kk-hbtn h-" + s; el.textContent = STATUS_H[s][0]; ringkasHadir();
};
A.kitarHadirGuru = (el) => {
  const e = el.dataset.e, s = { H: "T", T: "K", K: "H" }[KK._hadirGuru[e] || "T"];
  KK._hadirGuru[e] = s; el.className = "kk-hbtn h-" + s; el.textContent = STATUS_G[s][0];
};
A.semuaHadir = () => { $$("[data-a=kitarHadir]").forEach((b) => { KK._hadir[b.dataset.k] = "H"; b.className = "kk-hbtn h-H"; b.textContent = "Hadir"; }); ringkasHadir(); };
A.buangPj = (el) => sahkan("Buang laporan perjumpaan ini? Kehadirannya tidak lagi dikira dalam PAJSK.", async () => { await buang("perjumpaan", [el.dataset.id], "Perjumpaan dibuang."); pergi("perjumpaan", { unit: KK.q.unit }); }, "Buang");
async function muatNaikFail(file, unitId, label) {
  if (!file) return null;
  if (file.size > 8 * 1024 * 1024) throw new Error("Saiz fail mesti kurang daripada 8 MB.");
  let blob = file;
  if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size > 900 * 1024) blob = await kecilkan(file, 1600);
  const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });
  toast("Memuat naik…", 8000);
  const j = await apiPost({ action: "muatNaik", unit: unitId, tahun: KK.tahun, nama: (label || "bukti") + "-" + file.name, data });
  toast("Fail dimuat naik.");
  return j.url;
}
function kecilkan(file, maks) {
  return new Promise((ok) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, maks / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob((b) => ok(b || file), "image/jpeg", 0.85); };
    img.onerror = () => ok(file); img.src = url;
  });
}
ONCHANGE.gambarPj = async (el) => {
  const f = el.closest("form"), u = KK.q.unit || (unitAktif(isPny()) || {}).id;
  try { const url = await muatNaikFail(el.files[0], u, "perjumpaan"); if (url) f.gambar.value = (f.gambar.value + " " + url).trim(); } catch (e) { toast(e.message, 5000); }
  el.value = "";
};

/* ====================== PROGRAM & KALENDAR ====================== */
PG.program = (el) => {
  const now = new Date(), y = +(KK.q.y || now.getFullYear()), mo = +(KK.q.m || now.getMonth());
  const pertama = new Date(y, mo, 1), hari = new Date(y, mo + 1, 0).getDate(), mula = (pertama.getDay() + 6) % 7;
  const iso = (d) => y + "-" + String(mo + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  const evOn = (d) => {
    const t = iso(d), out = [];
    KK.D.program.forEach((p) => { if (p.mula <= t && (p.tamat || p.mula) >= t) out.push([p.tajuk, p.unit ? { kelab: "pink", beruniform: "ungu", sukan: "hijau" }[(KK.unitMap.get(p.unit) || {}).jenis] || "cyan" : "cyan", p.id]); });
    KK.D.perjumpaan.forEach((p) => { if (p.tarikh === t) out.push(["Perjumpaan · " + ((KK.unitMap.get(p.unit) || {}).nama || ""), "kelabu", ""]); });
    return out;
  };
  let sel = ""; for (let i = 0; i < mula; i++) sel += `<div class="kk-kal-c kosong"></div>`;
  for (let d = 1; d <= hari; d++) { const ev = evOn(d); sel += `<div class="kk-kal-c${iso(d) === hariIni() ? " kini" : ""}"><span>${d}</span>${ev.slice(0, 3).map((e) => `<button type="button" class="kk-kal-e p-${e[1]}" ${e[2] ? `data-a="suntingProgram" data-id="${E(e[2])}"` : "disabled"} title="${E(e[0])}">${E(e[0])}</button>`).join("")}${ev.length > 3 ? `<small>+${ev.length - 3} lagi</small>` : ""}</div>`; }
  const pm = mo === 0 ? { y: y - 1, m: 11 } : { y, m: mo - 1 }, nm = mo === 11 ? { y: y + 1, m: 0 } : { y, m: mo + 1 };
  const akan = KK.D.program.filter((p) => (p.tamat || p.mula) >= hariIni()).sort((a, b) => String(a.mula).localeCompare(String(b.mula))).slice(0, 12)
    .map((p) => Object.assign([E(p.tajuk), tarikhP(p.mula) + (p.tamat && p.tamat !== p.mula ? " – " + tarikhP(p.tamat) : ""), p.unit ? E((KK.unitMap.get(p.unit) || {}).nama || "") : pill("Semua", "cyan"), p.awam ? pill("Awam", "hijau") : ""], { _a: "suntingProgram", _id: p.id }));
  el.innerHTML = hdr("AKTIVITI", "Program & kalendar", "Kem, pertandingan, hari sukan dan program kokurikulum, bersama tarikh perjumpaan setiap unit.", (isPny() || unitSaya().length) ? btnP("Program baharu", "programBaru") : "") +
    `<div class="kk-grid-main">
      ${card(BULAN_PENUH[mo] + " " + y, `<div class="kk-kal-h">${["ISN", "SEL", "RAB", "KHA", "JUM", "SAB", "AHD"].map((d) => `<span>${d}</span>`).join("")}</div><div class="kk-kal">${sel}</div>`,
        `<div class="kk-aksi"><a class="kk-btn" href="#/program?y=${pm.y}&m=${pm.m}" aria-label="Bulan sebelum">‹</a><a class="kk-btn" href="#/program" >Hari ini</a><a class="kk-btn" href="#/program?y=${nm.y}&m=${nm.m}" aria-label="Bulan berikut">›</a></div>`)}
      ${tcard("Akan datang", ["Program", "Tarikh", "Unit", ""], akan, { kosong: "Tiada program akan datang." })}
    </div>`;
};
function borangProgram(p) {
  p = p || {};
  const us = isPny() ? KK.D.unit.slice().sort(susunUnit) : unitSaya();
  return `${fld("Tajuk program", inp("tajuk", p.tajuk, "required"))}
    <div class="kk-row">${fld("Tarikh mula", inp("mula", p.mula || hariIni(), 'type="date" required'))}${fld("Tarikh tamat", inp("tamat", p.tamat || "", 'type="date"'))}</div>
    <div class="kk-row">${fld("Unit", selek("unit", us.map((u) => [u.id, u.nama]), p.unit || "", isPny() ? "Semua unit / sekolah" : undefined))}${fld("Tempat", inp("tempat", p.tempat))}</div>
    ${fld("Catatan", `<textarea name="catatan" rows="2">${E(p.catatan || "")}</textarea>`)}
    <div class="kk-chk"><label><input type="checkbox" name="awam" ${p.awam ? "checked" : ""}> Awam (boleh dipaparkan kepada ibu bapa)</label></div>`;
}
A.programBaru = () => modal("Program baharu", borangProgram(), async (f) => {
  const d = Object.fromEntries(new FormData(f)); if (!d.tajuk) throw new Error("Tajuk diperlukan.");
  await simpan("program", [{ id: uid(), tahun: KK.tahun, tajuk: d.tajuk, mula: d.mula, tamat: d.tamat || "", unit: d.unit || "", tempat: d.tempat || "", catatan: d.catatan || "", awam: !!d.awam }], "Program ditambah."); render();
});
A.suntingProgram = (el) => {
  const p = KK.D.program.find((x) => x.id === el.dataset.id); if (!p) return;
  if (p.kategori === "pertandingan") return pergi("oprluar", { id: p.id });
  const bol = isPny() || (p.unit && bolehUnit(KK.unitMap.get(p.unit)));
  if (!bol) return modal(p.tajuk, `<p class="kk-p">${tarikhP(p.mula)}${p.tamat ? " – " + tarikhP(p.tamat) : ""}<br>${E(p.tempat || "")}<br>${E(p.catatan || "")}</p>`);
  modal("Sunting program", borangProgram(p), async (f) => {
    const d = Object.fromEntries(new FormData(f));
    await simpan("program", [Object.assign({}, p, { tajuk: d.tajuk, mula: d.mula, tamat: d.tamat || "", unit: d.unit || "", tempat: d.tempat || "", catatan: d.catatan || "", awam: !!d.awam })]); render();
  }, { buang: async () => { await buang("program", [p.id]); render(); } });
};

/* ====================== PENCAPAIAN & PERTANDINGAN ====================== */
PG.pencapaian = (el) => {
  const q = KK.q;
  let L = KK.D.pencapaian.slice();
  if (q.unit) L = L.filter((p) => p.unit === q.unit);
  if (q.peringkat) L = L.filter((p) => p.peringkat === q.peringkat);
  L.sort((a, b) => String(b.tarikh || "").localeCompare(String(a.tarikh || "")));
  const rows = L.map((p) => { const m = KK.muridMap.get(p.murid) || { nama: p.murid, kelas: "" };
    return Object.assign([muridLbl(m), E(p.nama) + `<br><small class="kk-dim">${E((KK.unitMap.get(p.unit) || {}).nama || JN[p.jenis] || "")}</small>`, E(p.peringkat), p.kedudukan && p.kedudukan !== "Penyertaan" ? pill(p.kedudukan, p.kedudukan === "Johan" ? "kuning" : "kelabu") : pill(p.pelibatan || "Penyertaan", "cyan"),
      `${KC.markahPelibatan(p)} / ${KC.markahPencapaian(p)}`, p.sijil ? `<a href="${E(p.sijil)}" target="_blank" rel="noopener">Lihat</a>` : pill("Tiada", "merah")], { _a: "suntingPencapaian", _id: p.id }); });
  el.innerHTML = hdr("AKTIVITI", "Pencapaian & pertandingan", "Penyertaan dan kemenangan murid. Peringkat, jenis pelibatan dan kedudukan terus dikira ke markah <b>Pelibatan</b> dan <b>Pencapaian</b> PAJSK (nilai tertinggi diambil).",
    (isPny() || unitSaya().length) ? btnP("Rekod baharu", "pencapaianBaru") : "") +
    kpis([["Rekod tahun ini", L.length, "#22D3EE"], ["Kebangsaan / antarabangsa", L.filter((p) => /Kebangsaan|Antarabangsa/.test(p.peringkat)).length, "#FCD34D"], ["Negeri", L.filter((p) => /Negeri|Bahagian/.test(p.peringkat)).length, "#A78BFA"], ["Tanpa sijil", L.filter((p) => !p.sijil).length, "#FB7185", "muat naik di Sijil & bukti"]]) +
    `<form class="kk-tapis">${fld("Unit", selek("unit", KK.D.unit.slice().sort(susunUnit).map((u) => [u.id, u.nama]), q.unit, "Semua unit"))}${fld("Peringkat", selek("peringkat", KC.PERINGKAT, q.peringkat, "Semua"))}</form>` +
    tcard("Rekod pencapaian", ["Murid", "Pertandingan", "Peringkat", "Pencapaian", "Markah pelibatan / pencapaian", "Sijil"], rows, { min: 900, c: [4] });
};
function borangPencapaian(p) {
  p = p || { jenis: "kelab", peringkat: "Zon/Daerah", pelibatan: "Pelibatan I", kedudukan: "Penyertaan", tarikh: hariIni() };
  const m = p.murid ? KK.muridMap.get(p.murid) : null, R_ = KC.REF;
  const us = (isPny() ? KK.D.unit : unitSaya()).slice().sort(susunUnit);
  return `${p.murid ? `<input type="hidden" name="murid" value="${E(p.murid)}"><p class="kk-p"><b>${E(m ? m.nama : p.murid)}</b> · ${E(m ? m.kelas : "")}</p>` : fld("Murid", cariMuridHtml("murid", "pencapaian"))}
    ${fld("Unit / komponen", selek("unit", us.map((u) => [u.id, JN[u.jenis].split(" ")[0] + " · " + u.nama]), p.unit || (KK.q.unit || ""), undefined))}
    ${fld("Nama pertandingan / program", inp("nama", p.nama, 'required placeholder="cth. Pidato Bahasa Arab MSSD"'))}
    <div class="kk-row">${fld("Peringkat", selek("peringkat", KC.PERINGKAT, p.peringkat))}${fld("Tarikh", inp("tarikh", p.tarikh, 'type="date"'))}</div>
    <div class="kk-row">${fld("Jenis pelibatan", selek("pelibatan", R_.PELIBATAN_JENIS, p.pelibatan))}${fld("Kedudukan", selek("kedudukan", KC.KEDUDUKAN, p.kedudukan))}</div>
    <p class="kk-dim kk-kecil">Pelibatan I: ada pemeringkatan. Pelibatan II: tanpa pemeringkatan / jawatankuasa / petugas. Pelibatan III: dalam talian tanpa interaksi / penyokong.</p>
    ${fld("Pautan sijil (pilihan)", inp("sijil", p.sijil || "", 'placeholder="https://…"'))}
    <label class="kk-btn kk-file">Muat naik sijil<input type="file" accept="image/*,application/pdf" data-i="sijilPc" hidden></label>`;
}
ONCHANGE.sijilPc = async (el) => {
  const f = el.closest("form");
  try { const url = await muatNaikFail(el.files[0], f.unit.value, "sijil"); if (url) f.sijil.value = url; } catch (e) { toast(e.message, 5000); }
  el.value = "";
};
function bacaPencapaian(f, lama) {
  const d = Object.fromEntries(new FormData(f));
  if (!d.murid) throw new Error("Pilih murid daripada senarai carian.");
  if (!d.unit) throw new Error("Pilih unit.");
  if (!d.nama) throw new Error("Nama pertandingan diperlukan.");
  const u = KK.unitMap.get(d.unit);
  return Object.assign({}, lama || { id: uid(), tahun: KK.tahun }, { murid: d.murid, unit: d.unit, jenis: u.jenis, nama: d.nama, peringkat: d.peringkat, tarikh: d.tarikh, pelibatan: d.pelibatan, kedudukan: d.kedudukan, sijil: /^https:\/\//.test(d.sijil || "") ? d.sijil : "" });
}
A.pencapaianBaru = () => modal("Rekod pencapaian", borangPencapaian(), async (f) => { await simpan("pencapaian", [bacaPencapaian(f)], "Pencapaian direkod."); render(); }, { lebar: true });
A.suntingPencapaian = (el) => {
  const p = KK.D.pencapaian.find((x) => x.id === el.dataset.id); if (!p) return;
  if (!(isPny() || bolehUnit(KK.unitMap.get(p.unit)))) return toast("Hanya guru penasihat unit ini atau penyelaras boleh menyunting.");
  modal("Sunting pencapaian", borangPencapaian(p), async (f) => { await simpan("pencapaian", [bacaPencapaian(f, p)]); render(); }, { lebar: true, buang: async () => { await buang("pencapaian", [p.id]); render(); } });
};

/* ====================== JAWATAN & PELIBATAN ====================== */
PG.jawatan = (el) => {
  const u = unitAktif(isPny());
  if (!u) return (el.innerHTML = hdr("AKTIVITI", "Jawatan & pelibatan") + `<div class="kk-empty">Tiada unit.</div>`);
  const ahli = ahliUnit(u.id), bol = bolehUnit(u), R_ = KC.REF, ro = bol ? "" : "disabled";
  const jpil = KC.jawatanPilihan(u.jenis, u);
  const kom = R_.KOMITMEN.map((x) => [x[0], x[0] + " (" + x[1] + ")"]);
  const rows = ahli.map((a) => {
    const k = a.komitmen || [];
    return [muridLbl(a.m),
      `<select data-f="jawatan" data-id="${E(a.id)}" ${ro}>${opt(jpil.map((x) => [x[0], x[0] + " (" + x[1] + ")"]), a.jawatan || "Ahli Biasa")}</select>`,
      `<b data-m="jawatan">${KC.markahJawatan(u.jenis, u, a.jawatan)}</b>`,
      `<div class="kk-kom">${[0, 1, 2, 3].map((i) => `<select data-f="k${i}" data-id="${E(a.id)}" ${ro}>${opt(kom, k[i] || "", "–")}</select>`).join("")}</div>`,
      `<b data-m="komitmen">${KC.markahKomitmen(k)}</b>`,
      `<select data-f="khidmat" data-id="${E(a.id)}" ${ro}>${opt(R_.KHIDMAT.map((x) => [x[0], x[0] + " (" + x[1] + ")"]), a.khidmat || "", "–")}</select>`,
      `<b data-m="khidmat">${KC.markahKhidmat(a.khidmat)}</b>`];
  });
  el.innerHTML = hdr("AKTIVITI", "Jawatan & pelibatan", "Jawatan dalam unit, komitmen (pilih sehingga 4 elemen, maksimum 10 markah) dan khidmat sumbangan (maksimum 10). Markah ikut jadual rujukan PAJSK.", bol ? btnP("Simpan semua", "simpanJawatan") : "") +
    `<div class="kk-tapis"><label class="kk-fld"><span>Unit</span>${pilihUnitSel(u.id, isPny())}</label><a class="kk-btn" href="#/pajsk?unit=${E(u.id)}">Lihat markah PAJSK ›</a></div>` +
    `<form id="kk-jaw">${tcard(u.nama + " · " + ahli.length + " ahli", ["Murid", "Jawatan", "/10", "Komitmen (4 elemen)", "/10", "Khidmat sumbangan", "/10"], rows, { min: 1180, c: [2, 4, 6], kosong: "Belum ada ahli." })}</form>`;
  KK._ubahJaw = new Set();
  $("#kk-jaw").addEventListener("change", (e) => {
    const s = e.target; if (!s.dataset.id) return;
    KK._ubahJaw.add(s.dataset.id);
    const tr = s.closest("tr"), id = s.dataset.id, a = KK.D.ahli.find((x) => x.id === id);
    const nilai = (f) => (tr.querySelector(`[data-f="${f}"]`) || {}).value || "";
    tr.querySelector("[data-m=jawatan]").textContent = KC.markahJawatan(u.jenis, u, nilai("jawatan"));
    tr.querySelector("[data-m=komitmen]").textContent = KC.markahKomitmen([0, 1, 2, 3].map((i) => nilai("k" + i)));
    tr.querySelector("[data-m=khidmat]").textContent = KC.markahKhidmat(nilai("khidmat"));
    if (a) a._draf = true;
  });
};
A.simpanJawatan = async () => {
  const ids = Array.from(KK._ubahJaw || []); if (!ids.length) return toast("Tiada perubahan.");
  const rek = ids.map((id) => {
    const a = KK.D.ahli.find((x) => x.id === id), tr = $(`#kk-jaw [data-id="${CSS.escape(id)}"]`).closest("tr");
    const v = (f) => (tr.querySelector(`[data-f="${f}"]`) || {}).value || "";
    const r = Object.assign({}, a, { jawatan: v("jawatan"), komitmen: [0, 1, 2, 3].map((i) => v("k" + i)).filter(Boolean), khidmat: v("khidmat") });
    delete r._draf; return r;
  });
  await simpan("ahli", rek, rek.length + " ahli dikemas kini."); render();
};
