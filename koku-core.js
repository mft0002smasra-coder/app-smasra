/* koku-core.js — rujukan PAJSK (daripada Sistem Pengurusan PAJSK Bersepadu) + enjin KC. Dikongsi oleh koku.js. */
/* ============================================================
   ref.js - Jadual rujukan PAJSK (daripada data/data.md)
   ============================================================ */
(function (root) {
  'use strict';
  const R = {};

  R.JENIS = ['Kelab dan Persatuan', 'Badan Beruniform', 'Sukan dan Permainan'];
  R.JENIS_KEY = { 'Kelab dan Persatuan': 'kelab', 'Badan Beruniform': 'pbb', 'Sukan dan Permainan': 'sukan' };
  R.JENIS_SHORT = { 'Kelab dan Persatuan': 'Kelab', 'Badan Beruniform': 'Unit Beruniform', 'Sukan dan Permainan': 'Sukan' };
  R.JENIS_WARNA = { 'Kelab dan Persatuan': '#e91e8c', 'Badan Beruniform': '#7e3ff2', 'Sukan dan Permainan': '#14a44d' };

  R.PERINGKAT_SEKOLAH = ['SR', 'SM', 'STAM'];
  R.TINGKATAN = {
    SR: ['Tahun 4', 'Tahun 5', 'Tahun 6'],
    SM: ['Tingkatan 1', 'Tingkatan 2', 'Tingkatan 3', 'Tingkatan 4', 'Tingkatan 5'],
    STAM: ['STAM']
  };
  R.SEMUA_TINGKATAN = [].concat(R.TINGKATAN.SR, R.TINGKATAN.SM, R.TINGKATAN.STAM);
  R.JANTINA = ['Lelaki', 'Perempuan'];

  /* ---------- SEGAK / BMI ---------- */
  R.STATUS_BMI = ['Kurus', 'Normal', 'Berlebihan Berat Badan', 'Obes'];
  R.STATUS_SEGAK = ['Cergas', 'Kurang Cergas', 'Tidak Cergas'];

  /* ---------- Senarai aktiviti (Jadual 24, 25, 26) ---------- */
  R.AKTIVITI = {
    'Badan Beruniform': {
      'Kementerian Pendidikan Malaysia': ['Kadet Remaja Sekolah', 'Pancaragam/Concert Band/Wind Orchestra'],
      'Kementerian / Jabatan Kerajaan': [
        'Angkatan Pertahanan Awam Malaysia', 'Kadet Bomba dan Penyelamat Malaysia', 'Kadet Jabatan Pengangkutan Jalan',
        'Kadet Koreksional', 'Kor Kadet Polis', 'Pasukan Kadet Bersatu Malaysia (Darat)',
        'Pasukan Kadet Bersatu Malaysia (Laut)', 'Pasukan Kadet Bersatu Malaysia (Udara)'],
      'Badan Bukan Kerajaan': [
        'Persekutuan Pengakap Malaysia', 'Persatuan Pandu Puteri Malaysia', 'Pergerakan Puteri Islam Malaysia (PPIM)',
        'Bulan Sabit Merah Malaysia (BSMM)', 'St. John Ambulans Malaysia (SJAM)', 'Briged Putera Malaysia (Boys Brigade)',
        'Briged Puteri Malaysia (Girls Brigade)', 'Briged Bakti Malaysia', 'Persatuan RIMAP Malaysia', 'Joyful Vanguard']
    },
    'Kelab dan Persatuan': {
      'Bahasa': ['Bahasa Arab', 'Bahasa Cina', 'Bahasa dan Kesusasteraan', 'Bahasa Iban', 'Bahasa Inggeris', 'Bahasa Jepun',
        'Bahasa Jerman', 'Bahasa Kadazan', 'Bahasa Korea', 'Bahasa Melayu', 'Bahasa Perancis', 'Bahasa Tamil'],
      'STEM dan TVET': ['Lukisan Kejuruteraan', 'Sains, Teknologi, Kejuruteraan dan Matematik (STEM)/Solar', 'Astronomi/Falak',
        'Avionik', 'Cyber Kids', 'F1 in School', 'Inovasi/Reka Cipta/Reka Bentuk dan Teknologi', 'Komputer/ICT',
        'Remaja Udara', 'Robotik', 'Fotonik', 'Juru Ukur', 'Pembinaan CIDB'],
      'Sains Sosial': ['Geografi', 'Pertanian', 'Sejarah', 'Sivik/Moral', 'Tingkatan 6 (PERTINA)', 'Kepimpinan',
        'Keselamatan Jalan Raya', 'Kesihatan', 'Pelancongan', 'Pencegahan Jenayah', 'Pengguna', 'Sains Kemasyarakatan'],
      'Keagamaan': ['Kemahiran Al-Quran/Hafazan/Nadi Huffaz/Nadi Qurra\'', 'Tarannum dan Qiraat', 'Agama Buddha', 'Agama Hindu',
        'Agama Islam', 'Agama Kristian', 'Ulul Albab'],
      'Kenegaraan': ['Malaysiaku', 'Perpaduan', 'Rukun Negara'],
      'Kerjaya': ['Doktor Muda', 'Fotografi', 'Juruterbang', 'Katering', 'Kerjaya', 'Pemimpin Muda Sukan (QM)', 'Audio Visual',
        'TV Pusat Sumber Sekolah (TVPSS)'],
      'Kebajikan dan Hobi': ['NILAM', 'Filateli (Kumpul Setem)', 'Interact/Lion/Leo/Rotary', 'Joran', 'Numesmatik (Kumpul Syiling)',
        'UNESCO', 'Kembara', 'Skim Pinjaman Buku Teks', 'Kelab Rakan Muda'],
      'Alam Sekitar': ['Alam Sekitar', 'Keceriaan/Landskap', 'Kitar Semula', 'Briged Sungai'],
      'Kesenian': ['Seni Muzik', 'Seni Tari', 'Seni Teater', 'Seni Visual'],
      'Keusahawanan': ['Pelaburan Bijak PNB', 'Perdagangan', 'Ekonomi', 'Leaderonomics', 'Koperasi Sekolah',
        'Usahawan Muda/Tunas Niaga', 'Akaun', 'Kewangan']
    },
    'Sukan dan Permainan': {
      'Kemahiran': ['Baling Damak', 'Billiard', 'Boccia', 'Boling', 'Boling Padang', 'Boules', 'Catur', 'Dam', 'Gasing', 'Gimnastik',
        'Golf', 'Lompat Tali', 'Meluncur', 'Memanah', 'Menembak', 'Orienteering (Pandu arah)', 'Stacking Sports',
        'Sukan Bermotor', 'Sukan Ekuestrian', 'Sukan Gelongsor', 'Sukan Memancing', 'Sukan Rekreasi', 'Sukan Tarian',
        'Sukan Tradisional'],
      'Air': ['Akuatik', 'Belayar', 'Berkanu', 'Luncur', 'Mendayung', 'Sukan Bot Laju', 'Sukan dalam Air', 'Perahu Naga'],
      'Tempur': ['Aikido', 'Capoiera', 'Hapkido', 'Sambo', 'Judo', 'Karate', 'Kempo', 'Kendo', 'Tinju', 'Silambam', 'Silat',
        'Taekwondo', 'Wushu', 'Jujitsu', 'Vovinam', 'Lawan Pedang'],
      'Raket': ['Badminton', 'Basque Pelota', 'Lacrosse', 'Skuasy', 'Tenis', 'Ping Pong'],
      'Berpasukan': ['American Football', 'Besbol', 'Bola Baling', 'Bola Jaring', 'Bola Keranjang', 'Bola Sepak', 'Bola Tampar',
        'Cakera Terbang', 'Dodgeball', 'Fistball', 'Goalball', 'Hoki', 'Ice Stock Sport', 'Kabadi', 'Korfball', 'Kriket',
        'Kurling', 'Paintball', 'Pasukan Sorak', 'Pickleball', 'Polo', 'Ragbi', 'Roundnet', 'Sepak Takraw', 'Sofbol',
        'Tarian Naga dan Singa', 'Tarik Tali', 'Tchoukball', 'Teqball', 'Throwball', 'Torball', 'Woodball'],
      'Kekuatan dan Kuasa': ['Angkat Berat', 'Berbasikal', 'Berski', 'Biatlon', 'Bina Badan', 'Gusti', 'Gusti Lengan',
        'Larian Menara', 'Mendaki', 'Olahraga', 'Pentatlon Moden', 'Sukan Kecergasan', 'Triatlon'],
      'Khas': ['Sukan Udara', 'Sukan Yoga']
    }
  };
  R.aktivitiList = function (jenis) {
    const g = R.AKTIVITI[jenis] || {};
    return Object.keys(g).reduce((a, k) => a.concat(g[k]), []);
  };
  R.aktivitiGroups = function (jenis) { return R.AKTIVITI[jenis] || {}; };
  R.isTempur = function (aktiviti) { return R.AKTIVITI['Sukan dan Permainan'].Tempur.indexOf(aktiviti) >= 0; };

  /* ---------- Jawatan (Jadual 3, 3A-3K, 4) ---------- */
  const J_UMUM = [
    ['Pengerusi / Kapten Pasukan / Ketua Rumah', 10], ['Naib Pengerusi / Penolong Ketua Rumah / Penolong Kapten', 8],
    ['Setiausaha / Bendahari', 7], ['Penolong Setiausaha / Penolong Bendahari', 6], ['Ahli Jawatankuasa', 5],
    ['Ahli Aktif', 4], ['Ahli Biasa', 2]];
  const J_BELADIRI = [
    ['Bengkung Merah / Tali Pinggang Hitam', 10], ['Bengkung Hijau 3 / Tali Pinggang Merah 2', 8],
    ['Bengkung Hijau 2 / Tali Pinggang Merah 1', 7], ['Bengkung Hijau 1 / Tali Pinggang Biru 2', 6],
    ['Cula 3 / Tali Pinggang Biru 1', 5], ['Class 3 / Cula 2 / Tali Pinggang Hijau', 4], ['Tali Pinggang Kuning', 2]];
  const J_KRS = [['Pegawai Waran KRS I & II', 10], ['Staf Sarjan KRS', 8], ['Sarjan KRS', 7], ['Koperal KRS', 6], ['Lans Koperal KRS', 5]];
  const J_TKRS = [['Sarjan TKRS', 10], ['Koperal TKRS', 8], ['Lans Koperal TKRS', 7]];
  const J_PKBM = {
    Darat: [['Waran II (Darat)', 10], ['Staf Sarjan (Darat)', 8], ['Sarjan (Darat)', 7], ['Koperal (Darat)', 6], ['Lans Koperal (Darat)', 5]],
    Laut: [['Waran II (Laut)', 10], ['Bintara Kanan', 8], ['Bintara Muda', 7], ['Laskar Kanan', 6], ['Laskar Muda', 5]],
    Udara: [['Waran II (Udara)', 10], ['Flight Sarjan', 8], ['Sarjan Udara', 7], ['Koperal Udara', 6], ['Lans Koperal (Udara)', 5]]
  };
  const J_POLIS = [['Sub Inspektor', 10], ['Sarjan Mejar', 8], ['Sarjan (Polis)', 7], ['Koperal (Polis)', 6], ['Lans Koperal (Polis)', 5]];
  const J_BOMBA = [['Pegawai Kadet', 10], ['Staf Sarjan (Bomba)', 8], ['Sarjan (Bomba)', 7], ['Koperal (Bomba)', 6], ['Lans Koperal (Bomba)', 5]];
  const J_BOMBA_JR = [['Ketua Bomba Junior', 10], ['Penolong Ketua Bomba Junior', 8], ['Ketua Pasukan (Bomba Junior)', 7]];
  const J_APM_SM = [['Pegawai Kanan Kadet', 10], ['Pegawai Waran Kadet', 8], ['Sarjan Kadet', 7], ['Koperal Kadet', 6], ['Lans Koperal Kadet', 5]];
  const J_APM_SR = [['Sarjan (Tunas APM)', 10], ['Koperal (Tunas APM)', 8], ['Lans Koperal (Tunas APM)', 7]];
  const J_PENGAKAP_SM = [['Ketua Trup', 10], ['Penolong Ketua Trup', 8], ['Ketua Patrol', 7], ['Penolong Ketua Patrol', 6], ['Kuartermaster', 5]];
  const J_PENGAKAP_SR = [['Ketua Pek', 10], ['Penolong Ketua Pek', 8], ['Ketua Sekawan', 7], ['Penolong Ketua Sekawan', 6], ['Kuartermaster', 5]];
  const J_PANDU = [['Pengerusi', 10], ['Naib Pengerusi', 8], ['Setiausaha/Bendahari', 7], ['Naib Setiausaha/Naib Bendahari', 6]];
  const J_PPIM = [['Mega Puteri', 10], ['Puteri Megasari', 8], ['Puteri Bistaria', 7], ['Puteri Kejora', 6], ['Puteri Saujana/Ketua Pasukan', 5], ['Puteri Mestika', 4]];
  const J_BRIGED = [['Pengerusi', 10], ['Naib Pengerusi', 8], ['Setiausaha/Bendahari', 7], ['Penolong Setiausaha/Penolong Bendahari', 6], ['Ahli Jawatankuasa', 5]];
  const J_BSMM = [['Ketua Seksyen Utama/Pengerusi', 10], ['Penolong Ketua Seksyen/Timbalan Pengerusi', 8], ['Ketua Platun', 7], ['Penolong Ketua Platun', 6]];
  const J_SJAM_SM = [['Sarjan Dewasa/Ketua Kadet', 10], ['Koperal Dewasa/Sarjan Kadet', 8], ['Lans Koperal Dewasa/Koperal Kadet', 7], ['Lans Koperal Kadet', 6]];
  const J_SJAM_SR = [['Pengerusi', 10], ['Naib Pengerusi', 8], ['Setiausaha/Bendahari', 7], ['Penolong Setiausaha/Penolong Bendahari', 6]];
  const J_BRASS = [['Drum Major', 10], ['Ketua Seksyen', 8], ['Penolong Ketua Seksyen', 7],
    ['Penolong Setiausaha/Penolong Bendahari/Kuartermaster', 6], ['Ahli Jawatankuasa', 5]];

  R.JAWATAN_UMUM = J_UMUM;
  R.JAWATAN_BELADIRI = J_BELADIRI;

  R.jawatanUnit = function (aktiviti, peringkat) {
    const sr = peringkat === 'SR';
    switch (aktiviti) {
      case 'Kadet Remaja Sekolah': return sr ? J_TKRS : J_KRS;
      case 'Pancaragam/Concert Band/Wind Orchestra': return J_BRASS;
      case 'Angkatan Pertahanan Awam Malaysia': return sr ? J_APM_SR : J_APM_SM;
      case 'Kadet Bomba dan Penyelamat Malaysia': return sr ? J_BOMBA_JR : J_BOMBA;
      case 'Kor Kadet Polis': return J_POLIS;
      case 'Pasukan Kadet Bersatu Malaysia (Darat)': return J_PKBM.Darat;
      case 'Pasukan Kadet Bersatu Malaysia (Laut)': return J_PKBM.Laut;
      case 'Pasukan Kadet Bersatu Malaysia (Udara)': return J_PKBM.Udara;
      case 'Persekutuan Pengakap Malaysia': return sr ? J_PENGAKAP_SR : J_PENGAKAP_SM;
      case 'Persatuan Pandu Puteri Malaysia': return J_PANDU;
      case 'Pergerakan Puteri Islam Malaysia (PPIM)': return J_PPIM;
      case 'Bulan Sabit Merah Malaysia (BSMM)': return J_BSMM;
      case 'St. John Ambulans Malaysia (SJAM)': return sr ? J_SJAM_SR : J_SJAM_SM;
      case 'Briged Putera Malaysia (Boys Brigade)':
      case 'Briged Puteri Malaysia (Girls Brigade)':
      case 'Persatuan RIMAP Malaysia':
      case 'Joyful Vanguard': return J_BRIGED;
      default: return [];
    }
  };

  /** Senarai [jawatan, markah] yang sah untuk satu aktiviti; unit khusus didahulukan. */
  R.jawatanOptions = function (jenis, aktiviti, peringkat) {
    const out = [], seen = {};
    const add = (list) => list.forEach(j => { const k = j[0].toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(j); } });
    if (jenis === 'Badan Beruniform') add(R.jawatanUnit(aktiviti, peringkat));
    if (jenis === 'Sukan dan Permainan' && R.isTempur(aktiviti)) add(J_BELADIRI);
    add(J_UMUM);
    return out;
  };
  R.jawatanMarkah = function (jenis, aktiviti, peringkat, jawatan) {
    if (!jawatan) return 0;
    const k = String(jawatan).trim().toLowerCase();
    const f = R.jawatanOptions(jenis, aktiviti, peringkat).find(j => j[0].toLowerCase() === k);
    return f ? f[1] : 0;
  };

  /* ---------- Pelibatan (Jadual 5, 6) ---------- */
  R.PELIBATAN_PERINGKAT = ['Antarabangsa', 'Kebangsaan', 'Negeri', 'Bahagian (Sabah/Sarawak)', 'Zon/Daerah'];
  R.PELIBATAN_JENIS = ['Pelibatan I', 'Pelibatan II', 'Pelibatan III'];
  R.PELIBATAN_TAFSIRAN = {
    'Pelibatan I': 'Pertandingan/kejohanan/perkhemahan/kursus bersemuka atau dalam talian (ada interaksi langsung) dan mempunyai pemeringkatan.',
    'Pelibatan II': 'Pertandingan/kejohanan/perkhemahan/kursus/karnival tanpa pemeringkatan; jawatankuasa pelaksana, petugas teknikal, persembahan selingan; peserta lawatan luar negara.',
    'Pelibatan III': 'Peserta program dalam talian tanpa interaksi langsung; penyokong atau penonton.'
  };
  R.PELIBATAN_MARKAH = {
    'Antarabangsa': [20, 15, 10], 'Kebangsaan': [17, 12, 8], 'Negeri': [14, 10, 6],
    'Bahagian (Sabah/Sarawak)': [12, 9, 5], 'Zon/Daerah': [11, 8, 4]
  };
  R.pelibatanMarkah = function (peringkat, jenis) {
    const row = R.PELIBATAN_MARKAH[peringkat]; const i = R.PELIBATAN_JENIS.indexOf(jenis);
    return row && i >= 0 ? row[i] : 0;
  };

  /* ---------- Komitmen (Jadual 7) & Khidmat Sumbangan (Jadual 8) ---------- */
  R.KOMITMEN = [
    ['Menunjukkan kepemimpinan', 3], ['Mengurus aktiviti', 3], ['Membantu guru atau rakan', 2], ['Menyedia peralatan', 2],
    ['Mengemas peralatan', 2], ['Membersih kawasan', 2], ['Menepati waktu', 2], ['Menunjukkan minat', 2],
    ['Menunjukkan kesungguhan', 2], ['Mengikut arahan', 2], ['Mencuba', 2], ['Memberi kerjasama', 2],
    ['Mana-mana nilai murni yang boleh diperhatikan', 2]];
  R.KHIDMAT = [['Atlet/Peserta', 10], ['Kemahiran Khusus', 10], ['Jawatankuasa', 8], ['Sokongan', 5]];
  R.KHIDMAT_TAFSIRAN = {
    'Atlet/Peserta': 'Murid didaftarkan sebagai atlet atau peserta dalam program/pertandingan/karnival/kursus.',
    'Kemahiran Khusus': 'Aktiviti teknikal seperti pengadil, jurulatih pasukan dan lain-lain.',
    'Jawatankuasa': 'Ahli jawatankuasa program/pertandingan/karnival/kursus.',
    'Sokongan': 'Bersifat meramaikan program/pertandingan/karnival/kursus.'
  };

  /* ---------- Kehadiran (Jadual 10) ---------- */
  R.KEHADIRAN = [0, 3.33, 6.67, 10, 13.33, 16.67, 20, 23.33, 26.67, 30, 33.33, 36.67, 40];
  R.kehadiranMarkah = function (n) { n = Math.max(0, Math.min(12, Math.round(+n || 0))); return R.KEHADIRAN[n]; };

  /* ---------- Pencapaian (Jadual 12) ---------- */
  R.PENCAPAIAN_PERINGKAT = ['Antarabangsa', 'Kebangsaan', 'Negeri/Bahagian', 'Zon/Daerah', 'Sekolah'];
  R.KEDUDUKAN = ['Johan', 'Naib Johan', 'Ketiga', 'Keempat', 'Kelima'];
  R.PENCAPAIAN_MARKAH = {
    'Antarabangsa': [20, 19, 18, 17, 16], 'Kebangsaan': [17, 16, 15, 14, 13], 'Negeri/Bahagian': [14, 13, 12, 11, 10],
    'Zon/Daerah': [11, 10, 9, 8, 7], 'Sekolah': [8, 7, 6, 5, 4]
  };
  R.pencapaianMarkah = function (peringkat, kedudukan) {
    const row = R.PENCAPAIAN_MARKAH[peringkat]; const i = R.KEDUDUKAN.indexOf(kedudukan);
    return row && i >= 0 ? row[i] : 0;
  };

  /* ---------- Ekstra Kurikulum (Jadual 13-21) ---------- */
  R.EKSTRA_ELEMEN = ['Perkhidmatan', 'Anugerah Khas', 'Khidmat Masyarakat', 'NILAM', 'TIMSS dan PISA'];
  R.EKSTRA_BUTIRAN = {
    'Perkhidmatan': [
      ['Ketua Murid', 10], ['Timbalan/Penolong Ketua Murid', 8], ['Ketua Badan Perkhidmatan', 7],
      ['Penolong Ketua Badan Perkhidmatan', 6], ['AJK Utama Badan Perkhidmatan', 5], ['AJK Perkhidmatan dan Sokongan', 3]],
    'Anugerah Khas': [
      ['Anugerah Remaja Perdana (ARP) - Emas', 10], ['Anugerah Remaja Perdana (ARP) - Perak', 7], ['Anugerah Remaja Perdana (ARP) - Gangsa', 5],
      ['MFLS - Tier 3', 7], ['MFLS - Tier 2', 4],
      ['Pengakap Raja/Rambu Pengakap Kanak-Kanak', 10], ['Pandu Puteri Raja/Anugerah Pandu Puteri Tunas Ketua Pesuruhjaya', 10],
      ['PPIM: Puteri Az-Zahra (SM)/Puteri Bongsu (SR)', 10], ['SJAM: Grand Prior (SM)/Perisai Perkhidmatan Khas 1000 Jam Emas (SR)', 10],
      ['Anugerah Khas Sukan dan Kokurikulum - Kebangsaan', 10], ['Anugerah Khas Sukan dan Kokurikulum - Negeri', 8],
      ['Anugerah Khas Sukan dan Kokurikulum - Zon/Daerah/Bahagian', 6], ['Anugerah Khas Sukan dan Kokurikulum - Sekolah', 4],
      ['Lain-lain Anugerah Setara - Kebangsaan', 10], ['Lain-lain Anugerah Setara - Negeri', 7], ['Lain-lain Anugerah Setara - Zon/Daerah/Bahagian', 5]],
    'Khidmat Masyarakat': [
      ['Aktiviti kejiranan/komuniti', 0], ['Aktiviti alam sekitar', 0], ['Aktiviti bencana alam', 0], ['Aktiviti khidmat jabatan/agensi', 0],
      ['Aktiviti kebudayaan/kesenian/integrasi', 0], ['Aktiviti kerohanian', 0], ['Aktiviti insaniah', 0]],
    'NILAM': [['5 Bintang', 10], ['4 Bintang', 9], ['3 Bintang', 8], ['2 Bintang', 7], ['1 Bintang', 6]],
    'TIMSS dan PISA': [['Antarabangsa - Tahap Cemerlang', 10], ['Antarabangsa', 8], ['Kebangsaan', 6]]
  };
  R.KHIDMAT_MASYARAKAT_MARKAH = [0, 2, 4, 6, 8, 10];
  R.ekstraButiranMarkah = function (elemen, butiran) {
    const l = R.EKSTRA_BUTIRAN[elemen]; if (!l) return 0;
    const f = l.find(x => x[0].toLowerCase() === String(butiran || '').trim().toLowerCase());
    return f ? f[1] : 0;
  };

  /* ---------- Gred (Jadual 23 & Huraian Gred) ---------- */
  R.gred = function (m) {
    if (m === null || m === undefined || isNaN(m)) return '-';
    if (m >= 80) return 'A'; if (m >= 60) return 'B'; if (m >= 40) return 'C'; if (m >= 20) return 'D'; return 'E';
  };
  R.GRED_INFO = {
    A: { tahap: 'Cemerlang', julat: '80 - 100', warna: '#1e7bff', teks: 'Syabas. Anda seorang yang sangat aktif, komited dan menunjukan potensi diri yang tinggi dalam aktiviti yang disertai. Anda hendaklah mengekalkan kecemerlangan prestasi dan mempertingkatkan usaha untuk berjaya dalam bidang yang diceburi dan diminati. Semoga kecemerlangan ini boleh diteladani oleh yang lain.' },
    B: { tahap: 'Kepujian', julat: '60 - 79.9', warna: '#22b455', teks: 'Tahniah. Anda merupakan seorang yang aktif, komited dan menunjukkan minat yang memuaskan dalam aktiviti yang disertai. Anda boleh mempertingkatkan potensi diri dan prestasi dalam aktiviti yang diceburi sekiranya memberi lebih penumpuan dalam aktiviti tersebut.' },
    C: { tahap: 'Baik', julat: '40 - 59.9', warna: '#f6c23e', teks: 'Pelibatan dan penyertaan anda dalam aktiviti yang disertai adalah memuaskan. Anda perlu dan mampu untuk lebih berusaha bagi meningkatkan prestasi ke tahap pencapaian yang lebih baik dalam aktiviti yang disertai.' },
    D: { tahap: 'Kurang Memuaskan', julat: '20 - 39.9', warna: '#fb8c2a', teks: 'Pelibatan anda kurang dan tidak menunjukkan kesungguhan dalam aktiviti yang disertai. Tingkatkan usaha anda dalam aktiviti yang disertai supaya anda dapat mencapai tahap prestasi yang lebih baik.' },
    E: { tahap: 'Tidak Memuaskan', julat: '0 - 19.9', warna: '#f0457a', teks: 'Pelibatan dan tahap pencapaian anda tidak memuaskan dalam aktiviti yang disertai. Anda perlu mempertingkatkan motivasi diri untuk mencapai tahap prestasi yang lebih baik.' },
    TL: { tahap: 'Tidak Laksana', julat: '-', warna: '#9aa3b2', teks: 'Tidak Laksana Aktiviti.' }
  };
  R.GRED_LIST = ['A', 'B', 'C', 'D', 'E', 'TL'];

  /* ---------- Pengiktirafan Program (Bahagian 4) ---------- */
  R.PROGRAM_ANJURAN = ['Bahagian KPM', 'Agensi Kerajaan/Bukan Kerajaan', 'JPN/PPD/Sekolah'];
  R.PROGRAM_MOD = ['Bersemuka', 'Dalam Talian'];
  R.PROGRAM_PERINGKAT = ['Antarabangsa', 'Kebangsaan', 'Negeri', 'Daerah'];
  R.PROGRAM_STATUS = ['Diiktiraf', 'Dalam Proses', 'Tidak Diiktiraf'];
  R.PROGRAM_SYARAT = [
    { peringkat: 'Antarabangsa', bersemuka: 'Sekurang-kurangnya 3 buah negara termasuk Malaysia; 25% penyertaan luar negara', talian: 'Sekurang-kurangnya 5 buah negara termasuk Malaysia; 25% penyertaan luar negara', lulus: 'MP/KPPM/TKPPM/Pengarah Bahagian KPM (BSKK)' },
    { peringkat: 'Kebangsaan', bersemuka: 'Sekurang-kurangnya 3 buah negeri termasuk negeri tuan rumah; 25% penyertaan negeri lain', talian: 'Sekurang-kurangnya 5 buah negeri termasuk negeri tuan rumah; 25% penyertaan negeri lain', lulus: 'MP/KPPM/TKPPM/Pengarah Bahagian KPM (BSKK)' },
    { peringkat: 'Negeri', bersemuka: 'Sekurang-kurangnya 4 buah daerah termasuk daerah tuan rumah; 25% penyertaan daerah lain', talian: 'Sekurang-kurangnya 5 buah daerah termasuk daerah tuan rumah; 25% penyertaan daerah lain', lulus: 'Pengarah Pendidikan, Jabatan Pendidikan Negeri' },
    { peringkat: 'Daerah', bersemuka: 'Sekurang-kurangnya 5 buah sekolah termasuk sekolah tuan rumah; 25% penyertaan sekolah lain', talian: 'Sekurang-kurangnya 6 buah sekolah termasuk sekolah tuan rumah; 25% penyertaan sekolah lain', lulus: 'Pegawai Pendidikan Daerah' }
  ];

  /* ---------- Sijil & Bukti ---------- */
  R.BUKTI_JENIS = ['Sijil', 'Surat Lantikan', 'Rekod Kehadiran', 'Gambar', 'Lain-lain'];

  /* ---------- Penukaran 110 -> 100 (Bahagian 6) ---------- */
  R.to100 = function (skor110) { return Math.round((+skor110 || 0) * 100 / 110 * 100 + 1e-9) / 100; };

  root.REF = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);

/* ============================================================
   KC — enjin Kokurikulum SMASRA (PAJSK, SEGAK, kejohanan, GPS)
   Kiraan PAJSK mengikut sistem PAJSK Bersepadu (V5); SEGAK mengikut V2;
   mata kejohanan mengikut Sistem Kejohanan; GPS mengikut MOEIS Aspek 5.2.
   ============================================================ */
(function (root) {
  'use strict';
  const R = root.REF;
  const r2 = (x) => Math.round((x + 1e-9) * 100) / 100;
  const norm = (s) => String(s == null ? '' : s).trim().toLowerCase();
  const KC = { REF: R, r2 };

  KC.JENIS = ['kelab', 'beruniform', 'sukan'];
  KC.JENIS_NAMA = { kelab: 'Kelab dan Persatuan', beruniform: 'Badan Beruniform', sukan: 'Sukan dan Permainan' };
  KC.JENIS_PENDEK = { kelab: 'Kelab & Persatuan', beruniform: 'Badan Beruniform', sukan: 'Sukan & Permainan' };
  KC.JENIS_WARNA = { kelab: '#F472B6', beruniform: '#A78BFA', sukan: '#34D399' };

  KC.tingkatan = (kelas) => { const m = String(kelas || '').match(/^\s*(\d)/); return m ? +m[1] : 0; };

  /* ---------- Peringkat pertandingan (satu senarai untuk pelibatan & pencapaian) ---------- */
  KC.PERINGKAT = ['Antarabangsa', 'Kebangsaan', 'Negeri', 'Bahagian (Sabah/Sarawak)', 'Zon/Daerah', 'Sekolah'];
  KC.KEDUDUKAN = R.KEDUDUKAN.concat(['Penyertaan']);
  const PEL = { 'Antarabangsa': 'Antarabangsa', 'Kebangsaan': 'Kebangsaan', 'Negeri': 'Negeri', 'Bahagian (Sabah/Sarawak)': 'Bahagian (Sabah/Sarawak)', 'Zon/Daerah': 'Zon/Daerah' };
  const PEN = { 'Antarabangsa': 'Antarabangsa', 'Kebangsaan': 'Kebangsaan', 'Negeri': 'Negeri/Bahagian', 'Bahagian (Sabah/Sarawak)': 'Negeri/Bahagian', 'Zon/Daerah': 'Zon/Daerah', 'Sekolah': 'Sekolah' };
  KC.markahPelibatan = (p) => R.pelibatanMarkah(PEL[p.peringkat] || '', p.pelibatan || 'Pelibatan I');
  KC.markahPencapaian = (p) => R.pencapaianMarkah(PEN[p.peringkat] || '', p.kedudukan || '');

  KC.jawatanPilihan = (jenis, unit) => R.jawatanOptions(KC.JENIS_NAMA[jenis], (unit && (unit.aktiviti || unit.nama)) || '', 'SM');
  KC.markahJawatan = (jenis, unit, jawatan) => R.jawatanMarkah(KC.JENIS_NAMA[jenis], (unit && (unit.aktiviti || unit.nama)) || '', 'SM', jawatan);
  KC.markahKomitmen = (arr) => {
    const seen = {}; let m = 0;
    (arr || []).forEach((k) => { const key = norm(k); if (!key || seen[key]) return; seen[key] = 1; const f = R.KOMITMEN.find((x) => norm(x[0]) === key); if (f) m += f[1]; });
    return Math.min(10, m);
  };
  KC.markahKhidmat = (k) => { const f = R.KHIDMAT.find((x) => norm(x[0]) === norm(k)); return f ? f[1] : 0; };

  /**
   * Satu sub-komponen (110 markah).
   * ahli: { jawatan, komitmen:[], khidmat, hadirManual }  unit: { nama, aktiviti }
   * hadir: bilangan perjumpaan dihadiri (dikira daripada rekod perjumpaan)   rekod: pencapaian murid bagi jenis ini
   */
  KC.sub = function (jenis, ahli, unit, hadir, rekod) {
    if (!ahli && !(rekod && rekod.length)) return null;
    const a = ahli || {};
    const jawatan = ahli ? KC.markahJawatan(jenis, unit, a.jawatan) : 0;
    const pelibatan = (rekod || []).reduce((m, p) => Math.max(m, KC.markahPelibatan(p)), 0);
    const komitmen = ahli ? KC.markahKomitmen(a.komitmen) : 0;
    const khidmat = ahli ? KC.markahKhidmat(a.khidmat) : 0;
    const bilHadir = a.hadirManual !== undefined && a.hadirManual !== null && a.hadirManual !== '' ? +a.hadirManual : (hadir || 0);
    const kehadiran = ahli ? R.kehadiranMarkah(bilHadir) : 0;
    const pencapaian = (rekod || []).reduce((m, p) => Math.max(m, KC.markahPencapaian(p)), 0);
    const total = r2(jawatan + pelibatan + komitmen + khidmat + kehadiran + pencapaian);
    return { jenis, jawatan, pelibatan, komitmen, khidmat, kehadiran, bilHadir, pencapaian, total110: total, m100: R.to100(total), gred: R.gred(R.to100(total)) };
  };

  /** Ekstra Kurikulum: markah tertinggi lima elemen (maks 10). rows: [{elemen, butiran}] */
  KC.ekstra = function (rows) {
    const per = {}; R.EKSTRA_ELEMEN.forEach((e) => { per[e] = 0; });
    let km = 0;
    (rows || []).forEach((r) => {
      if (r.elemen === 'Khidmat Masyarakat') { km++; return; }
      const m = R.ekstraButiranMarkah(r.elemen, r.butiran);
      if (m > (per[r.elemen] || 0)) per[r.elemen] = m;
    });
    per['Khidmat Masyarakat'] = R.KHIDMAT_MASYARAKAT_MARKAH[Math.min(5, km)];
    let best = 0, el = '';
    R.EKSTRA_ELEMEN.forEach((e) => { if (per[e] > best) { best = per[e]; el = e; } });
    return { markah: Math.min(10, best), elemen: el, per };
  };

  /**
   * Bina indeks dan kira keputusan semua murid untuk satu tahun.
   * D = { murid:[{k,nama,kelas,j}], unit:[], ahli:[], perjumpaan:[], pencapaian:[], ekstra:[], info:[], gpa:[] }, tahun
   */
  KC.kira = function (D, tahun) {
    const unit = {}; (D.unit || []).forEach((u) => { unit[u.id] = u; });
    const ahli = {}; (D.ahli || []).forEach((a) => { if (+a.tahun === +tahun) ahli[a.murid + '|' + a.jenis] = a; });
    const hadir = {};
    (D.perjumpaan || []).forEach((p) => {
      if (+p.tahun !== +tahun || p.status === 'batal') return;
      Object.keys(p.hadir || {}).forEach((k) => { if (p.hadir[k] === 'H') { const key = p.unit + '|' + k; hadir[key] = (hadir[key] || 0) + 1; } });
    });
    const pen = {};
    (D.pencapaian || []).forEach((p) => { if (+p.tahun !== +tahun) return; const key = p.murid + '|' + p.jenis; (pen[key] = pen[key] || []).push(p); });
    const eks = {}; (D.ekstra || []).forEach((e) => { if (+e.tahun !== +tahun) return; (eks[e.murid] = eks[e.murid] || []).push(e); });
    const info = {}; (D.info || []).forEach((i) => { info[i.murid] = i; });
    const sejarah = {}; (D.gpa || []).forEach((g) => { if (+g.tahun < +tahun) (sejarah[g.murid] = sejarah[g.murid] || []).push(g); });
    const out = new Map();
    (D.murid || []).forEach((m) => {
      const subs = {};
      KC.JENIS.forEach((j) => {
        const a = ahli[m.k + '|' + j];
        subs[j] = KC.sub(j, a, a && unit[a.unit], a ? hadir[a.unit + '|' + m.k] : 0, pen[m.k + '|' + j]);
        if (subs[j] && a) { subs[j].unit = a.unit; subs[j].unitNama = (unit[a.unit] || {}).nama || ''; }
      });
      const inf = info[m.k] || {};
      const tl = !!(inf.tl && +inf.tlTahun === +tahun);
      const e = KC.ekstra(eks[m.k]);
      const m100 = KC.JENIS.map((j) => (subs[j] ? subs[j].m100 : 0)).sort((a, b) => b - a);
      const avg2 = r2((m100[0] + m100[1]) / 2);
      const lengkap = KC.JENIS.every((j) => subs[j]);
      const gpa = tl ? null : Math.min(100, r2(avg2 + e.markah));
      const sj = (sejarah[m.k] || []).slice().sort((a, b) => a.tahun - b.tahun);
      let prev = null;
      sj.forEach((g) => { if (g.gpa !== null && g.gpa !== undefined && g.gpa !== '') prev = prev === null ? +g.gpa : r2((prev + +g.gpa) / 2); });
      const cgpa = gpa === null ? prev : prev === null ? gpa : r2((prev + gpa) / 2);
      out.set(m.k, {
        murid: m, subs, ekstra: e.markah, ekstraElemen: e.elemen, avg2, gpa, gred: tl ? 'TL' : R.gred(gpa), tl, alasanTL: inf.alasanTL || '',
        lengkap, kurang: KC.JENIS.filter((j) => !ahli[m.k + '|' + j]), cgpa, merit: cgpa === null ? null : r2(cgpa * 10 / 100), rumah: inf.rumah || ''
      });
    });
    return out;
  };

  /* ---------- GPS (MOEIS Aspek 5.2): Σ(bil × nilai gred) ÷ murid ditaksir; A=1 … E=5 ---------- */
  KC.GPS_NILAI = { A: 1, B: 2, C: 3, D: 4, E: 5 };
  KC.gps = function (senarai) {
    const baris = KC.JENIS.map((j) => ({ kod: j, label: 'GPS dalam ' + KC.JENIS_PENDEK[j], gred: (r) => (r.subs[j] ? r.subs[j].gred : 'E') }))
      .concat([{ kod: 'semua', label: 'GPS keseluruhan kokurikulum', gred: (r) => r.gred }]);
    const ditaksir = senarai.filter((r) => !r.tl);
    return baris.map((b) => {
      const bil = { A: 0, B: 0, C: 0, D: 0, E: 0 };
      ditaksir.forEach((r) => { const g = b.gred(r); if (bil[g] !== undefined) bil[g]++; });
      const jum = Object.keys(bil).reduce((a, g) => a + bil[g] * KC.GPS_NILAI[g], 0);
      return { kod: b.kod, label: b.label, bil, n: ditaksir.length, gps: ditaksir.length ? r2(jum / ditaksir.length) : null };
    });
  };

  /* ---------- SEGAK (2 siri setahun; skor /25; norma boleh disunting) ---------- */
  KC.SEGAK_KOMPONEN = [
    { k: 'nadi', label: 'Naik turun bangku', unit: 'nadi/min', arah: 'rendah' },
    { k: 'tekanTubi', label: 'Tekan tubi', unit: 'kali', arah: 'tinggi' },
    { k: 'jangkauan', label: 'Jangkauan melunjur', unit: 'cm', arah: 'tinggi' },
    { k: 'bebanan', label: 'Bebanan tangan', unit: 'kg', arah: 'tinggi' }
  ];
  KC.SEGAK_GRED = [
    { k: 'A', label: 'Cemerlang', min: 21 }, { k: 'B', label: 'Baik', min: 16 },
    { k: 'C', label: 'Memuaskan', min: 11 }, { k: 'D', label: 'Perlu peningkatan', min: 0 }
  ];
  const bulat = (n, dp) => Number(n.toFixed(dp));
  KC.segakNormaLalai = function () {
    const n = { bmi: {}, nadi: {}, tekanTubi: {}, jangkauan: {}, bebanan: {} };
    ['L', 'P'].forEach((j) => {
      const L = j === 'L';
      Object.keys(n).forEach((k) => (n[k][j] = {}));
      [13, 14, 15, 16, 17].forEach((u) => {
        const d = u - 13;
        n.bmi[j][u] = (L ? [14.8 + 0.3 * d, 16.3 + 0.4 * d, 22 + 0.4 * d, 26 + 0.3 * d] : [14.6 + 0.3 * d, 16.2 + 0.4 * d, 22.5 + 0.4 * d, 26.5 + 0.3 * d]).map((x) => bulat(x, 1));
        n.nadi[j][u] = L ? [130, 116, 102, 90] : [134, 120, 106, 94];
        n.tekanTubi[j][u] = L ? [5, 10, 16, 22].map((x) => x + 2 * d) : [3, 7, 12, 17].map((x) => x + d);
        n.jangkauan[j][u] = (L ? [14, 19, 24, 29] : [17, 22, 27, 32]).map((x) => bulat(x + 0.5 * d, 1));
        n.bebanan[j][u] = (L ? [14, 19, 24, 29].map((x) => x + 3 * d) : [12, 16, 20, 24].map((x) => x + 1.5 * d)).map((x) => bulat(x, 1));
      });
    });
    return n;
  };
  KC.bmi = (tinggi, berat) => (tinggi > 0 && berat > 0 ? r2(berat / Math.pow(tinggi / 100, 2)) : null);
  KC.nilaiSegak = function (r, tingkatan, jantina, norma) {
    const o = { bmi: null, bmiKat: '', skor: {}, jumlah: null, gred: null };
    if (!r) return o;
    norma = norma || KC.segakNormaLalai();
    const umur = Math.min(17, Math.max(13, (tingkatan || 1) + 12)), j = jantina === 'P' ? 'P' : 'L';
    const num = (v) => (v === '' || v === null || v === undefined || isNaN(+v) ? null : +v);
    o.bmi = KC.bmi(num(r.tinggi), num(r.berat));
    if (o.bmi !== null) {
      const c = norma.bmi[j][umur];
      const s = o.bmi < c[0] ? [1, 'Sangat kurang berat badan'] : o.bmi < c[1] ? [3, 'Kurang berat badan'] : o.bmi < c[2] ? [5, 'Normal'] : o.bmi < c[3] ? [3, 'Berlebihan berat badan'] : [1, 'Obes'];
      o.skor.bmi = s[0]; o.bmiKat = s[1];
    }
    KC.SEGAK_KOMPONEN.forEach((d) => {
      const v = num(r[d.k]); if (v === null) { o.skor[d.k] = null; return; }
      let sk = 1; norma[d.k][j][umur].forEach((h, i) => { if (d.arah === 'tinggi' ? v >= h : v <= h) sk = i + 2; });
      o.skor[d.k] = sk;
    });
    const s = ['bmi'].concat(KC.SEGAK_KOMPONEN.map((d) => d.k)).map((k) => o.skor[k]);
    if (s.every((x) => x !== null && x !== undefined)) { o.jumlah = s.reduce((a, b) => a + b, 0); o.gred = KC.SEGAK_GRED.find((g) => o.jumlah >= g.min); }
    return o;
  };

  /* ---------- Kejohanan: kedudukan, rekod, mata & pungutan pingat ---------- */
  KC.MATA_LALAI = { emas: 5, perak: 3, gangsa: 1, md: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1] };
  /** ev: { jenis:'olahraga'|'md', ukur:'masa'|'jarak', rekod }  hasil: [{ murid, prestasi, status:'OK'|'DNF'|'DQ' }] */
  KC.susunKeputusan = function (ev, hasil) {
    const asc = ev.ukur !== 'jarak';
    const sah = hasil.filter((h) => (h.status || 'OK') === 'OK' && h.prestasi !== '' && h.prestasi !== null && !isNaN(+h.prestasi));
    sah.sort((a, b) => (asc ? +a.prestasi - +b.prestasi : +b.prestasi - +a.prestasi));
    hasil.forEach((h) => { h.kedudukan = null; h.rekodBaharu = false; });
    sah.forEach((h, i) => { h.kedudukan = i > 0 && +sah[i].prestasi === +sah[i - 1].prestasi ? sah[i - 1].kedudukan : i + 1; });
    if (sah.length && ev.rekod !== '' && ev.rekod !== null && ev.rekod !== undefined && !isNaN(+ev.rekod)) {
      const t = +sah[0].prestasi, rk = +ev.rekod;
      if (asc ? t < rk : t > rk) sah[0].rekodBaharu = true;
    }
    return hasil;
  };
  KC.mata = function (ev, kedudukan, mata) {
    mata = mata || KC.MATA_LALAI;
    if (!kedudukan) return 0;
    if (ev.jenis === 'md') return +((mata.md || [])[kedudukan - 1] || 0);
    return kedudukan === 1 ? +mata.emas : kedudukan === 2 ? +mata.perak : kedudukan === 3 ? +mata.gangsa : 0;
  };
  /** rumah: [{id,nama,warna}]  acara: []  keputusan: [{acara, hasil:[{murid,kedudukan}]}]  rumahMurid: {muridKey: rumahId} */
  KC.pingat = function (rumah, acara, keputusan, rumahMurid, mata) {
    const ev = {}; acara.forEach((a) => { ev[a.id] = a; });
    const rows = {}; rumah.forEach((h) => { rows[h.id] = { rumah: h, emas: 0, perak: 0, gangsa: 0, mataOla: 0, mataMD: 0 }; });
    keputusan.forEach((k) => {
      const e = ev[k.acara]; if (!e) return;
      (k.hasil || []).forEach((h) => {
        const row = rows[h.rumah || rumahMurid[h.murid]]; if (!row || !h.kedudukan) return;
        if (e.jenis === 'md') row.mataMD += KC.mata(e, h.kedudukan, mata);
        else {
          if (h.kedudukan === 1) row.emas++; else if (h.kedudukan === 2) row.perak++; else if (h.kedudukan === 3) row.gangsa++;
          row.mataOla += KC.mata(e, h.kedudukan, mata);
        }
      });
    });
    return Object.values(rows).map((r) => Object.assign(r, { jumlah: r.mataOla + r.mataMD }))
      .sort((a, b) => b.jumlah - a.jumlah || b.emas - a.emas || b.perak - a.perak);
  };

  root.KC = KC;
  if (typeof module !== 'undefined' && module.exports) module.exports = KC;
})(typeof window !== 'undefined' ? window : globalThis);
