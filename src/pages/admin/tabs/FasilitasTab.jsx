import { useState, useEffect, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ArrowDownTrayIcon, EyeIcon, BuildingOffice2Icon } from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Badge from "../../../components/badge/Badge";
import Dropdown from "../../../components/dropdown/Dropdown";
import Pagination from "../../../components/pagination/Pagination";
import { getMonitoringFacilityService, getMonitoringFacilityDetailService } from "../../../services/admin/monitoringAdmin";
import { exportFasilitasToPDF } from "../../../utils/exportFasilitas";
import ModalDetailPenilaianFasilitas from "../../../components/modal/admin/ModalDetailPenilaianFasilitas";
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";

const scoreTone = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "success";
  if (num >= 3.5) return "default";
  if (num >= 2.5) return "warning";
  return "error";
};

const sortOptions = [
  { label: "Tertinggi", value: "highest" },
  { label: "Terendah", value: "lowest" },
];

// Label ditampilkan Bahasa Indonesia, VALUE dikirim ke backend Bahasa Inggris —
// samakan dengan pola di PegawaiTab.
const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const monthOptions = MONTH_NAMES_ID.map((label, i) => ({ label, value: MONTH_NAMES_EN[i] }));

const CURRENT_YEAR = new Date().getFullYear();
const yearOptions = Array.from({ length: 5 }, (_, i) => {
  const year = CURRENT_YEAR - i;
  return { label: String(year), value: year };
});

const STATUS_LABELS = {
  ACTIVE: "Aktif",
  INACTIVE: "Nonaktif",
};

// Petakan response getMonitoringFacilityDetailService ke bentuk yang dipakai
// ModalDetailPenilaianFasilitas. Selama detail belum ada/belum selesai fetch,
// pakai data dari row tabel (fallbackRow) supaya modal tetap tampil isi.
const mapFacilityDetail = (apiData, fallbackRow) => {
  const fasilitas = apiData?.data?.fasilitas;
  const ringkasan = apiData?.data?.ringkasan;
  const aspekRaw = apiData?.data?.aspek_penilaian ?? [];
  const distribusiRaw = apiData?.data?.distribusi_rating?.data ?? [];
  const totalRespons = apiData?.data?.distribusi_rating?.total_respons;

  if (!fasilitas) {
    return fallbackRow
      ? {
          name: fallbackRow.name,
          status: "-",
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
    name: fasilitas.category_name,
    status: STATUS_LABELS[fasilitas.category_status] ?? fasilitas.category_status,
    branch: fasilitas.branch_name,
    period: fasilitas.periode,
    totalAspek: ringkasan?.total_aspek_penilaian ?? 0,
    jumlahPenilaian: ringkasan?.jumlah_penilaian ?? 0,
    ratingKeseluruhan: ringkasan?.rating_keseluruhan ?? 0,
    aspekPenilaian: aspekRaw.map((a) => ({
      label: a.subcategory_name ?? "-",
      score: a.avg_score ?? 0,
      ratingLabel: a.rating_label,
    })),
    distribusi: distribusiRaw.map((d) => ({
      bintang: d.rating,
      persen: d.persentase,
      respons: d.respons,
    })),
    totalRespons: totalRespons ?? ringkasan?.jumlah_penilaian ?? 0,
  };
};

function FasilitasTab() {
  const [sortBy, setSortBy] = useState(null);
  const [filterMonth, setFilterMonth] = useState(null);
  const [filterYear, setFilterYear] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;

  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailFacilityId, setDetailFacilityId] = useState(null);
  const [detailFallbackRow, setDetailFallbackRow] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [sortBy, filterMonth, filterYear]);

  // Filter yang di-clear (null) tidak ikut dikirim, supaya backend anggap "tanpa filter" = semua data
  const queryParams = {
    limit: PAGE_LIMIT,
    offset: page,
    ...(sortBy ? { sort: sortBy } : {}),
    ...(filterMonth ? { month: filterMonth } : {}),
    ...(filterYear ? { year: filterYear } : {}),
  };

  const {
    data: facilityData,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["monitoringFacility", queryParams],
    queryFn: () => getMonitoringFacilityService(queryParams),
    placeholderData: keepPreviousData,
  });

  const facilitySummary = facilityData?.data?.data ?? [];

  const dataFasilitas = useMemo(
    () =>
      facilitySummary.map((item, idx) => ({
        id: item.category_id,
        no: (page - 1) * PAGE_LIMIT + idx + 1,
        name: item.category_name,
        totalPenilaian: item.total_penilaian,
        avgScore: item.avg_score,
      })),
    [facilitySummary, page]
  );

  const total = facilityData?.data?.total_data ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Filter month/year dikirim ke backend, jadi total === 0 saat filter aktif berarti
  // hasil pencarian kosong (not-found), bukan berarti belum ada data sama sekali (no-data).
  const hasActiveFilter = Boolean(filterMonth || filterYear);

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


  const { data: facilityDetailData } = useQuery({
    queryKey: ["monitoringFacilityDetail", detailFacilityId, detailYear, detailMonth],
    queryFn: () =>
      getMonitoringFacilityDetailService({ categoryid: detailFacilityId, year: detailYear, month: detailMonth }),
    enabled: !!detailFacilityId && isModalDetailOpen,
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
      header: "Nama Fasilitas",
      accessor: "name",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "category",
      header: "Kategori Penilaian",
      accessor: "category",
      render: () => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-500">
          <BuildingOffice2Icon className="h-3.5 w-3.5" />
          Fasilitas
        </span>
      ),
    },
    {
      key: "totalPenilaian",
      header: "Jumlah Penilaian",
      accessor: "totalPenilaian",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "avgScore",
      header: "Rating",
      accessor: "avgScore",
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
        setDetailFacilityId(row.id);
        setIsModalDetailOpen(true);
      },
    },
  ];

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <Dropdown
            options={sortOptions}
            value={sortBy}
            onChange={(option) => setSortBy(option ? option.value : null)}
            placeholder="Urutkan"
            width="160px"
            size="medium"
          />
          <Dropdown
            options={monthOptions}
            value={filterMonth}
            onChange={(option) => setFilterMonth(option ? option.value : null)}
            placeholder="Pilih Bulan"
            width="160px"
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
          onClick={() =>
            exportFasilitasToPDF(dataFasilitas, {
              filterMonth,
              filterYear,
            })
          }
        >
          Export Data
        </Button>
      </div>

      <div className="p-4">
        {viewState === "error" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-danger)">Gagal memuat data fasilitas</p>
              <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
            </div>
          </div>
        )}

        {viewState === "no-data" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data monitoring fasilitas</p>
              <p className="b4 text-(--text-low-emphasis)">Data akan muncul di sini setelah tersedia</p>
            </div>
          </div>
        )}

        {viewState === "not-found" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Fasilitas tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah filter bulan atau tahun yang digunakan</p>
            </div>
          </div>
        )}

        {(viewState === "table" || isLoading) && (
          <Table
            columns={columns}
            data={dataFasilitas}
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
          <span className="font-semibold text-(--text-medium-emphasis)">{dataFasilitas.length}</span> dari{" "}
          <span className="font-semibold text-(--text-medium-emphasis)">{total}</span> fasilitas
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

      <ModalDetailPenilaianFasilitas
        isOpen={isModalDetailOpen}
        onClose={() => {
          setIsModalDetailOpen(false);
          setDetailFacilityId(null);
          setDetailFallbackRow(null);
        }}
        data={mapFacilityDetail(facilityDetailData, detailFallbackRow)}
      />
    </>
  );
}

export default FasilitasTab;