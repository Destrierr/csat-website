import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BuildingOfficeIcon,
  StarIcon,
  DocumentTextIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import StatCard from "../../components/card/Statcard";
import CsatScoreChart from "../../components/chart/CsatScoreChart";
import BranchRanking from "../../components/ranking/BranchRanking";
import BranchStatChart from "../../components/chart/BranchStatChart";
import RatingSummary from "../../components/ranking/SummaryRanking";
import CommentCard from "../../components/card/CommentCard";
import Dropdown from "../../components/dropdown/Dropdown";
import { getSummaryService, getStatsGlobalService } from "../../services/superadmin/dashboard/dashboardSuperadmin"; 

// Mapping label posisi dari backend ke "type" yang dipakai RatingSummary
const POSITION_TYPE_MAP = {
  "Customer Service": "cs",
  Teller: "teller",
  Satpam: "satpam",
};

function DashboardSuperadminPage() {
  const [filterCabang, setFilterCabang] = useState(null);

  const cabangOptions = [
    { label: "Cabang Palembang", value: "palembang" },
    { label: "Cabang Jakarta Pusat", value: "jakarta_pusat" },
    { label: "Cabang Surabaya Timur", value: "surabaya_timur" },
  ];

  const { data: statsGlobalData, isLoading: isLoadingStats } = useQuery({
    queryKey: ["statsGlobal"],
    queryFn: getStatsGlobalService,
  });

  const cards = statsGlobalData?.data?.cards ?? {};

  const statsCards = useMemo(
  () => [
    {
      label: "Total Cabang Aktif",
      value: cards.total_cabang_aktif ?? 0,
      color: "blue",
      icon: <BuildingOfficeIcon className="w-5 h-5" />,
    },
    {
      label: "CSAT Score Global Saat Ini",
      value: cards.csat_global ?? 0,
      color: "green",
      icon: <StarIcon className="w-5 h-5" />,
    },
    {
      label: "Total Penilaian",
      value: cards.total_penilaian ?? 0,
      color: "amber",
      icon: <DocumentTextIcon className="w-5 h-5" />,
    },
    {
      label: "Total Pegawai Aktif",
      value: cards.total_pegawai_aktif ?? 0,
      color: "red",
      icon: <UsersIcon className="w-5 h-5" />,
    },
  ],
  [cards]
);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboardSummary"],
    queryFn: getSummaryService,
  });

  const bestBranchRaw = data?.data?.bestBranch ?? [];
  const commentsRaw = data?.data?.comments ?? [];
  const summaryTypeRaw = data?.data?.summaryType ?? [];

  const topBranches = useMemo(
    () =>
      bestBranchRaw.map((b, idx) => ({
        rank: idx + 1,
        name: b.branchname,
        penilaian: b.total_penilaian,
        rating: b.avg_score,
        status: idx === 0 ? "best" : "normal",
      })),
    [bestBranchRaw]
  );

  // Statistik per posisi -> shape RatingSummary: { type, name, penilaian, rating }
  const ratingSummaryItems = useMemo(() => {
    const petugasItems = summaryTypeRaw
      .filter((s) => s.type === "PETUGAS")
      .map((s) => ({
        type: POSITION_TYPE_MAP[s.label] ?? s.label.toLowerCase(),
        name: s.label,
        penilaian: s.total_penilaian,
        rating: s.avg_score.toFixed(1).replace(".", ","),
      }));

    const premisesEntries = summaryTypeRaw.filter((s) => s.type === "PREMISES");
    // CATATAN: entri Premises di response contoh tampak duplikat (categoryid sama semua).
    // Sementara digabung jadi rata-rata tertimbang. Kalau tiap entri sebenarnya mewakili
    // fasilitas berbeda (Ruang Tunggu, Toilet, dst), perlu field pembeda dari backend
    // supaya ditampilkan terpisah, bukan digabung seperti ini.
    let premisesItem = null;
    if (premisesEntries.length > 0) {
      const totalPenilaian = premisesEntries.reduce((sum, s) => sum + s.total_penilaian, 0);
      const weightedAvg =
        premisesEntries.reduce((sum, s) => sum + s.avg_score * s.total_penilaian, 0) / totalPenilaian;
      premisesItem = {
        type: "fasilitas",
        name: "Fasilitas",
        penilaian: totalPenilaian,
        rating: weightedAvg.toFixed(1).replace(".", ","),
      };
    }

    return premisesItem ? [...petugasItems, premisesItem] : petugasItems;
  }, [summaryTypeRaw]);

  // Kritik & saran -> shape CommentCard: { id, cabang, isi, tanggal }
  const comments = useMemo(
    () =>
      commentsRaw.map((c) => ({
        id: c.sessionid,
        cabang: c.branchname,
        isi: c.comment,
        tanggal: c.createddate, // format: "23 Jul 2026 - 10:23 WIB" — cek apakah CommentCard perlu ISO date
      })),
    [commentsRaw]
  );

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Dashboard"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8">
        {/* Stat Cards */}
       <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statsCards.map((s) => (
            <StatCard key={s.label} {...s} useGradient loading={isLoadingStats} />
          ))}
        </div>

        {/* Chart + Ranking */}
        {/* CsatScoreChart sekarang mengurus sendiri period (harian/bulanan/tahunan) dan
            fetch datanya lewat getStatsDailyService/MonthlyService/YearlyService.
            Prop `branchid` sengaja belum di-passing karena filter cabang di halaman ini
            belum ditambahkan -> chart tampil global (semua cabang) untuk sekarang. */}
        <div className="mb-6 rounded-xl bg-white border border-gray-100 overflow-hidden">
          <div className="p-8">
            <div className="grid grid-cols-1 gap-5">
              <CsatScoreChart />
            </div>
          </div>
        </div>

        {isError && (
          <p className="mb-6 text-center text-sm text-(--text-danger)">
            Gagal memuat data dashboard: {error?.message || "Terjadi kesalahan."}
          </p>
        )}

        {/* Kolom Ranking cabang dan summary rating */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="rounded-xl bg-white border border-gray-100 p-6">
            <BranchRanking
              title="3 Cabang Teratas Bulan Ini"
              items={topBranches}
              variant="top"
              loading={isLoading}
            />
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-6">
            <RatingSummary items={ratingSummaryItems} loading={isLoading} />
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-6 lg:col-span-2">
            <CommentCard comments={comments} title="Kritik & Saran Terbaru" loading={isLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardSuperadminPage;