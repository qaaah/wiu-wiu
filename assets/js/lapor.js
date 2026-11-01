/**
 * BaraVerse - LAPOR ASAP & STATUS TRACKER CONTROLLER 
 * Alur Transparansi Warga: Deteksi -> Pelaporan -> Verifikasi -> Tindak Lanjut -> Hasil
 */

document.addEventListener("DOMContentLoaded", () => {
  initReportForm();
  initTrackerForm();
  checkUrlReportCode();
  renderRecentReportsList();
});

/**
 * 1. Menangani Form Kirim Laporan Asap Warga
 */
function initReportForm() {
  const form = document.getElementById("reportSmokeForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const province = document.getElementById("inputProvince")?.value;
    const locationDesc = document.getElementById("inputLocation")?.value.trim();
    const smokeIntensity = document.getElementById("inputIntensity")?.value;
    const description = document.getElementById("inputDesc")?.value.trim();
    const reporterName = document.getElementById("inputReporter")?.value.trim() || "Warga Anonim";
    const feedbackBox = document.getElementById("formFeedback");

    // Validasi Sederhana
    if (!province || !locationDesc || !description) {
      if (feedbackBox) {
        feedbackBox.innerHTML = `
          <div class="alert-box alert-box--danger" style="margin: 0;">
            <div class="alert-box__icon">⚠️</div>
            <div class="alert-box__content">
              Mohon lengkapi Provinsi, Lokasi Kejadian, dan Deskripsi Asap sebelum mengirim laporan.
            </div>
          </div>
        `;
      }
      return;
    }

    // Generate Kode Unik: TT-2026-XXX
    const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
    const nextNum = currentReports.length + 1;
    const newCode = `TT-2026-${String(nextNum).padStart(3, "0")}`;

    const now = new Date();
    const timeString = `${now.getDate()} Okt 2026, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

    const newReport = {
      code: newCode,
      timestamp: timeString,
      province: province,
      locationDesc: locationDesc,
      smokeIntensity: smokeIntensity,
      description: description,
      reporterName: reporterName,
      status: "Diterima",
      statusBadgeClass: "badge--high",
      verificationNotes: "Laporan baru saja dicatat dalam sistem antrean verifikasi warga.",
      actionNotes: "Menunggu alokasi petugas pemantau posko wilayah.",
      lastUpdated: timeString
    };

    // Simpan ke LocalStorage
    if (typeof saveNewReport === "function") {
      saveNewReport(newReport);
    }

    // Tampilkan Feedback Sukses
    if (feedbackBox) {
      feedbackBox.innerHTML = `
        <div class="alert-box alert-box--info" style="margin: 0; background: #ECFDF5; border-color: #6EE7B7; color: #065F46;">
          <div class="alert-box__icon">🎉</div>
          <div class="alert-box__content">
            <strong>Laporan Berhasil Dicatat (Mode Demo)!</strong>
            Kode Laporan Anda adalah: <strong style="font-family: var(--font-mono); font-size: 1.1rem; color: #0F4C3A;">${newCode}</strong>.<br>
            Gunakan kode ini di bawah untuk memantau status verifikasi dan tindak lanjut petugas lapangan.
          </div>
        </div>
      `;
    }

    form.reset();
    renderRecentReportsList();

    // Otomatis masukkan ke input pelacak
    const trackInput = document.getElementById("trackCodeInput");
    if (trackInput) {
      trackInput.value = newCode;
      trackReport(newCode);
    }

    if (typeof showToast === "function") {
      showToast(`Laporan ${newCode} berhasil disimpan ke LocalStorage!`, "success");
    }
  });
}

/**
 * 2. Menangani Pelacakan Kode Laporan
 */
function initTrackerForm() {
  const form = document.getElementById("trackReportForm");
  const input = document.getElementById("trackCodeInput");

  if (!form || !input) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    trackReport(code);
  });
}

/**
 * 3. Logika Menampilkan Timeline Status Pelaporan 5 Tahap
 */
function trackReport(code) {
  const resultContainer = document.getElementById("trackResultContainer");
  if (!resultContainer) return;

  const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
  const found = currentReports.find(r => r.code.toUpperCase() === code.toUpperCase());

  if (!found) {
    resultContainer.innerHTML = `
      <div class="alert-box alert-box--warning" style="margin-top: 1.5rem;">
        <div class="alert-box__icon">❓</div>
        <div class="alert-box__content">
          <strong>Kode Laporan "${code}" Tidak Ditemukan</strong>
          Pastikan format kode benar (contoh: <code>TT-2026-001</code>). Cek daftar contoh laporan di bawah jika ingin mencoba kode simulasi.
        </div>
      </div>
    `;
    return;
  }

  // 5 Tahapan Alur Transparansi
  const steps = ["Diterima", "Menunggu Verifikasi", "Diverifikasi", "Ditindaklanjuti", "Selesai"];
  const currentStepIndex = steps.indexOf(found.status);

  const timelineHtml = steps.map((step, idx) => {
    const isCompleted = idx <= currentStepIndex;
    const isCurrent = idx === currentStepIndex;
    const circleColor = isCompleted ? "#0F4C3A" : "#CBD5E1";
    const textColor = isCompleted ? "#0F172A" : "#94A3B8";

    return `
      <div style="flex: 1; text-align: center; position: relative;">
        <div style="width: 28px; height: 28px; border-radius: 50%; background: ${circleColor}; color: #fff; font-weight: 700; font-size: 0.75rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.5rem; ${isCurrent ? 'box-shadow: 0 0 0 4px #A7F3D0;' : ''}">
          ${isCompleted ? '✓' : idx + 1}
        </div>
        <div style="font-size: 0.75rem; font-weight: ${isCurrent ? '800' : '600'}; color: ${textColor};">
          ${step}
        </div>
      </div>
    `;
  }).join("");

  resultContainer.innerHTML = `
    <div style="background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: var(--radius-lg); padding: 1.5rem; margin-top: 1.5rem; box-shadow: var(--shadow-sm);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 0.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1.5rem;">
        <div>
          <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Kode Laporan</span>
          <h3 style="font-size: 1.35rem; font-weight: 800; color: var(--color-primary); margin: 0;">${found.code}</h3>
          <span style="font-size: 0.8125rem; color: var(--text-secondary);">${found.timestamp} • Pelapor: ${found.reporterName}</span>
        </div>
        <div style="text-align: right;">
          <span class="badge ${found.statusBadgeClass}" style="font-size: 0.85rem; padding: 0.35rem 0.75rem;">Status: ${found.status}</span>
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem;">Update: ${found.lastUpdated}</div>
        </div>
      </div>

      <!-- Timeline Bar Progress -->
      <div style="display: flex; justify-content: space-between; margin-bottom: 2rem; position: relative;">
        <div style="position: absolute; top: 14px; left: 10%; right: 10%; height: 2px; background: #E2E8F0; z-index: 0;"></div>
        ${timelineHtml}
      </div>

      <!-- Detail Catatan Tindak Lanjut -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; background: var(--bg-surface-alt); padding: 1rem; border-radius: var(--radius-md); font-size: 0.875rem;">
        <div>
          <strong style="color: #0F172A; display: block; margin-bottom: 0.25rem;">🔍 Catatan Verifikasi:</strong>
          <p style="color: #475569; margin: 0;">${found.verificationNotes}</p>
        </div>
        <div>
          <strong style="color: #0F172A; display: block; margin-bottom: 0.25rem;">🚒 Tindak Lanjut Lapangan:</strong>
          <p style="color: #475569; margin: 0;">${found.actionNotes}</p>
        </div>
      </div>

      <div style="margin-top: 1rem; font-size: 0.8125rem; color: var(--text-secondary);">
        <strong>Lokasi Laporan:</strong> ${found.locationDesc} (${found.province}) • <strong>Intensitas Asap:</strong> ${found.smokeIntensity}
      </div>
    </div>
  `;
}

/**
 * 4. Periksa apakah ada parameter `?kode=` di URL
 */
function checkUrlReportCode() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get("kode");
  if (code) {
    const input = document.getElementById("trackCodeInput");
    if (input) input.value = code;
    trackReport(code);
  }
}

/**
 * 5. Render Daftar Laporan Warga Terbaru
 */
function renderRecentReportsList() {
  const listContainer = document.getElementById("recentReportsList");
  if (!listContainer) return;

  const currentReports = typeof getStoredReports === "function" ? getStoredReports() : [];
  listContainer.innerHTML = currentReports.slice(0, 5).map(rep => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color); font-size: 0.875rem;">
      <div>
        <a href="javascript:void(0)" onclick="window.quickTrack('${rep.code}')" style="font-weight: 700; color: var(--color-primary); text-decoration: underline;">
          ${rep.code}
        </a>
        <div style="font-size: 0.75rem; color: var(--text-muted);">${rep.province} • ${rep.smokeIntensity}</div>
      </div>
      <span class="badge ${rep.statusBadgeClass}">${rep.status}</span>
    </div>
  `).join("");
}

// Helper untuk klik cepat kode laporan
window.quickTrack = function(code) {
  const input = document.getElementById("trackCodeInput");
  if (input) {
    input.value = code;
    trackReport(code);
    window.scrollTo({ top: document.getElementById("trackingSection").offsetTop - 100, behavior: "smooth" });
  }
};
