/**
 * BaraVerse - DATA REGION DEMO (6 PROVINSI PRIORITAS)
 * 
 * Meliputi data indikator titik panas, indikasi luas terbakar,
 * panel "Anggaran Jadi Cerita", data tren mingguan & bulanan,
 * serta tabel sampel Belanja Tidak Terduga (BTT).
 * 
 * PENTING (Prinsip Edukasi & Transparansi):
 * Seluruh data keuangan daerah disajikan sebagai DATA SAMPEL/ILUSTRASI
 * guna pembelajaran publik, bukan sebagai klaim audit resmi pemerintah.
 */

const DEMO_REGIONS = {
  kalteng: {
    id: "kalteng",
    name: "Kalimantan Tengah",
    pCode: "P1",
    capital: "Palangka Raya",
    center: [-1.80, 113.80],
    zoom: 7,
    hotspotsCount24h: 18,
    highConfidenceCount: 6,
    estimatedBurnedAreaHa: 3410.8,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 4777,
    previewDots: [
      { top: "35%", left: "42%" },
      { top: "58%", left: "68%" },
      { top: "70%", left: "50%" }
    ],
    budget: {
      amountMilyar: 64.5,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Ringkasan APBD & BTT Kebencanaan Prov. Kalteng TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Kalimantan Tengah, TA 2025",
      story: "Alokasi mitigasi & BTT 2025 di wilayah ini setara dengan pengadaan ±43 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±43 unit mobil damkar tangki karhutla"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 4 },
      { label: "M-2", full: "Minggu 2 Agt", count: 6 },
      { label: "M-3", full: "Minggu 3 Agt", count: 9 },
      { label: "M-4", full: "Minggu 4 Agt", count: 14 },
      { label: "M-5", full: "Minggu 1 Sep", count: 21 },
      { label: "M-6", full: "Minggu 2 Sep", count: 32 },
      { label: "M-7", full: "Minggu 3 Sep", count: 38 },
      { label: "M-8", full: "Minggu 4 Sep", count: 29 },
      { label: "M-9", full: "Minggu 1 Okt", count: 24 },
      { label: "M-10", full: "Minggu 2 Okt", count: 18 },
      { label: "M-11", full: "Minggu 3 Okt", count: 14 },
      { label: "M-12", full: "Minggu 4 Okt", count: 10 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 3 },
      { label: "Feb", full: "Februari 2026", count: 5 },
      { label: "Mar", full: "Maret 2026", count: 8 },
      { label: "Apr", full: "April 2026", count: 6 },
      { label: "Mei", full: "Mei 2026", count: 11 },
      { label: "Jun", full: "Juni 2026", count: 16 },
      { label: "Jul", full: "Juli 2026", count: 42 },
      { label: "Agt", full: "Agustus 2026", count: 94 },
      { label: "Sep", full: "September 2026", count: 156 },
      { label: "Okt", full: "Oktober 2026", count: 82 },
      { label: "Nov", full: "November 2026", count: 21 },
      { label: "Des", full: "Desember 2026", count: 6 }
    ],
    sampleBtt: [
      { regency: "Katingan", btt2021: "Rp 14,20 M", btt2022: "Rp 18,50 M", btt2023: "Rp 26,40 M", btt2024: "Rp 21,80 M", source: "BPKAD Katingan" },
      { regency: "Pulang Pisau", btt2021: "Rp 12,80 M", btt2022: "Rp 15,30 M", btt2023: "Rp 22,10 M", btt2024: "Rp 19,50 M", source: "BPKAD Pulang Pisau" },
      { regency: "Kotawaringin Timur", btt2021: "Rp 16,50 M", btt2022: "Rp 20,40 M", btt2023: "Rp 31,20 M", btt2024: "Rp 27,60 M", source: "BPKAD Kotim" },
      { regency: "Kapuas", btt2021: "Rp 15,10 M", btt2022: "Rp 17,90 M", btt2023: "Rp 25,00 M", btt2024: "Rp 23,40 M", source: "BPKAD Kapuas" },
      { regency: "Kota Palangka Raya", btt2021: "Rp 11,00 M", btt2022: "Rp 14,20 M", btt2023: "Rp 19,80 M", btt2024: "Rp 16,50 M", source: "BPKAD Palangka Raya" }
    ],
    methodologyNote: "Karakteristik kubah gambut tebal di Kalteng (eks-PLG) membutuhkan pembasahan masif melalui sumur bor. Angka luasan dipengaruhi oleh kebakaran bawah permukaan (smoldering) yang sulit dideteksi satelit biasa."
  },

  kalbar: {
    id: "kalbar",
    name: "Kalimantan Barat",
    pCode: "P2",
    capital: "Pontianak",
    center: [-0.20, 110.50],
    zoom: 7,
    hotspotsCount24h: 14,
    highConfidenceCount: 5,
    estimatedBurnedAreaHa: 2180.4,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 3054,
    previewDots: [
      { top: "40%", left: "35%" },
      { top: "60%", left: "55%" }
    ],
    budget: {
      amountMilyar: 46.0,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "DPA Bencana & Mitigasi Prov. Kalbar TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Kalimantan Barat, TA 2025",
      story: "Alokasi penanganan 2025 di wilayah ini setara dengan pengadaan ±30 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±30 unit mobil pemadam tangki"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 3 },
      { label: "M-2", full: "Minggu 2 Agt", count: 5 },
      { label: "M-3", full: "Minggu 3 Agt", count: 8 },
      { label: "M-4", full: "Minggu 4 Agt", count: 12 },
      { label: "M-5", full: "Minggu 1 Sep", count: 19 },
      { label: "M-6", full: "Minggu 2 Sep", count: 27 },
      { label: "M-7", full: "Minggu 3 Sep", count: 31 },
      { label: "M-8", full: "Minggu 4 Sep", count: 24 },
      { label: "M-9", full: "Minggu 1 Okt", count: 18 },
      { label: "M-10", full: "Minggu 2 Okt", count: 14 },
      { label: "M-11", full: "Minggu 3 Okt", count: 11 },
      { label: "M-12", full: "Minggu 4 Okt", count: 8 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 2 },
      { label: "Feb", full: "Februari 2026", count: 4 },
      { label: "Mar", full: "Maret 2026", count: 6 },
      { label: "Apr", full: "April 2026", count: 5 },
      { label: "Mei", full: "Mei 2026", count: 8 },
      { label: "Jun", full: "Juni 2026", count: 13 },
      { label: "Jul", full: "Juli 2026", count: 32 },
      { label: "Agt", full: "Agustus 2026", count: 74 },
      { label: "Sep", full: "September 2026", count: 128 },
      { label: "Okt", full: "Oktober 2026", count: 64 },
      { label: "Nov", full: "November 2026", count: 16 },
      { label: "Des", full: "Desember 2026", count: 4 }
    ],
    sampleBtt: [
      { regency: "Kab. Ketapang", btt2021: "Rp 13,50 M", btt2022: "Rp 16,80 M", btt2023: "Rp 24,10 M", btt2024: "Rp 20,20 M", source: "BPKAD Ketapang" },
      { regency: "Kab. Kubu Raya", btt2021: "Rp 11,20 M", btt2022: "Rp 13,90 M", btt2023: "Rp 19,50 M", btt2024: "Rp 17,10 M", source: "BPKAD Kubu Raya" },
      { regency: "Kab. Sanggau", btt2021: "Rp 9,80 M", btt2022: "Rp 12,10 M", btt2023: "Rp 16,80 M", btt2024: "Rp 14,50 M", source: "BPKAD Sanggau" },
      { regency: "Kab. Sambas", btt2021: "Rp 8,40 M", btt2022: "Rp 10,50 M", btt2023: "Rp 14,20 M", btt2024: "Rp 12,60 M", source: "BPKAD Sambas" },
      { regency: "Kota Singkawang", btt2021: "Rp 6,50 M", btt2022: "Rp 8,20 M", btt2023: "Rp 11,00 M", btt2024: "Rp 9,80 M", source: "BPKAD Singkawang" }
    ],
    methodologyNote: "Sebaran luasan Kalbar yang sangat luas menghasilkan dispersi titik api yang sporadis. Anggaran penanganan mencakup pos bantuan kerja sama antar-pemkab dan patroli perbatasan."
  },

  kalsel: {
    id: "kalsel",
    name: "Kalimantan Selatan",
    pCode: "P3",
    capital: "Banjarbaru",
    center: [-3.10, 115.20],
    zoom: 8,
    hotspotsCount24h: 9,
    highConfidenceCount: 3,
    estimatedBurnedAreaHa: 1120.0,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 1568,
    previewDots: [
      { top: "50%", left: "45%" },
      { top: "65%", left: "60%" }
    ],
    budget: {
      amountMilyar: 34.0,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Alokasi Perlindungan Bencana Karhutla BPBD Kalsel TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Kalimantan Selatan, TA 2025",
      story: "Alokasi mitigasi 2025 di wilayah ini setara dengan pengadaan ±22 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±22 unit mobil pemadam tangki"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 2 },
      { label: "M-2", full: "Minggu 2 Agt", count: 3 },
      { label: "M-3", full: "Minggu 3 Agt", count: 5 },
      { label: "M-4", full: "Minggu 4 Agt", count: 8 },
      { label: "M-5", full: "Minggu 1 Sep", count: 14 },
      { label: "M-6", full: "Minggu 2 Sep", count: 19 },
      { label: "M-7", full: "Minggu 3 Sep", count: 23 },
      { label: "M-8", full: "Minggu 4 Sep", count: 17 },
      { label: "M-9", full: "Minggu 1 Okt", count: 12 },
      { label: "M-10", full: "Minggu 2 Okt", count: 9 },
      { label: "M-11", full: "Minggu 3 Okt", count: 7 },
      { label: "M-12", full: "Minggu 4 Okt", count: 5 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 1 },
      { label: "Feb", full: "Februari 2026", count: 2 },
      { label: "Mar", full: "Maret 2026", count: 3 },
      { label: "Apr", full: "April 2026", count: 4 },
      { label: "Mei", full: "Mei 2026", count: 5 },
      { label: "Jun", full: "Juni 2026", count: 8 },
      { label: "Jul", full: "Juli 2026", count: 22 },
      { label: "Agt", full: "Agustus 2026", count: 48 },
      { label: "Sep", full: "September 2026", count: 82 },
      { label: "Okt", full: "Oktober 2026", count: 41 },
      { label: "Nov", full: "November 2026", count: 11 },
      { label: "Des", full: "Desember 2026", count: 3 }
    ],
    sampleBtt: [
      { regency: "Kota Banjarbaru", btt2021: "Rp 7,80 M", btt2022: "Rp 9,50 M", btt2023: "Rp 14,20 M", btt2024: "Rp 12,10 M", source: "BPKAD Banjarbaru" },
      { regency: "Kab. Banjar", btt2021: "Rp 8,50 M", btt2022: "Rp 10,80 M", btt2023: "Rp 15,60 M", btt2024: "Rp 13,40 M", source: "BPKAD Banjar" },
      { regency: "Kab. Tanah Laut", btt2021: "Rp 7,20 M", btt2022: "Rp 9,10 M", btt2023: "Rp 13,50 M", btt2024: "Rp 11,80 M", source: "BPKAD Tanah Laut" },
      { regency: "Kab. Barito Kuala", btt2021: "Rp 6,90 M", btt2022: "Rp 8,40 M", btt2023: "Rp 12,00 M", btt2024: "Rp 10,50 M", source: "BPKAD Batola" },
      { regency: "Kab. Tapin", btt2021: "Rp 5,80 M", btt2022: "Rp 7,20 M", btt2023: "Rp 10,10 M", btt2024: "Rp 8,90 M", source: "BPKAD Tapin" }
    ],
    methodologyNote: "Fokus perlindungan anggaran Kalsel dialokasikan pada Ring-1 fasilitas publik (Bandara Syamsudin Noor dan transmisi listrik). Kondisi semak belukar kering membutuhkan mobilitas pemadaman darat yang cepat."
  },

  riau: {
    id: "riau",
    name: "Riau",
    pCode: "P4",
    capital: "Pekanbaru",
    center: [0.55, 101.45],
    zoom: 8,
    hotspotsCount24h: 12,
    highConfidenceCount: 4,
    estimatedBurnedAreaHa: 1420.5,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 1989,
    previewDots: [
      { top: "30%", left: "45%" },
      { top: "50%", left: "60%" },
      { top: "65%", left: "40%" }
    ],
    budget: {
      amountMilyar: 42.8,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Ringkasan APBD Penanganan Bencana / BTT Prov. Riau TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Riau, TA 2025",
      story: "Alokasi mitigasi & BTT 2025 di wilayah ini setara dengan pengadaan ±28 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±28 unit mobil pemadam tangki"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 3 },
      { label: "M-2", full: "Minggu 2 Agt", count: 4 },
      { label: "M-3", full: "Minggu 3 Agt", count: 7 },
      { label: "M-4", full: "Minggu 4 Agt", count: 11 },
      { label: "M-5", full: "Minggu 1 Sep", count: 16 },
      { label: "M-6", full: "Minggu 2 Sep", count: 24 },
      { label: "M-7", full: "Minggu 3 Sep", count: 28 },
      { label: "M-8", full: "Minggu 4 Sep", count: 21 },
      { label: "M-9", full: "Minggu 1 Okt", count: 16 },
      { label: "M-10", full: "Minggu 2 Okt", count: 12 },
      { label: "M-11", full: "Minggu 3 Okt", count: 9 },
      { label: "M-12", full: "Minggu 4 Okt", count: 6 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 4 },
      { label: "Feb", full: "Februari 2026", count: 7 },
      { label: "Mar", full: "Maret 2026", count: 12 },
      { label: "Apr", full: "April 2026", count: 6 },
      { label: "Mei", full: "Mei 2026", count: 8 },
      { label: "Jun", full: "Juni 2026", count: 15 },
      { label: "Jul", full: "Juli 2026", count: 28 },
      { label: "Agt", full: "Agustus 2026", count: 62 },
      { label: "Sep", full: "September 2026", count: 98 },
      { label: "Okt", full: "Oktober 2026", count: 48 },
      { label: "Nov", full: "November 2026", count: 14 },
      { label: "Des", full: "Desember 2026", count: 5 }
    ],
    sampleBtt: [
      { regency: "Kota Dumai", btt2021: "Rp 11,50 M", btt2022: "Rp 14,20 M", btt2023: "Rp 21,50 M", btt2024: "Rp 18,30 M", source: "BPKAD Dumai" },
      { regency: "Kab. Bengkalis", btt2021: "Rp 13,20 M", btt2022: "Rp 16,50 M", btt2023: "Rp 24,80 M", btt2024: "Rp 21,00 M", source: "BPKAD Bengkalis" },
      { regency: "Kab. Pelalawan", btt2021: "Rp 12,40 M", btt2022: "Rp 15,10 M", btt2023: "Rp 22,60 M", btt2024: "Rp 19,40 M", source: "BPKAD Pelalawan" },
      { regency: "Kab. Rokan Hilir", btt2021: "Rp 10,80 M", btt2022: "Rp 13,40 M", btt2023: "Rp 19,80 M", btt2024: "Rp 17,20 M", source: "BPKAD Rohil" },
      { regency: "Kab. Siak", btt2021: "Rp 9,60 M", btt2022: "Rp 11,80 M", btt2023: "Rp 17,50 M", btt2024: "Rp 15,10 M", source: "BPKAD Siak" }
    ],
    methodologyNote: "Riau memiliki siklus kemarau ganda (Februari-Maret dan Juni-September). Tingginya persentase tutupan gambut pesisir memerlukan water bombing ekstensif dari armada helikopter."
  },

  jambi: {
    id: "jambi",
    name: "Jambi",
    pCode: "P5",
    capital: "Kota Jambi",
    center: [-1.61, 103.60],
    zoom: 8,
    hotspotsCount24h: 8,
    highConfidenceCount: 2,
    estimatedBurnedAreaHa: 980.2,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 1373,
    previewDots: [
      { top: "45%", left: "55%" },
      { top: "60%", left: "40%" }
    ],
    budget: {
      amountMilyar: 28.5,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Ringkasan DPA BPBD Prov. Jambi TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Jambi, TA 2025",
      story: "Alokasi mitigasi 2025 di wilayah ini setara dengan pengadaan ±19 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±19 unit mobil pemadam tangki"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 2 },
      { label: "M-2", full: "Minggu 2 Agt", count: 3 },
      { label: "M-3", full: "Minggu 3 Agt", count: 5 },
      { label: "M-4", full: "Minggu 4 Agt", count: 7 },
      { label: "M-5", full: "Minggu 1 Sep", count: 11 },
      { label: "M-6", full: "Minggu 2 Sep", count: 16 },
      { label: "M-7", full: "Minggu 3 Sep", count: 20 },
      { label: "M-8", full: "Minggu 4 Sep", count: 15 },
      { label: "M-9", full: "Minggu 1 Okt", count: 11 },
      { label: "M-10", full: "Minggu 2 Okt", count: 8 },
      { label: "M-11", full: "Minggu 3 Okt", count: 6 },
      { label: "M-12", full: "Minggu 4 Okt", count: 4 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 1 },
      { label: "Feb", full: "Februari 2026", count: 2 },
      { label: "Mar", full: "Maret 2026", count: 4 },
      { label: "Apr", full: "April 2026", count: 3 },
      { label: "Mei", full: "Mei 2026", count: 5 },
      { label: "Jun", full: "Juni 2026", count: 9 },
      { label: "Jul", full: "Juli 2026", count: 20 },
      { label: "Agt", full: "Agustus 2026", count: 42 },
      { label: "Sep", full: "September 2026", count: 72 },
      { label: "Okt", full: "Oktober 2026", count: 36 },
      { label: "Nov", full: "November 2026", count: 9 },
      { label: "Des", full: "Desember 2026", count: 2 }
    ],
    sampleBtt: [
      { regency: "Kab. Muaro Jambi", btt2021: "Rp 8,20 M", btt2022: "Rp 10,40 M", btt2023: "Rp 15,20 M", btt2024: "Rp 13,10 M", source: "BPKAD Muaro Jambi" },
      { regency: "Kab. Tanjung Jabung Timur", btt2021: "Rp 7,50 M", btt2022: "Rp 9,20 M", btt2023: "Rp 13,80 M", btt2024: "Rp 11,90 M", source: "BPKAD Tanjabtim" },
      { regency: "Kab. Tanjung Jabung Barat", btt2021: "Rp 7,10 M", btt2022: "Rp 8,80 M", btt2023: "Rp 12,90 M", btt2024: "Rp 11,20 M", source: "BPKAD Tanjabbar" },
      { regency: "Kab. Sarolangun", btt2021: "Rp 5,40 M", btt2022: "Rp 6,90 M", btt2023: "Rp 9,80 M", btt2024: "Rp 8,50 M", source: "BPKAD Sarolangun" },
      { regency: "Kota Jambi", btt2021: "Rp 6,00 M", btt2022: "Rp 7,60 M", btt2023: "Rp 10,50 M", btt2024: "Rp 9,10 M", source: "BPKAD Kota Jambi" }
    ],
    methodologyNote: "Data anggaran mencakup pos penanggulangan daerah dan dukungan logistik BNPB. Perlindungan area restorasi gambut Tanjung Jabung difokuskan pada pembasahan kembali kanal."
  },

  sumsel: {
    id: "sumsel",
    name: "Sumatera Selatan",
    pCode: "P6",
    capital: "Palembang",
    center: [-3.10, 104.50],
    zoom: 8,
    hotspotsCount24h: 15,
    highConfidenceCount: 5,
    estimatedBurnedAreaHa: 2650.0,
    burnedAreaYear: "2025",
    burnedAreaDate: "per 21 Okt 2026",
    burnedAreaSource: "SiPongi / BNPB",
    soccerFieldsEquiv: 3711,
    previewDots: [
      { top: "40%", left: "50%" },
      { top: "60%", left: "65%" },
      { top: "75%", left: "55%" }
    ],
    budget: {
      amountMilyar: 58.2,
      fiscalYear: 2025,
      unit: "Miliar Rupiah (IDR)",
      sourceDocument: "Alokasi Mitigasi Karhutla & BTT Prov. Sumsel TA 2025 (Data Sampel)",
      sourceInstansi: "BPKAD & BPBD Prov. Sumatera Selatan, TA 2025",
      story: "Alokasi mitigasi & BTT 2025 di wilayah ini setara dengan pengadaan ±38 unit mobil pemadam tangki karhutla.",
      dailyEquivLabel: "pengadaan ±38 unit mobil pemadam tangki"
    },
    trendWeekly: [
      { label: "M-1", full: "Minggu 1 Agt", count: 3 },
      { label: "M-2", full: "Minggu 2 Agt", count: 5 },
      { label: "M-3", full: "Minggu 3 Agt", count: 8 },
      { label: "M-4", full: "Minggu 4 Agt", count: 13 },
      { label: "M-5", full: "Minggu 1 Sep", count: 20 },
      { label: "M-6", full: "Minggu 2 Sep", count: 29 },
      { label: "M-7", full: "Minggu 3 Sep", count: 35 },
      { label: "M-8", full: "Minggu 4 Sep", count: 27 },
      { label: "M-9", full: "Minggu 1 Okt", count: 20 },
      { label: "M-10", full: "Minggu 2 Okt", count: 15 },
      { label: "M-11", full: "Minggu 3 Okt", count: 11 },
      { label: "M-12", full: "Minggu 4 Okt", count: 7 }
    ],
    trendMonthly: [
      { label: "Jan", full: "Januari 2026", count: 2 },
      { label: "Feb", full: "Februari 2026", count: 4 },
      { label: "Mar", full: "Maret 2026", count: 5 },
      { label: "Apr", full: "April 2026", count: 5 },
      { label: "Mei", full: "Mei 2026", count: 9 },
      { label: "Jun", full: "Juni 2026", count: 14 },
      { label: "Jul", full: "Juli 2026", count: 36 },
      { label: "Agt", full: "Agustus 2026", count: 82 },
      { label: "Sep", full: "September 2026", count: 138 },
      { label: "Okt", full: "Oktober 2026", count: 70 },
      { label: "Nov", full: "November 2026", count: 18 },
      { label: "Des", full: "Desember 2026", count: 4 }
    ],
    sampleBtt: [
      { regency: "Kab. Ogan Komering Ilir (OKI)", btt2021: "Rp 15,20 M", btt2022: "Rp 19,40 M", btt2023: "Rp 29,80 M", btt2024: "Rp 25,60 M", source: "BPKAD OKI" },
      { regency: "Kab. Ogan Ilir", btt2021: "Rp 11,40 M", btt2022: "Rp 14,10 M", btt2023: "Rp 20,50 M", btt2024: "Rp 17,80 M", source: "BPKAD Ogan Ilir" },
      { regency: "Kab. Musi Banyuasin", btt2021: "Rp 14,80 M", btt2022: "Rp 18,20 M", btt2023: "Rp 27,40 M", btt2024: "Rp 23,90 M", source: "BPKAD Muba" },
      { regency: "Kab. Banyuasin", btt2021: "Rp 12,10 M", btt2022: "Rp 15,00 M", btt2023: "Rp 22,00 M", btt2024: "Rp 19,20 M", source: "BPKAD Banyuasin" },
      { regency: "Kota Palembang", btt2021: "Rp 10,50 M", btt2022: "Rp 13,20 M", btt2023: "Rp 18,60 M", btt2024: "Rp 15,80 M", source: "BPKAD Palembang" }
    ],
    methodologyNote: "Wilayah gambut dalam di Ogan Komering Ilir dan Musi Banyuasin membutuhkan biaya pemadaman udara yang sangat tinggi. Perbedaan topografi membuat perbandingan efisiensi antar-wilayah tidak dapat disamaratakan."
  }
};

// Pastikan data dapat diakses baik di browser maupun di Node environment
if (typeof window !== "undefined") {
  window.DEMO_REGIONS = DEMO_REGIONS;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { DEMO_REGIONS };
}
