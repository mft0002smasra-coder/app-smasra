// Ujian pelayar: Index.html dengan google.script.run palsu yang memanggil Code.gs dalam emulator
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const { buat } = require("./mock");
const g = buat(); g.pasang();
const log = g._log.join("\n"), kA = log.match(/ADMIN = (\w+)/)[1];
// isi koding contoh
g.SS.AKTIF.getSheetByName("KODING").getRange(2, 1, 4, 5).setValues([[100, "PENTADBIRAN", "", "", ""], [100, "100-1", "Perundangan", "", ""], [100, "100-1", "100-1/4", "100-1/4/7", "Mesyuarat Kokurikulum"], [700, "700-4", "700-4/3", "700-4/3/3", "Bantuan murid"]]);
const html = fs.readFileSync(path.join(__dirname, "../Index.html"), "utf8");
const NM = path.join(__dirname, "node_modules");
const shot = path.join(__dirname, "shot"); fs.mkdirSync(shot, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const vp of [{ n: "desktop", w: 1350, h: 900 }, { n: "phone", w: 390, h: 844 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push(vp.n + ": " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) errs.push(vp.n + " console: " + m.text()); });
    await p.route("**/*", (r) => {
      const u = r.request().url();
      if (u.startsWith("http://app/")) return r.fulfill({ contentType: "text/html", body: html });
      let m;
      if ((m = u.match(/cdn\.jsdelivr\.net\/npm\/(bootstrap(?:-icons)?)@[\d.]+\/(.*)$/))) { const f = path.join(NM, m[1], m[2].split("?")[0]); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: "" }); }
      if (/lh3\.googleusercontent/.test(u)) return r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="46" fill="#0a7" /><text x="50" y="60" font-size="30" text-anchor="middle" fill="#fff">SMK</text></svg>' });
      return r.fulfill({ status: 404, body: "" });
    });
    await p.exposeFunction("__gas", (fn, args) => { try { return { ok: JSON.parse(JSON.stringify(g[fn].apply(null, args) ?? null)) }; } catch (e) { return { err: e.message }; } });
    await p.addInitScript(() => {
      const mk = (ok, fail) => new Proxy({}, { get: (_, k) => k === "withSuccessHandler" ? (f) => mk(f, fail) : k === "withFailureHandler" ? (f) => mk(ok, f) : (...a) => { window.__gas(k, a).then((r) => setTimeout(() => (r.err ? fail && fail(new Error(r.err)) : ok && ok(r.ok)), 10)); } });
      window.google = { script: { run: mk(null, null) } };
    });
    await p.goto("http://app/");
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${shot}/${vp.n}-1-login.png` });
    // ADMIN
    await p.selectOption("#lg-peranan", "ADMIN");
    await p.fill("#lg-kata", "salah"); await p.click("#f-login button[type=submit]"); await p.waitForTimeout(300);
    if (!/SALAH/.test(await p.textContent("#lg-ralat"))) errs.push("tiada mesej salah");
    await p.fill("#lg-kata", kA); await p.click("#f-login button[type=submit]"); await p.waitForTimeout(500);
    if (vp.n === "desktop") {
      // Tetapan
      await p.click('[data-bs-target="#t-tetapan"]'); await p.waitForTimeout(500);
      await p.fill("#tt-NAMA_SEKOLAH", "SMK Taman Contoh"); await p.fill("#tt-SINGKATAN", "smktc");
      await p.$eval("#tt-WARNA_UTAMA", (e) => { e.value = "#7a1631"; });
      await p.setInputFiles("#tt-logo-fail", { name: "logo.png", mimeType: "image/png", buffer: Buffer.from("x") });
      await p.click("#tt-logo-naik"); await p.waitForTimeout(400);
      await p.click("#f-tetapan button[type=submit]"); await p.waitForTimeout(400);
      await p.fill("#tt-staf", "Cikgu Aminah\nCikgu Badrul"); await p.click("#tt-staf-simpan"); await p.waitForTimeout(400);
      await p.screenshot({ path: `${shot}/${vp.n}-2-tetapan.png`, fullPage: true });
      if ((await p.textContent("#hd-nama")) !== "SMK Taman Contoh") errs.push("nama header tidak dikemas kini");
      // Daftar
      await p.click('[data-bs-target="#t-daftar"]'); await p.waitForTimeout(300);
      if ((await p.textContent("#df-prefix")) !== "SMKTC.") errs.push("prefix " + (await p.textContent("#df-prefix")));
      await p.fill("#df-ruj", "JPN.100-1/4/7 (3)"); await p.fill("#df-dari", "JPN Melaka"); await p.fill("#df-perkara", "Mesyuarat <script>x</script> Kokurikulum Daerah");
      await p.selectOption("#df-pilih-staf", "Cikgu Aminah"); await p.selectOption("#df-pilih-staf", "Cikgu Badrul"); if ((await p.inputValue("#df-rujuk")) !== "Cikgu Aminah, Cikgu Badrul") errs.push("pilih staf");
      await p.fill("#df-perkara", "Mesyuarat Kokurikulum Daerah"); await p.waitForTimeout(1200);
      if ((await p.inputValue("#df-kod")) !== "100-1/4/7") errs.push("kod auto: " + (await p.inputValue("#df-kod")));
      if (!(await p.isVisible("#df-auto"))) errs.push("lencana AUTO tiada");
      await p.screenshot({ path: `${shot}/${vp.n}-3a-auto.png` });
      await p.fill("#df-perkara", "Mesyuarat <script>x</script> Kokurikulum Daerah");
      await p.click("#df-cari-kod"); await p.waitForTimeout(400); await p.fill("#mk-kata", "koku"); await p.waitForTimeout(600);
      await p.screenshot({ path: `${shot}/${vp.n}-3-kod.png` });
      await p.click('#mk-isi [data-kod="100-1/4/7"]'); await p.waitForTimeout(400);
      if (await p.isVisible("#df-auto")) errs.push("AUTO masih selepas pilih manual");
      await p.setInputFiles("#df-fail", { name: "surat.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF") });
      await p.click("#f-daftar button[type=submit]"); await p.waitForTimeout(600);
      await p.screenshot({ path: `${shot}/${vp.n}-4-daftar.png` });
      // Buku daftar
      await p.click('[data-bs-target="#t-buku"]'); await p.click("#bk-papar"); await p.waitForTimeout(500);
      const rows = await p.$$eval("#bk-isi tr", (t) => t.length); if (rows !== 1) errs.push("buku rows " + rows);
      if (await p.$("#bk-isi script")) errs.push("XSS: script dirender");
      await p.screenshot({ path: `${shot}/${vp.n}-5-buku.png` });
      // edit
      await p.click("[data-edit='0']"); await p.waitForTimeout(300);
      await p.fill("#df-dari", "PPD Alor Gajah");
      await p.fill("#df-kod", "SMKTC.100-1/4/7"); await p.dispatchEvent("#df-kod", "change");
      if ((await p.inputValue("#df-kod")) !== "100-1/4/7") errs.push("awalan kod tidak dibuang: " + (await p.inputValue("#df-kod")));
      await p.click("#f-daftar button[type=submit]"); await p.waitForTimeout(800);
      if (!/SMKTC\.100-1\/4\/7/.test(await p.textContent("#bk-isi"))) errs.push("kod tidak dipapar selepas edit");
      if (!/PPD Alor Gajah/.test(await p.textContent("#bk-isi"))) errs.push("edit tidak tersimpan");
      // Fail surat
      await p.click('[data-bs-target="#t-fail"]'); await p.waitForTimeout(300);
      await p.selectOption("#fs-fungsi", "100"); await p.waitForTimeout(500);
      await p.selectOption("#fs-kod", "100-1/4/7"); await p.waitForTimeout(500);
      if (!/SMKTC\.100-1\/4\/7/.test(await p.textContent("#fs-nofail"))) errs.push("nofail");
      await p.screenshot({ path: `${shot}/${vp.n}-6-fail.png` });
      // Koding
      await p.click('[data-bs-target="#t-koding"]'); await p.click("#kd-cari"); await p.waitForTimeout(500);
      await p.screenshot({ path: `${shot}/${vp.n}-7-koding.png` });
      await p.click("#btn-keluar"); await p.waitForTimeout(300);
    } else {
      await p.click('[data-bs-target="#t-daftar"]'); await p.waitForTimeout(300);
      await p.screenshot({ path: `${shot}/${vp.n}-2-daftar.png`, fullPage: true });
      await p.click("#btn-keluar"); await p.waitForTimeout(300);
    }
    // USER
    await p.selectOption("#lg-peranan", "USER"); await p.click("#f-login button[type=submit]"); await p.waitForTimeout(500);
    const nampak = await p.$$eval("#tabs li", (l) => l.filter((x) => x.style.display !== "none").map((x) => x.textContent.trim()));
    if (nampak.length !== 2) errs.push("USER tabs " + nampak.join(","));
    await p.fill("#cr-kata", "kokurikulum"); await p.click("#cr-cari"); await p.waitForTimeout(500);
    await p.screenshot({ path: `${shot}/${vp.n}-8-cari.png`, fullPage: true });
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (sw > 0) errs.push(vp.n + " scroll mendatar " + sw);
    await ctx.close();
  }
  await b.close();
  console.log(errs.length ? "RALAT:\n" + errs.join("\n") : "UI ok");
})();
