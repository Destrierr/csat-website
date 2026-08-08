import { useState, useEffect, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { ArrowDownTrayIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Dropdown from "../../../components/dropdown/Dropdown";
import Pagination from "../../../components/pagination/Pagination";
import Input from "../../../components/input/Input";
import { useDebounce } from "../../../data/hooks/useDebounce";
import { getMonitoringCommentService } from "../../../services/admin/monitoringAdmin";
import { exportKritikSaranToPDF } from "../../../utils/exportKritikSaran";
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";

const periodOptions = [
  { label: "7 Hari terakhir", value: "7d" },
  { label: "30 Hari terakhir", value: "30D" },
  { label: "60 Hari terakhir", value: "60D" },
  { label: "90 Hari terakhir", value: "90D" },
];

function formatTanggal(val) {
  if (!val) return "-";
  return new Date(val).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function KritikSaranTab() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterPeriod, setFilterPeriod] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filterPeriod]);

  const queryParams = {
  tab: "kritiksaran",
  period: filterPeriod,
  limit: PAGE_LIMIT,
  offset: page,
  ...(debouncedSearch ? { googleusername: debouncedSearch } : {}),
};

  const {
    data: feedbackData,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["monitoringFeedback", queryParams],
    queryFn: () => getMonitoringCommentService(queryParams),
    placeholderData: keepPreviousData,
  });

  const feedbackSummary = feedbackData?.data?.data ?? [];

  const dataKritik = useMemo(
    () =>
      feedbackSummary.map((item, idx) => ({
        id: item.sessionid,
        no: (page - 1) * PAGE_LIMIT + idx + 1,
        date: item.tanggal ?? formatTanggal(item.CreatedDate),
        reviewer: item.penilai,
        comment: item.comment,
      })),
    [feedbackSummary, page]
  );

  const total = feedbackData?.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  // Search & period dikirim ke backend, jadi total === 0 saat salah satunya
  // aktif berarti hasil pencarian/filter kosong (not-found), bukan belum ada data (no-data).
  const hasActiveFilter = Boolean(debouncedSearch || filterPeriod);

  const viewState = isError
    ? "error"
    : !isLoading && total === 0
    ? hasActiveFilter
      ? "not-found"
      : "no-data"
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
      render: (val) => <span className="whitespace-nowrap text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "reviewer",
      header: "Penilai",
      accessor: "reviewer",
      render: (val) => <span className="whitespace-nowrap b3 font-semibold text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "comment",
      header: "Kritik & Saran",
      accessor: "comment",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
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
          options={periodOptions}
          value={filterPeriod}
          onChange={(option) => setFilterPeriod(option ? option.value : null)}
          placeholder="Periode"
          width="160px"
          size="medium"
        />
        </div>

        <Button
          variant="primary"
          size="medium"
          leftIcon={ArrowDownTrayIcon}
          onClick={() =>
            exportKritikSaranToPDF(dataKritik, {
              filterPeriod,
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
              <p className="b4 font-medium text-(--text-danger)">Gagal memuat data kritik & saran</p>
              <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
            </div>
          </div>
        )}

        {viewState === "no-data" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada kritik & saran</p>
              <p className="b4 text-(--text-low-emphasis)">Data akan muncul di sini setelah tersedia</p>
            </div>
          </div>
        )}

        {viewState === "not-found" && (
          <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
            <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
            <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Kritik & saran tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
            </div>
          </div>
        )}

        {(viewState === "table" || isLoading) && (
          <Table
            columns={columns}
            data={dataKritik}
            loading={isLoading}
            rowKey="id"
            selectable={false}
          />
        )}
      </div>

      <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
        <p className="b4 text-(--text-low-emphasis)">
          Menampilkan{" "}
          <span className="font-semibold text-(--text-medium-emphasis)">{dataKritik.length}</span> dari{" "}
          <span className="font-semibold text-(--text-medium-emphasis)">{total}</span> data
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
    </>
  );
}

export default KritikSaranTab;