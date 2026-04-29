// ============================================================
// NusaParadise.id — Sitemap & Menu Configuration
// 7 Menu Utama dengan Sub-Items Lengkap
// ============================================================

import {
  Shield,
  Users,
  Building2,
  Handshake,
  Plane,
  Waves,
  Mountain,
  Clock,
  GraduationCap,
  TrendingUp,
  Hotel,
  UtensilsCrossed,
  BarChart3,
  Wallet,
  ShoppingCart,
  UserPlus,
  Award,
  FileCheck,
  Star,
  FileText,
  Leaf,
  Newspaper,
  Headphones,
  Briefcase,
  type LucideIcon,
} from "lucide-react";

/** Sub-item dalam menu */
export interface SubMenuItem {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}

/** Konfigurasi satu menu utama */
export interface MenuUtama {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  accentColor: string;
  subItems: SubMenuItem[];
}

// ============================================================
// DATA 7 MENU UTAMA
// ============================================================

export const MENU_UTAMA: MenuUtama[] = [
  // ----------------------------------------------------------
  // 1. PATRON & KEPEMIMPINAN PERADABAN
  // ----------------------------------------------------------
  {
    id: "patron",
    label: "Patron & Kepemimpinan",
    description: "Kekuatan politik dan backing kenegaraan absolut — fondasi kokoh ekosistem pariwisata peradaban",
    icon: Shield,
    accentColor: "blue",
    subItems: [
      {
        id: "presiden",
        label: "Presiden Republik Indonesia",
        description: "Foto Presiden Prabowo sebagai Patron Utama Nasional — pemimpin tertinggi ekosistem NusaParadise",
        icon: Shield,
        badge: "Patron Utama",
      },
      {
        id: "bakornas",
        label: "Arsitek Kedaulatan & BAKORNAS KKMNMP",
        description: "Menampilkan Pengurus Badan Koordinasi Nasional — otak strategis di balik gerakan peradaban wisata",
        icon: Users,
        badge: "BAKORNAS",
      },
      {
        id: "kementrian",
        label: "Jaringan Kementerian & Dinas Pariwisata",
        description: "Pusat, Provinsi, Kab/Kota — sinergi tiga tingkat pemerintahan untuk kemakmuran desa wisata",
        icon: Building2,
      },
      {
        id: "asita",
        label: "Aliansi Strategis ASITA Nusantara",
        description: "Association of The Indonesian Tours and Travel Agencies — mitra operasional dan distribusi global",
        icon: Handshake,
      },
    ],
  },

  // ----------------------------------------------------------
  // 2. EKSPLORASI WISATA SYURGA
  // ----------------------------------------------------------
  {
    id: "wisata",
    label: "Eksplorasi Wisata Syurga",
    description: "Empat dimensi surga dunia Indonesia — destinasi yang dikategorikan secara elegan dan komprehensif",
    icon: Plane,
    accentColor: "cyan",
    subItems: [
      {
        id: "syurga-biru",
        label: "Syurga Biru Nusantara",
        description: "Pantai eksotis, laut kristal, pulau terluar — dari Raja Ampat hingga Pulau Weh, surga bahari tanpa batas",
        icon: Waves,
        badge: "Best Seller",
      },
      {
        id: "syurga-ketinggian",
        label: "Syurga Ketinggian & Tirta",
        description: "Gunung megah, bukit hijau, danau biru, sungai jernih — dari Bromo hingga Danau Toba",
        icon: Mountain,
      },
      {
        id: "syurga-waktu",
        label: "Syurga Waktu & Leluhur",
        description: "Candi kuno, situs purba, sejarah awal manusia — Borobudur, Prambanan, Liang Bua, Sangiran",
        icon: Clock,
        badge: "UNESCO",
      },
      {
        id: "syurga-edukasi",
        label: "Syurga Edukasi & Galeri",
        description: "Museum nasional, pusat budaya, galeri seni kontemporer — Nusantara dalam satu ruang edukasi",
        icon: GraduationCap,
      },
    ],
  },

  // ----------------------------------------------------------
  // 3. KAMPUNG MODAL: INVESTASI SYURGA DUNIA
  // ----------------------------------------------------------
  {
    id: "investasi",
    label: "Kampung Modal",
    description: "Integrasi langsung KPA-5 — turis yang terinspirasi bisa langsung berinvestasi di destinasi",
    icon: TrendingUp,
    accentColor: "emerald",
    subItems: [
      {
        id: "invest-infra",
        label: "Investasi Infrastruktur & Eco-Tourism",
        description: "Pembangunan jembatan, pelabuhan, eco-lodge, dan infrastruktur hijau di destinasi prioritas",
        icon: TrendingUp,
        badge: "KPA-5",
      },
      {
        id: "invest-hospitality",
        label: "Pendanaan Hospitality Berdaulat",
        description: "Hotel bintang 5, resort premium, homestay desa — seluruh rantai hospitality Indonesia",
        icon: Hotel,
      },
      {
        id: "invest-fnb",
        label: "Investasi F&B Khas Nusantara",
        description: "Restoran fine dining lokal, kafe desa, culinary tourism — cita rasa nusantara ke dunia",
        icon: UtensilsCrossed,
      },
      {
        id: "dashboard-roi",
        label: "Dashboard ROI Investor (KPA-5)",
        description: "Real-time IRR tracking, proyeksi arus kas, laporan SHU, dan analitik portofolio investasi",
        icon: BarChart3,
        badge: "Live Dashboard",
      },
    ],
  },

  // ----------------------------------------------------------
  // 4. EKOSISTEM PARIWISATA NUSANTARA
  // ----------------------------------------------------------
  {
    id: "ekosistem-pariwisata",
    label: "Ekosistem Pariwisata",
    description: "Mesin pencari anggota KKMNMP — pintu masuk ekosistem pariwisata peradaban dengan dompet digital",
    icon: Users,
    accentColor: "amber",
    subItems: [
      {
        id: "gabung-anggota",
        label: "Gabung Anggota Ekosistem",
        description: "Pintu masuk pendaftaran 5 Unit — Produksi, Jasa, Distribusi, Modal, dan Digital",
        icon: UserPlus,
        badge: "Daftar Sekarang",
      },
      {
        id: "dompet-digital",
        label: "Dompet Digital JP3 Pay",
        description: "Top-up saldo untuk wisata, pembayaran QRIS, transfer antar desa — satu dompet untuk seluruh ekosistem",
        icon: Wallet,
        badge: "QRIS Ready",
      },
      {
        id: "marketplace-b2b",
        label: "Marketplace Rantai Pasok B2B",
        description: "Menghubungkan hotel dengan petani, supplier desa — rantai pasok berdaulat tanpa tengkulak",
        icon: ShoppingCart,
      },
    ],
  },

  // ----------------------------------------------------------
  // 5. STANDAR & SERTIFIKASI GLOBAL
  // ----------------------------------------------------------
  {
    id: "sertifikasi",
    label: "Standar & Sertifikasi",
    description: "Menyakinkan turis internasional: destinasi aman, legal, bersertifikat, dan berstandar global",
    icon: Award,
    accentColor: "violet",
    subItems: [
      {
        id: "chse-halal",
        label: "Sertifikasi CHSE & Halal Tourism",
        description: "Cleanliness, Health, Safety, Environment + Sertifikasi Halal — standar ganda untuk kepercayaan global",
        icon: Award,
        badge: "Global Standard",
      },
      {
        id: "perijinan",
        label: "Perizinan Terpadu Ekosistem",
        description: "Satu pintu perizinan untuk seluruh rantai pariwisata — dari desa hingga kementerian",
        icon: FileCheck,
      },
      {
        id: "bintang-5",
        label: "Standar Layanan Bintang 5 Desa",
        description: "Framework quality control berbasis bintang 5 — elevasi layanan desa wisata ke standar internasional",
        icon: Star,
      },
    ],
  },

  // ----------------------------------------------------------
  // 6. INDEKS & MEDIA PERADABAN
  // ----------------------------------------------------------
  {
    id: "media",
    label: "Indeks & Media",
    description: "Transparansi dan kebesaran platform — laporan kinerja tahunan, ESG, dan pusat media ekosistem",
    icon: Newspaper,
    accentColor: "rose",
    subItems: [
      {
        id: "laporan-tahunan",
        label: "Laporan Indeks Kinerja Tahunan",
        description: "Dashboard KPI tahunan — jumlah wisatawan, SHU desa, pertumbuhan investasi, dan dampak ekonomi",
        icon: BarChart3,
        badge: "Transparan",
      },
      {
        id: "esg-karbon",
        label: "Laporan ESG & Jejak Karbon Wisata",
        description: "Environmental, Social, Governance — komitmen pariwisata berkelanjutan dan net-zero carbon",
        icon: Leaf,
        badge: "Net Zero",
      },
      {
        id: "pusat-media",
        label: "Pusat Intelijen Media",
        description: "Berita terkini, press release, galeri video, dokumentasi — satu hub media untuk seluruh ekosistem",
        icon: Newspaper,
      },
    ],
  },

  // ----------------------------------------------------------
  // 7. MARKAS KOMANDO (KONTAK)
  // ----------------------------------------------------------
  {
    id: "kontak",
    label: "Markas Komando",
    description: "Kesiapan layanan 24/7 — markas komando yang siap melayani setiap wisatawan di seluruh Nusantara",
    icon: Headphones,
    accentColor: "slate",
    subItems: [
      {
        id: "bantuan-247",
        label: "Pusat Bantuan Wisatawan 24/7",
        description: "Call center multi-bahasa, AI chatbot, emergency hotline — dukungan tanpa henti untuk setiap wisatawan",
        icon: Headphones,
        badge: "24/7",
      },
      {
        id: "kemitraan",
        label: "Kemitraan & Kolaborasi Bisnis",
        description: "Partnership opportunity, joint venture, sponsorship — mari bangun pariwisata peradaban bersama",
        icon: Briefcase,
      },
    ],
  },
];

/** Helper: ambil menu berdasarkan ID */
export function getMenuById(id: string): MenuUtama | undefined {
  return MENU_UTAMA.find((m) => m.id === id);
}

/** Helper: ambil semua sub-items dalam flat list */
export function getAllSubItems(): (SubMenuItem & { parentId: string; parentLabel: string })[] {
  return MENU_UTAMA.flatMap((menu) =>
    menu.subItems.map((sub) => ({
      ...sub,
      parentId: menu.id,
      parentLabel: menu.label,
    }))
  );
}
