import { useMemo, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  StarIcon,
  DocumentTextIcon,
  UsersIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import StatCard from "../../components/card/Statcard";
import CsatScoreChart from "../../components/chart/CsatScoreChart";
import RatingSummary from "../../components/ranking/SummaryRanking";
import CommentCard from "../../components/card/CommentCard";
import Dropdown from "../../components/dropdown/Dropdown";
import EmployeeRanking from "../../components/ranking/EmployeeRanking";
import TodayEmployeeRating from "../../components/ranking/TodayEmployeeRating";
import { getDashboardAdminService } from "../../services/admin/monitoringAdmin";

// Format angka desimal ala Indonesia, mis. 4.5 -> "4,5", 3.79 -> "3,79"
function formatDecimalID(value, digits = 1) {
  if (value === null || value === undefined) return "-";
  return Number(value).toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

// TODO: ganti dengan base URL asset/CDN yang dipakai di project ini
const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL ?? "";
function buildPhotoUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${ASSET_BASE_URL}/${path}`;
}

// Label dari "statsPerPosisi" API dipetakan ke "type" yang dikenali RatingSummary
const POSISI_TYPE_MAP = {
  "Customer Service": "cs",
  Teller: "teller",
  Satpam: "satpam",
  Premises: "fasilitas",
};
const POSISI_NAME_MAP = {
  Premises: "Fasilitas",
};

const cabangOptions = [
  { label: "Cabang Palembang", value: "palembang" },
  { label: "Cabang Jakarta Pusat", value: "jakarta_pusat" },
  { label: "Cabang Surabaya Timur", value: "surabaya_timur" },
];

function DashboardAdminPage() {
  const [activeRange, setActiveRange] = useState(5);
  const [filterCabang, setFilterCabang] = useState(null);

  const queryParams = {
    branch: filterCabang,
    range: activeRange,
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["dashboardAdmin", queryParams],
    queryFn: () => getDashboardAdminService(queryParams),
    placeholderData: keepPreviousData,
  });

  const cards = data?.data?.cards ?? {};
  const chartRaw = data?.data?.chart ?? [];
  const commentsRaw = data?.data?.comments ?? [];
  const statsPerPosisi = data?.data?.statsPerPosisi ?? [];
  const topEmployeeRaw = data?.data?.topEmployeeThisMonth ?? [];
  // rateEmployeeToday bisa null kalau belum ada penilaian pegawai hari itu
  const rateEmployeeTodayRaw = data?.data?.rateEmployeeToday ?? [];

  // 4 kartu ringkasan atas
  const stats = [
    {
      label: "Rating Cabang Saat Ini",
      value: formatDecimalID(cards.rating_cabang, 2),
      icon: <StarIcon className="w-5 h-5" />,
      color: "green",
      onDetail: () => {},
    },
    {
      label: "Penilaian Hari Ini",
      value: cards.penilaian_hari_ini ?? 0,
      icon: <DocumentTextIcon className="w-5 h-5" />,
      color: "blue",
      onDetail: () => {},
    },
    {
      label: "Pegawai Aktif",
      value: cards.pegawai_aktif ?? 0,
      icon: <UsersIcon className="w-5 h-5" />,
      color: "red",
      onDetail: () => {},
    },
    {
      label: "Kritik & Saran",
      value: cards.kritik_saran_hari_ini ?? 0,
      icon: <ChatBubbleLeftRightIcon className="w-5 h-5" />,
      color: "amber",
      onDetail: () => {},
    },
  ];

  const now = new Date();
  const chartData = useMemo(
    () =>
      chartRaw.map((item) => ({
        label: `${(item.month_name ?? "").trim()} ${item.year}`,
        avgScore: item.avg_score,
        totalPenilaian: item.total_penilaian,
        totalResp: item.total_resp,
        isCurrent: item.year === now.getFullYear() && item.month === now.getMonth() + 1,
      })),
    [chartRaw, now]
  );

  // Pegawai terbaik bulan ini
  const topEmployeeItems = useMemo(
    () =>
      topEmployeeRaw.map((emp) => ({
        rank: emp.rank,
        name: emp.employee_name,
        position: emp.position_name,
        penilaian: emp.total_penilaian,
        rating: emp.avg_score,
      })),
    [topEmployeeRaw]
  );

  // Rating pegawai hari ini
  const todayEmployeeItems = useMemo(
    () =>
      (Array.isArray(rateEmployeeTodayRaw) ? rateEmployeeTodayRaw : []).map((emp) => ({
        id: emp.employee_id,
        name: emp.employee_name,
        position: emp.position_name,
        rating: emp.avg_score,
        photoUrl: buildPhotoUrl(emp.photoprofile),
      })),
    [rateEmployeeTodayRaw]
  );

  // Statistik per posisi hari ini
  const ratingSummaryItems = useMemo(
    () =>
      statsPerPosisi.map((item) => ({
        type: POSISI_TYPE_MAP[item.label] ?? "cs",
        name: POSISI_NAME_MAP[item.label] ?? item.label,
        penilaian: item.total_penilaian,
        rating: formatDecimalID(item.avg_score, 1),
      })),
    [statsPerPosisi]
  );

  // Kritik & saran terbaru
  const comments = useMemo(
    () =>
      commentsRaw.map((c) => ({
        id: c.sessionid,
        cabang: c.branchname,
        isi: c.comment,
        tanggal: c.createddate,
      })),
    [commentsRaw]
  );

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Dashboard"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        {/* Stat Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* Filter cabang untuk chart, kalau memang mau dipakai */}
        {/* <div className="mb-4 flex justify-end">
          <Dropdown
            options={cabangOptions}
            value={filterCabang}
            onChange={(option) => setFilterCabang(option ? option.value : null)}
            placeholder="Semua Cabang"
            width="220px"
            size="medium"
          />
        </div> */}

        {/* Chart + Ranking */}
        <div className="mb-6 rounded-xl bg-white border border-gray-100 overflow-hidden">
          <div className="p-8">
            <div className="grid grid-cols-1 gap-5">
              <CsatScoreChart activeRange={activeRange} data={chartData} />
            </div>
          </div>
        </div>

        {isError && (
          <p className="mb-6 text-center text-sm text-red-500">
            Gagal memuat data dashboard: {error?.message || "Terjadi kesalahan."}
          </p>
        )}

        {/* Kolom Pegawai terbaik, Rating pegawai hari ini, Statistik per posisi */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="rounded-xl bg-white border border-gray-100 p-6">
            <EmployeeRanking items={topEmployeeItems} />
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-6">
            <TodayEmployeeRating items={todayEmployeeItems} />
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-6">
            <RatingSummary items={ratingSummaryItems} />
          </div>

          <div className="rounded-xl bg-white border border-gray-100 p-6 lg:col-span-3">
            <CommentCard comments={comments} showBranch={false} title="Kritik & Saran Terbaru" loading={isLoading || isFetching} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardAdminPage;