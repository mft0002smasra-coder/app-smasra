# eDaftar Surat — Panduan Pemasangan untuk Sekolah

Sistem daftar surat masuk sekolah yang berjalan di Google Sheets dan Google Apps Script. Ia percuma dan tidak memerlukan pelayan.
Nama sekolah, logo, singkatan nombor fail, warna, senarai staf dan kata laluan ditetapkan **dalam sistem**, jadi tiada kod yang perlu diubah.

## Kandungan pakej

| Fail | Kegunaan |
|---|---|
| `Code.gs` | Kod pelayan (Apps Script) |
| `Index.html` | Paparan sistem |
| `appsscript.json` | Tetapan projek Apps Script |
| `Templat eDaftar Surat.xlsx` | Pangkalan data kosong, dengan tab SURAT, KODING, STAF, TETAPAN dan LOG. Koding fail sekolah (1,253 baris) sudah diisi. |

## Peranan pengguna

| Peranan | Kata laluan | Boleh buat |
|---|---|---|
| PENGGUNA | Tiada | Carian surat, carian koding |
| PENTADBIR | Ya | Semua di atas, serta Buku Daftar dan Fail Surat |
| ADMIN | Ya | Semua, serta daftar/kemas kini/padam surat dan Tetapan |

## Langkah pemasangan (±15 minit)

1. **Sediakan Google Sheet.** Gunakan akaun Google sekolah (cth. akaun pejabat @moe-dl.edu.my).
   - Muat naik `Templat eDaftar Surat.xlsx` ke Google Drive.
   - Buka fail itu, kemudian pilih **File → Save as Google Sheets**.
   - Gunakan Google Sheet yang baru itu dan abaikan fail .xlsx.
2. **Buka Apps Script.** Dalam Google Sheet itu, pilih **Extensions → Apps Script**.
3. **Tampal kod.**
   - `Code.gs`: padam isi asal, kemudian tampal semua kandungan `Code.gs`.
   - Klik **+ → HTML**, namakan fail itu **`Index`** (tanpa .html), kemudian tampal kandungan `Index.html`.
   - Pilih **Project Settings (⚙)**, tandakan **Show "appsscript.json" manifest file in editor**, kembali ke Editor, buka `appsscript.json`, kemudian tampal kandungannya.
   - Klik **Save (💾)**.
4. **Jalankan pemasangan.**
   - Di bar atas, pilih fungsi **`pasang`**, kemudian klik **Run**.
   - Klik **Review permissions**, pilih akaun anda, kemudian **Advanced → Go to … (unsafe) → Allow**.
   - Buka **Execution log**. Catat **kata laluan sementara ADMIN dan PENTADBIR** yang dipaparkan.
5. **Terbitkan Web App.**
   - Pilih **Deploy → New deployment → ⚙ Web app**.
   - *Execute as*: **Me**.
   - *Who has access*: pilih **Anyone** (semua orang yang ada pautan), atau **Anyone within [domain]** untuk warga sekolah sahaja.
   - Klik **Deploy**, kemudian salin **Web app URL**. Itulah pautan sistem.
6. **Tetapkan sistem.**
   - Buka URL itu dan log masuk sebagai **ADMIN** dengan kata laluan sementara.
   - Buka tab **TETAPAN**, kemudian isi:
     - nama sekolah;
     - singkatan (cth. `SMKBB` → nombor fail `SMKBB.100-1/4/7`);
     - warna.
   - Muat naik logo.
   - Masukkan senarai staf.
   - Tukar kata laluan **ADMIN** dan **PENTADBIR**.

Siap. Kongsi URL kepada guru. Guru log masuk sebagai PENGGUNA untuk mencari surat.

## Kemas kini kod pada masa depan

Gantikan `Code.gs` dan `Index`, kemudian **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**. URL kekal sama, dan data serta tetapan tidak terjejas.

## Soalan lazim

**Terlupa kata laluan ADMIN?** Buka Apps Script, pilih fungsi `setSemulaKataLaluanAdmin`, klik **Run**, kemudian lihat kata laluan baharu dalam Execution log.

**Sudah ada eDaftar Surat versi lama (Google Sheet dengan tab "Form Responses 1" / "DATA MASTER")?**
- Log masuk sebagai ADMIN, buka **TETAPAN → Import daripada Google Sheet eDaftar lama**, tampal pautan Sheet lama, kemudian klik **Import**.
- Surat, koding dan senarai staf akan disalin. Rekod yang sama tidak diulang.
- Akaun yang memasang sistem mesti ada akses kepada Sheet lama.

**Di mana fail surat disimpan?** Secara asal, fail surat disimpan dalam folder Google Drive bernama *eDaftar Surat - (singkatan)*. Folder ini dicipta secara automatik di sebelah Google Sheet.

Untuk guna folder sendiri, buka **TETAPAN → Folder simpanan fail surat**, tampal pautan folder Drive, kemudian klik **Tetapkan**. Akaun yang deploy sistem mesti ada akses Editor pada folder itu.

**Kod fail automatik?** Ya. Selepas Perkara diisi, sistem mencadangkan kod fail dan menandakannya **AUTO**.
- Cadangan ini berdasarkan surat lepas yang serupa dan teks koding.
- Sistem juga memaparkan beberapa cadangan lain yang boleh diklik.
- Kalau tidak setuju dengan cadangan, klik **Cari kod**.
- Ketepatan cadangan bertambah apabila lebih banyak surat didaftarkan dengan kod.

**Boleh ubah koding fail?** Boleh. Edit terus tab **KODING** dalam Google Sheet.
- Lajur: FUNGSI, AKTIVITI, SUB-AKTIVITI, TRANSAKSI/FAIL, KETERANGAN.
- Perubahan akan dipaparkan dalam masa 30 minit (cache), atau serta-merta selepas Deploy versi baharu.

**Ubah tetapan terus dalam tab TETAPAN Sheet?** Boleh, tetapi perubahan mengambil masa hingga 10 minit untuk dipaparkan. Lebih mudah ubah melalui tab TETAPAN dalam sistem.

**No. Surat automatik?** Sistem mencadangkan nombor seterusnya dalam format `BBMMYY` (cth. `071226` ialah surat ke-7, Disember 2026). Admin masih boleh menukarnya. Cadangan ini boleh dimatikan dalam Tetapan.

**Data ditampal terus ke Google Sheet?** Sistem membaca kod fail dengan atau tanpa awalan sekolah (`SMASRA.100-1/4/7` atau `100-1/4/7`), dan No. Surat yang hilang sifar hadapan (`11226`). Tekan **TETAPAN &rarr; Baiki data** sekali untuk kemaskan data dalam Sheet.

**Data baru tidak muncul?** Semua surat dimuatkan ke pelayar sekali semasa log masuk, supaya carian, Buku Daftar dan Fail Surat serta-merta.
- Surat yang anda daftar atau edit sendiri akan terus dipaparkan.
- Untuk melihat surat yang baru didaftar oleh admin lain, tekan butang 🔄 di atas kanan.

## Keselamatan

- Kata laluan disimpan dalam bentuk *hash* (SHA-256 bergaram) dalam Script Properties, bukan dalam Sheet.
- Log masuk dikunci 15 minit selepas 5 cubaan gagal.
- Semua tindakan ADMIN direkodkan dalam tab **LOG**.
- Jangan kongsi akses *edit* Google Sheet kepada pengguna biasa. Mereka hanya perlukan URL sistem.

## Ujian (pembangun)

```
cd ujian && npm i bootstrap@5.3.3 bootstrap-icons@1.11.3 playwright
node unit.js   # 26 ujian fungsi pelayan
node ui.js     # ujian paparan (desktop + telefon)
```

Pakej siap untuk diberi kepada sekolah lain: `eDaftar-Surat-untuk-sekolah.zip`.
