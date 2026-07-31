import { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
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
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Badge from "../../components/badge/Badge";
import Dropdown from "../../components/dropdown/Dropdown";
import Pagination from "../../components/pagination/Pagination";
import ModalDetailPenilaian from "../../components/modal/admin/ModalDetailPenilaian";
import { getRiwayatPenilaianService } from "../../services/admin/riwayatPenilaian";
import { getPosisiService } from "../../services/superadmin/posisi/crudPosisi";

const EMPLOYEE_CONFIG = {
  "Customer Service": { icon: PhoneIcon, tone: "info" },
  Teller: { icon: CreditCardIcon, tone: "success" },
  Satpam: { icon: ShieldCheckIcon, tone: "warning" },
};

const FACILITY_CONFIG = {
  "Ruang Tunggu": { icon: UsersIcon, tone: "warning" },
  "Banking Hall": { icon: BuildingLibraryIcon, tone: "info" },
  Kenyamanan: { icon: SparklesIcon, tone: "pro" },
  Toilet: { icon: MapPinIcon, tone: "info" },
  "ATM Galerry": { icon: BanknotesIcon, tone: "pro" },
};

function CategoryBadge({ label, config }) {
  const cfg = config[label];
  if (!cfg) return <Badge label={label} tone="neutral" variant="outline" size="small" />;
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="h-3.5 w-3.5 text-(--text-low-emphasis)" />
      <Badge label={label} tone={cfg.tone} variant="outline" size="small" />
    </span>
  );
}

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
  const [filterPeriod, setFilterPeriod] = useState("LAST_7_DAYS");
  const [filterPosisi, setFilterPosisi] = useState("");
  const [filterKritikSaran, setFilterKritikSaran] = useState(null);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [page, setPage] = useState(1);

  // --- Dropdown posisi dari API ---
  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 0 }),
  });

  const posisiList = posisiData?.data?.dataPosisi ?? [];

  const posisiOptions = useMemo(
    () => [
      { label: "Semua posisi", value: "" },
      ...posisiList.map((p) => ({ label: p.name, value: p.name })),
    ],
    [posisiList]
  );

  const queryParams = {
  limit: PAGE_SIZE,
  offset: (page - 1) * PAGE_SIZE,
  period: filterPeriod,
  position: filterPosisi || "",   
  hasSuggestion: filterKritikSaran ?? "",
};

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["riwayatPenilaian", queryParams],
    queryFn: () => getRiwayatPenilaianService(queryParams),
    placeholderData: keepPreviousData,
  });

  const riwayatDataRaw = data?.data?.data ?? [];
  const hasNextPage = riwayatDataRaw.length === PAGE_SIZE;
  const totalPages = hasNextPage ? page + 1 : page;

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
          {(val ?? []).map((label) => (
            <CategoryBadge key={label} label={label} config={EMPLOYEE_CONFIG} />
          ))}
        </div>
      ),
    },
    {
      key: "facilityCategories",
      header: "Penilaian Fasilitas",
      accessor: "facilityCategories",
      render: (val) => (
        <div className="flex flex-col gap-1.5">
          {(val ?? []).map((label) => (
            <CategoryBadge key={label} label={label} config={FACILITY_CONFIG} />
          ))}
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
      render: (val) => (
        <span className="inline-flex items-center gap-1 rounded-full border border-(--color-warning-300) bg-(--color-warning-50) px-2.5 py-1 text-xs font-semibold text-(--color-warning-600)">
          <StarIcon className="h-3.5 w-3.5" />
          {val}
        </span>
      ),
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
      <Topbar breadcrumbs={["Riwayat Penilaian"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h3 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">
            Riwayat penilaian saat ini
          </h3>

          {/* Toolbar filter */}
          <div className="flex flex-wrap items-center gap-2 px-6 pb-4 border-b border-(--border)">
           <Dropdown
              options={periodOptions}
              value={filterPeriod}
              onChange={(option) => {
                setFilterPeriod(option ? option.value : "LAST_7_DAYS");
                setPage(1); // ← reset page
              }}
              placeholder="7 Hari terakhir"
              width="180px"
              size="medium"
            />

            <Dropdown
              options={posisiOptions}
              value={filterPosisi}
              onChange={(option) => {
                setFilterPosisi(option ? option.value : "");
                setPage(1); // ← reset page
              }}
              placeholder="Semua posisi"
              width="180px"
              size="medium"
              loading={isLoadingPosisi}
            />
          </div>

          {/* State: error */}
          {isError && (
            <p className="b4 text-(--text-danger) px-6 py-6 text-center">
              Gagal memuat riwayat penilaian: {error?.message || "Terjadi kesalahan."}
            </p>
          )}

          {/* Table */}
          {!isError && (
            <div className="p-4">
              <Table
                columns={columns}
                data={riwayatWithNumber}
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
          <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{riwayatWithNumber.length}</span> data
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
                  showFirstLast={false}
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
        data={detailTarget}
      />
    </div>
  );
}

export default RiwayatPenilaianPage;