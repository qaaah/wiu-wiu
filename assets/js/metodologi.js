/**
 * BaraVerse - DATA & METODOLOGI CONTROLLER 
 * Generator Unduh Data Terbuka (CSV Exporter) & Metadata
 */

document.addEventListener("DOMContentLoaded", () => {
  initCsvDownloaders();
});

/**
 * Menginisialisasi Tombol Unduh CSV yang Benar-Benar Berfungsi
 */
function initCsvDownloaders() {
  const btnHotspotsCsv = document.getElementById("btnDownloadHotspotsCsv");
  const btnReportsCsv = document.getElementById("btnDownloadReportsCsv");

  if (btnHotspotsCsv) {
    btnHotspotsCsv.addEventListener("click", () => {
      exportHotspotsToCsv();
    });
  }

  if (btnReportsCsv) {
    btnReportsCsv.addEventListener("click", () => {
      exportReportsToCsv();
    });
  }
}

/**
 * 1. Export Dataset Titik Panas ke File CSV
 * Sesuai dengan data NASA FIRMS / DEMO_HOTSPOTS yang ditampilkan pada peta
 */
function exportHotspotsToCsv() {
  // Cek apakah ada data NASA FIRMS dari peta atau fallback demo
  const hotspots = (window.currentHotspots && window.currentHotspots.length > 0)
    ? window.currentHotspots
    : (window.DEMO_HOTSPOTS || []);

  if (hotspots.length === 0) {
    alert("Data titik panas tidak tersedia untuk diunduh.");
    return;
  }

  // Header CSV Standar Internasional NASA FIRMS + Konteks Wilayah
  const headers = [
    "ID_Hotspot",
    "Latitude",
    "Longitude",
    "Provinsi",
    "Kabupaten_Kota",
    "Kecamatan",
    "Tingkat_Kepercayaan",
    "Nilai_Confidence_Pct",
    "Satelit_Sensor",
    "Suhu_Kecerahan",
    "FRP_MW",
    "Waktu_Deteksi",
    "Status_Verifikasi"
  ];

  // Baris Data
  const rows = hotspots.map(h => [
    h.id || "",
    typeof h.latitude === "number" ? h.latitude.toFixed(5) : h.latitude,
    typeof h.longitude === "number" ? h.longitude.toFixed(5) : h.longitude,
    `"${(h.province || 'Indonesia').replace(/"/g, '""')}"`,
    `"${(h.regency || '-').replace(/"/g, '""')}"`,
    `"${(h.district || '-').replace(/"/g, '""')}"`,
    `"${(h.confidence || 'Sedang').replace(/"/g, '""')}"`,
    h.confidenceValue || (h.confidence === "Tinggi" ? 90 : h.confidence === "Sedang" ? 65 : 35),
    `"${(h.satellite || 'VIIRS').replace(/"/g, '""')}"`,
    `"${(h.brightness || '-').replace(/"/g, '""')}"`,
    `"${(h.frp || (h.frpValue ? h.frpValue + ' MW' : 'N/A')).replace(/"/g, '""')}"`,
    `"${(h.detectedAt || h.formattedTime || '21 Okt 2026').replace(/"/g, '""')}"`,
    `"${(h.statusVerification || 'Deteksi Satelit (Perlu Ground Check)').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  triggerDownload(csvContent, "baraverse-hotspots-2026.csv", "text/csv;charset=utf-8;");
}

/**
 * 2. Export Dataset Laporan Warga & Indikator ke File CSV
 */
function exportReportsToCsv() {
  const reports = typeof getStoredReports === "function" ? getStoredReports() : (window.INITIAL_DEMO_REPORTS || []);
  if (reports.length === 0) {
    alert("Data laporan tidak tersedia untuk diunduh.");
    return;
  }

  const headers = [
    "Kode_Laporan",
    "Waktu_Kirim",
    "Provinsi",
    "Kabupaten_Kota",
    "Desa_Kelurahan",
    "Titik_Lokasi",
    "Kategori_Asap",
    "Status_Simulasi",
    "Catatan_Verifikasi",
    "Tindak_Lanjut_Simulasi",
    "Terakhir_Diperbarui"
  ];

  const rows = reports.map(r => [
    r.code || "",
    `"${(r.timestamp || '').replace(/"/g, '""')}"`,
    `"${(r.province || '').replace(/"/g, '""')}"`,
    `"${(r.regency || '-').replace(/"/g, '""')}"`,
    `"${(r.desa || '-').replace(/"/g, '""')}"`,
    `"${(r.locationDesc || '').replace(/"/g, '""')}"`,
    `"${(r.kategori || r.smokeIntensity || 'Asap').replace(/"/g, '""')}"`,
    `"${(r.status || 'Diterima').replace(/"/g, '""')}"`,
    `"${(r.verificationNotes || '').replace(/"/g, '""')}"`,
    `"${(r.actionNotes || '').replace(/"/g, '""')}"`,
    `"${(r.lastUpdated || r.timestamp || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  triggerDownload(csvContent, "baraverse-laporan-warga-2026.csv", "text/csv;charset=utf-8;");
}

/**
 * Helper: Memicu Download File Menggunakan Blob di Browser
 */
function triggerDownload(content, fileName, mimeType) {
  if (typeof Blob === "undefined" || typeof URL === "undefined") {
    // Lingkungan testing / Node.js
    return content;
  }

  const blob = new Blob(["\uFEFF" + content], { type: mimeType }); // \uFEFF untuk UTF-8 BOM agar Excel membukanya dengan rapi
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (typeof showToast === "function") {
    showToast(`File ${fileName} berhasil diunduh!`, "success");
  }
}

// Pasang ke window untuk kebutuhan pengujian
window.exportHotspotsToCsv = exportHotspotsToCsv;
window.exportReportsToCsv = exportReportsToCsv;
window.triggerDownload = triggerDownload;
