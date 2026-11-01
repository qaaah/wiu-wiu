/**
 * KONFIGURASI GLOBAL APLIKASI - BaraVerse
 * Catatan untuk mahasiswa:
 * Jika tim ingin mengganti nama website di masa depan, cukup ubah nilai di file ini!
 */

const APP_CONFIG = {
  // Nama kerja platform (mudah diubah di sini)
  brandName: "BaraVerse",
  tagline: "Powering Public Transparency untuk Karhutla di Indonesia",
  subTagline: "Platform transparansi pemantauan titik panas, verifikasi laporan warga, dan keterbukaan mitigasi bencana.",
  competition: "WIA 2026",
  version: "1.0.0-demo",
  
  // Status simulasi & batasan etika data
  isDemoMode: true,
  disclaimerText: "Pemberitahuan: Versi prototipe WIA 2026. Data titik panas satelit dan laporan warga pada situs ini merupakan DATA SIMULASI terstruktur untuk keperluan edukasi dan evaluasi kompetisi.",
  
  // Kontak dan atribusi
  organization: "Tim WIA 2026 Mahasiswa",
  lastUpdated: "30 Oktober 2026, 15:00 WIB",
  
  // Sumber acuan
  dataSources: [
    { name: "NASA FIRMS", desc: "Data anomali termal satelit (VIIRS/MODIS)" },
    { name: "SiPongi KLHK", desc: "Sistem Informasi Pengendalian Kebakaran Hutan dan Lahan" },
    { name: "BMKG", desc: "Informasi cuaca dan sebaran asap" },
    { name: "Kemenkeu / BNPB", desc: "Data alokasi anggaran kebencanaan publik" }
  ]
};

// Pasang ke window agar bisa diakses oleh semua skrip
window.APP_CONFIG = APP_CONFIG;
