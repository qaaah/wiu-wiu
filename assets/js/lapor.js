/**
 * BaraVerse — LAPOR ASAP CONTROLLER (Tahap 2B)
 * Alur Transparansi: Deteksi → Pelaporan → Verifikasi → Tindak Lanjut → Hasil
 */

/* ============================================================
   DATA KABUPATEN PER PROVINSI
   ============================================================ */
const PROVINCE_REGENCIES = {
  "Riau": [
    "Kota Pekanbaru", "Kota Dumai", "Kab. Bengkalis", "Kab. Pelalawan",
    "Kab. Rokan Hilir", "Kab. Rokan Hulu", "Kab. Siak", "Kab. Kampar",
    "Kab. Kuantan Singingi", "Kab. Kepulauan Meranti",
    "Kab. Indragiri Hulu", "Kab. Indragiri Hilir"
  ],
  "Jambi": [
    "Kota Jambi", "Kota Sungai Penuh", "Kab. Muaro Jambi", "Kab. Batanghari",
    "Kab. Bungo", "Kab. Kerinci", "Kab. Merangin", "Kab. Sarolangun",
    "Kab. Tanjung Jabung Barat", "Kab. Tanjung Jabung Timur", "Kab. Tebo"
  ],
  "Sumatera Selatan": [
    "Kota Palembang", "Kota Lubuklinggau", "Kota Prabumulih", "Kota Pagaralam",
    "Kab. Banyuasin", "Kab. Empat Lawang", "Kab. Lahat", "Kab. Muara Enim",
    "Kab. Musi Banyuasin", "Kab. Musi Rawas", "Kab. Ogan Ilir",
    "Kab. Ogan Komering Ilir (OKI)", "Kab. Ogan Komering Ulu",
    "Kab. Penukal Abab Lematang Ilir"
  ],
  "Kalimantan Barat": [
    "Kota Pontianak", "Kota Singkawang", "Kab. Bengkayang", "Kab. Kapuas Hulu",
    "Kab. Kayong Utara", "Kab. Ketapang", "Kab. Kubu Raya", "Kab. Landak",
    "Kab. Melawi", "Kab. Mempawah", "Kab. Sambas", "Kab. Sanggau",
    "Kab. Sekadau", "Kab. Sintang"
  ],
  "Kalimantan Tengah": [
    "Kota Palangka Raya", "Kab. Barito Selatan", "Kab. Barito Timur",
    "Kab. Barito Utara", "Kab. Gunung Mas", "Kab. Kapuas", "Kab. Katingan",
    "Kab. Kotawaringin Barat", "Kab. Kotawaringin Timur", "Kab. Lamandau",
    "Kab. Murung Raya", "Kab. Pulang Pisau", "Kab. Seruyan", "Kab. Sukamara"
  ],
  "Kalimantan Selatan": [
    "Kota Banjarmasin", "Kota Banjarbaru", "Kab. Balangan", "Kab. Banjar",
    "Kab. Barito Kuala", "Kab. Hulu Sungai Selatan", "Kab. Hulu Sungai Tengah",
    "Kab. Hulu Sungai Utara", "Kab. Kotabaru", "Kab. Tabalong",
    "Kab. Tanah Bumbu", "Kab. Tanah Laut", "Kab. Tapin"
  ]
};

/* Koordinat pusat tiap provinsi (untuk jitter laporan) */
const PROV_CENTERS = {
  "riau":              [0.55,  101.45],
  "jambi":            [-1.61,  103.60],
  "sumatera selatan": [-3.10,  104.50],
  "kalimantan barat": [-0.20,  110.50],
  "kalimantan tengah":[-1.80,  113.80],
  "kalimantan selatan":[-3.10, 115.20]
};

/* 5 Tahapan Standar Alur Transparansi BaraVerse */
const TRACKING_STEPS = [
  "Diterima",
  "Dalam Verifikasi",
  "Terverifikasi",
  "Dalam Tindak Lanjut",
  "Selesai"
];

let laporMapInstance = null;
let laporMapMarker = null;
let userHasExplicitLocation = false; // Penanda internal apakah pengguna sudah menentukan lokasi
let lastUserChosenCoords = null;     // Menyimpan koordinat pilihan pengguna yang valid

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initWilayahChain();
  initLaporMiniMap();
  initGpsLocation();
  initPhotoPreview();
  initDisclaimerGate();
  initReportForm();
  initTrackerForm();
  checkUrlReportCode();
  renderRecentReportsList();
});

/* ============================================================
   INTERAKTIVITAS PETA MINI & INPUT KOORDINAT
   ============================================================ */
function initLaporMiniMap() {
  const mapContainer = document.getElementById("laporMiniMap");
  const locInput = document.getElementById("inputLocation");
  if (!mapContainer) return;

  // Jika Leaflet tidak tersedia, biarkan sebagai fallback visual
  if (typeof L === "undefined") {
    return;
  }

  mapContainer.innerHTML = ""; // Bersihkan placeholder
  const defaultCenter = [0.55, 101.45]; // Pusat Riau/Sumatera

  laporMapInstance = L.map("laporMiniMap", {
    center: defaultCenter,
    zoom: 6,
    scrollWheelZoom: false,
    zoomControl: false,
    attributionControl: false,
    preferCanvas: true
  });

  
  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri"
    }
  ).addTo(laporMapInstance);

  // Marker awal yang dapat digeser (draggable)
  laporMapMarker = L.marker(defaultCenter, {
    draggable: true
  }).addTo(laporMapInstance);

  // Saat marker di-drag oleh pengguna, update input teks koordinat
  laporMapMarker.on("dragend", (e) => {
    const pos = e.target.getLatLng();
    const lat = Number(pos.lat.toFixed(5));
    const lng = Number(pos.lng.toFixed(5));
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      userHasExplicitLocation = true;
      lastUserChosenCoords = { lat, lng };
      if (locInput) {
        locInput.value = `${lat}, ${lng}`;
      }
    }
  });

  // Saat peta di-klik, pindahkan marker dan update input
  laporMapInstance.on("click", (e) => {
    const lat = Number(e.latlng.lat.toFixed(5));
    const lng = Number(e.latlng.lng.toFixed(5));
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      userHasExplicitLocation = true;
      lastUserChosenCoords = { lat, lng };
      laporMapMarker.setLatLng([lat, lng]);
      if (locInput) {
        locInput.value = `${lat}, ${lng}`;
      }
    }
  });

  // Listener input manual: jika pengguna mengetik koordinat "lat, lng", sinkronkan posisi marker peta
  if (locInput) {
    locInput.addEventListener("input", () => {
      const val = locInput.value.trim();
      const match = val.match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/);
      if (match) {
        const lat = parseFloat(match[1]);
        const lng = parseFloat(match[2]);
        if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          userHasExplicitLocation = true;
          lastUserChosenCoords = { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
          updateLaporMiniMapMarker(lat, lng);
        }
      }
    });
  }

  // Refresh ukuran setelah DOM stabil
  setTimeout(() => {
    if (laporMapInstance) laporMapInstance.invalidateSize();
  }, 200);
}

function updateLaporMiniMapMarker(lat, lng) {
  if (!laporMapInstance || !laporMapMarker) return;
  laporMapMarker.setLatLng([lat, lng]);
  laporMapInstance.setView([lat, lng], 10, { animate: true });
}

/* ============================================================
   1. GENERATE KODE LAPORAN BV-2026-XXX (Bebas Duplikat)
   ============================================================ */
function generateReportCode() {
  const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
  
  let maxNum = 0;
  currentReports.forEach(r => {
    if (!r || !r.code) return;
    // Cari pola BV-2026-XXX atau TT-2026-XXX
    const match = String(r.code).match(/^(?:BV|TT)-2026-(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });

  const nextNum = maxNum + 1;
  return `BV-2026-${String(nextNum).padStart(3, "0")}`;
}
window.generateReportCode = generateReportCode;

/* ============================================================
   2. WILAYAH CHAIN: Provinsi → Kabupaten → Desa input
   ============================================================ */
function initWilayahChain() {
  const selProv  = document.getElementById("inputProvince");
  const selReg   = document.getElementById("inputRegency");
  const inpDesa  = document.getElementById("inputDesa");
  if (!selProv || !selReg) return;

  selProv.addEventListener("change", () => {
    const prov = selProv.value;
    // reset
    selReg.innerHTML = '<option value="">Pilih kabupaten</option>';
    selReg.disabled = true;
    if (inpDesa) { inpDesa.value = ""; inpDesa.disabled = true; }

    if (prov && PROVINCE_REGENCIES[prov]) {
      PROVINCE_REGENCIES[prov].forEach(reg => {
        const opt = document.createElement("option");
        opt.value = reg;
        opt.textContent = reg;
        selReg.appendChild(opt);
      });
      selReg.disabled = false;
    }

    // Geser peta mini ke pusat provinsi sebagai panduan visual wilayah (bukan koordinat laporan)
    if (prov) {
      const center = PROV_CENTERS[prov.toLowerCase()];
      if (center && laporMapInstance) {
        laporMapInstance.setView(center, 7, { animate: true });
        // Jangan ubah laporMapMarker dan jangan isi inputLocation agar pengguna tetap harus menentukan titik lokasi
      }
    }
  });

  selReg.addEventListener("change", () => {
    if (inpDesa) {
      inpDesa.disabled = !selReg.value;
      if (!selReg.value) inpDesa.value = "";
    }
  });
}

/* ============================================================
   3. GPS LOCATION DENGAN STRATEGI CEPAT & TOLERAN
   ============================================================ */
function initGpsLocation() {
  const btn      = document.getElementById("btnGpsLocate");
  const locInput = document.getElementById("inputLocation");
  const statusEl = document.getElementById("gpsStatusMsg");
  if (!btn) return;

  btn.addEventListener("click", () => {
    // 1. Cek dukungan Geolocation API
    if (!navigator || !navigator.geolocation) {
      _gpsMsg(statusEl, "Browser Anda tidak mendukung fitur Geolocation. Silakan masukkan koordinat Lintang & Bujur secara manual.", "error");
      return;
    }

    // 2. Cek apakah protocol file:/// atau insecure context
    const isSecure = window.isSecureContext !== false;
    if (!isSecure && location.protocol !== "http:" && location.protocol !== "https:") {
      console.warn("[BaraVerse] Geolocation dipanggil pada context lokal:", location.protocol);
    }

    _gpsMsg(statusEl, "Mencari sinyal lokasi Anda… (Pastikan izin lokasi browser telah diizinkan)", "");
    btn.disabled = true;

    // Strategi Cepat: enableHighAccuracy: false terlebih dahulu (jauh lebih cepat dan tidak memicu timeout satelit)
    const geoOptions = {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 300000 // Pakai cache hingga 5 menit jika ada
    };

    const handleSuccess = (pos) => {
      btn.disabled = false;
      const lat = Number(pos.coords.latitude.toFixed(5));
      const lng = Number(pos.coords.longitude.toFixed(5));
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        userHasExplicitLocation = true;
        lastUserChosenCoords = { lat, lng };
        const coordStr = `${lat}, ${lng}`;
        if (locInput) {
          locInput.value = coordStr;
        }
        _gpsMsg(statusEl, `✓ Lokasi diperoleh: Lintang ${lat}, Bujur ${lng}`, "success");
        
        // Sinkronkan ke peta mini
        updateLaporMiniMapMarker(lat, lng);
      } else {
        _gpsMsg(statusEl, "Koordinat dari sensor tidak valid.", "error");
      }
    };

    const handleError = (err) => {
      // Jika kegagalan timeout pada low accuracy, coba satu kali lagi dengan default fallback
      if (err.code === 3 && geoOptions.enableHighAccuracy === false) {
        // Coba ulang singkat
        navigator.geolocation.getCurrentPosition(
          handleSuccess,
          (finalErr) => {
            btn.disabled = false;
            renderGeoErrorMessage(finalErr, statusEl);
          },
          { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
        );
        return;
      }

      btn.disabled = false;
      renderGeoErrorMessage(err, statusEl);
    };

    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, geoOptions);
  });
}

function renderGeoErrorMessage(err, statusEl) {
  const msgs = {
    1: "Izin lokasi ditolak oleh browser. Buka pengaturan izin peramban Anda untuk mengizinkan akses lokasi, atau isi koordinat secara manual di bawah.",
    2: "Sinyal posisi perangkat tidak tersedia (offline atau GPS lemah). Anda tetap dapat mengisi koordinat atau patokan lokasi secara manual.",
    3: "Waktu pencarian lokasi habis (timeout). Anda tetap dapat mengisi patokan lokasi secara manual tanpa GPS."
  };
  const message = msgs[err.code] || `GPS gagal (${err.message || 'Error'}). Silakan isi patokan lokasi secara manual.`;
  _gpsMsg(statusEl, message, "error");
}

function _gpsMsg(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = "show" + (type ? " " + type : "");
}

/* ============================================================
   4. PHOTO PREVIEW
   ============================================================ */
function initPhotoPreview() {
  const fileInput      = document.getElementById("inputFile");
  const previewContainer = document.getElementById("photoPreviewContainer");
  if (!fileInput || !previewContainer) return;

  // Track selected photos
  let selectedFiles = [];

  fileInput.addEventListener("change", () => {
    const newFiles = Array.from(fileInput.files);
    const MAX = 3;
    const MAX_SIZE_MB = 5;
    const ALLOWED = ["image/jpeg", "image/png"];

    newFiles.forEach(file => {
      if (selectedFiles.length >= MAX) return;
      if (!ALLOWED.includes(file.type)) {
        if (typeof showToast === "function") showToast(`Format tidak didukung: ${file.name}`, "warning");
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        if (typeof showToast === "function") showToast(`File terlalu besar (maks. 5MB): ${file.name}`, "warning");
        return;
      }
      selectedFiles.push(file);
      _renderPhotoPreview(file, selectedFiles.length - 1, previewContainer, selectedFiles, fileInput);
    });

    previewContainer.classList.toggle("show", selectedFiles.length > 0);
    // Reset input so same file can be re-selected
    fileInput.value = "";
  });
}

function _renderPhotoPreview(file, idx, container, selectedFiles, fileInput) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const item = document.createElement("div");
    item.className = "photo-preview-item";
    item.dataset.idx = idx;

    const img = document.createElement("img");
    img.src = e.target.result;
    img.alt = file.name;

    const removeBtn = document.createElement("button");
    removeBtn.className = "remove-photo";
    removeBtn.type = "button";
    removeBtn.textContent = "×";
    removeBtn.title = "Hapus foto ini";
    removeBtn.addEventListener("click", () => {
      selectedFiles.splice(idx, 1);
      item.remove();
      container.classList.toggle("show", selectedFiles.length > 0);
    });

    item.appendChild(img);
    item.appendChild(removeBtn);
    container.appendChild(item);
  };
  reader.readAsDataURL(file);
}

/* ============================================================
   5. DISCLAIMER GATE: enable submit when checkbox checked
   ============================================================ */
function initDisclaimerGate() {
  const checkbox = document.getElementById("disclaimerCheck");
  const submitBtn = document.getElementById("btnSubmit");
  if (!checkbox || !submitBtn) return;

  checkbox.addEventListener("change", () => {
    submitBtn.disabled = !checkbox.checked;
  });
}

/* ============================================================
   6. FORM SUBMIT
   ============================================================ */
function initReportForm() {
  const form = document.getElementById("reportSmokeForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const province   = document.getElementById("inputProvince")?.value || "";
    const regency    = document.getElementById("inputRegency")?.value || "";
    const desa       = document.getElementById("inputDesa")?.value.trim() || "";
    const location   = document.getElementById("inputLocation")?.value.trim() || "";
    const description = document.getElementById("inputDesc")?.value.trim() || "";
    const contact    = document.getElementById("inputContact")?.value.trim() || "";
    const hasPhoto   = (document.getElementById("photoPreviewContainer")?.querySelectorAll(".photo-preview-item").length || 0) > 0;
    const feedbackBox = document.getElementById("formFeedback");

    // Kategori dari radio
    const kategoriInput = document.querySelector('input[name="kategori"]:checked');
    const kategori = kategoriInput ? kategoriInput.value : "Asap";

    // Validasi kelengkapan form
    if (!province || !location || !description) {
      if (feedbackBox) {
        feedbackBox.innerHTML = `
          <div class="alert-box alert-box--danger" style="margin-bottom:1rem;">
            <div class="alert-box__icon">⚠️</div>
            <div class="alert-box__content">
              Mohon lengkapi <strong>Provinsi</strong>, <strong>Titik Lokasi/Koordinat</strong>, dan <strong>Keterangan Singkat</strong> sebelum mengirim.
            </div>
          </div>`;
      }
      return;
    }

    // Parsing dan validasi koordinat lokasi dari input atau pilihan pengguna
    let reportLat = null;
    let reportLng = null;
    const coordMatch = location.match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/);

    if (coordMatch) {
      const parsedLat = parseFloat(coordMatch[1]);
      const parsedLng = parseFloat(coordMatch[2]);
      if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
        // Validasi range latitude [-90, 90] dan longitude [-180, 180]
        if (parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180) {
          reportLat = Number(parsedLat.toFixed(5));
          reportLng = Number(parsedLng.toFixed(5));
          userHasExplicitLocation = true;
          lastUserChosenCoords = { lat: reportLat, lng: reportLng };
        }
      }
    } else if (userHasExplicitLocation && lastUserChosenCoords) {
      // Jika input teks berisi nama jalan/patokan, tetapi pengguna SUDAH secara eksplisit
      // memilih lokasi via GPS / klik peta / drag marker
      reportLat = lastUserChosenCoords.lat;
      reportLng = lastUserChosenCoords.lng;
    }

    // Jika pengguna hanya memasukkan nama jalan tanpa pernah menentukan koordinat,
    // tolak dan minta pengguna memilih titik lokasi
    if (!userHasExplicitLocation || reportLat === null || reportLng === null) {
      if (feedbackBox) {
        feedbackBox.innerHTML = `
          <div class="alert-box alert-box--danger" style="margin-bottom:1rem;">
            <div class="alert-box__icon">⚠️</div>
            <div class="alert-box__content">
              Titik koordinat belum ditentukan. Mohon tentukan lokasi terlebih dahulu dengan cara:
              <ul style="margin: 0.35rem 0 0 1.2rem; padding: 0;">
                <li>Klik tombol <strong>"Gunakan Lokasi GPS Saya"</strong></li>
                <li>Atau ketuk/geser marker pada peta mini di atas</li>
                <li>Atau masukkan format koordinat: <code>lintang, bujur</code> (contoh: <code>0.55210, 101.45120</code>)</li>
              </ul>
            </div>
          </div>`;
      }
      return;
    }

    if (feedbackBox) feedbackBox.innerHTML = "";

    const newCode = generateReportCode();

    // Waktu perangkat dinamis
    const now = new Date();
    const months = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"];
    const currentYear = now.getFullYear();
    const timeString = `${now.getDate()} ${months[now.getMonth()]} ${currentYear}, ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")} WIB`;

    const newReport = {
      code:              newCode,
      timestamp:         timeString,
      province:          province,
      regency:           regency,
      desa:              desa,
      latitude:          reportLat,
      longitude:         reportLng,
      locationDesc:      location,
      kategori:          kategori,
      smokeIntensity:    kategori,  // backward-compat alias
      description:       description,
      reporterName:      "Warga Anonim",
      contact:           contact ? "[tersimpan sementara]" : "",
      hasPhoto:          hasPhoto,
      gpsCoords:         `${reportLat}, ${reportLng}`,
      status:            "Diterima",
      statusBadgeClass:  "badge--high",
      verificationNotes: "(Simulasi Prototipe) Laporan baru dicatat dalam sistem antrean demonstrasi.",
      actionNotes:       "(Simulasi Prototipe) Menunggu verifikasi silang spasial titik panas satelit.",
      lastUpdated:       timeString
    };

    if (typeof saveNewReport === "function") {
      saveNewReport(newReport);
    }

    // Tampilkan success banner
    const successBanner = document.getElementById("successBanner");
    const successCode   = document.getElementById("successCode");
    if (successBanner && successCode) {
      successCode.textContent = newCode;
      successBanner.classList.add("show");
      successBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    form.reset();
    userHasExplicitLocation = false;
    lastUserChosenCoords = null;
    // Re-disable submit (checkbox unchecked after reset)
    const submitBtn = document.getElementById("btnSubmit");
    if (submitBtn) submitBtn.disabled = true;

    // Clear photo previews
    const previewContainer = document.getElementById("photoPreviewContainer");
    if (previewContainer) {
      previewContainer.innerHTML = "";
      previewContainer.classList.remove("show");
    }

    // Reset regency + desa
    const selReg = document.getElementById("inputRegency");
    if (selReg) { selReg.innerHTML = '<option value="">Pilih kabupaten</option>'; selReg.disabled = true; }
    const inpDesa = document.getElementById("inputDesa");
    if (inpDesa) { inpDesa.value = ""; inpDesa.disabled = true; }

    // GPS status
    const gpsMsg = document.getElementById("gpsStatusMsg");
    if (gpsMsg) gpsMsg.className = "";

    renderRecentReportsList();

    // Auto-track
    const trackInput = document.getElementById("trackCodeInput");
    if (trackInput) {
      trackInput.value = newCode;
      trackReport(newCode);
    }

    if (typeof showToast === "function") {
      showToast(`Laporan ${newCode} berhasil disimpan (Demo).`, "success");
    }
  });
}

/* ============================================================
   7. COPY REPORT CODE
   ============================================================ */
function copyReportCode() {
  const codeEl = document.getElementById("successCode");
  const btnEl  = document.getElementById("btnCopyCode");
  if (!codeEl) return;

  const code = codeEl.textContent.trim();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      if (btnEl) {
        btnEl.textContent = "Tersalin!";
        btnEl.classList.add("copied");
        setTimeout(() => { btnEl.textContent = "Salin kode"; btnEl.classList.remove("copied"); }, 2000);
      }
    });
  } else {
    // Fallback
    const ta = document.createElement("textarea");
    ta.value = code;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    if (btnEl) {
      btnEl.textContent = "Tersalin!";
      btnEl.classList.add("copied");
      setTimeout(() => { btnEl.textContent = "Salin kode"; btnEl.classList.remove("copied"); }, 2000);
    }
  }
}
window.copyReportCode = copyReportCode;

/* ============================================================
   8. TRACKER FORM
   ============================================================ */
function initTrackerForm() {
  const form  = document.getElementById("trackReportForm");
  const input = document.getElementById("trackCodeInput");
  if (!form || !input) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    trackReport(code);
  });
}

/* ============================================================
   9. TRACK REPORT — 5-step numbered timeline
   Tahapan: Diterima -> Dalam Verifikasi -> Terverifikasi -> Dalam Tindak Lanjut -> Selesai
   ============================================================ */
function trackReport(code) {
  const resultContainer = document.getElementById("trackResultContainer");
  if (!resultContainer) return;

  const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
  const searchCode = code.trim().toUpperCase();

  const found = currentReports.find(r => {
    const c = (r.code || "").toUpperCase();
    if (c === searchCode) return true;
    // Legacy TT- / BV- cross-reference
    if (searchCode.startsWith("TT-") && c === searchCode.replace("TT-", "BV-")) return true;
    if (searchCode.startsWith("BV-") && c === searchCode.replace("BV-", "TT-")) return true;
    return false;
  });

  if (!found) {
    resultContainer.innerHTML = `
      <div class="alert-box alert-box--warning" style="margin-top:1rem;">
        <div class="alert-box__icon">❓</div>
        <div class="alert-box__content">
          <strong>Kode "${code}" tidak ditemukan.</strong>
          Pastikan format benar (contoh: <code>BV-2026-001</code>).
          Cek daftar laporan terbaru di bawah.
        </div>
      </div>`;
    return;
  }

  const STEPS = TRACKING_STEPS;
  const rawStatus = found.status || "Diterima";

  // Normalisasi status ke index step (termasuk mapping status lama)
  let currentStepIndex = STEPS.findIndex(s => s.toLowerCase() === rawStatus.toLowerCase());
  if (currentStepIndex === -1) {
    const statusMap = {
      "menunggu verifikasi": 1,
      "dalam verifikasi": 1,
      "diverifikasi": 2,
      "terverifikasi": 2,
      "diteruskan ke instansi": 2,
      "ditindaklanjuti": 3,
      "dalam tindak lanjut": 3,
      "selesai": 4,
      "diterima": 0
    };
    currentStepIndex = statusMap[rawStatus.toLowerCase()] ?? 0;
  }

  const stepsHtml = STEPS.map((step, idx) => {
    const isDone    = idx < currentStepIndex;
    const isActive  = idx === currentStepIndex;
    const isPending = idx > currentStepIndex;

    const circleClass = isDone ? "done" : isActive ? "active" : "";
    const labelClass  = isDone ? "done" : isActive ? "active" : "";
    const circleText  = isDone ? "✓" : (idx + 1);

    const subNote = isActive
      ? `<span class="step-sublabel active-note">Tahap saat ini</span>`
      : isPending
        ? `<span class="step-sublabel">belum</span>`
        : `<span class="step-sublabel">selesai</span>`;

    return `
      <div class="timeline-step-item">
        <div class="step-circle ${circleClass}">${circleText}</div>
        <div class="step-label ${labelClass}">${step}${subNote}</div>
      </div>`;
  }).join("");

  const locDisplay = [found.province, found.regency, found.desa].filter(Boolean).join(", ") || found.locationDesc || "-";

  resultContainer.innerHTML = `
    <div class="timeline-wrapper">
      <div class="timeline-report-info">
        <div>
          <div class="report-code-label">Kode Laporan</div>
          <div class="report-code-val">${found.code}</div>
          <div class="report-meta">${found.timestamp || ""}</div>
        </div>
        <div>
          <span class="badge ${found.statusBadgeClass || "badge--high"}">Status: ${rawStatus}</span>
          <div style="font-size:0.7rem;color:var(--text-muted);margin-top:0.25rem;">
            Update: ${found.lastUpdated || found.timestamp || ""}
          </div>
        </div>
      </div>

      <!-- 5-step timeline -->
      <div class="timeline-steps">
        ${stepsHtml}
      </div>

      <!-- Notes grid -->
      <div class="timeline-detail-grid">
        <div class="detail-box">
          <strong>🔍 Catatan Verifikasi:</strong>
          <p>${found.verificationNotes || "-"}</p>
        </div>
        <div class="detail-box">
          <strong>🚒 Tindak Lanjut Simulasi:</strong>
          <p>${found.actionNotes || "-"}</p>
        </div>
      </div>

      <div class="timeline-location-row">
        <strong>Lokasi:</strong> ${locDisplay}
        ${found.kategori ? ` &bull; <strong>Kategori:</strong> ${found.kategori}` : ""}
      </div>

      <div style="margin-top:0.75rem;font-size:0.7rem;color:var(--text-muted);">
        <span class="badge badge--demo" style="font-size:0.65rem;">DATA DEMO</span>
        Status dan kronologi di atas adalah <strong>simulasi prototipe kompetisi</strong>. Sistem belum terhubung langsung ke dinas/instansi pemerintah sungguhan.
      </div>
    </div>`;
}

/* ============================================================
   10. URL PARAMETER ?kode=
   ============================================================ */
function checkUrlReportCode() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("kode");
  if (code) {
    const input = document.getElementById("trackCodeInput");
    if (input) input.value = code;
    trackReport(code);
    // Scroll to tracker on mobile
    const trackCard = document.getElementById("trackResultContainer");
    if (trackCard) {
      setTimeout(() => trackCard.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
    }
  }
}

/* ============================================================
   11. RENDER LAPORAN TERBARU
   ============================================================ */
function renderRecentReportsList() {
  const listContainer = document.getElementById("recentReportsList");
  if (!listContainer) return;

  const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
  if (currentReports.length === 0) {
    listContainer.innerHTML = `<p style="font-size:0.8125rem;color:var(--text-muted);">Belum ada laporan tersimpan.</p>`;
    return;
  }

  listContainer.innerHTML = currentReports.slice(0, 5).map(rep => {
    const locationHint = [rep.regency || rep.province, rep.desa].filter(Boolean).join(", ");
    return `
      <div class="laporan-row">
        <div class="laporan-row-left">
          <span class="code-link" onclick="window.quickTrack('${rep.code}')">${rep.code}</span>
          <div class="location-hint">${locationHint || rep.province || ""}${rep.status ? " · " + rep.status : ""}</div>
        </div>
        <span class="badge ${rep.statusBadgeClass || "badge--high"}">${rep.status || "Diterima"}</span>
      </div>`;
  }).join("");
}

/* ============================================================
   12. QUICK TRACK (klik dari daftar laporan)
   ============================================================ */
window.quickTrack = function(code) {
  const input = document.getElementById("trackCodeInput");
  const trackSection = document.querySelector(".lapor-right-col .lapor-card");
  if (input) {
    input.value = code;
    trackReport(code);
    if (trackSection) {
      trackSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
};

/* ============================================================
   13. MOBILE TAB SWITCHER
   ============================================================ */
window.switchMobileTab = function(target) {
  const leftCol  = document.querySelector(".lapor-left-col");
  const rightCol = document.querySelector(".lapor-right-col");
  const tabs = document.querySelectorAll(".lapor-mobile-tabs .tab-btn");

  tabs.forEach(t => t.classList.toggle("active", t.dataset.target === target));

  if (leftCol && rightCol) {
    if (target === "left") {
      leftCol.classList.remove("mobile-hidden");
      rightCol.classList.remove("mobile-visible");
    } else {
      leftCol.classList.add("mobile-hidden");
      rightCol.classList.add("mobile-visible");
    }
  }
};
