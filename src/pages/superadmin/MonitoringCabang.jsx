import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  BuildingOfficeIcon,
  StarIcon,
  DocumentTextIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import StatCard from "../../components/card/Statcard";
import Pagination from "../../components/pagination/Pagination";
import { getMonitoringCabangService } from "../../services/superadmin/dashboard/dashboardSuperadmin";
import { useDebounce } from "../../data/hooks/useDebounce";
import { exportMonitoringCabangPdf } from "../../utils/exportMonitoringCabang";
import bankLogo from "../../assets/sumselbabel.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png"
import noDataIllustration from "../../assets/no-data.png";

// Tone badge berdasarkan nilai avg_score itu sendiri (skala 1-5), dipakai untuk
// kolom rating pada tabel — row di sini tidak punya field label dari backend.
const scoreTone = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "success";
  if (num >= 3.5) return "default";
  if (num >= 2.5) return "warning";
  return "error";
};

// Teks label yang mengikuti skala yang sama seperti scoreTone, untuk ditampilkan
// di samping badge (menggantikan row.label yang memang tidak ada di data ini).
const scoreLabel = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "Sangat Baik";
  if (num >= 3.5) return "Baik";
  if (num >= 2.5) return "Cukup";
  return "Kurang";
};

// walau ada kategori yang datanya kosong di response.
const SORT_ORDER = ["Tertinggi", "Terendah"];
const sortOptions = SORT_ORDER.map((label) => ({ label, value: label }));

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

// Filter periode — value disamakan dengan format yang diterima backend (contoh: "7 days")
const periodOptions = [
  { label: "7 Hari terakhir", value: "7D" },
  { label: "30 Hari terakhir", value: "30D" },
  { label: "60 Hari terakhir", value: "60D" },
  { label: "90 Hari terakhir", value: "90D" },
];

// ── Export CSV ─────────────────────────────────────────────────────────────
function exportToCSV(data) {
  const headers = ["Nama Cabang", "Status", "Rata-rata Rating", "Total Penilaian", "Terakhir Penilaian"];
  const rows = data.map((c) => [
    c.branch_name,
    c.branch_status,
    c.avg_score,
    c.total_penilaian,
    c.last_penilaian ?? "-",
  ]);
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `monitoring-cabang-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function MonitoringCabangPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [sortRating, setSortRating] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [filterPeriod, setFilterPeriod] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  // ── ringkasan rating per cabang (untuk tabel) ─────────────────────────────
  // Dipakai untuk kolom: branch_name, avg_score, total_penilaian, last_penilaian, branch_status
  const {
    data: monitoringData,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: [
      "monitoringCabang",
      { branch_name: debouncedSearch, status: filterStatus || "ACTIVE", period: filterPeriod },
    ],
    queryFn: () =>
      getMonitoringCabangService({
        branch_name: debouncedSearch,
        status: filterStatus || "ACTIVE",
        period: filterPeriod,
      }),
  });

  const branchData = monitoringData?.data?.dataBranch ?? [];

  const summaryStats = monitoringData?.data?.stats ?? {};

  const statsCards = useMemo(
    () => [
      {
        label: "Rata-rata Penilaian",
        value: summaryStats.rata_rata_penilaian ?? 0,
        color: "blue",
        icon: <StarIcon className="w-5 h-5" />,
      },
      {
        label: "Total Penilaian",
        value: summaryStats.total_penilaian ?? 0,
        color: "green",
        icon: <DocumentTextIcon className="w-5 h-5" />,
      },
      {
        label: "Rating Pegawai",
        value: summaryStats.rating_pegawai ?? 0,
        color: "amber",
        icon: <UsersIcon className="w-5 h-5" />,
      },
      {
        label: "Rating Fasilitas",
        value: summaryStats.rating_fasilitas ?? 0,
        color: "red",
        icon: <BuildingOfficeIcon className="w-5 h-5" />,
      },
    ],
    [summaryStats]
  );

  // Filter dilakukan di client karena backend tidak support filter/search
  const filtered = useMemo(() => {
    return branchData.filter((u) => {
      const matchSearch =
        !debouncedSearch ||
        u.branch_name?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchStatus = !filterStatus || u.branch_status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [branchData, debouncedSearch, filterStatus]);

  // Sort berdasarkan rata-rata rating (avg_score), dilakukan setelah filter
  const sorted = useMemo(() => {
    if (!sortRating) return filtered;
    return [...filtered].sort((a, b) => {
      const scoreA = Number(a.avg_score) || 0;
      const scoreB = Number(b.avg_score) || 0;
      return sortRating === "Tertinggi" ? scoreB - scoreA : scoreA - scoreB;
    });
  }, [filtered, sortRating]);

  // Nomor urut dihitung dari index hasil sort, bukan dari data mentah
  const filteredWithNumber = useMemo(
    () => sorted.map((item, idx) => ({ ...item, no: idx + 1 })),
    [sorted]
  );

  const totalPages = Math.max(1, Math.ceil(filteredWithNumber.length / PAGE_LIMIT));

  const paginatedData = useMemo(
    () => filteredWithNumber.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT),
    [filteredWithNumber, page]
  );

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "branch_name",
      header: "Nama Cabang",
      accessor: "branch_name",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "avg_pegawai",
      header: "Rating Pegawai",
      accessor: "avg_pegawai",
      sortable: false,
      render: (val) => (
        <div className="flex items-center gap-2">
          <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />
          {/* <span className="text-xs text-(--text-low-emphasis)">{scoreLabel(val)}</span> */}
        </div>
      ),
    },
    {
      key: "avg_premises",
      header: "Rating Fasilitas",
      accessor: "avg_premises",
      sortable: false,
      render: (val) => (
        <div className="flex items-center gap-2">
          <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />
          {/* <span className="text-xs text-(--text-low-emphasis)">{scoreLabel(val)}</span> */}
        </div>
      ),
    },
    {
      key: "avg_score",
      header: "Rata-rata Rating",
      accessor: "avg_score",
      sortable: false,
      render: (val) => (
        <div className="flex items-center gap-2">
          <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />
          {/* <span className="text-xs text-(--text-low-emphasis)">{scoreLabel(val)}</span> */}
        </div>
      ),
    },
    {
      key: "total_penilaian",
      header: "Total Penilaian",
      accessor: "total_penilaian",
      render: (val) => (
        <span className="font-semibold text-(--text-high-emphasis)">
          {val} <span className="font-normal text-(--text-low-emphasis)">penilaian</span>
        </span>
      ),
    },
  ];

  // Klik "Detail" -> pindah halaman ke MonitoringCabangDetailPage, sambil bawa filter period aktif
  const handleOpenDetail = (row) => {
    const query = filterPeriod ? `?period=${encodeURIComponent(filterPeriod)}` : "";
    navigate(`/monitoring-detailcabang/${row.branch_id}${query}`);
  };

  const rowActions = [{ key: "detail", label: "Detail", onClick: handleOpenDetail }];

  const handleExportPdf = async () => {
  await exportMonitoringCabangPdf({
    branches: filtered,
    stats: summaryStats,
    filterStatus,
    filterPeriod,
    search: debouncedSearch,
    logoUrl: bankLogo,
  });
};

const viewState = isError
    ? "error"
    : !isLoading && branchData.length === 0
    ? "no-data"
    : !isLoading && filteredWithNumber.length === 0
    ? "not-found"
    : "table";

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Monitoring Cabang"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        {/* Stat Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statsCards.map((s) => (
            <StatCard key={s.label} {...s} useGradient loading={isLoading} />
          ))}
        </div>

        {/* Card wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="px-6 py-3 font-bold text-(--text-high-emphasis)">
            Ringkasan penilaian layanan cabang
          </h4>
          {/* Toolbar: search + filter + export, satu baris, semua sejajar tengah */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-2xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari cabang..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Sort Rating */}
              <div className="shrink-0">
                <Dropdown
                  options={sortOptions}
                  value={sortRating}
                  onChange={(option) => setSortRating(option ? option.value : null)}
                  placeholder="Urutkan"
                  width="160px"
                  size="medium"
                />
              </div>

              {/* Filter Status */}
              <div className="shrink-0">
                <Dropdown
                  options={statusOptions}
                  value={filterStatus}
                  onChange={(option) => setFilterStatus(option ? option.value : null)}
                  placeholder="Status"
                  width="160px"
                  size="medium"
                />
              </div>

              {/* Filter Periode */}
              <div className="shrink-0">
                <Dropdown
                  options={periodOptions}
                  value={filterPeriod}
                  onChange={(option) => setFilterPeriod(option ? option.value : null)}
                  placeholder="Periode"
                  width="160px"
                  size="medium"
                />
              </div>
            </div>

            {/* Export button */}
            <div className="relative shrink-0">
              <Button
              variant="primary"
              size="medium"
              leftIcon={ArrowDownTrayIcon}
              onClick={() => {
                  handleExportPdf();
                  setExportOpen(false);
                }}
              >
              Export Data
            </Button>

              {exportOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-(--border) bg-(--bg) shadow-lg z-50 overflow-hidden">
                  <button
                    onClick={() => {
                      exportToCSV(filtered);
                      setExportOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors"
                  >
                    <span className="text-(--text-success) font-bold text-xs">CSV</span>
                    Export CSV
                  </button>
                  <button
                    onClick={() => {
                      window.print();
                      setExportOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors border-t border-(--border)"
                  >
                    <span className="text-(--text-error) font-bold text-xs">PDF</span>
                    Export PDF
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* State: error */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data cabang</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {/* State: belum ada data cabang sama sekali */}
          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data cabang</p>
                <p className="b4 text-(--text-low-emphasis)">Data akan muncul di sini setelah tersedia</p>
              </div>
            </div>
          )}

          {/* State: hasil pencarian/filter kosong */}
          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Cabang tidak ditemukan</p>
                <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
              </div>
            </div>
          )}

          {/* Table */}
          {(viewState === "table" || isLoading) && (
            <div className="p-4">
              <Table
                columns={columns}
                data={paginatedData}
                loading={isLoading}
                rowKey="branch_id"
                selectable={false}
                rowActions={rowActions}
                actionsHeader="Aksi"
              />
            </div>
          )}
          
          {/* Footer */}
          <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              {/* Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{paginatedData.length}</span> dari{" "} */}
              Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> cabang
            </p>

            <div className="flex items-center gap-3">
              {isFetching && !isLoading && (
                <span className="b4 text-(--text-active)">Memperbarui...</span>
              )}

              {totalPages > 1 && (
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  showFirstLast
                  className="w-auto! justify-end!"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MonitoringCabangPage;