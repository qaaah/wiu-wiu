/**
 * DATA DEMO 6 PROVINSI PRIORITAS & TRANSPARANSI ANGGARAN KARHUTLA
 * 
 * Provinsi: Riau, Jambi, Sumatera Selatan, Kalimantan Barat, Kalimantan Tengah, Kalimantan Selatan
 * Tema: Powering Public Transparency - "Anggaran Jadi Cerita"
 * 
 * PENTING (Prinsip Metodologi Data Publik):
 * Data anggaran kebencanaan dan luasan karhutla disajikan sebagai INDIKATOR TERPISAH.
 * Anggaran yang besar tidak serta merta mencerminkan luasan karhutla yang lebih kecil,
 * karena dipengaruhi oleh topografi gambut, cuaca El Nino/La Nina, luasan tutupan lahan,
 * serta komponen alokasi belanja yang berbeda-beda.
 */

const DEMO_REGIONS = {
  riau: {
    id: "riau",
    name: "Riau",
    capital: "Pekanbaru",
    hotspotsCount24h: 4,
    highConfidenceCount: 2,
    estimatedBurnedAreaHa: 1420.5, // Indikasi luasan (hektare)
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    // Anggaran kebencanaan & mitigasi
    budget: {
      amountMilyar: 42.8,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Ringkasan APBD Penanganan Bencana / BTT Prov. Riau TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Operasional Patroli Terpadu & Manggala Agni", pct: 38, amount: 16.26 },
        { category: "Modifikasi Cuaca (TMC) & Water Bombing", pct: 32, amount: 13.70 },
        { category: "Sosialisasi & Pemberdayaan Masyarakat Peduli Api (MPA)", pct: 18, amount: 7.70 },
        { category: "Logistik Kesehatan & Masker Darurat Asap", pct: 12, amount: 5.14 }
      ]
    },
    
    // Catatan metodologi wajib
    methodologyNote: "Indikasi luas terbakar menggunakan estimasi polygon citra satelit dan data olahan SiPongi. Alokasi anggaran mencakup Belanja Tidak Terduga (BTT) dan program dinas terkait lingkungan hidup & BPBD, tidak dapat dibandingkan langsung 1:1 terhadap efektivitas karena faktor kedalaman gambut tropis.",
    
    // Kabupaten Sampel
    sampleRegencies: [
      { name: "Kota Dumai", hotspots: 1, peatlandPct: "65%", status: "Waspada Siaga" },
      { name: "Kab. Rokan Hilir", hotspots: 1, peatlandPct: "72%", status: "Siaga Darurat" },
      { name: "Kab. Pelalawan", hotspots: 1, peatlandPct: "80%", status: "Waspada" },
      { name: "Kab. Siak", hotspots: 1, peatlandPct: "55%", status: "Terkendali" }
    ]
  },

  jambi: {
    id: "jambi",
    name: "Jambi",
    capital: "Kota Jambi",
    hotspotsCount24h: 3,
    highConfidenceCount: 1,
    estimatedBurnedAreaHa: 980.2,
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    budget: {
      amountMilyar: 28.5,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Ringkasan DPA BPBD Prov. Jambi TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Patroli Udara & Helikopter Pantau", pct: 35, amount: 9.98 },
        { category: "Pencegahan Berbasis Desa Mandiri Bebas Asap", pct: 30, amount: 8.55 },
        { category: "Sekat Kanal & Pembasahan Gambut (Rewetting)", pct: 25, amount: 7.12 },
        { category: "Operasional Tanggap Darurat Bencana Asap", pct: 10, amount: 2.85 }
      ]
    },
    
    methodologyNote: "Data anggaran hanya mencakup pos daerah provinsi dan bantuan BNPB, belum termasuk CSR restorasi gambut swasta. Keterbatasan akses ke wilayah rawa gambut mempengaruhi durasi respons.",
    
    sampleRegencies: [
      { name: "Kab. Muaro Jambi", hotspots: 1, peatlandPct: "58%", status: "Siaga Darurat" },
      { name: "Kab. Tanjung Jabung Timur", hotspots: 1, peatlandPct: "68%", status: "Waspada" },
      { name: "Kab. Sarolangun", hotspots: 1, peatlandPct: "22%", status: "Terkendali" }
    ]
  },

  sumsel: {
    id: "sumsel",
    name: "Sumatera Selatan",
    capital: "Palembang",
    hotspotsCount24h: 3,
    highConfidenceCount: 2,
    estimatedBurnedAreaHa: 2650.0,
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    budget: {
      amountMilyar: 58.2,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Alokasi Mitigasi Karhutla & BTT Prov. Sumsel TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Operasi Water Bombing & Posko Karhutla Gabungan", pct: 42, amount: 24.44 },
        { category: "Perbaikan Infrastruktur Sekat Kanal Gambut", pct: 26, amount: 15.13 },
        { category: "Mitigasi Kesehatan Publik & ISPU Monitoring", pct: 18, amount: 10.48 },
        { category: "Pelatihan Relawan Desa Peduli Karhutla", pct: 14, amount: 8.15 }
      ]
    },
    
    methodologyNote: "Wilayah gambut dalam di Ogan Komering Ilir dan Musi Banyuasin membutuhkan biaya pemadaman udara yang sangat tinggi. Perbedaan geografis membuat angka anggaran tidak sebanding dengan daerah non-gambut.",
    
    sampleRegencies: [
      { name: "Kab. Ogan Komering Ilir (OKI)", hotspots: 1, peatlandPct: "82%", status: "Siaga 1 Darurat" },
      { name: "Kab. Ogan Ilir", hotspots: 1, peatlandPct: "60%", status: "Siaga Darurat" },
      { name: "Kab. Musi Banyuasin", hotspots: 1, peatlandPct: "45%", status: "Waspada" }
    ]
  },

  kalbar: {
    id: "kalbar",
    name: "Kalimantan Barat",
    capital: "Pontianak",
    hotspotsCount24h: 3,
    highConfidenceCount: 2,
    estimatedBurnedAreaHa: 2180.4,
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    budget: {
      amountMilyar: 46.0,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "DPA Bencana & Mitigasi Prov. Kalbar TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Penegakan Hukum & Patroli Gabungan Lahan", pct: 30, amount: 13.80 },
        { category: "Pengadaan Sarana Mesin Pompa & Selang Gambut", pct: 32, amount: 14.72 },
        { category: "Fasilitasi Pertanian Tanpa Bakar (PLTB)", pct: 24, amount: 11.04 },
        { category: "Tanggap Darurat Kualitas Udara Perkotaan", pct: 14, amount: 6.44 }
      ]
    },
    
    methodologyNote: "Sebaran luasan Kalbar yang sangat luas menghasilkan dispersi titik api yang sporadis. Anggaran penanganan mencakup kerja sama antar-pemkab.",
    
    sampleRegencies: [
      { name: "Kab. Ketapang", hotspots: 1, peatlandPct: "70%", status: "Siaga Darurat" },
      { name: "Kab. Kubu Raya", hotspots: 1, peatlandPct: "75%", status: "Siaga Darurat" },
      { name: "Kota Singkawang", hotspots: 1, peatlandPct: "30%", status: "Waspada" }
    ]
  },

  kalteng: {
    id: "kalteng",
    name: "Kalimantan Tengah",
    capital: "Palangka Raya",
    hotspotsCount24h: 3,
    highConfidenceCount: 2,
    estimatedBurnedAreaHa: 3410.8,
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    budget: {
      amountMilyar: 64.5,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Laporan Anggaran Penanggulangan Karhutla Prov. Kalteng TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Operasi Penanganan Darurat Karhutla & Sumur Bor", pct: 40, amount: 25.80 },
        { category: "Restorasi Hidrologis Gambut & Pengawasan Kanal", pct: 28, amount: 18.06 },
        { category: "Bantuan Oksigen, Masker & Fasilitas Ruang Bebas Asap", pct: 18, amount: 11.61 },
        { category: "Pemberdayaan Kelompok Tani Peduli Gambut", pct: 14, amount: 9.03 }
      ]
    },
    
    methodologyNote: "Karakteristik kubah gambut tebal di Kalteng (eks-PLG) membutuhkan pembasahan masif melalui sumur bor. Angka luasan dipengaruhi oleh kebakaran bawah permukaan (smoldering) yang sulit dideteksi satelit biasa.",
    
    sampleRegencies: [
      { name: "Kab. Pulang Pisau", hotspots: 1, peatlandPct: "85%", status: "Siaga 1 Darurat" },
      { name: "Kota Palangka Raya", hotspots: 1, peatlandPct: "65%", status: "Siaga Darurat" },
      { name: "Kab. Kotawaringin Timur", hotspots: 1, peatlandPct: "50%", status: "Waspada" }
    ]
  },

  kalsel: {
    id: "kalsel",
    name: "Kalimantan Selatan",
    capital: "Banjarbaru",
    hotspotsCount24h: 3,
    highConfidenceCount: 1,
    estimatedBurnedAreaHa: 1120.0,
    burnedAreaYear: "2025 (Estimasi Rekap Tahunan)",
    burnedAreaSource: "Rekap SiPongi / KLHK (Simulasi Terstruktur)",
    
    budget: {
      amountMilyar: 34.0,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Alokasi Perlindungan Bencana Karhutla BPBD Kalsel TA 2025 (Simulasi Publik)",
      allocationDetails: [
        { category: "Proteksi Area Bandara & Ring 1 Objek Vital", pct: 36, amount: 12.24 },
        { category: "Patroli Darat Tanggap Reaksi Cepat", pct: 30, amount: 10.20 },
        { category: "Pembangunan Pintu Air & Kanal Pembasahan", pct: 20, amount: 6.80 },
        { category: "Posko Kesehatan Keliling Dampak Asap", pct: 14, amount: 4.76 }
      ]
    },
    
    methodologyNote: "Fokus anggaran Kalsel dialokasikan melindungi akses transportasi publik (Bandara Syamsudin Noor). Data ini tidak mengukur efektivitas absolut pemadaman melainkan rekapitulasi penyerapan anggaran.",
    
    sampleRegencies: [
      { name: "Kota Banjarbaru", hotspots: 1, peatlandPct: "60%", status: "Siaga Darurat" },
      { name: "Kab. Banjar", hotspots: 1, peatlandPct: "55%", status: "Waspada" },
      { name: "Kab. Tapin", hotspots: 1, peatlandPct: "40%", status: "Terkendali" }
    ]
  }
};

window.DEMO_REGIONS = DEMO_REGIONS;
