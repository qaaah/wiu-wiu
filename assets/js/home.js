/**
 * BaraVerse - HOME PAGE CONTROLLER 
 * Menangani kalkulasi 4 kartu statistik, interaksi pemilih provinsi,
 * dan cuplikan mini-map Leaflet interaktif.
 */

let heroMiniMapInstance = null;
let heroMiniMapHotspotLayer = null;

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Tampilkan informasi tanggal pembaruan data secara konsisten
  renderUpdateMetadata();

  // 2. Render awal dengan dataset fallback demo yang tersedia
  renderHomeStatistics();
  initProvinceSelector();
  initHeroMiniMap();

  // 3. Load dataset NASA FIRMS CSV secara asinkron untuk akurasi data aktual
  await loadActualFirmsData();
});

/**
 * Normalisasi confidence NASA FIRMS VIIRS (h = Tinggi, n = Sedang, l = Rendah)
 */
function normalizeConfidence(conf) {
  const val = String(conf || "").toLowerCase().trim();

  if (val === "h" || val === "high" || val === "tinggi" || parseInt(val, 10) >= 80) {
    return { label: "Tinggi", code: "h", value: 90, badgeClass: "badge--high", color: "#DC2626", radius: 7 };
  } else if (val === "n" || val === "nominal" || val === "sedang" || (parseInt(val, 10) >= 40 && parseInt(val, 10) < 80)) {
    return { label: "Sedang", code: "n", value: 65, badgeClass: "badge--med", color: "#EA580C", radius: 5 };
  } else {
    return { label: "Rendah", code: "l", value: 35, badgeClass: "badge--low", color: "#D97706", radius: 4 };
  }
}

/**
 * Tampilkan tanggal pembaruan data dari APP_CONFIG
 */
function renderUpdateMetadata() {
  const config = window.APP_CONFIG || {};
  const lastUpdatedText = config.datasetLastUpdated || "Informasi pembaruan dataset tidak tersedia";

  const elLastUpdate = document.getElementById("metaLastUpdated");
  if (elLastUpdate) {
    elLastUpdate.textContent = `🕒 ${lastUpdatedText}`;
  }

  const elHeroDateBadge = document.getElementById("heroDateBadge");
  if (elHeroDateBadge) {
    elHeroDateBadge.textContent = "Arsip Historis NASA FIRMS";
  }

  // Tampilkan disclaimer jika demo mode aktif
  if (config.isDemoMode) {
    const demoBanner = document.getElementById("homeDemoNotice");
    if (!demoBanner) {
      const banner = document.createElement("div");
      banner.id = "homeDemoNotice";
      banner.className = "alert-box alert-box--warning";
      banner.style.margin = "1rem auto";
      banner.style.maxWidth = "1200px";
      banner.style.padding = "0.75rem 1.25rem";
      banner.style.fontSize = "0.8125rem";
      banner.innerHTML = `
        <div style="display:flex; align-items:center; gap:0.5rem; justify-content:space-between; flex-wrap:wrap;">
          <span><strong>⚠️ Mode Demonstrasi / Prototipe WIA 2026:</strong> Data titik panas satelit menggunakan arsip historis NASA FIRMS dan laporan warga merupakan data simulasi untuk keperluan evaluasi kompetisi.</span>
          <span class="badge badge--demo" style="white-space:nowrap;">DATA ARSIP &amp; SIMULASI</span>
        </div>
      `;
      const main = document.querySelector("main.site-main");
      if (main) {
        main.insertBefore(banner, main.firstChild);
      }
    }
  }
}

/**
 * Tampilkan pemberitahuan fallback jika CSV gagal dimuat
 */
function showFallbackNotice(reason) {
  let notice = document.getElementById("homeFallbackNotice");
  if (!notice) {
    notice = document.createElement("div");
    notice.id = "homeFallbackNotice";
    notice.className = "alert-box alert-box--info";
    notice.style.margin = "0.5rem auto 1rem";
    notice.style.maxWidth = "1200px";
    notice.style.padding = "0.6rem 1rem";
    notice.style.fontSize = "0.75rem";
    const main = document.querySelector("main.site-main");
    if (main) {
      const hero = main.querySelector(".hero-section");
      if (hero && hero.nextSibling) {
        main.insertBefore(notice, hero.nextSibling);
      } else {
        main.insertBefore(notice, main.firstChild);
      }
    }
  }
  if (notice) {
    notice.innerHTML = `
      <span>ℹ️ <strong>Pemberitahuan Data:</strong> Memuat data demonstrasi lokal (${reason}).</span>
    `;
  }
}

/**
 * Render titik panas pada peta mini Leaflet di Hero
 */
function renderMiniMapPoints(points, isDemo) {
  if (!heroMiniMapInstance || !heroMiniMapHotspotLayer) return;

  heroMiniMapHotspotLayer.clearLayers();

  const elHeroDateBadge = document.getElementById("heroDateBadge");
  if (elHeroDateBadge) {
    if (isDemo) {
      elHeroDateBadge.className = "badge badge--demo";
      elHeroDateBadge.textContent = "Data Demonstrasi";
    } else {
      elHeroDateBadge.className = "badge badge--high";
      elHeroDateBadge.textContent = "Arsip Historis NASA FIRMS";
    }
  }

  const validLatLngs = [];

  points.forEach(item => {
    const lat = typeof item.latitude === "number" ? item.latitude : parseFloat(item.latitude);
    const lng = typeof item.longitude === "number" ? item.longitude : parseFloat(item.longitude);

    if (isNaN(lat) || isNaN(lng)) return;
    validLatLngs.push([lat, lng]);

    const isHigh = item.confidence === "Tinggi";
    const markerColor = isHigh ? "#DC2626" : "#EA580C";
    const radius = isHigh ? 7 : 5;

    const circle = L.circleMarker([lat, lng], {
      radius: radius,
      fillColor: markerColor,
      color: "#FFFFFF",
      weight: 1.5,
      opacity: 0.9,
      fillOpacity: 0.85
    });

    const labelTime = item.detectedAt || `${item.acq_date || ''} ${item.acq_time || ''}`.trim() || "Waktu tidak tersedia";
    const provText = item.province ? `${item.province} • ` : "";

    circle.bindPopup(`
      <div style="font-size: 12px; line-height: 1.4;">
        <strong style="color: #0F172A;">${item.id || 'Titik Panas'}</strong><br>
        <span style="color: #64748B;">${provText}${item.confidence}</span><br>
        <strong style="color: #EA580C;">${labelTime}</strong>
        ${isDemo ? '<br><span class="badge badge--demo" style="font-size:9px;margin-top:2px;display:inline-block;">DEMO</span>' : ''}
      </div>
    `);

    circle.addTo(heroMiniMapHotspotLayer);
  });

  // Sesuaikan posisi dan zoom peta mini berdasarkan seluruh koordinat yang berhasil dimuat
  if (validLatLngs.length > 1) {
    try {
      const bounds = L.latLngBounds(validLatLngs);
      if (bounds.isValid()) {
        heroMiniMapInstance.fitBounds(bounds, { padding: [20, 20], maxZoom: 8 });
      }
    } catch (err) {
      console.warn("[BaraVerse] Gagal fitBounds peta mini:", err);
    }
  } else if (validLatLngs.length === 1) {
    heroMiniMapInstance.setView(validLatLngs[0], 7);
  }
}

/**
 * Muat data aktual NASA FIRMS dari CSV lokal jika tersedia
 */
async function loadActualFirmsData() {
  if (typeof fetch === "undefined") {
    showFallbackNotice("lingkungan tanpa fetch");
    return;
  }

  try {
    const res = await fetch("data/nasa_firms_viirs.csv");
    if (!res.ok) {
      showFallbackNotice(`gagal mengambil CSV (status ${res.status})`);
      return;
    }

    const text = await res.text();
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) {
      showFallbackNotice("berkas CSV kosong atau tidak memiliki data");
      return;
    }

    // Parsing berdasarkan header
    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const latIdx = headers.indexOf("latitude");
    const lngIdx = headers.indexOf("longitude");
    const confIdx = headers.indexOf("confidence");
    const acqDateIdx = headers.indexOf("acq_date");
    const acqTimeIdx = headers.indexOf("acq_time");

    if (latIdx === -1 || lngIdx === -1) {
      showFallbackNotice("format header CSV NASA FIRMS tidak valid");
      return;
    }

    let validRows = 0;
    let highCount = 0;
    let medCount = 0;
    let lowCount = 0;
    const now = new Date();
    let within24hCount = 0;
    let earliestDate = null;
    let latestDate = null;
    const parsedCsvPoints = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = line.split(",").map(c => c.trim());
      const lat = parseFloat(cols[latIdx]);
      const lng = parseFloat(cols[lngIdx]);

      // Validasi latitude [-90, 90] dan longitude [-180, 180]
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        continue;
      }

      validRows++;

      // Normalisasi confidence hanya satu kali
      const rawConf = confIdx !== -1 ? cols[confIdx] : "";
      const norm = normalizeConfidence(rawConf);
      if (norm.label === "Tinggi") {
        highCount++;
      } else if (norm.label === "Sedang") {
        medCount++;
      } else {
        lowCount++;
      }

      const dateStr = acqDateIdx !== -1 ? cols[acqDateIdx] : "";
      const timeStr = acqTimeIdx !== -1 ? cols[acqTimeIdx] : "0000";

      if (dateStr) {
        if (!earliestDate || dateStr < earliestDate) earliestDate = dateStr;
        if (!latestDate || dateStr > latestDate) latestDate = dateStr;

        const padded = String(timeStr).padStart(4, "0");
        const iso = `${dateStr}T${padded.slice(0, 2)}:${padded.slice(2, 4)}:00Z`;
        const dt = new Date(iso);
        if (!isNaN(dt.getTime())) {
          const diffMs = now.getTime() - dt.getTime();
          if (diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000) {
            within24hCount++;
          }
        }
      }

      parsedCsvPoints.push({
        id: `FIRMS-VIIRS-${String(i).padStart(3, "0")}`,
        latitude: lat,
        longitude: lng,
        confidence: norm.label,
        acq_date: dateStr,
        acq_time: timeStr,
        detectedAt: `${dateStr} (${timeStr} UTC)`
      });
    }

    // Update DOM Beranda secara jujur
    const elTotalHotspots = document.getElementById("statTotalHotspots");
    if (elTotalHotspots) {
      elTotalHotspots.textContent = validRows;
    }

    const elHighConfidence = document.getElementById("statHighConfidence");
    if (elHighConfidence) {
      elHighConfidence.textContent = highCount;
    }

    // Perbarui teks penjelasan agar tidak mengklaim data historis sebagai "24 jam terakhir"
    const elHeroSub = document.getElementById("heroHotspotSubtitle");
    if (elHeroSub) {
      if (within24hCount > 0) {
        elHeroSub.textContent = `${within24hCount} anomali termal terdeteksi satelit dalam 24 jam terakhir dari ${validRows} titik arsip (NASA FIRMS VIIRS).`;
      } else {
        const acqInfo = latestDate ? `akuisisi ${latestDate}` : "tanggal akuisisi tidak tersedia";
        elHeroSub.textContent = `${validRows} anomali termal terdeteksi pada dataset arsip historis NASA FIRMS VIIRS (${acqInfo}).`;
      }
    }

    // Perbarui teks kartu statistik jika ada
    const statCards = document.querySelectorAll(".stat-card");
    if (statCards && statCards[0]) {
      const meta = statCards[0].querySelector(".stat-card__meta span");
      if (meta) {
        meta.textContent = within24hCount > 0 
          ? `${within24hCount} titik dalam 24 jam terakhir (${validRows} total arsip)`
          : `Total ${validRows} titik anomali termal (Dataset NASA FIRMS)`;
      }
    }

    // SINKRONISASI PETA MINI: gunakan titik CSV NASA FIRMS yang valid
    if (parsedCsvPoints.length > 0) {
      renderMiniMapPoints(parsedCsvPoints, false);
    }

  } catch (e) {
    console.info("[BaraVerse] Menggunakan fallback data demo untuk Beranda:", e.message);
    showFallbackNotice(e.message || "kesalahan membaca file");
    // Fallback peta mini ke data demo dengan label DEMO jelas
    renderMiniMapPoints(window.DEMO_HOTSPOTS || [], true);
  }
}

/**
 * 1. Kalkulasi dan render 4 kartu ringkasan statistik (data lokal/demo)
 */
function renderHomeStatistics() {
  const hotspots = window.DEMO_HOTSPOTS || [];
  const reports = typeof getStoredReports === "function" ? getStoredReports() : (window.INITIAL_DEMO_REPORTS || []);

  const totalHotspots = hotspots.length;
  const highConfidenceHotspots = hotspots.filter(h => h.confidence === "Tinggi").length;
  const totalReports = reports.length;
  
  // Status tindak lanjut: Laporan dengan status terverifikasi, tindak lanjut, atau selesai
  const actionedReports = reports.filter(r => 
    r.status === "Terverifikasi" || r.status === "Dalam Tindak Lanjut" || r.status === "Selesai" ||
    r.status === "Diverifikasi" || r.status === "Ditindaklanjuti"
  ).length;
  const followUpRatePct = totalReports > 0 ? Math.round((actionedReports / totalReports) * 100) : 0;

  // Render ke DOM
  const elTotalHotspots = document.getElementById("statTotalHotspots");
  const elHighConfidence = document.getElementById("statHighConfidence");
  const elTotalReports = document.getElementById("statTotalReports");
  const elFollowUpRate = document.getElementById("statFollowUpRate");

  if (elTotalHotspots && elTotalHotspots.textContent === "--") elTotalHotspots.textContent = totalHotspots;
  if (elHighConfidence && elHighConfidence.textContent === "--") elHighConfidence.textContent = highConfidenceHotspots;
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
  heroMiniMapInstance = L.map("heroMiniMap", {
    center: [-0.8, 108.5],
    zoom: 5,
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: false,
    preferCanvas: true
  });

  // Layer Satelit Esri
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri"
    }
  ).addTo(heroMiniMapInstance);

  heroMiniMapHotspotLayer = L.layerGroup().addTo(heroMiniMapInstance);

  // Gambar marker awal dari DEMO_HOTSPOTS (diberi tanda demo) sebelum CSV selesai dimuat
  renderMiniMapPoints(window.DEMO_HOTSPOTS || [], true);
}
