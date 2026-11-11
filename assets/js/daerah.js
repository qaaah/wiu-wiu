/**
 * BaraVerse - DETAIL DAERAH & TRANSPARANSI ANGGARAN CONTROLLER
 * Sesuai Wireframe Awal BaraVerse (Desktop & Mobile)
 * 
 * 1. Indikator Wilayah & Navigasi Provinsi
 * 2. Anggaran Jadi Cerita (Panel Utama)
 * 3. Simulator Anggaran (Coba Sendiri)
 * 4. Grafik Tren Hotspot (Mingguan & Bulanan)
 * 5. Tabel BTT Kabupaten Sampel
 */

let currentProvinceKey = "kalteng";
let currentChartMode = "weekly"; // "weekly" | "monthly"
let currentUnitType = "damkar";

// Definisi Satuan Pembanding untuk Simulator Anggaran
const COMPARISON_UNITS = {
  damkar: {
    id: "damkar",
    label: "Mobil Pemadam Tangki (Rp 1,5 Miliar / unit)",
    priceMilyar: 1.5,
    unitName: "Unit Mobil Damkar",
    desc: "unit mobil pemadam tangki bertekanan tinggi untuk menjangkau titik api gambut",
    sourcePrice: "Katalog Elektronik LKPP / Standar Satuan Harga Pengadaan 2025"
  },
  sumur_bor: {
    id: "sumur_bor",
    label: "Sumur Bor Gambut Dalam (Rp 25 Juta / titik)",
    priceMilyar: 0.025,
    unitName: "Titik Sumur Bor Gambut",
    desc: "titik sumur bor pembasahan gambut dalam untuk rewetting area rawan kekeringan",
    sourcePrice: "Standar Biaya BRGM / Pedoman Teknis Restorasi Gambut 2024"
  },
  apd_pompa: {
    id: "apd_pompa",
    label: "Paket APD & Pompa Portable (Rp 15 Juta / paket)",
    priceMilyar: 0.015,
    unitName: "Paket APD & Pompa Portable",
    desc: "paket perlengkapan keselamatan diri dan mesin pompa jinjing untuk regu Masyarakat Peduli Api (MPA)",
    sourcePrice: "Standar Operasional Manggala Agni / Kemenhut 2024"
  },
  nasi_padang: {
    id: "nasi_padang",
    label: "Porsi Nasi Padang (Asumsi Rp 25.000 / porsi)",
    priceMilyar: 0.000025, // Rp 25.000 = 0.000025 Miliar
    unitName: "Porsi Nasi Padang",
    desc: "porsi makanan komparatif sehari-hari untuk membayangkan skala besaran dana publik",
    sourcePrice: "Asumsi Simulasi Edukatif (Rp 25.000 / porsi lengkap)"
  },
  ukt_mahasiswa: {
    id: "ukt_mahasiswa",
    label: "Semester UKT Mahasiswa (Asumsi Rp 2,5 Juta / semester)",
    priceMilyar: 0.0025, // Rp 2.500.000 = 0.0025 Miliar
    unitName: "Semester Pembayaran UKT Mahasiswa",
    desc: "semester tanggungan Uang Kuliah Tunggal (UKT) mahasiswa PTN/PTS untuk pembanding daya dukung pendidikan",
    sourcePrice: "Asumsi Simulasi Edukatif (Rerata UKT Golongan III Rp 2.500.000 / semester)"
  }
};

let miniRegionMap = null; // Instance tunggal Leaflet untuk cuplikan peta daerah

document.addEventListener("DOMContentLoaded", () => {
  initRegionTabs();
  initBudgetSimulator();
  initChartControls();

  // Tangani parameter query URL (misal: ?provinsi=kalteng atau ?provinsi=riau)
  const urlParams = new URLSearchParams(window.location.search);
  const provParam = urlParams.get("provinsi");
  if (provParam) {
    const matchedKey = findProvinceKey(provParam);
    if (matchedKey) currentProvinceKey = matchedKey;
  }

  loadProvinceData(currentProvinceKey);

  // Resize listener untuk chart responsif
  window.addEventListener("resize", () => {
    renderTrendChart();
  });
});

/**
 * Helper: Mencocokkan string provinsi ke ID internal
 */
function findProvinceKey(query) {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  const regions = window.DEMO_REGIONS || {};
  if (regions[q]) return q;

  for (const key of Object.keys(regions)) {
    if (regions[key].name.toLowerCase().includes(q) || q.includes(key)) {
      return key;
    }
  }
  return null;
}

/**
 * 1. Inisialisasi Tab Navigasi Provinsi
 */
function initRegionTabs() {
  const tabs = document.querySelectorAll(".region-tab-btn");
  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetRegion = btn.getAttribute("data-region");
      if (targetRegion && targetRegion !== currentProvinceKey) {
        currentProvinceKey = targetRegion;
        loadProvinceData(currentProvinceKey);

        // Update URL tanpa reload halaman
        if (history.pushState) {
          const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}?provinsi=${targetRegion}`;
          window.history.pushState({ path: newUrl }, "", newUrl);
        }
      }
    });
  });
}

/**
 * 2. Memuat dan Me-render Data Detail Provinsi
 */
function loadProvinceData(provKey) {
  const regions = window.DEMO_REGIONS || {};
  const data = regions[provKey] || regions["kalteng"];
  if (!data) return;

  // A. Update Tab Aktif
  document.querySelectorAll(".region-tab-btn").forEach(btn => {
    if (btn.getAttribute("data-region") === data.id) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // B. Breadcrumb & Judul Wilayah
  const elBreadcrumb = document.getElementById("daerahBreadcrumbActive");
  const elTitle = document.getElementById("regionHeaderTitle");
  const elBadge = document.getElementById("regionCodeBadge");
  if (elBreadcrumb) elBreadcrumb.textContent = data.name;
  if (elTitle) elTitle.textContent = data.name;
  if (elBadge) elBadge.textContent = `DETAIL DAERAH • ${data.pCode || "P1"}`;

  // C. Tiga Kartu Indikator Utama
  const elHotspots = document.getElementById("valHotspotsCount");
  const elBurnedArea = document.getElementById("valBurnedArea");
  const elBurnedSource = document.getElementById("valBurnedSource");
  if (elHotspots) elHotspots.textContent = data.hotspotsCount24h;
  if (elBurnedArea) {
    elBurnedArea.innerHTML = `${data.estimatedBurnedAreaHa.toLocaleString("id-ID")} <span class="unit">ha</span>`;
  }
  if (elBurnedSource) {
    elBurnedSource.textContent = `Sumber: ${data.burnedAreaSource}, ${data.burnedAreaDate}`;
  }

  // Tautan & preview cuplikan peta
  const elMapLink = document.getElementById("btnOpenFullMap");
  const elMobileMapLink = document.getElementById("btnMobileOpenFullMap");
  const mapUrl = `peta.html?provinsi=${encodeURIComponent(data.id)}`;
  if (elMapLink) elMapLink.href = mapUrl;
  if (elMobileMapLink) elMobileMapLink.href = mapUrl;

  updateMapPreviewDots(data.previewDots || [], data);

  // D. Anggaran Jadi Cerita (2 Kartu Utama)
  const elStoryBudgetValue = document.getElementById("storyBudgetValue");
  const elStoryBudgetText = document.getElementById("storyBudgetText");
  const elStoryBudgetSource = document.getElementById("storyBudgetSource");
  if (elStoryBudgetValue) {
    elStoryBudgetValue.textContent = `Rp ${data.budget.amountMilyar.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} miliar`;
  }
  if (elStoryBudgetText) {
    elStoryBudgetText.innerHTML = `BTT dan alokasi pencegahan ${data.budget.fiscalYear} di wilayah ini setara dengan <strong>${data.budget.dailyEquivLabel || "pengadaan sarana pemadam darurat"}</strong>.`;
  }
  if (elStoryBudgetSource) {
    elStoryBudgetSource.textContent = `Sumber: ${data.budget.sourceInstansi}`;
  }

  // Kartu Dampak
  const elStoryBurnedValue = document.getElementById("storyBurnedValue");
  const elStoryBurnedText = document.getElementById("storyBurnedText");
  const elStoryBurnedSource = document.getElementById("storyBurnedSource");
  if (elStoryBurnedValue) {
    elStoryBurnedValue.textContent = `${data.estimatedBurnedAreaHa.toLocaleString("id-ID")} ha terbakar`;
  }
  if (elStoryBurnedText) {
    const fieldsCount = data.soccerFieldsEquiv || Math.round(data.estimatedBurnedAreaHa / 0.714);
    elStoryBurnedText.innerHTML = `Luas ini setara dengan <strong>${fieldsCount.toLocaleString("id-ID")} lapangan bola</strong> standar internasional.`;
  }
  if (elStoryBurnedSource) {
    elStoryBurnedSource.textContent = `Sumber: ${data.burnedAreaSource}, ${data.burnedAreaDate}`;
  }

  // E. Sinkronisasi Nilai Awal Simulator Anggaran
  const slider = document.getElementById("simBudgetSlider");
  if (slider) {
    // Sinkronkan nilai slider dengan anggaran riil provinsi (dibulatkan ke integer)
    const initialVal = Math.min(100, Math.max(1, Math.round(data.budget.amountMilyar)));
    slider.value = initialVal;
    updateSimulatorResult(initialVal);
  }

  // F. Render Grafik Tren
  renderTrendChart();

  // G. Render Tabel BTT Kabupaten Sampel
  renderBttTable(data.sampleBtt || [], data.name);
}

/**
 * Update dan Render Cuplikan Peta Mini Provinsi
 * Menggunakan data NASA FIRMS dari map.js
 */
function updateMapPreviewDots(dots, provinceData) {
  const container = document.getElementById("mapPreviewBox");
  if (!container) return;

  // Simpan data untuk render ulang ketika CSV selesai dimuat
  window.__BARAVERSE_PREVIEW_DOTS = dots || [];
  window.__BARAVERSE_PREVIEW_PROVINCE = provinceData;

  const countBadge = document.getElementById("mapPreviewCountBadge");

  // Koordinat pusat dan zoom setiap provinsi
  const PROV_MAP_CONFIG = {
    kalteng: { center: [-1.80, 113.80], zoom: 6 },
    kalbar:  { center: [-0.20, 110.50], zoom: 6 },
    kalsel:  { center: [-3.10, 115.20], zoom: 7 },
    riau:    { center: [0.55, 101.45], zoom: 7 },
    jambi:   { center: [-1.61, 103.60], zoom: 7 },
    sumsel:  { center: [-3.10, 104.50], zoom: 7 }
  };

  const cfg = PROV_MAP_CONFIG[currentProvinceKey] ||
    { center: [-1.80, 113.80], zoom: 6 };

  // Ambil data hotspot NASA FIRMS
  const allHotspots = window.BARAVERSE_HOTSPOTS || [];

  const provName = provinceData && provinceData.name
    ? provinceData.name.toLowerCase().trim()
    : "";

  // Filter hotspot sesuai provinsi aktif
  const provHotspots = allHotspots.filter(h => {
    const hotspotProvince = (h.province || "").toLowerCase().trim();

    if (!hotspotProvince || !provName) return false;

    return hotspotProvince === provName;
  });

  // Perbarui jumlah hotspot
  if (countBadge) {
    countBadge.textContent = `${provHotspots.length} titik`;
  }

  // Jika Leaflet tidak tersedia
  if (typeof L === "undefined") {
    container.innerHTML = "Peta tidak tersedia karena Leaflet belum dimuat.";
    return;
  }

  // Inisialisasi peta satu kali
  if (!miniRegionMap) {
    container.innerHTML = "";

    miniRegionMap = L.map("mapPreviewBox", {
      center: cfg.center,
      zoom: cfg.zoom,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      dragging: false,
      touchZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      preferCanvas: true
    });

    // Tampilan satelit Esri
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri"
      }
    ).addTo(miniRegionMap);

    miniRegionMap.hotspotsLayer = L.layerGroup().addTo(miniRegionMap);

  } else {
    miniRegionMap.setView(cfg.center, cfg.zoom);
  }

  // Hapus marker sebelumnya
  miniRegionMap.hotspotsLayer.clearLayers();

  // Tampilkan hotspot asli NASA FIRMS
  provHotspots.forEach(h => {
    const isHigh = h.confidence === "Tinggi";

    L.circleMarker([h.latitude, h.longitude], {
      radius: isHigh ? 5 : 4,
      fillColor: isHigh ? "#DC2626" : "#EA580C",
      color: "#FFFFFF",
      weight: 1,
      opacity: 0.9,
      fillOpacity: 0.85
    }).addTo(miniRegionMap.hotspotsLayer);
  });

  // Perbarui ukuran peta
  setTimeout(() => {
    if (miniRegionMap) {
      miniRegionMap.invalidateSize();
    }
  }, 100);
}

/**
 * Menerima data hotspot dari map.js
 */
if (!window.__BARAVERSE_PREVIEW_LISTENER_ADDED) {
  window.addEventListener("baraverse:hotspots-loaded", function(event) {

    window.BARAVERSE_HOTSPOTS = event.detail.hotspots || [];

    if (window.__BARAVERSE_PREVIEW_PROVINCE) {
      updateMapPreviewDots(
        window.__BARAVERSE_PREVIEW_DOTS || [],
        window.__BARAVERSE_PREVIEW_PROVINCE
      );
    }

  });

  window.__BARAVERSE_PREVIEW_LISTENER_ADDED = true;
}

/**
 * 3. Simulator Anggaran Interaktif (Coba Sendiri)
 */
function initBudgetSimulator() {
  const slider = document.getElementById("simBudgetSlider");
  const radios = document.querySelectorAll('input[name="simUnitRadio"]');

  if (slider) {
    slider.addEventListener("input", () => {
      const val = parseFloat(slider.value);
      updateSimulatorResult(val);
    });
  }

  radios.forEach(radio => {
    radio.addEventListener("change", () => {
      currentUnitType = radio.value;
      const val = slider ? parseFloat(slider.value) : 25;
      updateSimulatorResult(val);
    });
  });
}

/**
 * Perhitungan Otomatis Simulator Anggaran
 */
function updateSimulatorResult(budgetMiliar) {
  const elActiveVal = document.getElementById("simActiveValue");
  const elResultBig = document.getElementById("simResultBig");
  const elResultStory = document.getElementById("simResultStory");
  const elResultPrice = document.getElementById("simResultPriceSource");

  if (elActiveVal) {
    elActiveVal.textContent = `[Rp ${budgetMiliar} miliar]`;
  }

  const unitConfig = COMPARISON_UNITS[currentUnitType] || COMPARISON_UNITS["damkar"];
  const quantity = Math.floor(budgetMiliar / unitConfig.priceMilyar);
  const qtyFormatted = quantity.toLocaleString("id-ID");

  if (elResultBig) {
    elResultBig.textContent = `${qtyFormatted} ${unitConfig.unitName}`;
  }

  if (elResultStory) {
    elResultStory.innerHTML = `Dengan alokasi anggaran <strong>Rp ${budgetMiliar} miliar</strong>, daerah dapat mengadakan <strong>${qtyFormatted} ${unitConfig.unitName}</strong> (${unitConfig.desc}).`;
  }

  if (elResultPrice) {
    elResultPrice.textContent = `Harga satuan: ${unitConfig.sourcePrice}`;
  }
}

/**
 * 4. Kontrol dan Rendering Grafik Tren Hotspot (HTML5 Canvas Responsif)
 */
function initChartControls() {
  const btnWeekly = document.getElementById("btnChartWeekly");
  const btnMonthly = document.getElementById("btnChartMonthly");

  if (btnWeekly) {
    btnWeekly.addEventListener("click", () => {
      currentChartMode = "weekly";
      btnWeekly.classList.add("active");
      if (btnMonthly) btnMonthly.classList.remove("active");
      renderTrendChart();
    });
  }

  if (btnMonthly) {
    btnMonthly.addEventListener("click", () => {
      currentChartMode = "monthly";
      btnMonthly.classList.add("active");
      if (btnWeekly) btnWeekly.classList.remove("active");
      renderTrendChart();
    });
  }
}

/**
 * Gambar Grafik Tren Hotspot pada Canvas
 */
function renderTrendChart() {
  const canvas = document.getElementById("hotspotTrendCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const regions = window.DEMO_REGIONS || {};
  const data = regions[currentProvinceKey] || regions["kalteng"];
  if (!data) return;

  const dataset = currentChartMode === "weekly" ? data.trendWeekly : data.trendMonthly;
  if (!dataset || dataset.length === 0) return;

  // Update label keterangan periode
  const elStartPeriod = document.getElementById("chartPeriodStart");
  const elEndPeriod = document.getElementById("chartPeriodEnd");
  if (elStartPeriod) elStartPeriod.textContent = `[Awal: ${dataset[0].full || dataset[0].label}]`;
  if (elEndPeriod) elEndPeriod.textContent = `[Akhir: ${dataset[dataset.length - 1].full || dataset[dataset.length - 1].label}]`;

  // Dapatkan dimensi kontainer pembungkus canvas agar ukuran CSS stabil
  const wrap = canvas.parentElement;
  const width = (wrap && wrap.clientWidth > 0) ? wrap.clientWidth : (canvas.clientWidth || 800);
  const height = (wrap && wrap.clientHeight > 0) ? wrap.clientHeight : 260;
  const dpr = window.devicePixelRatio || 1;

  // Set ukuran CSS secara eksplisit agar canvas tidak mengembang
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  // Set atribut resolusi internal canvas
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  // Reset matriks transformasi canvas sebelum scale agar tidak akumulatif
  if (typeof ctx.setTransform === "function") {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (typeof ctx.scale === "function") {
    ctx.scale(dpr, dpr);
  }

  // Bersihkan seluruh bidang gambar
  ctx.clearRect(0, 0, width, height);

  // Padding area grafik
  const padLeft = 45;
  const padRight = 30;
  const padTop = 30;
  const padBottom = 40;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const values = dataset.map(d => d.count);
  const maxVal = Math.max(...values, 10);
  const gridCeil = Math.ceil(maxVal / 10) * 10;

  // 1. Gambar Garis Grid Horizontal & Angka Sumbu Y
  ctx.lineWidth = 1;
  ctx.strokeStyle = "#E2E8F0";
  ctx.fillStyle = "#64748B";
  ctx.font = "11px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  const gridSteps = 4;
  for (let i = 0; i <= gridSteps; i++) {
    const val = Math.round((gridCeil / gridSteps) * i);
    const y = padTop + plotHeight - (val / gridCeil) * plotHeight;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();

    ctx.fillText(String(val), padLeft - 8, y);
  }

  // 2. Hitung Koordinat Titik-titik Data
  const points = dataset.map((d, i) => {
    const x = padLeft + (i / (dataset.length - 1)) * plotWidth;
    const y = padTop + plotHeight - (d.count / gridCeil) * plotHeight;
    return { x, y, data: d };
  });

  // 3. Gambar Area Gradien Bawah Garis
  const grad = ctx.createLinearGradient(0, padTop, 0, height - padBottom);
  grad.addColorStop(0, "rgba(15, 76, 58, 0.20)");
  grad.addColorStop(1, "rgba(15, 76, 58, 0.01)");

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    ctx.bezierCurveTo(cx, p0.y, cx, p1.y, p1.x, p1.y);
  }
  ctx.lineTo(points[points.length - 1].x, padTop + plotHeight);
  ctx.lineTo(points[0].x, padTop + plotHeight);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // 4. Gambar Garis Tren Utama (Bold Dark Green Curve)
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    ctx.bezierCurveTo(cx, p0.y, cx, p1.y, p1.x, p1.y);
  }
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 5. Gambar Titik Data & Label Sumbu X
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#64748B";

  points.forEach((pt, i) => {
    // Sumbu X: tampilkan label
    const showLabel = dataset.length <= 12 || i % 2 === 0 || i === dataset.length - 1;
    if (showLabel) {
      ctx.fillText(pt.data.label, pt.x, padTop + plotHeight + 10);
    }

    // Titik lingkaran
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#0F172A";
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Nilai tertinggi diberi sorotan label angka
    if (pt.data.count === maxVal) {
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 11px var(--font-mono, monospace)";
      ctx.fillText(`${pt.data.count}`, pt.x, pt.y - 14);
    }
  });
}

/**
 * 5. Render Tabel Kabupaten Sampel (Tabel BTT)
 */
function renderBttTable(rows, provinceName) {
  const tbody = document.getElementById("bttTableBody");
  const elNote = document.getElementById("bttFooterNote");
  if (!tbody) return;

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #64748B; padding: 1.5rem;">Tidak ada data kabupaten sampel.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td style="font-weight: 700; color: #0F172A;">${r.regency}</td>
      <td class="money">${r.btt2021}</td>
      <td class="money">${r.btt2022}</td>
      <td class="money">${r.btt2023}</td>
      <td class="money">${r.btt2024}</td>
      <td style="font-size: 0.8125rem; color: #64748B;">${r.source}</td>
    </tr>
  `).join("");

  if (elNote) {
    elNote.innerHTML = `
      <strong>Catatan Transparansi Fiskal:</strong> BTT (Belanja Tidak Terduga) mencakup penanganan multi-bencana daerah (kebakaran hutan, banjir, dan tanggap darurat lain). 
      Kabupaten lainnya di ${provinceName} akan dimasukkan secara berkala dalam roadmap keterbukaan data BaraVerse.
    `;
  }
}
