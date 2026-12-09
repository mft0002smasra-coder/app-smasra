/* koku-pilih.js — Murid memilih unit kokurikulum (awam, disahkan dengan No. KP) */
"use strict";
(function () {
  const $ = (s) => document.querySelector(s);
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const JN = { kelab: "Kelab & Persatuan", beruniform: "Badan Beruniform", sukan: "Sukan & Permainan" };
  const JW = { kelab: "#F472B6", beruniform: "#A78BFA", sukan: "#34D399" };
  const S = { info: null, kp: "", murid: null, pilih: {}, asal: {} };
  const ralat = (m) => { const r = $("#ralat"); r.textContent = m || ""; r.classList.toggle("hidden", !m); };
  const api = () => window.KK_API_URL;
  const ok = () => /^https:\/\/script\.google\.com\//.test(api() || "");
  async function get(p) { const r = await fetch(api() + "?" + new URLSearchParams(Object.assign({ _ts: Date.now() }, p)), { cache: "no-store" }); return r.json(); }
  async function mula() {
    if (!ok()) { ralat("Sistem pendaftaran belum disambungkan. Hubungi guru kokurikulum."); $("#f-kp").classList.add("hidden"); return; }
    try {
      S.info = await get({ action: "pilihInfo" });
      if (!S.info.ok || !S.info.buka) { ralat("Pendaftaran kokurikulum belum dibuka atau sudah ditutup." + (S.info.pengumuman ? " " + S.info.pengumuman : "")); $("#f-kp").classList.add("hidden"); return; }
      $("#ey").textContent = "PENDAFTARAN KOKU " + S.info.tahun + (S.info.tutup ? " · TUTUP " + S.info.tutup : "");
      if (S.info.pengumuman) $("#umum").textContent = S.info.pengumuman;
    } catch (e) { ralat("Tiada sambungan ke pelayan. Cuba lagi sebentar."); }
  }
  $("#f-kp").onsubmit = async (e) => {
    e.preventDefault(); ralat("");
    const kp = $("#kp").value.replace(/[^0-9A-Za-z]/g, "");
    if (kp.length < 6) return ralat("Masukkan No. KP yang sah.");
    const b = e.target.querySelector("button"); b.disabled = true; b.textContent = "Menyemak…";
    try {
      const j = await get({ action: "semakMurid", kp });
      if (!j.ok) throw new Error(j.message);
      S.kp = kp; S.murid = j.murid; S.asal = j.pilihan || {}; S.pilih = Object.assign({}, S.asal);
      S.info = await get({ action: "pilihInfo" });
      $("#f-kp").classList.add("hidden"); $("#langkah2").classList.remove("hidden");
      $("#nama").textContent = j.murid.nama; $("#kelas").textContent = j.murid.kelas + " · No. KP disahkan";
      $("#av").textContent = j.murid.nama.split(" ").slice(0, 2).map((w) => w[0]).join("");
      lukis();
    } catch (err) { ralat(err.message || "Gagal menyemak."); }
    b.disabled = false; b.textContent = "Teruskan";
  };
  function lukis() {
    const t = +(String(S.murid.kelas).match(/^\s*(\d)/) || [0, 0])[1];
    $("#senarai").innerHTML = (S.info.jenis || ["kelab", "beruniform", "sukan"]).map((j) => {
      const us = (S.info.unit || []).filter((u) => u.jenis === j && (!u.tingkatan.length || u.tingkatan.includes(t))).sort((a, b) => a.nama.localeCompare(b.nama));
      return `<div class="kat"><b style="color:${JW[j]}">${E(JN[j])}</b><small>${S.asal[j] ? "sudah berdaftar · boleh tukar" : "pilih 1"}</small></div>` +
        (us.map((u) => { const baki = u.kuota ? u.kuota - u.bil : null, milik = S.asal[j] === u.id, penuh = baki !== null && baki <= 0 && !milik;
          return `<button type="button" class="pil" style="--w:${JW[j]}" data-j="${j}" data-u="${E(u.id)}" aria-pressed="${S.pilih[j] === u.id}" ${penuh ? "disabled" : ""}><span class="r"></span><span class="n">${E(u.nama)}</span><small>${penuh ? "PENUH" : baki === null ? "" : baki + " tempat lagi"}</small></button>`; }).join("") || `<p>Tiada unit dibuka.</p>`);
    }).join("");
  }
  $("#senarai").onclick = (e) => { const b = e.target.closest(".pil"); if (!b || b.disabled) return; S.pilih[b.dataset.j] = b.dataset.u; lukis(); };
  $("#hantar").onclick = async (e) => {
    ralat(""); const b = e.target; b.disabled = true; b.textContent = "Menghantar…";
    try {
      const r = await fetch(api(), { method: "POST", body: JSON.stringify({ action: "pilihKoku", kp: S.kp, pilihan: S.pilih }) });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      const nama = (id) => ((S.info.unit || []).find((u) => u.id === id) || {}).nama || "";
      const s = $("#siap"); s.classList.remove("hidden");
      s.innerHTML = "<b>Pilihan anda telah disimpan.</b><br>" + Object.keys(S.pilih).map((k) => E(JN[k]) + ": " + E(nama(S.pilih[k]))).join("<br>");
      S.asal = Object.assign({}, S.pilih); S.info = await get({ action: "pilihInfo" }); lukis();
    } catch (err) { ralat(err.message || "Gagal menghantar. Cuba lagi."); }
    b.disabled = false; b.textContent = "Hantar pilihan";
  };
  mula();
})();
