/**
 * BaraVerse - HOME PAGE CONTROLLER 
 * Menangani kalkulasi 4 kartu statistik, interaksi pemilih provinsi,
 * dan cuplikan mini-map Leaflet interaktif.
 */

document.addEventListener("DOMContentLoaded", async () => {
  // Render awal dengan data yang ada
  renderHomeStatistics();
  initProvinceSelector();
  initHeroMiniMap();

  // Jika belum ada data FIRMS, coba load dari CSV lokal secara asinkron
  if (typeof fetch !== "undefined") {
    try {
      const res = await fetch("data/nasa_firms_viirs.csv");
      if (res.ok) {
        const text = await res.text();
        const lines = text.trim().split(/\r?\n/);
        if (lines.length > 1) {
          const totalRows = lines.length - 1;
          const elTotalHotspots = document.getElementById("statTotalHotspots");
          if (elTotalHotspots) {
            elTotalHotspots.textContent = totalRows;
          }
          // Hitung high confidence (kolom confidence = 'h')
          let highCount = 0;
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(",");
            if (cols[9] && cols[9].trim().toLowerCase() === "h") {
              highCount++;
            }
          }
          const elHighConfidence = document.getElementById("statHighConfidence");
          if (elHighConfidence) {
            elHighConfidence.textContent = highCount;
          }
        }
      }
    } catch (e) {
      // Graceful fallback ke data default
    }
  }
});

/**
 * 1. Kalkulasi dan render 4 kartu ringkasan statistik
 */
function renderHomeStatistics() {
  const hotspots = window.DEMO_HOTSPOTS || [];
  const reports = typeof getStoredReports === "function" ? getStoredReports() : (window.INITIAL_DEMO_REPORTS || []);

  // Hitung metrik
  const totalHotspots = hotspots.length;
  const highConfidenceHotspots = hotspots.filter(h => h.confidence === "Tinggi").length;
  const totalReports = reports.length;
  
  // Status tindak lanjut: Laporan dengan status 'Diverifikasi', 'Ditindaklanjuti', atau 'Selesai'
  const actionedReports = reports.filter(r => 
    r.status === "Diverifikasi" || r.status === "Ditindaklanjuti" || r.status === "Selesai"
  ).length;
  const followUpRatePct = totalReports > 0 ? Math.round((actionedReports / totalReports) * 100) : 0;

  // Render ke DOM
  const elTotalHotspots = document.getElementById("statTotalHotspots");
  const elHighConfidence = document.getElementById("statHighConfidence");
  const elTotalReports = document.getElementById("statTotalReports");
  const elFollowUpRate = document.getElementById("statFollowUpRate");

  if (elTotalHotspots) elTotalHotspots.textContent = totalHotspots;
  if (elHighConfidence) elHighConfidence.textContent = highConfidenceHotspots;
  if (elTotalReports) elTotalReports.textContent = totalReports;
  if (elFollowUpRate) elFollowUpRate.textContent = `${followUpRatePct}%`;
}

/**
 * 2. Interaksi Quick Province Selector di Hero
 */
function initProvinceSelector() {
  const form = document.getElementById("heroProvinceForm");
  const select = document.getElementById("heroProvinceSelect");

  if (!form || !select) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const selectedProvince = select.value;
    if (selectedProvince && selectedProvince !== "all") {
      window.location.href = `peta.html?provinsi=${encodeURIComponent(selectedProvince)}`;
    } else {
      window.location.href = "peta.html";
    }
  });
}

/**
 * 3. Inisialisasi Cuplikan Peta Mini Leaflet di Hero
 */
function initHeroMiniMap() {
  const mapElement = document.getElementById("heroMiniMap");
  if (!mapElement) return;

  if (typeof L === "undefined") {
    mapElement.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #64748B; font-size: 12px;">
        Pustaka peta sedang dimuat...
      </div>
    `;
    return;
  }

  // Inisialisasi peta berpusat di antara Sumatera & Kalimantan
  const miniMap = L.map("heroMiniMap", {
    center: [-0.8, 108.5],
    zoom: 5,
    scrollWheelZoom: false, // Praktik UX: Cegah zoom mendadak saat user scroll halaman
    zoomControl: true,
    attributionControl: false,
    preferCanvas: true
  });

  // Layer OpenStreetMap (Gratis & Terbuka)
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    subdomains: ["a", "b", "c"],
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(miniMap);

  const hotspots = window.DEMO_HOTSPOTS || [];

  // Gambar marker anomali suhu
  hotspots.forEach(item => {
    const isHigh = item.confidence === "Tinggi";
    const markerColor = isHigh ? "#DC2626" : "#EA580C";
    const radius = isHigh ? 7 : 5;

    const circle = L.circleMarker([item.latitude, item.longitude], {
      radius: radius,
      fillColor: markerColor,
      color: "#FFFFFF",
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.85
    }).addTo(miniMap);

    // Popup ringkas dengan tautan ke peta penuh
    circle.bindPopup(`
      <div style="font-family: var(--font-family); font-size: 13px; line-height: 1.4; min-width: 180px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
          <strong style="color: #0F172A;">${item.regency}</strong>
          <span style="background: ${isHigh ? '#FEE2E2' : '#FFEDD5'}; color: ${isHigh ? '#991B1B' : '#9A3412'}; font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 999px;">
            ${item.confidence} (${item.confidenceValue}%)
          </span>
        </div>
        <div style="color: #64748B; font-size: 11px;">Prov. ${item.province}</div>
        <div style="color: #334155; margin-top: 4px;">Sensor: <strong>${item.satellite}</strong></div>
        <div style="margin-top: 8px; border-top: 1px solid #E2E8F0; padding-top: 6px;">
          <a href="peta.html?provinsi=${encodeURIComponent(item.province.toLowerCase())}&id=${item.id}" style="color: #0F4C3A; font-weight: 700; text-decoration: none;">
            Buka di Peta Lengkap &rarr;
          </a>
        </div>
      </div>
    `);
  });

  // Pastikan render ukuran peta benar saat kontainer selesai loading
  setTimeout(() => { if (miniMap) miniMap.invalidateSize(); }, 150);
  setTimeout(() => { if (miniMap) miniMap.invalidateSize(); }, 500);
}
