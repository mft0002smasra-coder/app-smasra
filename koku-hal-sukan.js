/* koku-hal-sukan.js — Rumah sukan, Olahraga, Merentas desa, Pungutan pingat */
"use strict";

/* ====================== RUMAH SUKAN ====================== */
PG.rumah = (el) => {
  const RH = rumahList(), peta = rumahPeta(), q = KK.q;
  if (!RH.length) return (el.innerHTML = hdr("SUKAN", "Rumah sukan") + `<div class="kk-empty">Belum ada rumah sukan. ${isPny() ? `Tambah di <a href="#/tetapan">Tetapan & import</a>.` : "Minta penyelaras menambahnya di Tetapan."}</div>`);
  const kad = RH.map((h) => { const ms = KK.murid.filter((m) => peta[m.k] === h.id); const l = ms.filter((m) => m.j === "L").length;
    return `<div class="kk-card kk-rumah" style="--w:${E(h.warna)}"><div class="kk-dotl"><i class="kk-dot" style="background:${E(h.warna)}"></i><b>${E(h.nama)}</b></div><div class="kk-big">${ms.length}</div><small class="kk-dim">murid · L ${l} / P ${ms.length - l}</small>${h.ketua ? `<small class="kk-dim">Ketua rumah: ${E(namaStaf(h.ketua))}</small>` : ""}</div>`; }).join("");
  let L = KK.murid.slice();
  if (q.kelas) L = L.filter((m) => m.kelas === q.kelas);
  if (q.rumah) L = L.filter((m) => (q.rumah === "-" ? !peta[m.k] : peta[m.k] === q.rumah));
  const tiada = KK.murid.filter((m) => !peta[m.k]).length, bol = isSukan();
  const rows = L.slice(0, 300).map((m) => [muridLbl(m), E(m.j || "–"), bol ? `<select data-rumah="${E(m.k)}">${opt(RH.map((h) => [h.id, h.nama]), peta[m.k] || "", "–")}</select>` : E((rumahObj(peta[m.k]) || {}).nama || "–")]);
  el.innerHTML = hdr("SUKAN", "Rumah sukan", "Agihan murid ke rumah sukan. Rumah murid kekal dari tahun ke tahun.", bol ? btn("Agih murid tanpa rumah", "agihRumah") + btnP("Simpan perubahan", "simpanRumah") : "") +
    `<div class="kk-grid4">${kad}</div>` +
    `<form class="kk-tapis">${fld("Kelas", selek("kelas", kelasList(), q.kelas, "Semua kelas"))}${fld("Rumah", selek("rumah", [["-", "Tiada rumah (" + tiada + ")"]].concat(RH.map((h) => [h.id, h.nama])), q.rumah, "Semua"))}</form>` +
    `<div id="kk-rumah-t">${tcard("Murid (" + L.length + ")", ["Murid", "J", "Rumah"], rows, { min: 520 }, "", L.length > 300 ? "Menunjukkan 300 pertama. Tapis ikut kelas." : "")}</div>`;
  KK._ubahRumah = {};
  $("#kk-rumah-t").addEventListener("change", (e) => { if (e.target.dataset.rumah) KK._ubahRumah[e.target.dataset.rumah] = e.target.value; });
};
A.simpanRumah = async () => {
  const k = Object.keys(KK._ubahRumah || {}); if (!k.length) return toast("Tiada perubahan.");
  await simpan("info", k.map((x) => ({ id: x, murid: x, rumah: KK._ubahRumah[x] })), k.length + " murid dikemas kini."); render();
};
A.agihRumah = () => {
  const RH = rumahList(), peta = rumahPeta(), bil = {};
  RH.forEach((h) => { bil[h.id] = { L: 0, P: 0, n: 0 }; });
  KK.murid.forEach((m) => { const h = peta[m.k]; if (h && bil[h]) { bil[h].n++; bil[h][m.j === "P" ? "P" : "L"]++; } });
  const tiada = KK.murid.filter((m) => !peta[m.k]);
  if (!tiada.length) return toast("Semua murid sudah ada rumah.");
  const rek = tiada.map((m) => { const g = m.j === "P" ? "P" : "L"; const h = RH.slice().sort((a, b) => bil[a.id][g] - bil[b.id][g] || bil[a.id].n - bil[b.id].n)[0]; bil[h.id][g]++; bil[h.id].n++; return { id: m.k, murid: m.k, rumah: h.id }; });
  sahkan(`<b>${rek.length}</b> murid tanpa rumah akan diagih secara seimbang ikut jantina.`, async () => { for (let i = 0; i < rek.length; i += 800) await simpan("info", rek.slice(i, i + 800), false); toast("Rumah diagih."); render(); }, "Agih");
};

/* ====================== OLAHRAGA & MERENTAS DESA ====================== */
const fmtMasa = (s, md) => { if (s === "" || s == null || isNaN(+s)) return "–"; s = +s; if (!md && s < 60) return s.toFixed(2); const m = Math.floor(s / 60), r = s - m * 60; return m + ":" + (md ? String(Math.round(r)).padStart(2, "0") : r.toFixed(2).padStart(5, "0")); };
const bacaMasa = (v) => { v = String(v || "").trim().replace(",", "."); if (!v) return ""; if (v.includes(":")) { const p = v.split(":").map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; } return isNaN(+v) ? "" : +v; };
function halKejohanan(el, jenis) {
  const md = jenis === "md", acara = KK.D.acara.filter((a) => a.jenis === jenis).sort((a, b) => String(a.kategori).localeCompare(String(b.kategori)) || String(a.nama).localeCompare(String(b.nama)));
  const ev = acara.find((a) => a.id === KK.q.acara) || acara[0], bol = isSukan();
  const kep = ev ? (KK.D.keputusan.find((k) => k.id === ev.id) || { hasil: [] }) : null;
  const tajuk = md ? "Merentas desa" : "Olahraga";
  const senarai = acara.map((a) => { const k = KK.D.keputusan.find((x) => x.id === a.id); const siap = k && (k.hasil || []).some((h) => h.kedudukan);
    return `<a class="kk-acara${ev && a.id === ev.id ? " on" : ""}" href="#/${jenis}?acara=${E(a.id)}"><span>${E(a.nama)}${a.kategori ? " · " + E(a.kategori) : ""}</span>${siap ? pill("Siap", "hijau") : pill("Belum", "kuning")}</a>`; }).join("");
  let isi = `<div class="kk-empty">${bol ? "Tambah acara dahulu." : "Belum ada acara."}</div>`;
  if (ev) {
    KK._hasil = JSON.parse(JSON.stringify(kep.hasil || []));
    isi = `<div class="kk-card-h"><div><h2>${E(ev.nama)}${ev.kategori ? " · " + E(ev.kategori) : ""}</h2><small class="kk-dim">${ev.rekod ? "Rekod kejohanan: " + (ev.ukur === "jarak" ? E(ev.rekod) + " m" : fmtMasa(ev.rekod, md)) + (ev.rekodTahun ? " (" + E(ev.rekodTahun) + ")" : "") : "Tiada rekod kejohanan"} · ${ev.ukur === "jarak" ? "jarak (m), besar lebih baik" : md ? "masa (mm:ss)" : "masa (saat), kecil lebih baik"}</small></div>
      <div class="kk-aksi">${bol ? btn("Sunting acara", "suntingAcara") + btnP("Kira kedudukan & simpan", "simpanKeputusan") : ""}</div></div>
      ${bol ? `<div class="kk-row kk-tambah">${fld("Tambah peserta", cariMuridHtml("peserta", "peserta"))}</div>` : ""}
      <div id="kk-hasil"></div>`;
  }
  el.innerHTML = hdr("SUKAN", tajuk + " " + KK.tahun, md ? "Rekod masa tamat ikut kategori. Mata rumah ikut kedudukan (tetapan mata di Tetapan)." : "Keputusan acara, rekod baharu dan mata pingat rumah. Kedudukan dikira sendiri daripada masa atau jarak.", bol ? btnP("Acara baharu", "acaraBaru", `data-jenis="${jenis}"`) : "") +
    `<div class="kk-grid-acara"><section class="kk-card kk-acara-l"><div class="kk-eyebrow">ACARA (${acara.length})</div>${senarai || `<p class="kk-dim">Tiada acara.</p>`}</section><section class="kk-card">${isi}</section></div>`;
  if (ev) {
    KK._tapisCari = KK._tapisCari || {};
    KK._lepasCari = KK._lepasCari || {};
    KK._tapisCari.peserta = (m) => !KK._hasil.some((h) => h.murid === m.k);
    KK._lepasCari.peserta = (m, box) => { KK._hasil.push({ murid: m.k, rumah: rumahPeta()[m.k] || "", prestasi: "", status: "OK" }); box.querySelector("input[type=search]").value = ""; lukisHasil(ev); };
    lukisHasil(ev);
  }
}
function lukisHasil(ev) {
  const md = ev.jenis === "md", bol = isSukan(), box = $("#kk-hasil"); if (!box) return;
  const H = KK._hasil.slice().sort((a, b) => (a.kedudukan || 999) - (b.kedudukan || 999));
  const M = ["#FCD34D", "#CBD5E1", "#FDBA74"];
  box.innerHTML = jadual(["Kedudukan", "Peserta", "Rumah", ev.ukur === "jarak" ? "Jarak (m)" : md ? "Masa (mm:ss)" : "Masa (s)", "Status", "Mata", ""], H.map((h) => {
    const m = KK.muridMap.get(h.murid) || { nama: h.murid, kelas: "" }, r = rumahObj(h.rumah);
    return [h.kedudukan ? `<span class="kk-pos" style="${h.kedudukan <= 3 ? "background:" + M[h.kedudukan - 1] + ";color:#111" : ""}">${h.kedudukan}</span>` : "–", muridLbl(m), r ? `<span class="kk-dotl"><i class="kk-dot" style="background:${E(r.warna)}"></i>${E(r.nama)}</span>` : "–",
      bol ? `<input class="kk-in lebar" data-h="${E(h.murid)}" data-f="prestasi" value="${E(h.prestasi === "" ? "" : ev.ukur === "jarak" ? h.prestasi : fmtMasa(h.prestasi, md))}" aria-label="Prestasi ${E(m.nama)}">` : (ev.ukur === "jarak" ? E(h.prestasi) : fmtMasa(h.prestasi, md)) + (h.rekodBaharu ? " " + pill("REKOD BAHARU", "kuning") : ""),
      bol ? `<select data-h="${E(h.murid)}" data-f="status">${opt([["OK", "Selesai"], ["DNF", "Tidak tamat"], ["DQ", "Batal"], ["DNS", "Tidak hadir"]], h.status || "OK")}</select>` : E(h.status || "OK"),
      KC.mata(ev, h.kedudukan, KK.T.mata), bol ? `<button type="button" class="kk-link bahaya" data-a="buangPeserta" data-k="${E(h.murid)}">Buang</button>` : ""];
  }), { min: 760, c: [0, 5], kosong: "Belum ada peserta." });
  box.oninput = box.onchange = (e) => { const t = e.target; if (!t.dataset.h) return; const h = KK._hasil.find((x) => x.murid === t.dataset.h); if (!h) return; h[t.dataset.f] = t.dataset.f === "prestasi" ? (ev.ukur === "jarak" ? (t.value.trim() === "" ? "" : +t.value.replace(",", ".")) : bacaMasa(t.value)) : t.value; };
}
A.buangPeserta = (el) => { KK._hasil = KK._hasil.filter((h) => h.murid !== el.dataset.k); const ev = KK.D.acara.find((a) => a.id === (KK.q.acara || "")) || KK.D.acara.filter((a) => a.jenis === KK.route)[0]; lukisHasil(acaraSemasa()); };
function acaraSemasa() { const j = KK.route === "md" ? "md" : "olahraga"; const L = KK.D.acara.filter((a) => a.jenis === j).sort((a, b) => String(a.kategori).localeCompare(String(b.kategori)) || String(a.nama).localeCompare(String(b.nama))); return L.find((a) => a.id === KK.q.acara) || L[0]; }
A.simpanKeputusan = async () => {
  const ev = acaraSemasa(); if (!ev) return;
  KC.susunKeputusan(ev, KK._hasil);
  if (ev.rekod === "" || ev.rekod == null) KK._hasil.forEach((h) => { h.rekodBaharu = false; });
  const terbaik = KK._hasil.find((h) => h.rekodBaharu);
  await simpan("keputusan", [{ id: ev.id, tahun: KK.tahun, acara: ev.id, hasil: KK._hasil }], terbaik ? "Disimpan. Rekod baharu dicipta!" : "Keputusan disimpan.");
  if (terbaik && isSukan()) await simpan("acara", [Object.assign({}, ev, { rekod: terbaik.prestasi, rekodTahun: KK.tahun, rekodOleh: (KK.muridMap.get(terbaik.murid) || {}).nama || "" })], false);
  render();
};
function borangAcara(a, jenis) {
  a = a || { jenis, ukur: "masa" };
  return `${fld("Nama acara", inp("nama", a.nama, 'required placeholder="' + (jenis === "md" ? "cth. Merentas desa 4 km" : "cth. 100 m") + '"'))}
    <div class="kk-row">${fld("Kategori", inp("kategori", a.kategori, 'placeholder="cth. L15, P18"'))}${fld("Ukuran", selek("ukur", jenis === "md" ? [["masa", "Masa"]] : [["masa", "Masa (kecil lebih baik)"], ["jarak", "Jarak (besar lebih baik)"]], a.ukur))}</div>
    <div class="kk-row">${fld("Rekod kejohanan" + (jenis === "md" ? " (mm:ss)" : " (saat atau meter)"), inp("rekod", a.rekod === undefined || a.rekod === "" ? "" : a.ukur === "jarak" ? a.rekod : fmtMasa(a.rekod, jenis === "md")))}${fld("Tahun rekod", inp("rekodTahun", a.rekodTahun || "", 'type="number"'))}</div>`;
}
function bacaAcara(f, lama, jenis) {
  const d = Object.fromEntries(new FormData(f)); if (!d.nama) throw new Error("Nama acara diperlukan.");
  return Object.assign({}, lama || { id: uid(), tahun: KK.tahun, jenis }, { nama: d.nama, kategori: d.kategori || "", ukur: d.ukur || "masa", rekod: d.ukur === "jarak" ? (d.rekod ? +d.rekod.replace(",", ".") : "") : bacaMasa(d.rekod), rekodTahun: d.rekodTahun || "" });
}
A.acaraBaru = (el) => { const j = el.dataset.jenis; modal("Acara baharu", borangAcara(null, j), async (f) => { const a = bacaAcara(f, null, j); await simpan("acara", [a], "Acara ditambah."); pergi(j, { acara: a.id }); }); };
A.suntingAcara = () => { const a = acaraSemasa(); if (!a) return; modal("Sunting acara", borangAcara(a, a.jenis), async (f) => { await simpan("acara", [bacaAcara(f, a, a.jenis)]); render(); }, { buang: async () => { await buang("acara", [a.id]); if (KK.D.keputusan.some((k) => k.id === a.id)) await buang("keputusan", [a.id], "Acara dibuang."); pergi(a.jenis); } }); };
PG.olahraga = (el) => halKejohanan(el, "olahraga");
PG.md = (el) => halKejohanan(el, "md");

/* ====================== PUNGUTAN PINGAT ====================== */
PG.pingat = (el) => {
  const RH = rumahList();
  if (!RH.length) return (el.innerHTML = hdr("SUKAN", "Pungutan pingat") + `<div class="kk-empty">Belum ada rumah sukan. Tambah di Tetapan & import.</div>`);
  const L = KC.pingat(RH, KK.D.acara, KK.D.keputusan, rumahPeta(), KK.T.mata);
  const atlet = {};
  KK.D.keputusan.forEach((k) => { const ev = KK.D.acara.find((a) => a.id === k.acara); if (!ev || ev.jenis !== "olahraga") return;
    (k.hasil || []).forEach((h) => { if (!h.kedudukan || h.kedudukan > 3) return; const key = (ev.kategori || "Terbuka") + "|" + h.murid; const x = atlet[key] || (atlet[key] = { kat: ev.kategori || "Terbuka", murid: h.murid, rumah: h.rumah, e: 0, p: 0, g: 0 }); x[["e", "p", "g"][h.kedudukan - 1]]++; }); });
  const terbaik = {}; Object.values(atlet).forEach((x) => { const b = terbaik[x.kat]; if (!b || x.e > b.e || (x.e === b.e && (x.p > b.p || (x.p === b.p && x.g > b.g)))) terbaik[x.kat] = x; });
  el.innerHTML = hdr("SUKAN", "Pungutan pingat " + KK.tahun, "Gabungan Olahraga dan Merentas Desa. Dikemas kini sebaik sahaja keputusan acara disimpan.", btn("Cetak", "cetakPingat")) +
    tcard("Kedudukan keseluruhan", ["#", "Rumah", "Emas", "Perak", "Gangsa", "Mata olahraga", "Mata merentas desa", "Jumlah"], L.map((r, i) => [`<b>${i + 1}</b>`, `<span class="kk-dotl"><i class="kk-dot" style="background:${E(r.rumah.warna)}"></i>${E(r.rumah.nama)}</span>`, r.emas, r.perak, r.gangsa, r.mataOla, r.mataMD, `<b class="kk-cyan">${r.jumlah}</b>`]), { min: 720, c: [2, 3, 4, 5, 6, 7] }) +
    tcard("Olahragawan / olahragawati mengikut kategori", ["Kategori", "Murid", "Rumah", "Pingat"], Object.values(terbaik).sort((a, b) => a.kat.localeCompare(b.kat)).map((x) => { const m = KK.muridMap.get(x.murid) || { nama: x.murid, kelas: "" }, r = rumahObj(x.rumah); return [E(x.kat), muridLbl(m), r ? E(r.nama) : "–", `${x.e} emas, ${x.p} perak, ${x.g} gangsa`]; }), { min: 600, kosong: "Belum ada keputusan olahraga." });
};
A.cetakPingat = () => {
  const L = KC.pingat(rumahList(), KK.D.acara, KK.D.keputusan, rumahPeta(), KK.T.mata);
  cetakHtml("Pungutan pingat", `<div class="hal">${kop()}<h1>PUNGUTAN PINGAT KEJOHANAN ${KK.tahun}</h1><table><thead><tr><th>#</th><th>Rumah</th><th class="c">Emas</th><th class="c">Perak</th><th class="c">Gangsa</th><th class="c">Mata olahraga</th><th class="c">Mata merentas desa</th><th class="c">Jumlah</th></tr></thead><tbody>${L.map((r, i) => `<tr><td>${i + 1}</td><td>${E(r.rumah.nama)}</td><td class="c">${r.emas}</td><td class="c">${r.perak}</td><td class="c">${r.gangsa}</td><td class="c">${r.mataOla}</td><td class="c">${r.mataMD}</td><td class="c"><b>${r.jumlah}</b></td></tr>`).join("")}</tbody></table></div>`);
};
