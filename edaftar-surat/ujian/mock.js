// Emulator Apps Script ringkas untuk eDaftar Surat
const vm = require("vm"), fs = require("fs"), crypto = require("crypto");
function sheet(nama, ss) {
  const sh = { nama, data: [] };
  const pad = () => { const w = Math.max(0, ...sh.data.map((r) => r.length)); sh.data.forEach((r) => { while (r.length < w) r.push(""); }); };
  const range = (r, c, nr, nc) => {
    const rg = {
      getValues: () => { const o = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = (sh.data[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? "" : v); } o.push(row); } return o; },
      setValues: (v) => { if (v.length !== nr || v[0].length !== nc) throw new Error(`dimensi ${v.length}x${v[0].length} != ${nr}x${nc}`); for (let i = 0; i < v.length; i++) { while (sh.data.length < r + i) sh.data.push([]); for (let j = 0; j < v[i].length; j++) sh.data[r - 1 + i][c - 1 + j] = v[i][j]; } pad(); return rg; },
      setValue: (v) => rg.setValues([[v]]),
      clearContent: () => { for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (sh.data[r - 1 + i]) sh.data[r - 1 + i][c - 1 + j] = ""; return rg; },
      setFontWeight: () => rg, setBackground: () => rg, setFontColor: () => rg, setNumberFormat: () => rg
    };
    return rg;
  };
  const a1 = (s) => { const m = s.match(/^([A-Z]+)(\d*)(?::([A-Z]+)(\d*))?$/); const col = (x) => x.split("").reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0); const r1 = +m[2] || 1, c1 = col(m[1]), c2 = m[3] ? col(m[3]) : c1, r2 = m[4] ? +m[4] : (m[2] ? r1 : Math.max(sh.data.length, 1)); return range(r1, c1, r2 - r1 + 1, c2 - c1 + 1); };
  Object.assign(sh, {
    getName: () => nama,
    getLastRow: () => { for (let i = sh.data.length; i > 0; i--) if (sh.data[i - 1].some((v) => v !== "" && v != null)) return i; return 0; },
    getLastColumn: () => Math.max(0, ...sh.data.map((r) => { for (let j = r.length; j > 0; j--) if (r[j - 1] !== "") return j; return 0; })),
    getRange: (a, b, c, d) => typeof a === "string" ? a1(a) : range(a, b, c || 1, d || 1),
    getDataRange: () => range(1, 1, Math.max(sh.getLastRow(), 1), Math.max(sh.getLastColumn(), 1)),
    appendRow: (row) => { sh.data.splice(sh.getLastRow(), 0, row.slice()); pad(); },
    deleteRow: (r) => { sh.data.splice(r - 1, 1); },
    setFrozenRows: () => {}
  });
  return sh;
}
function spreadsheet(id) {
  const ss = { tabs: [] };
  Object.assign(ss, {
    getId: () => id, getUrl: () => "https://docs.google.com/spreadsheets/d/" + id,
    getSheetByName: (n) => ss.tabs.find((t) => t.nama === n) || null,
    insertSheet: (n) => { const s = sheet(n, ss); ss.tabs.push(s); return s; },
    setSpreadsheetTimeZone: () => {}
  });
  return ss;
}
function buat() {
  const SS = { AKTIF: spreadsheet("AKTIF") }, props = {}, cache = {}, fail = [];
  const bytes = (b) => Array.from(b).map((x) => (x > 127 ? x - 256 : x));
  const ctx = {
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => SS.AKTIF, openById: (id) => { if (!SS[id]) throw new Error("tiada " + id); return SS[id]; } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; }, remove: (k) => { delete cache[k]; }, getAll: (ks) => { const o = {}; ks.forEach((k) => { if (k in cache) o[k] = cache[k]; }); return o; }, putAll: (o) => { Object.assign(cache, o); } }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    Utilities: {
      formatDate: (d, tz, f) => { const p = (n) => String(n).padStart(2, "0"); const s = { yyyy: d.getFullYear(), yy: p(d.getFullYear() % 100), MM: p(d.getMonth() + 1), dd: p(d.getDate()), HH: p(d.getHours()), H: String(d.getHours()), mm: p(d.getMinutes()) }; return f.replace(/yyyy|yy|MM|dd|HH|H|mm/g, (k) => s[k]); },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (alg, v) => bytes(crypto.createHash("sha256").update(typeof v === "string" ? Buffer.from(v, "utf8") : Buffer.from(v.map((x) => x & 255))).digest()),
      base64Encode: (b) => Buffer.from(b.map((x) => x & 255)).toString("base64"),
      base64Decode: (s) => bytes(Buffer.from(s, "base64")),
      newBlob: (b, mime, nama) => ({ getBytes: () => bytes(Buffer.from(String(b))), b, mime, nama }),
      DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 }
    },
    DriveApp: {
      getFolderById: (id) => folder(id), createFolder: () => folder("FOLDER"),
      getFileById: () => ({ getParents: () => ({ hasNext: () => false }), getLastUpdated: () => new Date(ctx._dikemaskini || 1) }), getRootFolder: () => ({ removeFolder: () => {} }),
      Access: { ANYONE_WITH_LINK: 1 }, Permission: { VIEW: 1 }
    },
    HtmlService: { createTemplateFromFile: () => ({ evaluate: () => { const o = { setTitle: (t) => { o.title = t; return o; }, addMetaTag: () => o, setFaviconUrl: (u) => { if (!/\.(png|ico|jpe?g|gif)$/i.test(u)) throw new Error("The favicon icon image type is not supported."); o.favicon = u; return o; }, setXFrameOptionsMode: () => o }; return o; } }), XFrameOptionsMode: { ALLOWALL: 1 } },
    ScriptApp: { getService: () => ({ getUrl: () => "https://script/exec" }) },
    Logger: { log: (m) => ctx._log.push(m) }, _log: []
  };
  function folder(id) { if (id === "TIADA_AKSES_xxxxxxxxxxxxxxx") throw new Error("no access"); return { getName: () => "Folder " + id, moveTo: () => {}, getId: () => id, getUrl: () => "https://drive/" + id, addFolder: () => {}, createFile: (b) => { fail.push(b); const fid = "F" + fail.length; return { getId: () => fid, getUrl: () => "https://drive.google.com/file/d/" + fid + "/view", setSharing: () => {} }; } }; }
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(__dirname + "/../Code.gs", "utf8"), ctx);
  ctx.SS = SS; ctx.props = props; ctx.cache = cache; ctx.failDrive = fail; ctx.spreadsheet = spreadsheet;
  return ctx;
}
module.exports = { buat };
