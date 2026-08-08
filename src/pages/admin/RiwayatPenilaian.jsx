import { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  PhoneIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  UsersIcon,
  BuildingLibraryIcon,
  SparklesIcon,
  MapPinIcon,
  BanknotesIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import Alert from "../../components/alert/Alert";
import Input from "../../components/input/Input";
import toiletIcon from "../../assets/icons/nasabah/toilet.svg";
import atmIcon from "../../assets/icons/nasabah/atmcard.svg";
import bankingHallIcon from "../../assets/icons/nasabah/bank.svg";
import waitingRoomIcon from "../../assets/icons/nasabah/sofa.svg";
import moneyIcon from "../../assets/icons/nasabah/money.svg";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Badge from "../../components/badge/Badge";
import Dropdown from "../../components/dropdown/Dropdown";
import Pagination from "../../components/pagination/Pagination";
import ModalDetailPenilaian from "../../components/modal/admin/ModalDetailPenilaian";
import {
  getRiwayatPenilaianService,
  getDetailRiwayatPenilaianService,
} from "../../services/admin/riwayatPenilaian";
import { getPosisiService } from "../../services/superadmin/posisi/crudPosisi";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";

// Icon & warna pill kolom "Posisi", dikunci berdasarkan positionname dari backend
const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  Teller: { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  Satpam: { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

// Icon & warna pill kolom "Fasilitas", dikunci berdasarkan category_name dari backend
const FACILITY_META = {
  "Antrean": { icon: waitingRoomIcon, color: "text-orange-600", bg: "bg-orange-50" },
  "ATM Gallery": { icon: atmIcon, color: "text-violet-600", bg: "bg-violet-50" },
  "Toilet": { icon: toiletIcon, color: "text-indigo-600", bg: "bg-indigo-50" },
  "Ruang Tunggu": { icon: waitingRoomIcon, color: "text-orange-600", bg: "bg-orange-50" },
  "Kondisi Bangunan": { icon: bankingHallIcon, color: "text-sky-600", bg: "bg-sky-50" },
  "Sistem Layanan Bank": { icon: moneyIcon, color: "text-green-600", bg: "bg-green-50" },
};
const DEFAULT_FACILITY_META = { icon: bankingHallIcon, color: "text-(--text-medium-emphasis)", bg: "bg-gray-50" };

// Tone badge berdasarkan nilai avg_score (skala 1-5)
const scoreTone = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "success";
  if (num >= 3.5) return "default";
  if (num >= 2.5) return "warning";
  return "error";
};

// Petakan response getDetailRiwayatPenilaianService ke bentuk yang dipakai ModalDetailPenilaian.
// photoprofile dikirim apa adanya (path relatif) — di-resolve jadi URL di dalam
// EmployeeItem (ModalDetailPenilaian.jsx) lewat getPegawaiPhotoService.
const mapDetailPenilaian = (apiData) => {
  const d = apiData?.data;
  if (!d) return null;

  const pegawaiDinilai = d.pegawai_dinilai ?? [];
  const fasilitasDinilai = d.fasilitas_dinilai ?? [];

  return {
    reviewerName: d.penilai?.nama ?? "-",
    avgEmployeeScore: d.ringkasan?.avg_pegawai,
    avgFacilityScore: d.ringkasan?.avg_fasilitas,
    avgScore: d.ringkasan?.avg_total,
    employees: pegawaiDinilai.map((emp) => ({
      id: emp.employee_id,
      name: emp.employee_name,
      position: emp.position_name,
      score: emp.avg_score,
      photoprofile: emp.photoprofile,
      details: (emp.aspek ?? []).map((a) => ({
        label: a.subcategory_name,
        value: a.rating_value,
        ratingLabel: a.rating_label,
      })),
    })),
    facilities: fasilitasDinilai.map((fac) => ({
      id: fac.category_id,
      name: fac.category_name,
      score: fac.avg_score,
      details: (fac.aspek ?? []).map((a) => ({
        label: a.subcategory_name,
        value: a.rating_value,
        ratingLabel: a.rating_label,
      })),
    })),
    hasSuggestion: d.kritik_saran?.has_komentar ?? false,
    suggestionText: d.kritik_saran?.komentar ?? "",
  };
};

const periodOptions = [
  { label: "7 Hari terakhir", value: "7D" },
  { label: "30 Hari terakhir", value: "30D" },
  { label: "60 Hari terakhir", value: "60D" },
  { label: "90 Hari terakhir", value: "90D" },
];

const kritikSaranOptions = [
  { label: "Tersedia", value: "true" },
  { label: "Tidak Tersedia", value: "false" },
];

const PAGE_SIZE = 10;

function RiwayatPenilaianPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterPeriod, setFilterPeriod] = useState(null);
  const [filterPosisi, setFilterPosisi] = useState(null);
  const [filterKritikSaran, setFilterKritikSaran] = useState(null);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [page, setPage] = useState(1);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  // --- Dropdown posisi dari API ---
  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 1 }),
  });

  const posisiList = posisiData?.data?.dataPosisi ?? [];

  const posisiOptions = useMemo(
    () => [
      { label: "semua posisi", value: "" },
      ...posisiList.map((p) => ({ label: p.name, value: p.name })),
    ],
    [posisiList]
  );

  const queryParams = {
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
    search: debouncedSearch,
    period: filterPeriod || "ALL",
    hasSuggestion: filterKritikSaran ?? "",
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["riwayatPenilaian", queryParams],
    queryFn: () => getRiwayatPenilaianService(queryParams),
    placeholderData: keepPreviousData,
  });

  const riwayatDataRaw = data?.data?.data ?? [];
  const riwayatTotal = data?.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(riwayatTotal / PAGE_SIZE));

  const riwayatWithNumber = useMemo(
    () =>
      riwayatDataRaw.map((item, idx) => ({
        id: item.id,
        no: (page - 1) * PAGE_SIZE + idx + 1,
        date: item.createddate,
        reviewerName: item.reviewername,
        employeeCategories: item.employeenames ?? [],
        facilityCategories: item.facilitynames ?? [],
        hasSuggestion: Boolean(item.comment && item.comment.trim() !== ""),
        avgScore: item.averagescore,
        comment: item.comment,
      })),
    [riwayatDataRaw, page]
  );

  // --- Detail penilaian (fetch saat modal dibuka) ---
  const { data: detailRawData, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["riwayatPenilaianDetail", detailTarget?.id],
    queryFn: () => getDetailRiwayatPenilaianService({ id: detailTarget?.id }),
    enabled: !!detailTarget?.id && isModalDetailOpen,
  });

  const mappedDetail = useMemo(() => mapDetailPenilaian(detailRawData), [detailRawData]);

  // State tampilan: error / belum ada data sama sekali / hasil pencarian kosong / tabel normal
  const viewState = isError
    ? "error"
    : !isLoading && riwayatTotal === 0
    ? "no-data"
    : !isLoading && riwayatWithNumber.length === 0
    ? "not-found"
    : "table";

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "date",
      header: "Tanggal",
      accessor: "date",
      sortable: false,
      render: (val) => (
        <span className="text-(--text-medium-emphasis)">
          {val
            ? new Date(val).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
            : "—"}
        </span>
      ),
    },
    {
      key: "reviewerName",
      header: "Nama Penilai",
      accessor: "reviewerName",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "employeeCategories",
      header: "Penilaian Pegawai",
      accessor: "employeeCategories",
      render: (val) => (
        <div className="flex flex-col gap-1.5">
          {(val ?? []).map((label) => {
            const meta = CATEGORY_META[label] ?? {
              label,
              icon: UsersIcon,
              color: "text-(--text-medium-emphasis)",
              bg: "bg-gray-50",
            };
            const Icon = meta.icon;
            return (
              <span
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-xs w-fit ${meta.color} ${meta.bg}`}
              >
                <Icon className="h-4 w-4" />
                {meta.label}
              </span>
            );
          })}
        </div>
      ),
    },
    {
      key: "facilityCategories",
      header: "Penilaian Fasilitas",
      accessor: "facilityCategories",
      render: (val) => (
        <div className="flex flex-col gap-1.5">
          {(val ?? []).map((label) => {
            const meta = FACILITY_META[label] ?? { ...DEFAULT_FACILITY_META, label };
            return (
              <span
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-xs w-fit ${meta.color} ${meta.bg}`}
              >
                <img src={meta.icon} alt={label} className="h-4 w-4" />
                {label}
              </span>
            );
          })}
        </div>
      ),
    },
    {
      key: "comment",
      header: "Kritik & Saran",
      accessor: "comment",
      render: (val) => <span className="b3 font-semibold text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "avgScore",
      header: "Rata-rata",
      accessor: "avgScore",
      sortable: false,
      render: (val) => <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />,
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
      {alert ? (
        <Alert
          key={alert.key}
          mode="absolute"
          type={alert.type}
          title={alert.title}
          description={alert.description}
          duration={4000}
          onClose={() => setAlert(null)}
        />
      ) : null}

      <Topbar breadcrumbs={["Riwayat Penilaian"]} />

       <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">


       {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Riwayat Penilaian Saat Ini</h4>

          {/* Toolbar: search + filter + tombol Tambah Data, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari data..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {/* Toolbar filter */}
              <div className="shrink-0">
                <Dropdown
                  options={periodOptions}
                  value={filterPeriod}
                  onChange={(option) => {
                    setFilterPeriod(option ? option.value : null);
                    setPage(1);
                  }}
                  placeholder="Periode"
                  width="180px"
                  size="medium"
                />
              </div>
            </div>
          </div>

          {/* Table / ilustrasi state, sama pola dengan MonitoringKritikSaranPage */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat riwayat penilaian</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada riwayat penilaian</p>
                <p className="b4 text-(--text-low-emphasis)">Data akan muncul di sini setelah tersedia</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Riwayat penilaian tidak ditemukan</p>
                <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
              </div>
            </div>
          )}

          {(viewState === "table" || isLoading) && (
            <div className="p-4">
              <Table
                columns={columns}
                data={riwayatWithNumber}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActions}
                actionsHeader="Aksi"
              />
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">{riwayatWithNumber.length}</span> dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">{riwayatTotal}</span> penilaian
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

      {/* Modal Detail */}
      <ModalDetailPenilaian
        open={isModalDetailOpen}
        onClose={() => {
          setIsModalDetailOpen(false);
          setDetailTarget(null);
        }}
        data={mappedDetail}
        loading={isLoadingDetail}
      />
    </div>
  );
}

export default RiwayatPenilaianPage;