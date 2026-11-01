/**
 * DATA DEMO LAPORAN WARGA (COMMUNITY REPORTS) 
 * Alur Transparansi: Deteksi -> Pelaporan -> Verifikasi -> Tindak Lanjut -> Hasil
 * 
 * Catatan Mahasiswa:
 * Modul ini menyimpan state ke `localStorage` browser sehingga pengguna
 * dapat langsung mencoba membuat laporan baru dan melacak kodenya tanpa butuh database SQL!
 */

const INITIAL_DEMO_REPORTS = [
  {
    code: "TT-2026-001",
    timestamp: "21 Okt 2026, 08:30 WIB",
    province: "Riau",
    locationDesc: "Jalan Lintas Dumai-Pakning KM 14, seberang perkebunan sawit",
    smokeIntensity: "Tebal Menutup Jalan",
    description: "Kepulan asap putih pekat membubung dari semak belukar gambut sejak subuh. Bau menyengat mulai tercium ke pemukiman sekitar 1 km.",
    reporterName: "Warga Medang Kampai (Inisial R.H.)",
    status: "Diverifikasi", // Status: Diterima, Menunggu Verifikasi, Diverifikasi, Ditindaklanjuti, Selesai
    statusBadgeClass: "badge--verified",
    verificationNotes: "Petugas posko menerima laporan warga dan mengonfirmasi anomali suhu satelit VIIRS HS-RIAU-001 di titik yang berdekatan.",
    actionNotes: "Unit regu darat Manggala Agni Daops Dumai telah dijadwalkan menuju lokasi untuk pembasahan.",
    lastUpdated: "21 Okt 2026, 10:15 WIB"
  },
  {
    code: "TT-2026-002",
    timestamp: "21 Okt 2026, 09:15 WIB",
    province: "Sumatera Selatan",
    locationDesc: "Area Rawa Gambut Pampangan OKI, dekat saluran primer",
    smokeIntensity: "Sangat Tebal & Pekat",
    description: "Melihat api merambat di rumput purun kering dekat kanal. Asap mengarah ke arah pemukiman Dusun Jungkal.",
    reporterName: "Komunitas Relawan Muda OKI",
    status: "Ditindaklanjuti",
    statusBadgeClass: "badge--med",
    verificationNotes: "Diverifikasi oleh tim patroli gabungan BPBD & Masyarakat Peduli Api.",
    actionNotes: "Dua unit pompa jinjing sedang melakukan penyiraman pendinginan (cooling down) di kepala api.",
    lastUpdated: "21 Okt 2026, 12:30 WIB"
  },
  {
    code: "TT-2026-003",
    timestamp: "21 Okt 2026, 07:45 WIB",
    province: "Jambi",
    locationDesc: "Desa Gedong Karya, Kumpeh Ulu",
    smokeIntensity: "Sedang",
    description: "Asap tipis terlihat dari sisa pembakaran pekarangan yang ditinggalkan pemilik lahan, dikhawatirkan merambat ke tanah gambut.",
    reporterName: "Warga Peduli Asap",
    status: "Selesai",
    statusBadgeClass: "badge--success",
    verificationNotes: "Kepala dusun setempat telah mengecek langsung lokasi bersama babinsa.",
    actionNotes: "Titik pembakaran telah dipadamkan warga secara gotong royong sebelum membakar gambut lebih dalam. Pemilik lahan diberi teguran edukatif.",
    lastUpdated: "21 Okt 2026, 11:00 WIB"
  },
  {
    code: "TT-2026-004",
    timestamp: "21 Okt 2026, 11:10 WIB",
    province: "Kalimantan Barat",
    locationDesc: "Jalan Pelang Menuju Tumbang Titi, Ketapang",
    smokeIntensity: "Tebal",
    description: "Jarak pandang di jalan raya berkurang hingga 150 meter. Pengendara motor mulai terbatuk-batuk.",
    reporterName: "Pengemudi Truk Logistik",
    status: "Menunggu Verifikasi",
    statusBadgeClass: "badge--low",
    verificationNotes: "Laporan masuk ke sistem. Menunggu konfirmasi ground-check tim patroli Ketapang.",
    actionNotes: "Sedang dilakukan pengecekan silang dengan sensor citra satelit terdekat.",
    lastUpdated: "21 Okt 2026, 11:25 WIB"
  },
  {
    code: "TT-2026-005",
    timestamp: "21 Okt 2026, 12:00 WIB",
    province: "Kalimantan Tengah",
    locationDesc: "Pinggir Desa Kalawa, Pulang Pisau",
    smokeIntensity: "Sedang",
    description: "Bau gambut terbakar sangat menyengat sejak siang hari saat angin kencang bertiup dari arah selatan.",
    reporterName: "Relawan Posko Kalawa",
    status: "Diterima",
    statusBadgeClass: "badge--high",
    verificationNotes: "Laporan baru saja tercatat dalam antrean sistem publik.",
    actionNotes: "Menunggu penugasan tim verifikator lapangan.",
    lastUpdated: "21 Okt 2026, 12:05 WIB"
  }
];

// Helper: Ambil laporan dari LocalStorage atau buat default jika belum ada
function getStoredReports() {
  const stored = localStorage.getItem("titikterang_reports");
  if (!stored) {
    localStorage.setItem("titikterang_reports", JSON.stringify(INITIAL_DEMO_REPORTS));
    return INITIAL_DEMO_REPORTS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return INITIAL_DEMO_REPORTS;
  }
}

// Helper: Simpan laporan baru ke LocalStorage
function saveNewReport(reportData) {
  const reports = getStoredReports();
  reports.unshift(reportData); // Tambahkan ke paling atas
  localStorage.setItem("titikterang_reports", JSON.stringify(reports));
  return reportData;
}

// Pasang ke window
window.INITIAL_DEMO_REPORTS = INITIAL_DEMO_REPORTS;
window.getStoredReports = getStoredReports;
window.saveNewReport = saveNewReport;
