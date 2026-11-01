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
 */
function exportHotspotsToCsv() {
  const hotspots = window.DEMO_HOTSPOTS || [];
  if (hotspots.length === 0) {
    alert("Data titik panas tidak tersedia untuk diunduh.");
    return;
  }

  // Header CSV
  const headers = [
    "ID_Hotspot",
    "Latitude",
    "Longitude",
    "Provinsi",
    "Kabupaten_Kota",
    "Kecamatan",
    "Confidence",
    "Confidence_Pct",
    "Satelit_Sensor",
    "Brightness_Kelvin",
    "FRP_MW",
    "Waktu_Deteksi",
    "Status_Verifikasi"
  ];

  // Baris Data
  const rows = hotspots.map(h => [
    h.id,
    h.latitude,
    h.longitude,
    `"${h.province}"`,
    `"${h.regency}"`,
    `"${h.district}"`,
    h.confidence,
    h.confidenceValue,
    `"${h.satellite}"`,
    `"${h.brightness}"`,
    `"${h.frp || '12.0 MW'}"`,
    `"${h.detectedAt}"`,
    `"${h.statusVerification}"`
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  triggerDownload(csvContent, "titikterang-hotspots-demo-2026.csv", "text/csv;charset=utf-8;");
}

/**
 * 2. Export Dataset Laporan Warga ke File CSV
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
    "Lokasi_Deskriptif",
    "Intensitas_Asap",
    "Nama_Pelapor",
    "Status_Tindak_Lanjut",
    "Catatan_Verifikasi",
    "Tindakan_Lapangan",
    "Terakhir_Diperbarui"
  ];

  const rows = reports.map(r => [
    r.code,
    `"${r.timestamp}"`,
    `"${r.province}"`,
    `"${r.locationDesc.replace(/"/g, '""')}"`,
    `"${r.smokeIntensity}"`,
    `"${r.reporterName}"`,
    `"${r.status}"`,
    `"${r.verificationNotes.replace(/"/g, '""')}"`,
    `"${r.actionNotes.replace(/"/g, '""')}"`,
    `"${r.lastUpdated}"`
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\r\n");
  triggerDownload(csvContent, "titikterang-laporan-warga-demo-2026.csv", "text/csv;charset=utf-8;");
}

/**
 * Helper: Memicu Download File Menggunakan Blob di Browser
 */
function triggerDownload(content, fileName, mimeType) {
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
