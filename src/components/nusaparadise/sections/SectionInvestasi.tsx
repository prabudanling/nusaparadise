"use client";

import { motion } from "framer-motion";
import { TrendingUp, Hotel, UtensilsCrossed, BarChart3, DollarSign, Users, FolderOpen, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SimulatorROI from "@/components/nusaparadise/SimulatorROI";

// ============================================================
// Investment Pathway Data
// ============================================================
const JALUR_INVESTASI = [
  {
    ikon: <TrendingUp className="size-6 text-blue-600" />,
    judul: "Jalur Anchor",
    deskripsi: "Investor institusional besar — dana pensiun, sovereign wealth fund, korporasi multinasional. Nominal mulai $10M.",
    badge: "KPA-5",
    nominal: "$10M — $500M",
    targetIRR: "14 — 18%",
    warna: "from-blue-500 to-blue-700",
  },
  {
    ikon: <Hotel className="size-6 text-emerald-600" />,
    judul: "Jalur Pertumbuhan",
    deskripsi: "Investor menengah — HNWI, family office, venture capital. Fokus hospitality & infrastruktur.",
    badge: "KPA-5",
    nominal: "$1M — $10M",
    targetIRR: "12 — 16%",
    warna: "from-emerald-500 to-emerald-700",
  },
  {
    ikon: <UtensilsCrossed className="size-6 text-amber-600" />,
    judul: "Jalur Komunitas",
    deskripsi: "Investor komunitas & UMKM — crowdfunded desa wisata, F&B lokal, UMKM wisata produksi.",
    badge: "KPA-5",
    nominal: "$10K — $1M",
    targetIRR: "10 — 15%",
    warna: "from-amber-500 to-amber-700",
  },
];

// ============================================================
// Stats Data
// ============================================================
const STATS_INVESTASI = [
  { label: "Total Investasi Tertarik", value: "$2.8 T", icon: <DollarSign className="size-5 text-blue-600" />, change: "+23.7%" },
  { label: "Jumlah Investor", value: "12.847", icon: <Users className="size-5 text-emerald-600" />, change: "+1.204 bulan ini" },
  { label: "Proyek Aktif", value: "384", icon: <FolderOpen className="size-5 text-amber-600" />, change: "38 provinsi" },
];

// ============================================================
// Section 3: Kampung Modal — Investasi Syurga Dunia
// ============================================================
export default function SectionInvestasi() {
  return (
    <section id="investasi" className="relative py-16 sm:py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[400px] bg-emerald-50/40 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 sm:mb-14"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center">
              <TrendingUp className="size-4 text-blue-600" />
            </div>
            <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-widest">Kampung Modal</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3">Kampung Modal: Investasi Syurga Dunia</h2>
          <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto">
            Tiga jalur investasi strategis untuk membangun pariwisata peradaban — dari institusional hingga komunitas desa.
          </p>
        </motion.div>

        {/* 3 Investment Pathway Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10">
          {JALUR_INVESTASI.map((jalur, index) => (
            <motion.div
              key={jalur.judul}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="bg-white border-blue-100 hover:shadow-lg hover:shadow-blue-50 hover:border-blue-200 transition-all duration-300 h-full overflow-hidden">
                {/* Top gradient bar */}
                <div className={`h-1.5 bg-gradient-to-r ${jalur.warna}`} />
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${jalur.warna} flex items-center justify-center text-white shadow-lg shrink-0`}>
                      {jalur.ikon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-bold text-slate-900">{jalur.judul}</h3>
                        <Badge className="text-[9px] bg-blue-50 text-blue-600 border-blue-100">{jalur.badge}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">{jalur.deskripsi}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                    <div className="bg-slate-50 rounded-lg p-3 text-center">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Nominal</p>
                      <p className="font-mono text-xs font-bold text-slate-800">{jalur.nominal}</p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3 text-center">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Target IRR</p>
                      <p className="font-mono text-xs font-bold text-emerald-600">{jalur.targetIRR}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Investment Statistics Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12"
        >
          {STATS_INVESTASI.map((stat) => (
            <div key={stat.label} className="flex items-center gap-4 bg-white rounded-xl p-5 border border-blue-100 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
              <div className="flex-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">{stat.label}</p>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">{stat.value}</p>
                  <div className="flex items-center gap-1 text-emerald-600">
                    <ArrowUpRight className="size-3" />
                    <span className="text-[10px] font-semibold">{stat.change}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* ROI Simulator — imported component */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center">
              <BarChart3 className="size-4 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Dashboard ROI Investor</h3>
                <Badge className="text-[9px] bg-emerald-50 text-emerald-600 border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse" />
                  Live Dashboard
                </Badge>
              </div>
              <p className="text-xs text-slate-500">Simulasi pengembalian investasi real-time dengan proyeksi 10 tahun.</p>
            </div>
          </div>
          <SimulatorROI />
        </motion.div>
      </div>
    </section>
  );
}
