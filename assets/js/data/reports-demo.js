/**
 * DATA DEMO LAPORAN WARGA (COMMUNITY REPORTS) - BaraVerse
 * Alur Transparansi: Deteksi -> Pelaporan -> Verifikasi -> Tindak Lanjut -> Hasil
 * 
 * Sistem penyimpanan: `localStorage` browser dengan key `baraverse_reports`.
 * Dilengkapi migrasi otomatis dari key warisan `titikterang_reports`.
 */

const STORAGE_KEY = "baraverse_reports";
const LEGACY_STORAGE_KEY = "titikterang_reports";

// 5 Tahapan Standar Alur Transparansi:
// Diterima -> Dalam Verifikasi -> Terverifikasi -> Dalam Tindak Lanjut -> Selesai
const INITIAL_DEMO_REPORTS = [
  {
    code: "BV-2026-001",
    timestamp: "21 Okt 2026, 08:30 WIB",
    province: "Riau",
    island: "sumatera",
    latitude: 1.6821,
    longitude: 101.4498,
    locationDesc: "Jalan Lintas Dumai-Pakning KM 14, seberang perkebunan sawit",
    smokeIntensity: "Tebal Menutup Jalan",
    description: "Kepulan asap putih pekat membubung dari semak belukar gambut sejak subuh. Bau menyengat mulai tercium ke pemukiman sekitar 1 km.",
    reporterName: "Warga Medang Kampai (Inisial R.H.)",
    status: "Terverifikasi", // Status simulasi: Diterima, Dalam Verifikasi, Terverifikasi, Dalam Tindak Lanjut, Selesai
    statusBadgeClass: "badge--verified",
    verificationNotes: "(Simulasi Prototipe) Petugas posko simulasi menerima laporan warga dan mengonfirmasi anomali suhu satelit VIIRS HS-RIAU-001 di titik yang berdekatan.",
    actionNotes: "(Simulasi Prototipe) Unit simulasi regu darat disiapkan menuju lokasi untuk pembasahan lahan.",
    nearestHotspotId: "HS-RIAU-001",
    lastUpdated: "21 Okt 2026, 10:15 WIB"
  },
  {
    code: "BV-2026-002",
    timestamp: "21 Okt 2026, 09:15 WIB",
    province: "Sumatera Selatan",
    island: "sumatera",
    latitude: -3.3421,
    longitude: 104.9123,
    locationDesc: "Area Rawa Gambut Pampangan OKI, dekat saluran primer",
    smokeIntensity: "Sangat Tebal & Pekat",
    description: "Melihat api merambat di rumput purun kering dekat kanal. Asap mengarah ke arah pemukiman Dusun Jungkal.",
    reporterName: "Komunitas Relawan Muda OKI",
    status: "Dalam Tindak Lanjut",
    statusBadgeClass: "badge--med",
    verificationNotes: "(Simulasi Prototipe) Data terverifikasi secara silang dengan koordinat anomali suhu satelit.",
    actionNotes: "(Simulasi Prototipe) Simulasi respons pendinginan (cooling down) di kepala api menggunakan pompa jinjing.",
    nearestHotspotId: "HS-SUMSEL-001",
    lastUpdated: "21 Okt 2026, 12:30 WIB"
  },
  {
    code: "BV-2026-003",
    timestamp: "21 Okt 2026, 07:45 WIB",
    province: "Jambi",
    island: "sumatera",
    latitude: -1.5432,
    longitude: 103.7821,
    locationDesc: "Desa Gedong Karya, Kumpeh Ulu",
    smokeIntensity: "Sedang",
    description: "Asap tipis terlihat dari sisa pembakaran pekarangan yang ditinggalkan pemilik lahan, dikhawatirkan merambat ke tanah gambut.",
    reporterName: "Warga Peduli Asap",
    status: "Selesai",
    statusBadgeClass: "badge--success",
    verificationNotes: "(Simulasi Prototipe) Laporan dikonfirmasi selesai ditangani oleh tim warga setempat.",
    actionNotes: "(Simulasi Prototipe) Titik pembakaran telah dipadamkan warga gotong royong sebelum merambat ke gambut.",
    nearestHotspotId: "HS-JAMBI-001",
    lastUpdated: "21 Okt 2026, 11:00 WIB"
  },
  {
    code: "BV-2026-004",
    timestamp: "21 Okt 2026, 11:10 WIB",
    province: "Kalimantan Barat",
    island: "kalimantan",
    latitude: -1.7823,
    longitude: 110.1245,
    locationDesc: "Jalan Pelang Menuju Tumbang Titi, Ketapang",
    smokeIntensity: "Tebal",
    description: "Jarak pandang di jalan raya berkurang hingga 150 meter. Pengendara motor mulai terbatuk-batuk.",
    reporterName: "Pengemudi Truk Logistik",
    status: "Dalam Verifikasi",
    statusBadgeClass: "badge--low",
    verificationNotes: "(Simulasi Prototipe) Laporan masuk ke sistem antrean verifikasi simulasi.",
    actionNotes: "(Simulasi Prototipe) Sedang dilakukan pengecekan silang otomatis dengan sensor citra satelit terdekat.",
    nearestHotspotId: "HS-KALBAR-001",
    lastUpdated: "21 Okt 2026, 11:25 WIB"
  },
  {
    code: "BV-2026-005",
    timestamp: "21 Okt 2026, 12:00 WIB",
    province: "Kalimantan Tengah",
    island: "kalimantan",
    latitude: -2.7123,
    longitude: 114.2819,
    locationDesc: "Pinggir Desa Kalawa, Pulang Pisau",
    smokeIntensity: "Sedang",
    description: "Bau gambut terbakar sangat menyengat sejak siang hari saat angin kencang bertiup dari arah selatan.",
    reporterName: "Relawan Posko Kalawa",
    status: "Diterima",
    statusBadgeClass: "badge--high",
    verificationNotes: "(Simulasi Prototipe) Laporan baru saja tercatat dalam antrean sistem demonstrasi.",
    actionNotes: "(Simulasi Prototipe) Menunggu verifikasi silang data spasial.",
    nearestHotspotId: "HS-KALTENG-001",
    lastUpdated: "21 Okt 2026, 12:05 WIB"
  }
];

// Helper: Ambil laporan dari LocalStorage dengan migrasi otomatis dari key lama
function getStoredReports() {
  if (typeof localStorage === "undefined") {
    return INITIAL_DEMO_REPORTS;
  }

  let stored = localStorage.getItem(STORAGE_KEY);

  // Jika key baru belum ada, cek key lama untuk migrasi aman
  if (!stored) {
    const legacyStored = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyStored) {
      try {
        const legacyData = JSON.parse(legacyStored);
        if (Array.isArray(legacyData) && legacyData.length > 0) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyData));
          stored = legacyStored;
        }
      } catch (e) {
        // Fallback jika parse gagal
      }
    }
  }

  // Jika tetap belum ada, inisialisasi dengan data demo
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_REPORTS));
    return INITIAL_DEMO_REPORTS;
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DEMO_REPORTS;
  } catch (e) {
    return INITIAL_DEMO_REPORTS;
  }
}

// Helper: Simpan laporan baru ke LocalStorage
function saveNewReport(reportData) {
  const reports = getStoredReports();
  reports.unshift(reportData); // Tambahkan ke paling atas
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }
  return reportData;
}

// Pasang ke window
window.INITIAL_DEMO_REPORTS = INITIAL_DEMO_REPORTS;
window.getStoredReports = getStoredReports;
window.saveNewReport = saveNewReport;
window.BARAVERSE_STORAGE_KEY = STORAGE_KEY;
