/* =====================================================================
   koku.js — Modul Kokurikulum SMASRA
   Digunakan oleh koku.html (dalam app-smasra, ada bar navigasi bawah) dan
   koku-web.html (laman web Kokurikulum). Data dikongsi melalui pelayan
   Code-Koku.gs (URL dalam koku-config.js). Kiraan dalam koku-core.js (KC).
   ===================================================================== */
"use strict";

const KK = {
  user: null, mode: document.body.dataset.kkMode || "web", tahun: 0,
  T: {}, murid: [], staff: [], D: {}, P: {}, kira: new Map(), muridMap: new Map(), unitMap: new Map(),
  route: "", q: {}, busy: false, xlsxReady: false
};
const KK_JADUAL = ["unit", "ahli", "perjumpaan", "pencapaian", "ekstra", "program", "segak", "info", "acara", "keputusan", "pilihan", "gpa", "bukti", "org", "murid"];

/* ---------------- utiliti ---------------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const f2 = (x) => (x === null || x === undefined || x === "" || isNaN(x) ? "–" : Number(x).toFixed(2));
const pct = (a, b) => (b ? Math.round((a * 100) / b) : 0);
const hariIni = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const BULAN = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
const BULAN_PENUH = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
const hariP = (iso) => { const d = new Date(String(iso) + "T00:00:00"); return isNaN(d) ? "" : HARI[d.getDay()]; };
const tarikhP = (iso) => { if (!iso) return "–"; const p = String(iso).split("-"); return p.length === 3 ? +p[2] + " " + BULAN[+p[1] - 1] + " " + p[0] : iso; };
const kpOf = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const kOf = (kp, nama) => kpOf(kp) || "N:" + String(nama || "").toUpperCase().replace(/\s+/g, " ").trim();
const ting = (kelas) => KC.tingkatan(kelas);
const JN = KC.JENIS_PENDEK, JW = KC.JENIS_WARNA;
const PILL_W = { hijau: "p-hijau", kuning: "p-kuning", merah: "p-merah", cyan: "p-cyan", ungu: "p-ungu", pink: "p-pink", kelabu: "p-kelabu" };
const pill = (t, w) => `<span class="kk-pill ${PILL_W[w || "kelabu"]}">${E(t)}</span>`;
const jenisPill = (j) => pill(JN[j] ? JN[j].split(" ")[0] : j, { kelab: "pink", beruniform: "ungu", sukan: "hijau" }[j]);
const gredW = (g) => ({ A: "hijau", B: "cyan", C: "kuning", D: "merah", E: "merah", TL: "kelabu" }[g] || "kelabu");
const opt = (list, val, kosong) => (kosong !== undefined ? `<option value="">${E(kosong)}</option>` : "") + list.map((o) => { const v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return `<option value="${E(v)}"${String(v) === String(val) ? " selected" : ""}>${E(t)}</option>`; }).join("");

function toast(msg, ms) {
  const t = $("#kk-toast"); if (!t) return;
  t.textContent = msg; t.classList.add("on"); clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("on"), ms || 3200);
}

/* ---------------- pelayan ---------------- */
const apiOk = () => typeof KK_API_URL === "string" && /^https:\/\/script\.google\.com\//.test(KK_API_URL);
async function apiGet(params) {
  const r = await fetch(KK_API_URL + "?" + new URLSearchParams(Object.assign({ _ts: Date.now() }, params)), { cache: "no-store" });
  return r.json();
}
async function apiPost(payload) {
  const res = await fetch(KK_API_URL, { method: "POST", body: JSON.stringify(Object.assign({ emel: KK.user.email }, payload)) });
  const text = await res.text();
  let j; try { j = JSON.parse(text); } catch (e) { throw new Error("Respons pelayan tidak sah. Cuba muat semula halaman."); }
  if (!j.success) throw new Error(j.message || "Gagal menyimpan.");
  return j;
}
/** Simpan rekod (upsert) dan kemas kini data tempatan. */
/* ---------------- pemilih guru (dropdown staf + cip) ---------------- */
/** Medan pilih guru daripada DatabaseSTAFF. Nilai disimpan dalam input tersembunyi `name` (emel, dipisah koma).
    opts.ketua = nama <select> ketua dalam borang yang sama (dikemas kini automatik); opts.kunci = baca sahaja. */
function pilihGuru(name, emel, opts = {}) {
  const L = Array.from(new Set((emel || []).map((e) => String(e).toLowerCase().trim()).filter(Boolean)));
  return `<div class="kk-pg" data-name="${E(name)}"${opts.ketua ? ` data-ketua="${E(opts.ketua)}"` : ""}${opts.kunci ? " data-kunci" : ""}>
    <input type="hidden" name="${E(name)}" value="${E(L.join(","))}"><div class="kk-pg-c">${cipGuru(L, opts.kunci)}</div>
    ${opts.kunci ? "" : `<select data-a="pgTambah" aria-label="Tambah guru">${pgPilihan(L)}</select>`}</div>`;
}
/** Satu guru (dropdown staf). attrs: atribut tambahan untuk <select>, cth. 'name="ketua"' atau 'data-r="ketua"'. */
function pilihSatuGuru(attrs, emel) {
  const e = String(emel || "").toLowerCase().trim(), ada = KK.staff.some((s) => s.emel === e);
  return `<select ${attrs}><option value="">– Pilih guru –</option>${e && !ada ? `<option value="${E(e)}" selected>${E(e)} (tiada dalam staf)</option>` : ""}${stafSusun().map((s) => `<option value="${E(s.emel)}"${s.emel === e ? " selected" : ""}>${E(s.nama)}</option>`).join("")}</select>`;
}
const stafSusun = () => KK.staff.slice().sort((a, b) => String(a.nama).localeCompare(String(b.nama)));
function pgPilihan(L) { return `<option value="">+ Pilih guru…</option>` + stafSusun().filter((s) => !L.includes(s.emel)).map((s) => `<option value="${E(s.emel)}">${E(s.nama)}</option>`).join(""); }
function cipGuru(L, kunci) {
  return L.map((e) => { const ada = KK.staff.some((s) => s.emel === e); return `<span class="kk-cip${ada ? "" : " x"}" title="${E(e)}">${E(ada ? namaStaf(e) : e)}${kunci ? "" : `<button type="button" data-a="pgBuang" data-e="${E(e)}" aria-label="Buang">✕</button>`}</span>`; }).join("") || `<span class="kk-dim kk-kecil">Belum dipilih</span>`;
}
function pgSet(box, L) {
  box.querySelector("input[type=hidden]").value = L.join(",");
  box.querySelector(".kk-pg-c").innerHTML = cipGuru(L);
  const sel = box.querySelector("select[data-a=pgTambah]"); if (sel) sel.innerHTML = pgPilihan(L);
  const k = box.dataset.ketua && box.closest("form") && box.closest("form").querySelector(`select[name="${box.dataset.ketua}"]`);
  if (k) { const v = L.includes(k.value) ? k.value : ""; k.innerHTML = `<option value="">–</option>` + L.map((e) => `<option value="${E(e)}"${e === v ? " selected" : ""}>${E(namaStaf(e))}</option>`).join(""); }
}
const pgNilai = (box) => box.querySelector("input[type=hidden]").value.split(",").filter(Boolean);

async function simpan(jadual, rekod, mesej) {
  if (!rekod.length) return;
  rekod.forEach((r) => { if (!r.tahun && jadual !== "info") r.tahun = KK.tahun; });
  await apiPost({ action: "simpan", jadual, rekod });
  const list = KK.D[jadual] || (KK.D[jadual] = []);
  const idx = new Map(list.map((r, i) => [r.id, i]));
  rekod.forEach((r) => {
    const lama = idx.has(r.id) ? list[idx.get(r.id)] : null;
    const baru = jadual === "info" && lama ? Object.assign({}, lama, r) : r;
    if (lama) list[idx.get(r.id)] = baru; else list.push(baru);
  });
  susunIndeks();
  if (mesej !== false) toast(mesej || "Disimpan.");
}
async function buang(jadual, ids, mesej) {
  await apiPost({ action: "buang", jadual, ids });
  const s = new Set(ids);
  KK.D[jadual] = (KK.D[jadual] || []).filter((r) => !s.has(r.id));
  susunIndeks();
  toast(mesej || "Dibuang.");
}
async function simpanTetapan(t) {
  await apiPost({ action: "simpanTetapan", tetapan: t });
  Object.assign(KK.T, t);
  toast("Tetapan disimpan.");
}

/* ---------------- data & indeks ---------------- */
function susunIndeks() {
  KK.muridMap = new Map(KK.murid.map((m) => [m.k, m]));
  KK.unitMap = new Map((KK.D.unit || []).map((u) => [u.id, u]));
  KK.kira = KC.kira({ murid: KK.murid, unit: KK.D.unit, ahli: KK.D.ahli, perjumpaan: KK.D.perjumpaan, pencapaian: KK.D.pencapaian, ekstra: KK.D.ekstra, info: KK.D.info, gpa: KK.D.gpa }, KK.tahun);
}
async function muatData(tahun) {
  const j = await apiGet({ action: "muat", emel: KK.user.email, tahun: tahun || "" });
  if (!j.ok) throw new Error(j.message || "Gagal memuatkan data.");
  KK.tahun = +j.tahun; KK.T = j.tetapan || {}; KK.muridDB = j.murid || []; KK.staff = j.staff || []; KK.P = j.peranan || {};
  KK.D = {}; KK_JADUAL.forEach((k) => { KK.D[k] = (j.data && j.data[k]) || []; });
  pilihMuridSesi();   // senarai murid ikut sesi (koku-sesi.js)
  KK.murid.forEach((m) => { m.t = ting(m.kelas); });
  KK.murid.sort((a, b) => a.t - b.t || a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
  susunIndeks();
  setTimeout(segerakMuridSesi, 1500);
}

/* ---------------- peranan ---------------- */
const isPny = () => !!KK.P.pny;
const isSukan = () => !!KK.P.sukan;
const isSegak = () => !!KK.P.segak;
const unitSaya = () => (KK.D.unit || []).filter((u) => (u.penasihat || []).map((e) => String(e).toLowerCase()).includes(String(KK.user.email).toLowerCase()));
const bolehUnit = (u) => !!u && (isPny() || unitSaya().some((x) => x.id === u.id));
const unitBoleh = () => (isPny() ? KK.D.unit : unitSaya()).slice().sort(susunUnit);
function susunUnit(a, b) { return KC.JENIS.indexOf(a.jenis) - KC.JENIS.indexOf(b.jenis) || String(a.nama).localeCompare(String(b.nama)); }
const ahliUnit = (uid) => (KK.D.ahli || []).filter((a) => a.unit === uid && +a.tahun === +KK.tahun).map((a) => Object.assign({ m: KK.muridMap.get(a.murid) || { k: a.murid, nama: a.murid, kelas: "?", t: 0 } }, a)).sort((x, y) => x.m.t - y.m.t || x.m.kelas.localeCompare(y.m.kelas) || x.m.nama.localeCompare(y.m.nama));
const ahliMurid = (k, j) => (KK.D.ahli || []).find((a) => a.murid === k && a.jenis === j && +a.tahun === +KK.tahun);
const namaStaf = (e) => { const s = KK.staff.find((x) => x.emel === String(e).toLowerCase()); return s ? s.nama : e; };
const rumahList = () => (KK.T.rumah || []).map((h) => Object.assign({}, h, rumahSesi(h, KK.tahun)));   // guru/ketua ikut sesi
const rumahOf = (k) => { const i = (KK.D.info || []).find((x) => x.murid === k); return i ? i.rumah || "" : ""; };
const rumahObj = (id) => rumahList().find((r) => r.id === id);
const kelasList = () => Array.from(new Set(KK.murid.map((m) => m.kelas)));
const sekolahNama = () => (KK.T.sekolah && KK.T.sekolah.nama) || "SM Arab (JAIM) Al-Asyraf";

const senaraiSesi = () => Array.from(new Set([KK.tahun, KK.tahun - 1, KK.tahun + 1, new Date().getFullYear(), new Date().getFullYear() + 1].concat((KK.D.gpa || []).map((g) => +g.tahun)))).filter(Boolean).sort((a, b) => b - a);

/* ---------------- menu & halaman ---------------- */
const MENU = [
  ["UTAMA", [["saya", "Koku saya"], ["dashboard", "Dashboard"], ["murid", "Data murid"], ["unit", "Unit & keahlian"], ["penasihat", "Guru penasihat"], ["organisasi", "Organisasi koku"], ["pilihan", "Pemilihan koku"]]],
  ["AKTIVITI", [["perjumpaan", "Perjumpaan & kehadiran"], ["oprluar", "OPR pertandingan luar"], ["program", "Program & kalendar"], ["pencapaian", "Pencapaian & pertandingan"], ["jawatan", "Jawatan & pelibatan"]]],
  ["PENTAKSIRAN", [["pajsk", "Markah PAJSK"], ["gpa", "GPA, CGPA & merit 10%"], ["segak", "SEGAK & BMI"], ["bukti", "Sijil & bukti"]]],
  ["SUKAN", [["rumah", "Rumah sukan"], ["olahraga", "Olahraga"], ["md", "Merentas desa"], ["pingat", "Pungutan pingat"]]],
  ["LAPORAN", [["slip", "Slip PAJSK"], ["kelas", "Keputusan kelas"], ["kehadiran", "Kehadiran guru & murid"], ["tl", "Senarai TL"], ["opr", "Laporan OPR perjumpaan"], ["gps", "Eksport GPS / IDME"]]],
  ["SISTEM", [["tetapan", "Tetapan & import"]]]
];
const LABEL = {}; MENU.forEach((g) => g[1].forEach((i) => { LABEL[i[0]] = i[1]; }));
const PG = {};   // id -> fungsi render(el)

function routeDari() {
  const h = location.hash.replace(/^#\/?/, "");
  const [r, qs] = h.split("?");
  KK.route = PG[r] ? r : (KK.mode === "app" || (!isPny() && unitSaya().length) ? "saya" : "dashboard");
  KK.q = Object.fromEntries(new URLSearchParams(qs || ""));
}
function pergi(r, q) { const s = q ? "?" + new URLSearchParams(q) : ""; if (location.hash === "#/" + r + s) render(); else location.hash = "#/" + r + s; }

function layout() {
  const root = $("#kk-root");
  const tahunAda = senaraiSesi();
  const peranan = KK.P.admin ? "Admin App" : isPny() ? "Penyelaras / Pentadbir" : unitSaya().length ? "Guru penasihat" : isSukan() ? "Urus setia sukan" : "Staf (lihat)";
  root.innerHTML = `
  <div class="kk">
    <aside class="kk-side" id="kk-side" aria-label="Menu kokurikulum">
      <div class="kk-brand"><div class="kk-logo" aria-hidden="true">K</div><div><b>KOKURIKULUM</b><small>${E(sekolahNama().toUpperCase())}</small></div></div>
      ${MENU.map((g, n) => `<div class="kk-grp" data-g="${n}"><button type="button" class="kk-grp-t" data-a="togolGrp" aria-expanded="false" aria-controls="kk-grp-${n}"><span>${g[0]}</span><svg class="kk-grp-ch" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 4.5 3 3 3-3"/></svg></button><div class="kk-grp-i" id="kk-grp-${n}">${g[1].map((i) => `<a href="#/${i[0]}" data-r="${i[0]}">${E(i[1])}</a>`).join("")}</div></div>`).join("")}
    </aside>
    <div class="kk-scrim" data-a="tutupMenu"></div>
    <div class="kk-main">
      <div class="kk-top">
        <a class="kk-ios-back" id="kk-ios-back" href="#/saya" aria-label="Kembali ke menu Koku"><svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg><span>Koku</span></a>
        <button type="button" class="kk-menu-btn" data-a="bukaMenu" aria-label="Buka menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
        <div class="kk-top-t" id="kk-top-t"></div>
        <label class="kk-tahun">Sesi <select id="kk-tahun">${opt(tahunAda, KK.tahun)}</select></label>
        <span class="kk-role" title="${E(KK.user.email)}">${E(peranan)}</span>
      </div>
      <div id="kk-page" class="kk-page"></div>
    </div>
  </div>`;
  $("#kk-tahun").addEventListener("change", async (e) => {
    const t = e.target.value; $("#kk-page").innerHTML = `<div class="kk-empty">Memuatkan sesi ${E(t)}…</div>`;
    try { await muatData(t); e.target.innerHTML = opt(senaraiSesi(), KK.tahun); render(); } catch (err) { toast(err.message); }
  });
}

function render() {
  routeDari();
  $$(".kk-side a[data-r]").forEach((a) => a.classList.toggle("on", a.dataset.r === KK.route));
  susunGrp();
  $("#kk-top-t").textContent = KK.mode === "app" && KK.route === "saya" ? "Pengurusan Koku" : LABEL[KK.route] || "";
  const bk = $("#kk-ios-back"); if (bk) bk.hidden = KK.route === "saya";
  document.body.classList.remove("kk-menu-on");
  const el = $("#kk-page");
  try { PG[KK.route](el); el.insertAdjacentHTML("afterbegin", jalurSesi()); } catch (err) { console.error(err); el.innerHTML = `<div class="kk-empty">Ralat memaparkan halaman: ${E(err.message)}</div>`; }
  el.scrollTop = 0; window.scrollTo(0, 0);
}

/* ---------------- menu senarai gaya iOS (mod app) ---------------- */
const IKON = {
  dashboard: "M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-4H4zM14 7h6V4h-6z", murid: "M16 19v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M20 19v-1a3 3 0 0 0-2-2.8M15 4.2a3 3 0 0 1 0 5.6",
  unit: "M4 7h16v12H4zM8 7V5h8v2", penasihat: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 20a8 8 0 0 1 16 0", pilihan: "M5 12l4 4L19 6",
  perjumpaan: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4", oprluar: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3", program: "M4 6h16v14H4zM4 10h16M8 14h3",
  pencapaian: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12M8.5 14 7 21l5-3 5 3-1.5-7", jawatan: "M4 7h16M4 12h10M4 17h7",
  pajsk: "M4 20V10M10 20V4M16 20v-7M22 20H2", gpa: "M3 17l6-6 4 4 8-8M15 7h6v6", segak: "M3 12h4l3-7 4 14 3-7h4", bukti: "M14 3H6v18h12V7zM14 3v4h4",
  rumah: "M3 11 12 4l9 7M5 10v10h14V10", olahraga: "M13 4a2 2 0 1 0 0 .1M8 21l3-6 3 2v4M6 12l3-3 4 1 3 3", md: "M3 20l6-10 4 6 3-4 5 8z", pingat: "M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10M9 12l-2 9 5-3 5 3-2-9",
  slip: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4", kelas: "M4 6h16M4 12h16M4 18h16", kehadiran: "M9 11l2 2 4-4M4 4h16v16H4z", tl: "M12 8v5M12 16v.5M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0",
  opr: "M6 3h12v18H6zM9 7h6M9 11h6", gps: "M12 3v12M7 10l5 5 5-5M5 21h14", tetapan: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"
};
const IKON_W = { UTAMA: "#0A84FF", AKTIVITI: "#FF9F0A", PENTAKSIRAN: "#30D158", SUKAN: "#FF375F", LAPORAN: "#BF5AF2", SISTEM: "#8E8E93" };
function menuIos() {
  return MENU.map((g) => {
    const items = g[1].filter((i) => i[0] !== "saya" && !(["tetapan", "pilihan"].includes(i[0]) && !isPny()));
    if (!items.length) return "";
    return `<div class="ios-sec"><div class="ios-sec-t">${E(g[0])}</div><div class="ios-list">${items.map((i) => `<a class="ios-cell" href="#/${i[0]}"><span class="ios-ic" style="background:${IKON_W[g[0]]}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[i[0]] || "M5 12h14"}"/></svg></span><span class="ios-lbl">${E(i[1])}</span><svg class="ios-chev" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m1 1 6 6-6 6"/></svg></a>`).join("")}</div></div>`;
  }).join("");
}

/* ---------------- kumpulan menu sisi (buka / tutup) ---------------- */
function grpTerbuka() { try { return JSON.parse(localStorage.getItem("kk_grp") || "[]"); } catch (e) { return []; } }
function simpanGrp(l) { try { localStorage.setItem("kk_grp", JSON.stringify(l)); } catch (e) {} }
function susunGrp() {
  const buka = grpTerbuka();
  $$(".kk-side .kk-grp").forEach((g) => {
    const aktif = !!g.querySelector("a.on"), on = aktif || buka.includes(g.dataset.g);
    g.classList.toggle("buka", on); g.classList.toggle("ada-aktif", aktif);
    g.querySelector(".kk-grp-t").setAttribute("aria-expanded", String(on));
  });
}
function togolGrp(el) {
  const g = el.closest(".kk-grp"), id = g.dataset.g, on = !g.classList.contains("buka");
  g.classList.toggle("buka", on); el.setAttribute("aria-expanded", String(on));
  const l = grpTerbuka().filter((x) => x !== id); if (on) l.push(id); simpanGrp(l);
}

/* ---------------- komponen paparan ---------------- */
function hdr(eyebrow, tajuk, desc, aksi) {
  return `<header class="kk-hdr"><div><div class="kk-eyebrow">${E(eyebrow)}</div><h1>${E(tajuk)}</h1>${desc ? `<p>${desc}</p>` : ""}</div>${aksi ? `<div class="kk-aksi">${aksi}</div>` : ""}</header>`;
}
const btn = (t, a, x, cls) => `<button type="button" class="kk-btn ${cls || ""}" data-a="${a}" ${x || ""}>${E(t)}</button>`;
const btnP = (t, a, x) => btn(t, a, x, "pri");
const kpis = (arr) => `<section class="kk-kpis">${arr.map((k) => `<div class="kk-card kk-kpi"><span>${E(k[0])}</span><b style="color:${k[2] || "inherit"}">${E(k[1])}</b>${k[3] ? `<small>${E(k[3])}</small>` : ""}</div>`).join("")}</section>`;
const card = (t, inner, kanan, cls) => `<section class="kk-card ${cls || ""}">${t ? `<div class="kk-card-h"><h2>${E(t)}</h2>${kanan || ""}</div>` : ""}${inner}</section>`;
function jadual(cols, rows, opts) {
  opts = opts || {};
  const th = cols.map((c, i) => `<th class="${(opts.c || []).includes(i) ? "c" : ""}">${E(c)}</th>`).join("");
  const tr = rows.length ? rows.map((r) => `<tr${r._a ? ` data-a="${r._a}" data-id="${E(r._id)}" class="klik"` : ""}>${r.map((v, i) => `<td class="${(opts.c || []).includes(i) ? "c" : ""}${i === 0 ? " t0" : ""}" data-label="${E(cols[i] || "")}">${v}</td>`).join("")}</tr>`).join("")
    : `<tr><td colspan="${cols.length}" class="kk-kosong">${E(opts.kosong || "Tiada rekod.")}</td></tr>`;
  return `<div class="kk-tbl-wrap"><table class="kk-tbl" style="min-width:${opts.min || 0}px"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
}
const tcard = (t, cols, rows, opts, kanan, kaki) => `<section class="kk-card kk-tcard">${t ? `<div class="kk-card-h"><h2>${E(t)}</h2>${kanan || ""}</div>` : ""}${jadual(cols, rows, opts)}${kaki ? `<div class="kk-kaki">${kaki}</div>` : ""}</section>`;
const fld = (label, html, cls) => `<label class="kk-fld ${cls || ""}"><span>${E(label)}</span>${html}</label>`;
const inp = (name, val, x) => `<input name="${name}" value="${E(val == null ? "" : val)}" ${x || ""}>`;
const selek = (name, list, val, kosong, x) => `<select name="${name}" ${x || ""}>${opt(list, val, kosong)}</select>`;
const muridLbl = (m) => `<div class="kk-two"><b>${E(m.nama)}</b><small>${E(m.kelas)}${m.kp ? " · " + E(m.kp) : ""}</small></div>`;
const bar = (p, w) => `<div class="kk-bar"><i style="width:${Math.max(0, Math.min(100, p))}%;background:${w}"></i></div>`;
const tiadaAkses = (t) => `<div class="kk-empty">${E(t || "Halaman ini untuk Penyelaras Koku dan Pentadbir.")}</div>`;
function pilihUnitSel(uidSel, semua) {
  const list = semua ? KK.D.unit.slice().sort(susunUnit) : unitBoleh();
  return `<select data-a="tukarUnit">${list.map((u) => `<option value="${E(u.id)}"${u.id === uidSel ? " selected" : ""}>${E(JN[u.jenis].split(" ")[0] + " · " + u.nama)}</option>`).join("")}</select>`;
}
function unitAktif(semua) {
  const list = semua ? KK.D.unit.slice().sort(susunUnit) : unitBoleh();
  return KK.unitMap.get(KK.q.unit) && list.some((u) => u.id === KK.q.unit) ? KK.unitMap.get(KK.q.unit) : list[0];
}

/* ---------------- modal ---------------- */
function modal(tajuk, isi, onSubmit, opts) {
  opts = opts || {};
  const m = $("#kk-modal");
  m.innerHTML = `<form class="kk-modal-k ${opts.lebar ? "lebar" : ""}" novalidate><div class="kk-modal-h"><h2>${E(tajuk)}</h2><button type="button" class="kk-x" data-a="tutupModal" aria-label="Tutup">✕</button></div><div class="kk-modal-b">${isi}</div>
    ${onSubmit ? `<div class="kk-modal-f">${opts.buang ? `<button type="button" class="kk-btn bahaya" data-a="modalBuang">${E(opts.buangLabel || "Buang")}</button>` : ""}<span style="flex:1"></span><button type="button" class="kk-btn" data-a="tutupModal">Batal</button><button type="submit" class="kk-btn pri">${E(opts.simpan || "Simpan")}</button></div>` : ""}</form>`;
  m.classList.add("on");
  const f = m.querySelector("form");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const b = f.querySelector("button[type=submit]"); b.disabled = true; const asal = b.textContent; b.textContent = "Menyimpan…";
    try { if ((await onSubmit(f)) !== false) tutupModal(); } catch (err) { toast(err.message, 5000); }
    b.disabled = false; b.textContent = asal;
  };
  KK._buang = opts.buang || null;
  setTimeout(() => { const x = f.querySelector("input:not([type=hidden]),select,textarea"); if (x && !opts.tanpaFokus) x.focus(); }, 30);
  return f;
}
function tutupModal() { $("#kk-modal").classList.remove("on"); $("#kk-modal").innerHTML = ""; }
let sahKiraan = 0;
function sahkan(teks, fn, label) {
  modal("Sahkan", `<p class="kk-p">${teks}</p>`, async () => { await fn(); }, { simpan: label || "Ya, teruskan", tanpaFokus: true });
}

/* ---------------- carian murid (komponen) ---------------- */
function cariMuridHtml(name, tapis) {
  return `<div class="kk-cari" data-tapis="${E(tapis || "")}"><input type="search" placeholder="Taip nama, kelas atau No. KP" data-cari="${name}" autocomplete="off"><input type="hidden" name="${name}"><div class="kk-cari-h"></div></div>`;
}
function cariMurid(q, n) {
  q = String(q || "").toUpperCase().trim(); if (q.length < 2) return [];
  const kq = kpOf(q);
  return KK.murid.filter((m) => m.nama.includes(q) || m.kelas.includes(q) || (kq.length >= 4 && m.kp.includes(kq))).slice(0, n || 12);
}

/* ---------------- tindakan (delegasi) ---------------- */
const A = {
  bukaMenu: () => document.body.classList.add("kk-menu-on"),
  tutupMenu: () => document.body.classList.remove("kk-menu-on"),
  tutupModal: () => tutupModal(),
  togolGrp: (el) => togolGrp(el),
  modalBuang: async () => { if (KK._buang) { try { await KK._buang(); tutupModal(); } catch (e) { toast(e.message, 5000); } } },
  pergi: (el) => pergi(el.dataset.r, el.dataset.q ? JSON.parse(el.dataset.q) : null)
};
const ONCHANGE = {
  tukarUnit: (el) => pergi(KK.route, Object.assign({}, KK.q, { unit: el.value }))
};
function pasangDelegasi() {
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-a]"); if (!el) return;
    if (el.tagName === "SELECT" || (el.tagName === "INPUT" && el.type !== "checkbox" && el.type !== "button")) return;
    const fn = A[el.dataset.a]; if (!fn) return;
    if (el.tagName === "A" || el.tagName === "BUTTON" || el.tagName === "TR") e.preventDefault();
    Promise.resolve(fn(el, e)).catch((err) => toast(err.message, 5000));
  });
  document.addEventListener("change", (e) => {
    const el = e.target; const fn = ONCHANGE[el.dataset.a]; if (fn) Promise.resolve(fn(el, e)).catch((err) => toast(err.message, 5000));
  });
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.cari !== undefined) {
      const box = el.closest(".kk-cari"), h = box.querySelector(".kk-cari-h"), tapis = box.dataset.tapis;
      let hasil = cariMurid(el.value, 40);
      if (tapis && KK._tapisCari && KK._tapisCari[tapis]) hasil = hasil.filter(KK._tapisCari[tapis]);
      h.innerHTML = hasil.slice(0, 12).map((m) => `<button type="button" data-a="pilihCari" data-k="${E(m.k)}">${E(m.nama)} <small>${E(m.kelas)}</small></button>`).join("") || (el.value.length >= 2 ? `<div class="kk-cari-x">Tiada padanan.</div>` : "");
      box.querySelector("input[type=hidden]").value = "";
    }
    const fn = ONCHANGE[el.dataset.i]; if (fn) fn(el, e);
  });
  A.pilihCari = (el) => {
    const box = el.closest(".kk-cari"), m = KK.muridMap.get(el.dataset.k); if (!m) return;
    box.querySelector("input[type=hidden]").value = m.k;
    box.querySelector("input[type=search]").value = m.nama + " (" + m.kelas + ")";
    box.querySelector(".kk-cari-h").innerHTML = "";
    if (box.dataset.tapis && KK._lepasCari && KK._lepasCari[box.dataset.tapis]) KK._lepasCari[box.dataset.tapis](m, box);
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#kk-modal").classList.contains("on")) tutupModal(); });
  window.addEventListener("hashchange", render);
}

/* ---------------- Excel & PDF (dimuat bila perlu) ---------------- */
function muatSkrip(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function sediaXlsx() {
  if (typeof XLSX !== "undefined") return;
  for (const u of ["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js", "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"]) {
    try { await muatSkrip(u); if (typeof XLSX !== "undefined") return; } catch (e) {}
  }
  throw new Error("Pustaka Excel gagal dimuatkan. Semak sambungan internet.");
}
async function eksportExcel(namaFail, tajukHelaian, baris) {
  await sediaXlsx();
  const ws = XLSX.utils.aoa_to_sheet(baris), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, tajukHelaian.slice(0, 30));
  XLSX.writeFile(wb, namaFail.replace(/[^\w\- ]+/g, "").replace(/\s+/g, "-") + ".xlsx");
}
function cetakHtml(tajuk, badan) {
  const css = `@page{size:A4;margin:14mm}*{box-sizing:border-box}body{margin:0;font:12px/1.45 Arial,Helvetica,sans-serif;color:#111}
  .hal{page-break-after:always}.hal:last-child{page-break-after:auto}h1{font-size:15px;text-align:center;margin:10px 0 2px}h2{font-size:13px;text-align:center;margin:0 0 10px;font-weight:normal}
  .kop{display:flex;gap:12px;align-items:center;border-bottom:2px solid #1E3A8A;padding-bottom:8px}.kop img{width:52px;height:52px;object-fit:contain}.kop b{font-size:15px;display:block}
  table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#EEF2FA}.c{text-align:center}
  .tt{display:flex;justify-content:space-between;margin-top:36px}.kecil{font-size:10px;color:#555}.gbr{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gbr img{width:100%;height:150px;object-fit:cover;border:1px solid #ccc}`;
  const html = `<!doctype html><html lang="ms"><head><meta charset="utf-8"><title>${E(tajuk)}</title><style>${css}</style></head><body>${badan}</body></html>`;
  const ifr = document.createElement("iframe");
  ifr.setAttribute("aria-hidden", "true"); ifr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(ifr);
  const d = ifr.contentDocument; d.open(); d.write(html); d.close();
  const go = () => { try { ifr.contentWindow.focus(); ifr.contentWindow.print(); } catch (e) { toast("Pelayar ini tidak membenarkan cetakan. Buka dalam Chrome."); } setTimeout(() => ifr.remove(), 60000); };
  const imgs = Array.from(d.images).filter((i) => !i.complete);
  if (imgs.length) { let n = imgs.length; imgs.forEach((i) => { i.onload = i.onerror = () => { if (--n === 0) go(); }; }); setTimeout(go, 3000); } else setTimeout(go, 150);
}
const kop = () => `<div class="kop"><img src="${E(typeof SCHOOL_LOGO_URL !== "undefined" ? SCHOOL_LOGO_URL : "")}" alt=""><div><b>${E(sekolahNama().toUpperCase())}</b><span>${E((KK.T.sekolah && KK.T.sekolah.alamat) || "")}</span></div></div>`;

/* pemilih guru: pengendali (selepas A & ONCHANGE ditakrif) */
ONCHANGE.pgTambah = (el) => { if (!el.value) return; const box = el.closest(".kk-pg"), L = pgNilai(box); if (!L.includes(el.value)) L.push(el.value); pgSet(box, L); };
A.pgBuang = (el) => { const box = el.closest(".kk-pg"); pgSet(box, pgNilai(box).filter((e) => e !== el.dataset.e)); };
