import { useState, useMemo, useEffect } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  PhoneIcon,
  BanknotesIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Badge from "../../../components/badge/Badge";
import Input from "../../../components/input/Input";
import Dropdown from "../../../components/dropdown/Dropdown";
import Pagination from "../../../components/pagination/Pagination";
import { useDebounce } from "../../../data/hooks/useDebounce";
import { getMonitoringEmployeeService, getMonitoringEmployeeDetailService } from "../../../services/admin/monitoringAdmin";
import { exportPenilaianToPDF } from "../../../utils/exportPenilaian";
import ModalDetailPenilaianPegawai from "../../../components/modal/admin/ModalDetailPenilaianPegawai";
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";

// Icon & warna pill kolom "Posisi", dikunci berdasarkan positionname dari backend
const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  Teller: { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  Satpam: { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

// Tone badge berdasarkan nilai avg_score (skala 1-5)
const scoreTone = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "success";
  if (num >= 3.5) return "default";
  if (num >= 2.5) return "warning";
  return "error";
};

const sortOptions = [
  { label: "Tertinggi", value: "HIGHEST" },
  { label: "Terendah", value: "LOWEST" },
];

const kategoriOptions = [
  { label: "Customer Service", value: "Customer Service" },
  { label: "Teller", value: "Teller" },
  { label: "Satpam", value: "Satpam" },
];

// Label ditampilkan dalam Bahasa Indonesia, tapi VALUE yang dikirim ke backend
// pakai nama bulan Bahasa Inggris (backend expect format ini, bukan angka/ID).
const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const monthOptions = MONTH_NAMES_ID.map((label, i) => ({
  label,
  value: MONTH_NAMES_EN[i],
}));

// 5 tahun terakhir (termasuk tahun berjalan)
const CURRENT_YEAR = new Date().getFullYear();
const yearOptions = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { label: String(year), value: year }; // value integer, sesuai ekspektasi backend
});

// Label status pegawai — daftar nilai yang mungoin belum lengkap, fallback ke nilai asli kalau tidak dikenal
const STATUS_LABELS = {
  ACTIVE: "Aktif",
  INACTIVE: "Nonaktif",
  MUTATION: "Mutasi",
};

// Petakan response getMonitoringEmployeeDetailService ke bentuk yang dipakai
// ModalDetailPenilaianPegawai. Selama request detail belum selesai/belum ada,
// pakai data dari row tabel (fallbackRow) supaya modal tetap tampil isi, bukan kosong.
const mapEmployeeDetail = (apiData, fallbackRow) => {
  const pegawai = apiData?.data?.pegawai;
  const ringkasan = apiData?.data?.ringkasan;
  const aspekRaw = apiData?.data?.aspek_penilaian ?? [];
  const distribusiRaw = apiData?.data?.distribusi_rating?.data ?? [];
  const totalRespons = apiData?.data?.distribusi_rating?.total_respons;

  if (!pegawai) {
    return fallbackRow
      ? {
          name: fallbackRow.name,
          status: "-",
          role: fallbackRow.position,
          photoprofile: fallbackRow.photoprofile ?? null,
          branch: "-",
          period: "-",
          totalAspek: 0,
          jumlahPenilaian: fallbackRow.totalPenilaian,
          ratingKeseluruhan: fallbackRow.avgScore,
          aspekPenilaian: [],
          distribusi: [],
          totalRespons: fallbackRow.totalPenilaian ?? 0,
        }
      : null;
  }

  return {
    name: pegawai.employee_name,
    status: STATUS_LABELS[pegawai.status] ?? pegawai.status,
    role: pegawai.position_name,
    photoprofile: pegawai.photoprofile ?? null, // path relatif (mis. "employee/XXX/profile.jpg"), di-resolve jadi URL di dalam modal
    branch: pegawai.branch_name,
    period: pegawai.periode,
    totalAspek: ringkasan?.total_aspek_penilaian ?? 0,
    jumlahPenilaian: ringkasan?.jumlah_penilaian ?? 0,
    ratingKeseluruhan: ringkasan?.rating_keseluruhan ?? 0,
    aspekPenilaian: aspekRaw.map((a) => ({
      label: a.subcategory_name ?? "-",
      score: a.avg_score ?? 0,
      ratingLabel: a.rating_label, // dipakai kalau modal mau tampilkan label bawaan backend, bukan hasil hitung ulang
    })),
    distribusi: distribusiRaw.map((d) => ({
      bintang: d.rating,
      persen: d.persentase,
      respons: d.respons,
    })),
    // total_respons ada terpisah di response (bisa beda dari jumlah_penilaian
    // kalau nanti backend menghitungnya berbeda), fallback ke jumlah_penilaian.
    totalRespons: totalRespons ?? ringkasan?.jumlah_penilaian ?? 0,
  };
};

function PegawaiTab({ initialKategori = "", onDetail }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [sortBy, setSortBy] = useState(null);
  const [filterKategori, setFilterKategori] = useState(null);
  const [filterMonth, setFilterMonth] = useState(null);
  const [filterYear, setFilterYear] = useState(null);
  const [selectedPegawai, setSelectedPegawai] = useState(null);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailEmployeeId, setDetailEmployeeId] = useState(null);
  const [detailFallbackRow, setDetailFallbackRow] = useState(null);

  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;

  // Reset ke halaman 1 setiap kali filter berubah
  useEffect(() => {
  setPage(1);
}, [
  debouncedSearch,
  filterKategori,
  sortBy,
  filterMonth,
  filterYear,
]);

  // Ikuti kategori awal kalau di-set dari luar (mis. klik StatCard "Customer Service")
  useEffect(() => {
    setFilterKategori(initialKategori || "");
}, [initialKategori]);

  const queryParams = useMemo(
  () => ({
    employeename: debouncedSearch || "ALL",
    category: filterKategori || "ALL",
    sort: sortBy || "HIGHEST",
    month: filterMonth || "ALL",
    year: filterYear || 0,
    limit: PAGE_LIMIT,
    offset: page,
  }),
  [
    debouncedSearch,
    filterKategori,
    sortBy,
    filterMonth,
    filterYear,
    page,
  ]
);

const {
  data: employeeData,
  isLoading,
  isFetching,
  isError,
  error,
} = useQuery({
  queryKey: [
    "monitoringEmployee",
    debouncedSearch,
    filterKategori,
    sortBy,
    filterMonth,
    filterYear,
    page,
  ],
  queryFn: () => getMonitoringEmployeeService(queryParams),
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: false,
});

const dataPenilaian = useMemo(() => {
  const summary = employeeData?.data?.employeeSummary ?? [];
  const kategori = employeeData?.data?.kategoripenilaian ?? "Pegawai";

  return summary.map((emp, idx) => ({
    id: emp.employeeid,
    no: (page - 1) * PAGE_LIMIT + idx + 1,
    name: emp.employee_name,
    category: kategori,
    position: emp.position_name,
    totalPenilaian: emp.total_penilaian,
    avgScore: emp.avg_score,
    photo: emp.photoprofile,
  }));
}, [employeeData, page]);

  const total = employeeData?.data?.total ?? dataPenilaian.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Filter/pencarian ini dieksekusi di backend (bukan client-side), jadi untuk
  // membedakan "belum ada data sama sekali" vs "hasil pencarian/filter kosong"
  // kita cek apakah ada filter yang sedang aktif saat total === 0.
  const hasActiveFilter = Boolean(debouncedSearch || filterKategori || filterMonth || filterYear);

  const viewState = isError
    ? "error"
    : !isLoading && total === 0
    ? hasActiveFilter
      ? "not-found"
      : "no-data"
    : "table";

  // Endpoint detail bisa terima "ALL" (month) dan 0 (year) untuk menampilkan
  // semua periode — jadi kalau filter tabel belum dipilih (null), kirim apa
  // adanya sebagai "ALL"/0, TANPA fallback ke bulan/tahun berjalan.
  const detailYear = filterYear || 0;
  const detailMonth = filterMonth || "ALL";

  // Detail per-pegawai untuk modal, di-fetch saat modal dibuka
  const { data: employeeDetailData } = useQuery({
    queryKey: ["monitoringEmployeeDetail", detailEmployeeId, detailYear, detailMonth],
    queryFn: () => getMonitoringEmployeeDetailService({ employeeid: detailEmployeeId, year: detailYear, month: detailMonth }),
    enabled: !!detailEmployeeId && isModalDetailOpen,
  });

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
      render: () => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
          <UsersIcon className="h-3.5 w-3.5" />
          Pegawai
        </span>
      ),
    },
    {
      key: "position",
      header: "Posisi",
      accessor: "position",
      render: (val) => {
        const meta = CATEGORY_META[val] ?? {
          label: val,
          icon: UsersIcon,
          color: "text-(--text-medium-emphasis)",
          bg: "bg-gray-50",
        };
        const Icon = meta.icon;
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-xs ${meta.color} ${meta.bg}`}
          >
            <Icon className="h-4 w-4" />
            {meta.label}
          </span>
        );
      },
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
      render: (val) => <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />,
    },
  ];

  const rowActions = [
    {
      key: "detail",
      label: "Detail",
      icon: EyeIcon,
      onClick: (row) => {
        setDetailFallbackRow(row);
        setDetailEmployeeId(row.id);
        setIsModalDetailOpen(true);
      },
    },
  ];

  return (
    <>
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
            placeholder="Urutkan"
            width="140px"
            size="medium"
          />
          <Dropdown
            options={kategoriOptions}
            value={filterKategori}
            onChange={(option) => setFilterKategori(option ? option.value : null)}
            placeholder="Kategori"
            width="140px"
            size="medium"
          />
          <Dropdown
            options={monthOptions}
            value={filterMonth}
            onChange={(option) => setFilterMonth(option ? option.value : null)}
            placeholder="Pilih Bulan"
            width="150px"
            size="medium"
          />
          <Dropdown
            options={yearOptions}
            value={filterYear}
            onChange={(option) => setFilterYear(option ? option.value : null)}
            placeholder="Pilih Tahun"
            width="160px"
            size="medium"
          />
        </div>

        <Button
          variant="primary"
          size="medium"
          leftIcon={ArrowDownTrayIcon}
          onClick={() => exportPenilaianToPDF(dataPenilaian, { filterMonth, filterYear })}
        >
          Export Data
        </Button>
      </div>

      <div className="p-4">
        {viewState === "error" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-danger)">Gagal memuat data monitoring</p>
              <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
            </div>
          </div>
        )}

        {viewState === "no-data" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data monitoring pegawai</p>
              <p className="b4 text-(--text-low-emphasis)">Data akan muncul di sini setelah tersedia</p>
            </div>
          </div>
        )}

        {viewState === "not-found" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Pegawai tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
            </div>
          </div>
        )}

        {(viewState === "table" || isLoading) && (
          <Table
            key={`${page}-${debouncedSearch}-${filterKategori}-${filterMonth}-${filterYear}-${sortBy}`}
            columns={columns}
            data={dataPenilaian}
            loading={isLoading}
            rowKey="id"
            selectable={false}
            rowActions={rowActions}
            actionsHeader="Aksi"
          />
        )}
      </div>

      <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
        <p className="b4 text-(--text-low-emphasis)">
          Menampilkan{" "}
          <span className="font-semibold text-(--text-medium-emphasis)">{dataPenilaian.length}</span> dari{" "}
          <span className="font-semibold text-(--text-medium-emphasis)">{total}</span> pegawai
        </p>

        <div className="flex items-center gap-3">
          {isFetching && !isLoading && <span className="b4 text-(--text-active)">Memperbarui...</span>}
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

      <ModalDetailPenilaianPegawai
        isOpen={isModalDetailOpen}
        onClose={() => {
          setIsModalDetailOpen(false);
          setDetailEmployeeId(null);
          setDetailFallbackRow(null);
        }}
        data={mapEmployeeDetail(employeeDetailData, detailFallbackRow)}
      />
    </>
  );
}

export default PegawaiTab;