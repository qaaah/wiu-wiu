/**
 * BaraVerse - DETAIL DAERAH & ANGGARAN CONTROLLER 
 * Tema: "Anggaran Jadi Cerita" - Visualisasi transparan 6 provinsi prioritas
 */

document.addEventListener("DOMContentLoaded", () => {
  initRegionTabs();
  // Periksa apakah ada parameter url misal ?provinsi=riau
  const urlParams = new URLSearchParams(window.location.search);
  const provParam = urlParams.get("provinsi") || "riau";
  loadRegionData(provParam.toLowerCase());
});

/**
 * 1. Inisialisasi Tab Pemilih 6 Provinsi
 */
function initRegionTabs() {
  const tabs = document.querySelectorAll(".region-tab-btn");
  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      btn.classList.add("active");
      const regionId = btn.getAttribute("data-region");
      loadRegionData(regionId);
    });
  });
}

/**
 * 2. Render Data Detail Provinsi, Statistik, Anggaran, dan Kabupaten Sampel
 */
function loadRegionData(regionId) {
  const regions = window.DEMO_REGIONS || {};
  // Normalisasi id jika perlu
  let data = regions[regionId];
  if (!data) {
    // Cari yang cocok
    const key = Object.keys(regions).find(k => k.includes(regionId) || regionId.includes(k));
    data = regions[key] || regions["riau"];
  }

  // Update Tombol Tab Aktif
  document.querySelectorAll(".region-tab-btn").forEach(btn => {
    if (btn.getAttribute("data-region") === data.id) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // 1. Header Informasi Provinsi
  const elTitle = document.getElementById("regionTitle");
  const elCapital = document.getElementById("regionCapital");
  if (elTitle) elTitle.textContent = `Provinsi ${data.name}`;
  if (elCapital) elCapital.textContent = `Ibu Kota: ${data.capital}`;

  // 2. Kartu Statistik Utama
  const elHotspots = document.getElementById("regHotspots");
  const elHighConf = document.getElementById("regHighConf");
  const elBurnedArea = document.getElementById("regBurnedArea");
  const elBudget = document.getElementById("regBudget");

  if (elHotspots) elHotspots.textContent = data.hotspotsCount24h;
  if (elHighConf) elHighConf.textContent = data.highConfidenceCount;
  if (elBurnedArea) elBurnedArea.textContent = `${data.estimatedBurnedAreaHa.toLocaleString("id-ID")} ha`;
  if (elBudget) elBudget.textContent = `Rp ${data.budget.amountMilyar} M`;

  // 3. Sumber & Catatan Luasan
  const elBurnedMeta = document.getElementById("regBurnedMeta");
  if (elBurnedMeta) {
    elBurnedMeta.textContent = `Periode: ${data.burnedAreaYear} • Sumber: ${data.burnedAreaSource}`;
  }

  // 4. "Anggaran Jadi Cerita": Alokasi Belanja & Bar Chart
  const elBudgetDoc = document.getElementById("regBudgetDoc");
  if (elBudgetDoc) elBudgetDoc.textContent = data.budget.sourceDocument;

  const budgetBreakdownContainer = document.getElementById("budgetBreakdownContainer");
  if (budgetBreakdownContainer) {
    budgetBreakdownContainer.innerHTML = data.budget.allocationDetails.map(item => `
      <div style="margin-bottom: 1rem;">
        <div style="display: flex; justify-content: space-between; font-size: 0.875rem; font-weight: 600; margin-bottom: 0.25rem;">
          <span style="color: #0F172A;">${item.category}</span>
          <span style="color: #0F4C3A; font-family: var(--font-mono);">Rp ${item.amount.toFixed(2)} M (${item.pct}%)</span>
        </div>
        <div style="background: #E2E8F0; height: 10px; border-radius: 999px; overflow: hidden;">
          <div style="background: #0F4C3A; height: 100%; width: ${item.pct}%; border-radius: 999px; transition: width 0.6s ease;"></div>
        </div>
      </div>
    `).join("");
  }

  // 5. Catatan Metodologi Wajib (Prinsip Edukasi Data)
  const elMethodology = document.getElementById("regMethodologyNote");
  if (elMethodology) elMethodology.textContent = data.methodologyNote;

  // 6. Tabel Kabupaten Sampel
  const regenciesTableBody = document.getElementById("sampleRegenciesTableBody");
  if (regenciesTableBody) {
    regenciesTableBody.innerHTML = data.sampleRegencies.map(reg => `
      <tr>
        <td style="font-weight: 700;">${reg.name}</td>
        <td>
          <span class="badge ${reg.hotspots > 0 ? 'badge--high' : 'badge--verified'}">
            ${reg.hotspots} Titik
          </span>
        </td>
        <td style="font-family: var(--font-mono);">${reg.peatlandPct}</td>
        <td>
          <span class="badge ${reg.status.includes('Darurat') ? 'badge--high' : 'badge--med'}">
            ${reg.status}
          </span>
        </td>
      </tr>
    `).join("");
  }

  // Tombol pintas ke peta
  const elMapLink = document.getElementById("regToMapLink");
  if (elMapLink) {
    elMapLink.href = `peta.html?provinsi=${encodeURIComponent(data.name.toLowerCase())}`;
  }
}
