import { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PhoneIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  BuildingOffice2Icon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import StatCard from "../../components/card/Statcard";
import DistribusiRatingChart from "../../components/chart/DistribusiRatingChart";
import EmployeeRanking from "../../components/ranking/EmployeeRanking";
import { useDebounce } from "../../data/hooks/useDebounce";
import {
  getMonitoringPenilaianService,
  getMonitoringEmployeeService,
} from "../../services/admin/monitoringAdmin";

const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL ?? "";

function buildPhotoUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${ASSET_BASE_URL}/${path}`;
}

const EMPLOYEE_CONFIG = {
  "Customer Service": { icon: PhoneIcon, tone: "info" },
  Teller: { icon: CreditCardIcon, tone: "success" },
  Satpam: { icon: ShieldCheckIcon, tone: "warning" },
};

function PosisiBadge({ posisi }) {
  const cfg = EMPLOYEE_CONFIG[posisi];
  if (!cfg) return <Badge label={posisi} tone="neutral" variant="outline" size="small" />;
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5 text-(--text-low-emphasis)" />
      <Badge label={posisi} tone={cfg.tone} variant="outline" size="small" />
    </span>
  );
}

function RatingBadge({ value }) {
  const display = value === null || value === undefined ? "-" : Number(value).toFixed(1);
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-(--color-info-300) bg-(--color-info-50) px-2.5 py-1 text-xs font-semibold text-(--color-info-600)">
      <StarIcon className="h-3.5 w-3.5" />
      {display}
    </span>
  );
}

const TABS = [
  { key: "pegawai", label: "Pegawai", icon: UserGroupIcon },
  { key: "fasilitas", label: "Fasilitas", icon: BuildingOffice2Icon },
  { key: "kritik", label: "Kritik & Saran", icon: ChatBubbleLeftRightIcon },
];

const sortOptions = [
  { label: "Tertinggi", value: "highest" },
  { label: "Terendah", value: "lowest" },
];

const kategoriOptions = [
  { label: "Semua Kategori", value: "" },
  { label: "Customer Service", value: "Customer Service" },
  { label: "Teller", value: "Teller" },
  { label: "Satpam", value: "Satpam" },
];

// const periodOptions = [
//   { label: "Bulan ini", value: "THIS_MONTH" },
//   { label: "Bulan lalu", value: "LAST_MONTH" },
//   { label: "3 Bulan terakhir", value: "LAST_3_MONTHS" },
//   { label: "Tahun ini", value: "THIS_YEAR" },
// ];

// Label distribusi rating sesuai field flat yang dikirim backend
// (sangat_baik, baik, cukup, tidak_baik, sangat_tidak_baik + versi _pct-nya)
const DISTRIBUTION_LABELS = [
  { key: "sangat_baik", label: "Sangat Baik" },
  { key: "baik", label: "Baik" },
  { key: "cukup", label: "Cukup" },
  { key: "tidak_baik", label: "Tidak Baik" },
  { key: "sangat_tidak_baik", label: "Sangat Tidak Baik" },
];

function exportToCSV(rows) {
  const headers = ["Nama Pegawai", "Kategori Penilaian", "Detail", "Jumlah Penilaian", "Rating"];
  const csvRows = rows.map((r) => [r.name, r.category, r.position, r.totalPenilaian, r.avgScore]);
  const csv = [headers, ...csvRows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `monitoring-penilaian-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function MonitoringPenilaianPage() {
  const [activeTab, setActiveTab] = useState("pegawai");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [sortBy, setSortBy] = useState("highest");
  const [filterKategori, setFilterKategori] = useState("");
  const [filterPeriod, setFilterPeriod] = useState("THIS_MONTH");
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);

  const queryParams = {
    tab: activeTab,
    search: debouncedSearch,
    sort: sortBy,
    category: filterKategori,
    period: filterPeriod,
  };

  // Query 1: ringkasan/dashboard (4 kartu, distribusi rating, pegawai terbaik).
  // Bagian ini tidak tergantung tab/pencarian/sort tabel, cuma tergantung periode.
  const { data } = useQuery({
    queryKey: ["monitoringPenilaianSummary", { period: filterPeriod }],
    queryFn: () => getMonitoringPenilaianService({ period: filterPeriod }),
    placeholderData: keepPreviousData,
  });

  const ratingCards = data?.data?.ratingCards ?? [];
  const distributionRaw = data?.data?.distribution ?? {};
  const topEmployees = data?.data?.topEmployee ?? [];

  // EmployeeRanking pakai shape { rank, name, position, penilaian, rating }
  const topEmployeeItems = useMemo(
    () =>
      topEmployees.map((emp) => ({
        rank: emp.rank,
        name: emp.employee_name,
        position: emp.position_name,
        penilaian: emp.total_penilaian,
        rating: emp.avg_score,
      })),
    [topEmployees]
  );

  // Query 2: tabel "Ringkasan Penilaian Pegawai", diambil dari getMonitoringEmployee.
  const {
    data: employeeData,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["monitoringEmployee", queryParams],
    queryFn: () => getMonitoringEmployeeService(queryParams),
    placeholderData: keepPreviousData,
  });

  const employeeSummary = employeeData?.data?.employeeSummary ?? [];
  // "kategoripenilaian" dikirim satu kali untuk seluruh list (mis. "Pegawai"),
  // dipakai sebagai nilai kolom "Kategori Penilaian" di tiap baris.
  const kategoriPenilaian = employeeData?.data?.kategoripenilaian ?? "";

  const dataPenilaian = useMemo(
    () =>
      employeeSummary.map((emp) => ({
        id: emp.employeeid,
        name: emp.employee_name,
        category: kategoriPenilaian,
        position: emp.position_name,
        totalPenilaian: emp.total_penilaian,
        avgScore: emp.avg_score,
        photoprofile: emp.photoprofile,
      })),
    [employeeSummary, kategoriPenilaian]
  );
  // NOTE: response getMonitoringEmployee belum ada info total/pagination,
  // jadi "total" sementara pakai panjang list-nya. Sesuaikan kalau backend
  // nanti mengirim field total tersendiri.
  const total = employeeData?.data?.total ?? dataPenilaian.length;

  const getRatingCard = (label) => ratingCards.find((c) => c.label === label);
  const csCard = getRatingCard("Customer Service");
  const tellerCard = getRatingCard("Teller");
  const satpamCard = getRatingCard("Satpam");
  const premisesCard = getRatingCard("Premises");

  const distributionItems = useMemo(
    () =>
      DISTRIBUTION_LABELS.map(({ key, label }) => ({
        key,
        label,
        value: distributionRaw[key] ?? 0,
        percentage: distributionRaw[`${key}_pct`] ?? 0,
      })),
    [distributionRaw]
  );

  const rowsWithNumber = useMemo(
    () => dataPenilaian.map((item, idx) => ({ ...item, no: idx + 1 })),
    [dataPenilaian]
  );

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "name",
      header: "Nama Pegawai",
      accessor: "name",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "category",
      header: "Kategori Penilaian",
      accessor: "category",
      render: (val) => <Badge label={val} tone="success" variant="outline" size="small" />,
    },
    {
      key: "position",
      header: "Posisi",
      accessor: "position",
      render: (val) => <PosisiBadge posisi={val} />,
    },
    {
      key: "totalPenilaian",
      header: "Jumlah Penilaian",
      accessor: "totalPenilaian",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "avgScore",
      header: "Rating",
      accessor: "avgScore",
      sortable: false,
      render: (val) => <RatingBadge value={val} />,
    },
  ];

  const rowActions = [
    {
      key: "detail",
      label: "Detail",
      icon: EyeIcon,
      onClick: (row) => {
        setDetailTarget(row);
        setIsModalDetailOpen(true);
      },
    },
  ];

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Monitoring Penilaian"]} />
 
      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Customer Service"
            value={csCard?.total_penilaian ?? 0}
            icon={<PhoneIcon className="w-5 h-5" />}
            color="blue"
            onDetail={() => setFilterKategori("Customer Service")}
          />
          <StatCard
            label="Teller"
            value={tellerCard?.total_penilaian ?? 0}
            icon={<CreditCardIcon className="w-5 h-5" />}
            color="green"
            onDetail={() => setFilterKategori("Teller")}
          />
          <StatCard
            label="Satpam"
            value={satpamCard?.total_penilaian ?? 0}
            icon={<ShieldCheckIcon className="w-5 h-5" />}
            color="amber"
            onDetail={() => setFilterKategori("Satpam")}
          />
          <StatCard
            label="Fasilitas"
            value={premisesCard?.total_penilaian ?? 0}
            icon={<BuildingOffice2Icon className="w-5 h-5" />}
            color="red"
            onDetail={() => setActiveTab("fasilitas")}
          />
        </div>
 
        {/* Distribusi rating + Pegawai terbaik */}
        <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-(--border) bg-(--bg) p-6 overflow-hidden">
            <h4 className="mb-4 text-(--text-high-emphasis)">Distribusi rating bulan ini</h4>
            <div className="border-t border-(--border) pt-5">
              <DistribusiRatingChart total={distributionRaw.total ?? 0} data={distributionItems} />
            </div>
          </div>
 
          <div className="rounded-2xl border border-(--border) bg-(--bg) p-6 overflow-hidden">
            <EmployeeRanking items={topEmployeeItems} />
          </div>
        </div>
 
        {/* Ringkasan Penilaian Pegawai (tabs + table) */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
            <h3 className="b1 font-bold text-(--text-high-emphasis)">Ringkasan Penilaian Pegawai</h3>
 
            <div className="flex items-center gap-1 rounded-xl border border-(--border) p-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={
                      active
                        ? "flex items-center gap-2 rounded-lg bg-(--color-primary-50) px-3 py-2 b4 font-semibold text-(--color-primary-500) border border-(--color-primary-300)"
                        : "flex items-center gap-2 rounded-lg px-3 py-2 b4 font-medium text-(--text-low-emphasis) hover:bg-(--bg-page)"
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
 
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari pegawai..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Dropdown
                options={sortOptions}
                value={sortBy}
                onChange={(option) => setSortBy(option ? option.value : null)}
                placeholder="Tertinggi"
                width="160px"
                size="medium"
              />
              <Dropdown
                options={kategoriOptions}
                value={filterKategori}
                onChange={(option) => setFilterKategori(option ? option.value : "")}
                placeholder="Semua Kategori"
                width="180px"
                size="medium"
              />
              {/* <Dropdown
                options={periodOptions}
                value={filterPeriod}
                onChange={(option) => setFilterPeriod(option ? option.value : null)}
                placeholder="Bulan ini"
                width="160px"
                size="medium"
              /> */}
            </div>
 
            <Button
              variant="primary"
              size="medium"
              leftIcon={ArrowDownTrayIcon}
              onClick={() => exportToCSV(dataPenilaian)}
            >
              Export Data
            </Button>
          </div>
 
          {/* State: error */}
          {isError && (
            <p className="b4 text-(--text-danger) px-6 py-6 text-center">
              Gagal memuat data monitoring: {error?.message || "Terjadi kesalahan."}
            </p>
          )}
 
          {/* Table */}
          {!isError && (
            <div className="p-4">
              <Table
                columns={columns}
                data={rowsWithNumber}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActions}
                actionsHeader="Aksi"
                loading={isLoading}
              />
            </div>
          )}
 
          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-3 border-t border-(--border)">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">{rowsWithNumber.length}</span> dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">{total}</span> pegawai
            </p>
            {isFetching && !isLoading && (
              <span className="b4 text-(--text-active)">Memperbarui...</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
 
export default MonitoringPenilaianPage;