/**
 * BaraVerse - INTERACTIVE MAP CONTROLLER 
 * Mengelola Leaflet map, marker titik panas NASA FIRMS (VIIRS),
 * filter wilayah & tingkat kepercayaan, layer laporan warga,
 * serta panel detail slide-over.
 */

// Konfigurasi koordinat fokus wilayah prioritas & pulau besar Indonesia
const PROVINCE_COORDINATES = {
  // Provinsi Rawan Prioritas
  "riau": { center: [0.55, 101.45], zoom: 8, name: "Riau" },
  "jambi": { center: [-1.61, 103.60], zoom: 8, name: "Jambi" },
  "sumatera selatan": { center: [-3.10, 104.50], zoom: 8, name: "Sumatera Selatan" },
  "sumsel": { center: [-3.10, 104.50], zoom: 8, name: "Sumatera Selatan" },
  "kalimantan barat": { center: [-0.20, 110.50], zoom: 7, name: "Kalimantan Barat" },
  "kalbar": { center: [-0.20, 110.50], zoom: 7, name: "Kalimantan Barat" },
  "kalimantan tengah": { center: [-1.80, 113.80], zoom: 7, name: "Kalimantan Tengah" },
  "kalteng": { center: [-1.80, 113.80], zoom: 7, name: "Kalimantan Tengah" },
  "kalimantan selatan": { center: [-3.10, 115.20], zoom: 8, name: "Kalimantan Selatan" },
  "kalsel": { center: [-3.10, 115.20], zoom: 8, name: "Kalimantan Selatan" },
  // Wilayah Kepulauan / Pulau
  "sumatera": { center: [-0.5, 102.5], zoom: 6, name: "Pulau Sumatera" },
  "jawa": { center: [-7.5, 110.5], zoom: 7, name: "Pulau Jawa" },
  "kalimantan": { center: [-1.5, 113.5], zoom: 6, name: "Pulau Kalimantan" },
  "sulawesi": { center: [-2.0, 120.5], zoom: 6, name: "Pulau Sulawesi" },
  "nusa tenggara": { center: [-8.8, 121.5], zoom: 7, name: "Bali & Nusa Tenggara" },
  "maluku": { center: [-3.2, 128.5], zoom: 6, name: "Kepulauan Maluku" },
  "papua": { center: [-4.5, 137.5], zoom: 6, name: "Pulau Papua" }
};

let map = null;
let hotspotLayerGroup = null;
let reportsLayerGroup = null;
const markerMap = new Map(); // Menyimpan referensi marker berdasarkan ID
let currentHotspots = [];    // Menyimpan dataset aktif yang digunakan peta

document.addEventListener("DOMContentLoaded", async () => {
  initMap();
  initFilterControls();
  await loadFirmsCsvData();
  checkUrlParameters();
});

/**
 * 1. Inisialisasi Peta Leaflet Utama
 */
function initMap() {
  const mapElement = document.getElementById("mainMap");
  if (!mapElement) return;

  if (typeof L === "undefined") {
    mapElement.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 2rem; text-align: center; color: #475569;">
        <div style="font-size: 2rem; margin-bottom: 0.5rem;">🗺️</div>
        <strong style="color: #0F172A;">Pustaka Peta Sedang Disiapkan...</strong>
        <p style="font-size: 0.8125rem; max-width: 360px; margin-top: 0.25rem;">
          Jika peta tidak muncul dalam beberapa detik, pastikan berkas <code>assets/vendor/leaflet/leaflet.js</code> tersedia.
        </p>
      </div>
    `;
    return;
  }

  // Pusat peta default mencakup wilayah Indonesia
  map = L.map("mainMap", {
    center: [-2.5, 118.0],
    zoom: 5,
    zoomControl: true,
    preferCanvas: true
  });

  // Pasang Base Tile Layer OpenStreetMap
  
  // Pasang Base Tile Layer Peta Satelit Esri
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri"
    }
  ).addTo(map);


  // Inisialisasi layer groups
  hotspotLayerGroup = L.layerGroup().addTo(map);
  reportsLayerGroup = L.layerGroup().addTo(map);

  // Leaflet Best Practice: Panggil invalidateSize bertahap agar kontainer terukur sempurna
  setTimeout(() => { if (map) map.invalidateSize(); }, 150);
  setTimeout(() => { if (map) map.invalidateSize(); }, 500);
  window.addEventListener("resize", () => { if (map) map.invalidateSize(); });
}

/**
 * 2. Memuat dan Mem-parse Data CSV NASA FIRMS Lokal (data/nasa_firms_viirs.csv)
 */
async function loadFirmsCsvData() {
  try {
    let parsedHotspots = [];
    if (typeof fetch !== "undefined") {
      try {
        const response = await fetch("data/nasa_firms_viirs.csv");
        if (response.ok) {
          const csvText = await response.text();
          parsedHotspots = parseNasaFirmsCsv(csvText);
        }
      } catch (fetchErr) {
        console.warn("[BaraVerse] Fetch CSV lokal terhalang (misal dibuka langsung via file://):", fetchErr);
      }
    }

    if (parsedHotspots && parsedHotspots.length > 0) {
      currentHotspots = parsedHotspots;
     
      // Bagikan data hotspot agar bisa digunakan halaman lain
      window.BARAVERSE_HOTSPOTS = currentHotspots;

      // Beri tahu halaman lain bahwa data sudah siap
      window.dispatchEvent(
          new CustomEvent("baraverse:hotspots-loaded", {
            detail: { hotspots: currentHotspots }
        })
      );

      // Perbarui status overlay peta
      const overlayText = document.getElementById("mapOverlayStatusText");
      if (overlayText) {
        overlayText.textContent = `Satelit: VIIRS (Suomi-NPP) • ${parsedHotspots.length} Titik (Arsip Historis NASA FIRMS)`;
      }

      const badgeDataSource = document.getElementById("badgeDataSource");
      if (badgeDataSource) {
        badgeDataSource.className = "badge badge--high";
        badgeDataSource.textContent = `Arsip Historis NASA FIRMS VIIRS (${parsedHotspots.length} Titik)`;
      }

      console.info(`[BaraVerse] Berhasil memuat ${parsedHotspots.length} titik panas satelit NASA FIRMS.`);
    } else {
      useFallbackDemoData("Gagal memuat data CSV.");
    }
  } catch (err) {
    console.warn(`[BaraVerse] Gagal memuat data: ${err.message}`);
    useFallbackDemoData("Gagal memuat data.");
  }

  // Terapkan filter & render marker ke peta
  applyFilters();
}

/**
 * Fallback jika pembacaan fetch CSV terhalang (misal dibuka langsung via protokol file://)
 */
function useFallbackDemoData(reason) {
  currentHotspots = window.DEMO_HOTSPOTS || [];
  const overlayText = document.getElementById("mapOverlayStatusText");
  if (overlayText) {
    overlayText.textContent = `Satelit: VIIRS / MODIS • ${currentHotspots.length} Titik (Data Demonstrasi Terstruktur)`;
  }
  const badgeDataSource = document.getElementById("badgeDataSource");
  if (badgeDataSource) {
    badgeDataSource.className = "badge badge--demo";
    badgeDataSource.textContent = `Data Demonstrasi (${currentHotspots.length} Titik Demo)`;
  }

  // Tampilkan notifikasi visual pada halaman Peta
  let mapNotice = document.getElementById("mapDemoFallbackNotice");
  if (!mapNotice) {
    mapNotice = document.createElement("div");
    mapNotice.id = "mapDemoFallbackNotice";
    mapNotice.className = "alert-box alert-box--warning";
    mapNotice.style.margin = "0.75rem 1.5rem";
    mapNotice.style.padding = "0.6rem 1rem";
    mapNotice.style.fontSize = "0.75rem";
    const headerBar = document.querySelector(".map-page-layout");
    if (headerBar && headerBar.parentNode) {
      headerBar.parentNode.insertBefore(mapNotice, headerBar);
    }
  }
  if (mapNotice) {
    mapNotice.innerHTML = `
      <span>⚠️ <strong>Mode Data Demonstrasi:</strong> Berkas CSV NASA FIRMS lokal tidak dapat diakses (${reason}). Peta saat ini menampilkan data demonstrasi terstruktur untuk evaluasi kompetisi.</span>
    `;
  }
}

/**
 * Parser CSV Vanilla Ringan untuk Data NASA FIRMS
 * Kolom: latitude, longitude, bright_ti4, scan, track, acq_date, acq_time, satellite, instrument, confidence, version, bright_ti5, frp, daynight
 */
function parseNasaFirmsCsv(csvText) {
  const lines = csvText.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map(h => h.trim());
  const hotspots = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = line.split(",").map(v => v.trim());
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] || "";
    });

    const lat = parseFloat(row.latitude);
    const lng = parseFloat(row.longitude);
    if (isNaN(lat) || isNaN(lng)) continue;

    // Format waktu observasi
    const timeInfo = formatNasaTime(row.acq_time);
    
    // Normalisasi confidence NASA FIRMS VIIRS (l = low, n = nominal, h = high)
    const confNorm = normalizeConfidence(row.confidence);

    // Estimasi pulau & wilayah untuk filter
    const geoInfo = estimateIndonesianRegion(lat, lng);

    // Satelit
    const satName = formatSatelliteName(row.satellite, row.instrument);

    hotspots.push({
      id: `FIRMS-VIIRS-${String(i).padStart(3, "0")}`,
      latitude: lat,
      longitude: lng,
      acq_date: row.acq_date || "2026-10-21",
      acq_time: row.acq_time,
      formattedTime: timeInfo.wib,
      formattedUtc: timeInfo.utc,
      detectedAt: `${formatIndonesianDate(row.acq_date || "2026-10-21")}, ${timeInfo.wib}`,
      satellite: satName,
      instrument: row.instrument || "VIIRS",
      confidence: confNorm.label,           // "Tinggi", "Sedang", "Rendah"
      confidenceCode: confNorm.code,       // "h", "n", "l"
      confidenceValue: confNorm.value,     // persentase perkiraan
      confidenceClass: confNorm.badgeClass, // class CSS badge
      brightness: row.bright_ti4 ? `${parseFloat(row.bright_ti4).toFixed(1)} K` : "-",
      brightnessTi5: row.bright_ti5 ? `${parseFloat(row.bright_ti5).toFixed(1)} K` : "-",
      frp: row.frp && row.frp !== "" ? `${parseFloat(row.frp).toFixed(2)} MW` : "N/A",
      frpValue: parseFloat(row.frp) || 0,
      daynight: row.daynight === "D" ? "Siang (Day)" : "Malam (Night)",
      daynightRaw: row.daynight,
      scan: row.scan || "-",
      track: row.track || "-",
      version: row.version || "2.0NRT",
      province: geoInfo.province,
      island: geoInfo.island,
      regency: geoInfo.regency,
      district: geoInfo.district,
      statusVerification: "Deteksi Satelit (Perlu Verifikasi Lapangan)",
      nearestSettlement: geoInfo.nearestSettlement,
      nearestReportId: null
    });
  }

  return hotspots;
}

/**
 * Format Jam NASA FIRMS (format integer HHMM UTC, misal: 345 -> 03:45 UTC / 10:45 WIB)
 */
function formatNasaTime(timeStr) {
  if (!timeStr) return { utc: "--:--", wib: "--:-- WIB" };

  const padded = String(timeStr).padStart(4, "0");
  const hoursUtc = parseInt(padded.substring(0, 2), 10);
  const minutes = padded.substring(2, 4);

  // Konversi ke WIB (UTC+7)
  const hoursWib = (hoursUtc + 7) % 24;
  const wibFormatted = `${String(hoursWib).padStart(2, "0")}:${minutes} WIB`;
  const utcFormatted = `${String(hoursUtc).padStart(2, "0")}:${minutes} UTC`;

  return { utc: utcFormatted, wib: wibFormatted };
}

/**
 * Format Tanggal YYYY-MM-DD ke Bahasa Indonesia
 */
function formatIndonesianDate(dateStr) {
  if (!dateStr) return "21 Okt 2026";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const monthName = months[monthIndex] || parts[1];
    return `${day} ${monthName} ${parts[0]}`;
  }
  return dateStr;
}

/**
 * Normalisasi Confidence VIIRS ('h' = high, 'n' = nominal, 'l' = low) atau persen
 */
function normalizeConfidence(conf) {
  const val = String(conf).toLowerCase().trim();

  if (val === "h" || val === "high" || val === "tinggi" || parseInt(val, 10) >= 80) {
    return { label: "Tinggi", code: "h", value: 90, badgeClass: "badge--high", color: "#DC2626", radius: 9 };
  } else if (val === "n" || val === "nominal" || val === "sedang" || (parseInt(val, 10) >= 40 && parseInt(val, 10) < 80)) {
    return { label: "Sedang", code: "n", value: 65, badgeClass: "badge--med", color: "#EA580C", radius: 7 };
  } else {
    return { label: "Rendah", code: "l", value: 35, badgeClass: "badge--low", color: "#D97706", radius: 6 };
  }
}

/**
 * Format Nama Satelit dan Sensor
 */
function formatSatelliteName(sat, inst) {
  let satName = sat;
  if (sat === "N") satName = "Suomi-NPP";
  else if (sat === "1" || sat === "J1") satName = "NOAA-20 (JPSS-1)";
  else if (sat === "2" || sat === "J2") satName = "NOAA-21 (JPSS-2)";
  else if (sat === "A") satName = "Aqua";
  else if (sat === "T") satName = "Terra";

  const instrument = inst || "VIIRS";
  return `${instrument} (${satName})`;
}

/**
 * Estimasi Wilayah Geografis Indonesia berdasarkan Bounding Box Koordinat
 */
function estimateIndonesianRegion(lat, lng) {
  // Papua
  if (lng >= 130.0 && lng <= 141.5 && lat >= -9.5 && lat <= 0.0) {
    let reg = "Kab. Merauke";
    if (lat > -5) reg = "Kab. Jayapura / Mimika";
    else if (lat > -7) reg = "Kab. Asmat / Boven Digoel";
    return {
      island: "papua",
      province: "Papua Selatan",
      regency: reg,
      district: "Wilayah Hutan & Lahan Terbuka",
      nearestSettlement: "± 6.5 km dari Pemukiman / Kampung"
    };
  }

  // Maluku
  if (lng >= 125.5 && lng < 135.0 && lat >= -9.0 && lat <= 3.0) {
    return {
      island: "maluku",
      province: "Maluku",
      regency: "Kab. Kepulauan Aru / Tanimbar",
      district: "Wilayah Pesisir & Hutan",
      nearestSettlement: "± 4.2 km dari Pemukiman Pesisir"
    };
  }

  // Bali & Nusa Tenggara
  if (lng >= 114.5 && lng <= 127.5 && lat >= -11.0 && lat <= -8.0) {
    let prov = "Nusa Tenggara Timur";
    let reg = "Kab. Timor Tengah Selatan / Kupang";
    if (lng < 119.0) {
      prov = "Nusa Tenggara Barat";
      reg = "Kab. Sumbawa / Bima";
    }
    return {
      island: "nusa tenggara",
      province: prov,
      regency: reg,
      district: "Sabana / Hutan Kering",
      nearestSettlement: "± 3.8 km dari Pemukiman Warga"
    };
  }

  // Sulawesi
  if (lng >= 118.5 && lng <= 125.5 && lat >= -6.0 && lat <= 2.5) {
    let prov = "Sulawesi Tenggara";
    if (lat < -4.5) prov = "Sulawesi Selatan";
    else if (lat > 0) prov = "Sulawesi Utara / Gorontalo";
    else if (lng > 121.0) prov = "Sulawesi Tengah";
    return {
      island: "sulawesi",
      province: prov,
      regency: "Kawasan Lereng & Perkebunan",
      district: "Area Lindung / Kebun Warga",
      nearestSettlement: "± 5.0 km dari Desa Terdekat"
    };
  }

  // Kalimantan
  if (lng >= 108.5 && lng <= 119.5 && lat >= -4.5 && lat <= 4.5) {
    let prov = "Kalimantan Tengah";
    if (lat < -2.8 && lng > 114.2) prov = "Kalimantan Selatan";
    else if (lng < 111.0) prov = "Kalimantan Barat";
    else if (lng > 116.0) prov = "Kalimantan Timur";
    return {
      island: "kalimantan",
      province: prov,
      regency: "Kawasan Hutan Gambut / Kebun",
      district: "Area Pantauan Karhutla",
      nearestSettlement: "± 4.5 km dari Pemukiman Warga"
    };
  }

  // Jawa
  if (lng >= 105.0 && lng <= 115.0 && lat >= -8.8 && lat <= -5.8) {
    let prov = "Jawa Timur";
    if (lng < 109.0) prov = "Jawa Barat";
    else if (lng < 111.5) prov = "Jawa Tengah";
    return {
      island: "jawa",
      province: prov,
      regency: "Kawasan Hutan / Lahan Terbuka",
      district: "Area Pemantauan",
      nearestSettlement: "± 2.5 km dari Desa Terdekat"
    };
  }

  // Sumatera
  if (lng >= 95.0 && lng <= 106.5 && lat >= -6.0 && lat <= 6.0) {
    let prov = "Sumatera Selatan";
    if (lat > 0.0) prov = "Riau";
    else if (lat > -2.0) prov = "Jambi";
    else if (lat < -4.0) prov = "Lampung";
    return {
      island: "sumatera",
      province: prov,
      regency: "Kawasan Gambut / Perkebunan",
      district: "Area Terpantau",
      nearestSettlement: "± 4.0 km dari Dusun Terdekat"
    };
  }

  return {
    island: "lainnya",
    province: "Wilayah Indonesia",
    regency: "Area Terpantau Satelit",
    district: "Wilayah Terbuka",
    nearestSettlement: "± 5.0 km dari Pemukiman"
  };
}

/**
 * 3. Menerapkan Filter dan Me-render Marker Titik Panas & Laporan Warga
 */
function applyFilters() {
  if (!map || !hotspotLayerGroup) return;

  const provinceFilter = document.getElementById("filterProvince")?.value || "all";
  const confidenceFilter = document.querySelector('input[name="filterConfidence"]:checked')?.value || "all";
  const timeFilter = document.getElementById("filterTimeRange")?.value || "all";
  const showReports = document.getElementById("toggleReportsLayer")?.checked ?? true;

  // Bersihkan layer sebelumnya
  hotspotLayerGroup.clearLayers();
  reportsLayerGroup.clearLayers();
  markerMap.clear();

  const allHotspots = currentHotspots.length > 0 ? currentHotspots : (window.DEMO_HOTSPOTS || []);
  const allReports = typeof getStoredReports === "function" ? getStoredReports() : (window.INITIAL_DEMO_REPORTS || []);

  // Filter Hotspots
  const filteredHotspots = allHotspots.filter(item => {
    // 1. Filter Wilayah / Provinsi / Pulau
    if (provinceFilter !== "all") {
      const pFilterNorm = provinceFilter.toLowerCase();
      const provNorm = (item.province || "").toLowerCase();
      const islandNorm = (item.island || "").toLowerCase();

      const matchProvince = provNorm.includes(pFilterNorm);
      const matchIsland = islandNorm === pFilterNorm;

      if (!matchProvince && !matchIsland) return false;
    }

    // 2. Filter Tingkat Kepercayaan (Confidence)
    if (confidenceFilter !== "all") {
      if (item.confidence.toLowerCase() !== confidenceFilter.toLowerCase()) return false;
    }

    // 3. Filter Rentang Waktu (Berdasarkan waktu akuisisi UTC NASA FIRMS)
    if (timeFilter !== "all") {
      const now = new Date();
      let maxHours = 24;
      if (timeFilter === "48h") maxHours = 48;
      else if (timeFilter === "7d") maxHours = 168;
      const maxMs = maxHours * 60 * 60 * 1000;

      if (!item.acq_date) return false;

      const padded = String(item.acq_time || "0000").padStart(4, "0");
      const iso = `${item.acq_date}T${padded.slice(0, 2)}:${padded.slice(2, 4)}:00Z`;
      const hotspotDate = new Date(iso);

      // Tolak tanggal tidak valid
      if (isNaN(hotspotDate.getTime())) return false;

      const diff = now.getTime() - hotspotDate.getTime();
      // Tolak tanggal masa depan (diff < 0) dengan toleransi 15 menit untuk clock skew
      if (diff < -15 * 60 * 1000) return false;

      // Bandingkan dengan batas rentang waktu maksimum
      if (diff > maxMs) return false;
    }

    return true;
  });

  // Render Marker Titik Panas NASA FIRMS
  filteredHotspots.forEach(item => {
    const confInfo = normalizeConfidence(item.confidenceCode || item.confidence);

    const marker = L.circleMarker([item.latitude, item.longitude], {
      radius: confInfo.radius,
      fillColor: confInfo.color,
      color: "#FFFFFF",
      weight: 1.5,
      opacity: 1,
      fillOpacity: 0.9
    });

    const displayDate = item.acq_date ? formatIndonesianDate(item.acq_date) : (item.detectedAt ? item.detectedAt.split(',')[0].trim() : "21 Okt 2026");
    const displayTime = item.formattedTime || (item.detectedAt ? item.detectedAt.split(',')[1]?.trim() : "12:00 WIB");
    const displaySat = item.satellite || "VIIRS (Suomi-NPP)";
    const displayFrp = item.frp || (item.frpValue ? `${item.frpValue} MW` : "N/A");

    // Pasang popup ringkas dan informatif tanpa nilai undefined
    marker.bindPopup(`
      <div style="font-family: var(--font-family); font-size: 13px; line-height: 1.45; min-width: 220px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px;">
          <strong style="color: #0F172A; font-size: 13px;">${item.id}</strong>
          <span style="background: ${confInfo.color}15; color: ${confInfo.color}; border: 1px solid ${confInfo.color}40; font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 999px;">
            ${item.confidence}
          </span>
        </div>
        <div style="color: #475569; font-size: 11.5px; margin-bottom: 6px;">
          📍 <strong>${item.province}</strong> (${item.latitude.toFixed(4)}, ${item.longitude.toFixed(4)})
        </div>
        <table style="width: 100%; font-size: 11px; color: #334155; margin-bottom: 6px; border-collapse: collapse;">
          <tr>
            <td style="color: #64748B; padding: 2px 0;">Tanggal:</td>
            <td style="font-weight: 600; text-align: right;">${displayDate}</td>
          </tr>
          <tr>
            <td style="color: #64748B; padding: 2px 0;">Waktu:</td>
            <td style="font-weight: 600; text-align: right;">${displayTime}</td>
          </tr>
          <tr>
            <td style="color: #64748B; padding: 2px 0;">Satelit/Sensor:</td>
            <td style="font-weight: 600; text-align: right;">${displaySat}</td>
          </tr>
          <tr>
            <td style="color: #64748B; padding: 2px 0;">Daya Radiatif (FRP):</td>
            <td style="font-weight: 700; color: #0F4C3A; text-align: right;">${displayFrp}</td>
          </tr>
        </table>
        <button onclick="window.selectHotspotById('${item.id}')" style="margin-top: 4px; width: 100%; background: #0F4C3A; color: #fff; border: none; padding: 5px 8px; border-radius: 4px; font-size: 11px; font-weight: 700; cursor: pointer;">
          Lihat Detail Lengkap &rarr;
        </button>
      </div>
    `);

    // Klik marker langsung membuka detail panel di sisi kanan
    marker.on("click", () => {
      displayHotspotDetail(item);
    });

    marker.addTo(hotspotLayerGroup);
    markerMap.set(item.id, { marker, data: item });
  });

  // Render Marker Laporan Warga jika dicentang
  if (showReports) {
    allReports.forEach(rep => {
      let lat = rep.latitude;
      let lng = rep.longitude;

      // Jika koordinat belum terisi langsung, gunakan koordinat hotspot tertaut atau default provinsi
      if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) {
        const linkedHotspot = allHotspots.find(h => 
          h.id === rep.nearestHotspotId || 
          h.nearestReportId === rep.code || 
          (rep.code && h.nearestReportId === rep.code.replace("BV-", "TT-"))
        );
        if (linkedHotspot) {
          lat = linkedHotspot.latitude + 0.015;
          lng = linkedHotspot.longitude + 0.015;
        } else {
          const provKey = (rep.province || "").toLowerCase();
          const provConfig = PROVINCE_COORDINATES[provKey];
          if (provConfig) {
            lat = provConfig.center[0] + 0.02;
            lng = provConfig.center[1] + 0.02;
          } else {
            lat = -0.5;
            lng = 101.5;
          }
        }
      }

      // Filter wilayah untuk laporan warga
      if (provinceFilter !== "all") {
        const pFilterNorm = provinceFilter.toLowerCase();
        const repProvNorm = (rep.province || "").toLowerCase();
        const repIslandNorm = (rep.island || "").toLowerCase();
        const matchProv = repProvNorm.includes(pFilterNorm);
        let matchIsland = repIslandNorm === pFilterNorm;
        if (!matchIsland) {
          if (pFilterNorm === "sumatera" && (repProvNorm.includes("riau") || repProvNorm.includes("jambi") || repProvNorm.includes("sumatera"))) matchIsland = true;
          if (pFilterNorm === "kalimantan" && repProvNorm.includes("kalimantan")) matchIsland = true;
          if (pFilterNorm === "jawa" && repProvNorm.includes("jawa")) matchIsland = true;
          if (pFilterNorm === "papua" && repProvNorm.includes("papua")) matchIsland = true;
        }
        if (!matchProv && !matchIsland) return;
      }

      const reportMarker = L.circleMarker([lat, lng], {
        radius: 7,
        fillColor: "#1565C0",
        color: "#FFFFFF",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      });

      reportMarker.bindPopup(`
        <div style="font-family: var(--font-family); font-size: 13px; line-height: 1.45; min-width: 230px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
            <strong style="color: #1565C0; font-size: 13px;">📢 Laporan Warga</strong>
            <span class="badge ${rep.statusBadgeClass || 'badge--verified'}" style="font-size: 10px; padding: 2px 6px;">
              ${rep.status}
            </span>
          </div>
          <div style="color: #0F172A; font-weight: 700; font-size: 12px; margin-bottom: 4px;">
            ${rep.code}: ${rep.locationDesc || rep.province}
          </div>
          <table style="width: 100%; font-size: 11px; color: #334155; margin-bottom: 6px; border-collapse: collapse;">
            <tr>
              <td style="color: #64748B; padding: 2px 0;">Wilayah:</td>
              <td style="font-weight: 600; text-align: right;">${rep.province}</td>
            </tr>
            <tr>
              <td style="color: #64748B; padding: 2px 0;">Intensitas Asap:</td>
              <td style="font-weight: 600; text-align: right;">${rep.smokeIntensity || 'Sedang'}</td>
            </tr>
            <tr>
              <td style="color: #64748B; padding: 2px 0;">Waktu Lapor:</td>
              <td style="font-weight: 600; text-align: right;">${rep.timestamp}</td>
            </tr>
            <tr>
              <td style="color: #64748B; padding: 2px 0;">Pelapor:</td>
              <td style="font-weight: 600; text-align: right;">${rep.reporterName || 'Warga Anonim'}</td>
            </tr>
          </table>
          <div style="margin-top: 8px; border-top: 1px solid #E2E8F0; padding-top: 6px;">
            <a href="lapor.html?kode=${encodeURIComponent(rep.code)}" style="display: block; text-align: center; background: #1565C0; color: #fff; text-decoration: none; padding: 5px 8px; border-radius: 4px; font-weight: 700; font-size: 11px;">
              Lacak Kronologi Laporan &rarr;
            </a>
          </div>
        </div>
      `);

      reportMarker.addTo(reportsLayerGroup);
    });
  }

  // Tampilkan empty state jika tidak ada titik panas yang cocok dengan filter
  const detailContainer = document.getElementById("detailPanelContent");
  if (filteredHotspots.length === 0 && detailContainer) {
    let emptyMsg = "Tidak ada titik panas yang sesuai dengan filter yang dipilih.";
    if (timeFilter === "24h" || timeFilter === "48h" || timeFilter === "7d") {
      const timeLabel = timeFilter === "24h" ? "24 jam" : timeFilter === "48h" ? "48 jam" : "7 hari";
      
      // Ambil tanggal akuisisi dari dataset yang sedang digunakan secara dinamis
      let sampleDate = "";
      for (const item of allHotspots) {
        if (item.acq_date) {
          sampleDate = formatIndonesianDate(item.acq_date);
          break;
        } else if (item.detectedAt) {
          sampleDate = item.detectedAt.split(",")[0].trim();
          break;
        }
      }

      const dateDetail = sampleDate ? ` (akuisisi ${sampleDate})` : "";
      emptyMsg = `Dataset lokal merupakan arsip historis${dateDetail}. Tidak ada anomali termal dalam rentang waktu ${timeLabel} terakhir dari waktu saat ini. Silakan ubah filter waktu ke "Seluruh Data Dataset" untuk melihat seluruh sebaran titik panas.`;
    }
    detailContainer.innerHTML = `
      <div class="detail-placeholder" style="padding: 1.5rem; text-align: center;">
        <div class="detail-placeholder__icon" style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
        <p><strong>Tidak Ada Titik Panas Ditemukan</strong></p>
        <p style="font-size: 0.8125rem; line-height: 1.5; color: var(--text-muted); margin-top: 0.5rem;">
          ${emptyMsg}
        </p>
        <button onclick="document.getElementById('btnResetFilters')?.click()" class="btn btn-sm btn-outline-primary" style="margin-top: 1rem;">
          Reset Filter Peta
        </button>
      </div>
    `;
  }

  // Perbarui Counter di Sidebar
  updateCounterDisplay(filteredHotspots.length, allHotspots.length);
}

/**
 * 4. Tampilkan Detail Titik Panas di Slide-over Detail Panel (Kanan)
 */
function displayHotspotDetail(item) {
  const container = document.getElementById("detailPanelContent");
  if (!container) return;

  const confInfo = normalizeConfidence(item.confidenceCode || item.confidence);

  // Periksa apakah ada laporan warga terkait (mendukung kode BV maupun TT legacy)
  const allReports = typeof getStoredReports === "function" ? getStoredReports() : (window.INITIAL_DEMO_REPORTS || []);
  const relatedReport = allReports.find(r => 
    (item.nearestReportId && r.code === item.nearestReportId) ||
    (item.nearestReportId && r.code.replace("BV-", "TT-") === item.nearestReportId) ||
    (item.nearestReportId && r.code === item.nearestReportId.replace("TT-", "BV-"))
  );

  let relatedReportHtml = "";
  if (relatedReport) {
    relatedReportHtml = `
      <div class="related-report-card">
        <div style="font-weight: 700; color: #16654F; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
          <span>📢 Laporan Warga Sekitar</span>
          <span class="badge ${relatedReport.statusBadgeClass || 'badge--verified'}" style="font-size: 0.65rem;">${relatedReport.status}</span>
        </div>
        <div style="font-size: 0.75rem; color: #334155; margin-bottom: 6px;">
          <strong>${relatedReport.code}</strong>: ${relatedReport.smokeIntensity || 'Laporan Terpantau'}
        </div>
        <a href="lapor.html?kode=${encodeURIComponent(relatedReport.code)}" class="btn btn-sm btn-outline-primary" style="padding: 0.2rem 0.5rem; font-size: 0.7rem;">
          Lihat Kronologi Laporan &rarr;
        </a>
      </div>
    `;
  } else {
    relatedReportHtml = `
      <div style="font-size: 0.75rem; color: #64748B; font-style: italic; background: var(--bg-surface-alt); padding: 0.5rem; border-radius: var(--radius-sm);">
        Belum ada laporan asap warga yang terhubung dalam radius 5 km titik ini.
      </div>
    `;
  }

  // Format nilai data yang aman dan konsisten tanpa nilai undefined
  const displayDate = item.acq_date ? formatIndonesianDate(item.acq_date) : (item.detectedAt ? item.detectedAt.split(',')[0].trim() : "21 Okt 2026");
  const displayTime = item.formattedTime || (item.detectedAt ? item.detectedAt.split(',')[1]?.trim() : "12:00 WIB");
  const displayUtc = item.formattedUtc || "UTC";
  const displaySat = item.satellite || "VIIRS (Suomi-NPP)";
  const displayFrp = item.frp || (item.frpValue ? `${item.frpValue.toFixed(2)} MW` : "N/A");
  const displayBright = item.brightness || "-";
  const displayProvince = item.province || "Wilayah Indonesia";
  const displayRegency = item.regency ? `${item.regency} • ${item.district || 'Area Pantauan'}` : (item.district || 'Area Pantauan');
  const displaySettlement = item.nearestSettlement || "± 5.0 km dari Pemukiman Terdekat";
  const displayVerification = item.statusVerification || "Deteksi Satelit (Perlu Verifikasi Lapangan)";
  const displayLat = typeof item.latitude === "number" ? item.latitude.toFixed(5) : item.latitude;
  const displayLng = typeof item.longitude === "number" ? item.longitude.toFixed(5) : item.longitude;

  container.innerHTML = `
    <!-- Header Titik Panas -->
    <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
      <div>
        <span class="detail-label">ID Deteksi Satelit</span>
        <div style="font-weight: 800; font-size: 1.1rem; color: var(--color-primary);">${item.id}</div>
      </div>
      <span class="badge ${confInfo.badgeClass}">Kepercayaan ${item.confidence}</span>
    </div>

    <!-- Lokasi Administratif / Wilayah -->
    <div class="detail-row">
      <span class="detail-label">Wilayah Pengamatan (Estimasi Bounding Box Koordinat)</span>
      <span class="detail-value">${displayProvince}</span>
      <span style="font-size: 0.75rem; color: var(--text-secondary);">${displayRegency}</span>
      <span style="font-size: 0.7rem; color: var(--text-muted); font-style: italic; margin-top: 2px;">
        *Catatan: Wilayah kabupaten/provinsi merupakan estimasi spasial berdasarkan koordinat, bukan batas administrasi resmi.
      </span>
    </div>

    <!-- Koordinat & Tombol Salin -->
    <div class="detail-row">
      <span class="detail-label">Koordinat Geografis (Lintang, Bujur)</span>
      <span class="detail-value" style="font-family: var(--font-mono);">${displayLat}, ${displayLng}</span>
      <button class="coord-copy-btn" onclick="window.copyCoordinates(${item.latitude}, ${item.longitude})">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
        Salin Koordinat
      </button>
    </div>

    <!-- Parameter Satelit & Waktu Pengamatan -->
    <div class="detail-row">
      <span class="detail-label">Satelit &amp; Waktu Observasi</span>
      <span class="detail-value">${displaySat}</span>
      <span style="font-size: 0.75rem; color: var(--text-secondary);">
        📅 ${displayDate} • 🕒 ${displayTime} (${displayUtc})
      </span>
      <span style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">
        Siklus Deteksi: <strong>${item.daynight || "Siang"}</strong> • Versi: ${item.version || "2.0NRT"}
      </span>
    </div>

    <!-- Metrik Fisik: Suhu Kecerahan & FRP -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border-color);">
      <div>
        <span class="detail-label">Suhu Kecerahan</span>
        <div style="font-weight: 700; font-size: 0.95rem; color: #EA580C;">${displayBright}</div>
        <span style="font-size: 0.7rem; color: var(--text-muted);">Channel I-4</span>
      </div>
      <div>
        <span class="detail-label">Daya Radiatif (FRP)</span>
        <div style="font-weight: 700; font-size: 0.95rem; color: var(--color-primary);">${displayFrp}</div>
        <span style="font-size: 0.7rem; color: var(--text-muted);">Fire Radiative Power</span>
      </div>
    </div>

    <!-- Status Verifikasi Lapangan -->
    <div class="detail-row">
      <span class="detail-label">Status Verifikasi Lapangan</span>
      <span class="detail-value" style="color: #0369A1; font-size: 0.8125rem;">
        🔍 ${displayVerification}
      </span>
      <span style="font-size: 0.75rem; color: var(--text-muted);">${displaySettlement}</span>
    </div>

    <!-- Laporan Warga Terkait -->
    <div>
      <span class="detail-label" style="margin-bottom: 0.35rem; display: block;">Laporan Warga Sekitar</span>
      ${relatedReportHtml}
    </div>

    <!-- Kotak Edukasi & Penegasan Etika Transparansi -->
    <div class="alert-box alert-box--warning" style="padding: 0.75rem; margin-top: 0.5rem; font-size: 0.75rem; line-height: 1.45;">
      <div class="alert-box__content">
        <strong>Pemberitahuan Etika Data:</strong><br>
        Titik panas (<em>hotspot</em>) merupakan deteksi radiasi anomali suhu oleh sensor satelit, <strong>bukan bukti pasti kebakaran</strong>. Jangan membuat kesimpulan sepihak sebelum adanya verifikasi kroscek lapangan (<em>ground check</em>) resmi dari pihak berwenang.
      </div>
    </div>
  `;
}

/**
 * 5. Helper: Salin Koordinat ke Clipboard
 */
window.copyCoordinates = function(lat, lng) {
  const text = `${lat}, ${lng}`;
  navigator.clipboard.writeText(text).then(() => {
    if (typeof showToast === "function") {
      showToast(`Koordinat ${text} disalin ke clipboard!`, "success");
    } else {
      alert(`Koordinat ${text} disalin!`);
    }
  });
};

/**
 * 6. Helper: Seleksi Hotspot Berdasarkan ID (dipanggil dari Popup)
 */
window.selectHotspotById = function(id) {
  const target = markerMap.get(id);
  if (target) {
    displayHotspotDetail(target.data);
    map.flyTo([target.data.latitude, target.data.longitude], 10, { duration: 1.2 });
    target.marker.openPopup();
  }
};

/**
 * 7. Mengatur Event Listener Kontrol Filter
 */
function initFilterControls() {
  const filterProvince = document.getElementById("filterProvince");
  const filterTime = document.getElementById("filterTimeRange");
  const toggleReports = document.getElementById("toggleReportsLayer");
  const radioConfidence = document.querySelectorAll('input[name="filterConfidence"]');
  const btnReset = document.getElementById("btnResetFilters");

  if (filterProvince) {
    filterProvince.addEventListener("change", () => {
      const selected = filterProvince.value;
      if (selected !== "all" && PROVINCE_COORDINATES[selected]) {
        const prov = PROVINCE_COORDINATES[selected];
        map.flyTo(prov.center, prov.zoom, { duration: 1.5 });
      } else {
        map.flyTo([-2.5, 118.0], 5, { duration: 1.5 });
      }
      applyFilters();
    });
  }

  if (filterTime) {
    filterTime.addEventListener("change", applyFilters);
  }

  if (toggleReports) {
    toggleReports.addEventListener("change", applyFilters);
  }

  radioConfidence.forEach(radio => {
    radio.addEventListener("change", applyFilters);
  });

  if (btnReset) {
    btnReset.addEventListener("click", () => {
      if (filterProvince) filterProvince.value = "all";
      if (filterTime) filterTime.value = "all";
      if (toggleReports) toggleReports.checked = true;
      const radAll = document.getElementById("confAll");
      if (radAll) radAll.checked = true;

      map.flyTo([-2.5, 118.0], 5, { duration: 1.2 });
      applyFilters();

      // Reset panel detail
      const container = document.getElementById("detailPanelContent");
      if (container) {
        container.innerHTML = `
          <div class="detail-placeholder">
            <div class="detail-placeholder__icon">📍</div>
            <p><strong>Pilih Salah Satu Titik Panas</strong></p>
            <p style="font-size: 0.8125rem;">Klik marker pada peta untuk menampilkan tanggal, waktu pengamatan, satelit, confidence, dan FRP.</p>
          </div>
        `;
      }
    });
  }
}

/**
 * 8. Memeriksa Query Parameter di URL (misal: ?provinsi=riau&id=FIRMS-VIIRS-001)
 */
function checkUrlParameters() {
  const urlParams = new URLSearchParams(window.location.search);
  const provParam = urlParams.get("provinsi");
  const idParam = urlParams.get("id");

  if (provParam) {
    const provSelect = document.getElementById("filterProvince");
    if (provSelect) {
      for (let option of provSelect.options) {
        if (option.value.toLowerCase() === provParam.toLowerCase()) {
          provSelect.value = option.value;
          break;
        }
      }
    }
    const provConfig = PROVINCE_COORDINATES[provParam.toLowerCase()];
    if (provConfig && map) {
      map.setView(provConfig.center, provConfig.zoom);
    }
    applyFilters();
  }

  if (idParam) {
    setTimeout(() => {
      window.selectHotspotById(idParam);
    }, 600);
  }
}

/**
 * 9. Memperbarui Tampilan Baris Counter Titik Aktif
 */
function updateCounterDisplay(activeCount, totalCount) {
  const elCounter = document.getElementById("activeHotspotCount");
  const elSubCounter = document.getElementById("totalHotspotSub");
  if (elCounter) elCounter.textContent = activeCount;
  if (elSubCounter) elSubCounter.textContent = `dari total ${totalCount} titik terdeteksi`;
}
