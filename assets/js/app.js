/**
 * BaraVerse - GLOBAL APPLICATION JS  
 * Mengelola navigasi mobile, link aktif, rendering brand name, dan helper utilitas
 */

document.addEventListener("DOMContentLoaded", () => {
  initBrandAndConfig();
  initMobileNav();
  highlightActiveNav();
});

/**
 * 1. Memasang nilai konfigurasi global (Brand Name, Banner Demo) ke DOM
 */
function initBrandAndConfig() {
  if (typeof APP_CONFIG === "undefined") return;

  // Render teks brand di semua elemen berkelas .brand__title jika kosong
  document.querySelectorAll(".brand__title").forEach(el => {
    if (!el.textContent.trim()) {
      el.textContent = APP_CONFIG.brandName;
    }
  });

  // Render disclaimer banner jika kontainer tersedia
  const bannerContainer = document.getElementById("demoBannerContainer");
  if (bannerContainer && APP_CONFIG.isDemoMode) {
    bannerContainer.innerHTML = `
      <div class="demo-banner" role="alert">
        <div class="demo-banner__content">
          <span class="demo-banner__tag">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            SIMULASI WIA 2026
          </span>
          <div class="demo-banner__text">
            ${APP_CONFIG.disclaimerText} <strong>Tidak terafiliasi resmi dengan instansi komando darurat.</strong>
          </div>
          <a href="metodologi.html" class="btn btn-sm btn-outline" style="color: #fff; border-color: rgba(255,255,255,0.3); padding: 0.2rem 0.5rem; font-size: 0.75rem;">
            Pelajari Metodologi &rarr;
          </a>
        </div>
      </div>
    `;
  }
}

/**
 * 2. Mengaktifkan Toggle Navigasi Hamburger untuk Layar Mobile
 */
function initMobileNav() {
  const toggleBtn = document.getElementById("mobileToggle");
  const navMenu = document.getElementById("navMenu");

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    toggleBtn.setAttribute("aria-expanded", !isExpanded);
    navMenu.classList.toggle("is-open");
  });

  // Tutup menu jika user mengklik di luar area menu
  document.addEventListener("click", (e) => {
    if (!navMenu.contains(e.target) && !toggleBtn.contains(e.target) && navMenu.classList.contains("is-open")) {
      navMenu.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });
}

/**
 * 3. Menandai tautan menu navbar yang sedang aktif berdasarkan halaman
 */
function highlightActiveNav() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (href === currentPath || (currentPath === "" && href === "index.html")) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });
}

/**
 * 4. Helper Utilitas: Notifikasi Toast Singkat
 */
function showToast(message, type = "info") {
  let toast = document.getElementById("appToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "appToast";
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.color = "#FFFFFF";
    toast.style.fontWeight = "600";
    toast.style.fontSize = "0.875rem";
    toast.style.zIndex = "9999";
    toast.style.boxShadow = "0 10px 15px -3px rgba(0,0,0,0.2)";
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    document.body.appendChild(toast);
  }

  toast.style.backgroundColor = type === "success" ? "#16654F" : (type === "warning" ? "#C2410C" : "#0F172A");
  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
  }, 3500);
}

// Pasang ke window agar bisa dipanggil dari skrip lain
window.showToast = showToast;
