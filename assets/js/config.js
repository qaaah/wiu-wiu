/**
 * KONFIGURASI GLOBAL APLIKASI - BaraVerse
 * 
 * Pusat konfigurasi tanggal pembaruan data dan identitas sistem
 * agar mudah diperbarui di satu tempat tanpa mengedit banyak file.
 */

const APP_CONFIG = {
  // Nama kerja platform
  brandName: "BaraVerse",
  tagline: "Powering Public Transparency untuk Karhutla di Indonesia",
  subTagline: "Platform transparansi pemantauan titik panas, verifikasi laporan warga, dan keterbukaan mitigasi bencana.",
  competition: "WIA 2026",
  version: "1.0.0-demo",
  
  // Status simulasi & batasan etika data
  isDemoMode: true,
  disclaimerText: "Pemberitahuan: Versi prototipe WIA 2026. Data titik panas satelit lokal merupakan data arsip historis NASA FIRMS (akuisisi 21 Oktober 2026 UTC) dan laporan warga merupakan DATA SIMULASI terstruktur untuk keperluan edukasi dan evaluasi kompetisi.",
  
  // Kontak dan atribusi
  organization: "Tim WIA 2026 Mahasiswa",
  
  // Tanggal pembaruan dataset
  // Jika tanggal pembaruan dataset tidak diketahui, gunakan string transparan
  datasetLastUpdated: "Informasi pembaruan dataset tidak tersedia",
  
  // Metadata akuisisi data historis NASA FIRMS yang tersimpan di data/nasa_firms_viirs.csv
  historicalAcqDate: "2026-10-21",
  historicalAcqTime: "03:45 - 04:36 UTC",
  
  // Backward compatibility: jangan disamakan dengan dataset update
  dataDate: "2026-10-21",
  dataTime: "Akuisisi Satelit 03:45 UTC",
  lastUpdated: "Informasi pembaruan dataset tidak tersedia",
  
  // Sumber acuan
  dataSources: [
    { name: "NASA FIRMS", desc: "Data anomali termal satelit arsip historis (VIIRS 375m & MODIS 1km)" },
    { name: "SiPongi KLHK", desc: "Sistem Informasi Pengendalian Kebakaran Hutan dan Lahan" },
    { name: "BMKG", desc: "Informasi cuaca dan sebaran asap" },
    { name: "Kemenkeu / BNPB", desc: "Data alokasi anggaran kebencanaan publik (BTT)" }
  ]
};

// Pasang ke window agar bisa diakses oleh semua skrip
window.APP_CONFIG = APP_CONFIG;
