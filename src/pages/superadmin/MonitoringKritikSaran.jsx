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
import Pagination from "../../components/pagination/Pagination";
import { useDebounce } from "../../data/hooks/useDebounce";
import { getDetailCommentService } from "../../services/superadmin/dashboard/dashboardSuperadmin";
import { getCabangService } from "../../services/superadmin/cabang/crudCabang";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";

// Filter periode — value disamakan dengan format yang dipakai di halaman Monitoring Cabang (contoh: "7 days")
const periodOptions = [
  { label: "7 Hari terakhir", value: "7D" },
  { label: "30 Hari terakhir", value: "30D" },
  { label: "60 Hari terakhir", value: "60D" },
  { label: "90 Hari terakhir", value: "90D" },
];

const COMMENT_LIMIT = 10;

function exportToCSV(rows) {
  const headers = ["Tanggal", "Penilai", "Kritik dan Saran"];
  const csvRows = rows.map((r) => [r.tanggal, r.penilai, r.comment]);
  const csv = [headers, ...csvRows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `riwayat-kritik-saran-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function MonitoringKritikSaranPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterCabang, setFilterCabang] = useState("");
  const [filterPeriod, setFilterPeriod] = useState(null);
  const [commentPage, setCommentPage] = useState(1);

  // Dropdown cabang
  const { data: cabangData } = useQuery({
    queryKey: ["branches"],
    queryFn: () => getCabangService({ limit: 100, offset: 1 }),
  });

  // value dropdown pakai branchcode, karena service filter berdasarkan branchcode
  const cabangOptions = (cabangData?.data?.dataBranch ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({ label: c.name, value: c.branchcode }));

  // Query komentar/kritik & saran
  const {
    data: commentData,
    isLoading: isLoadingComment,
    isError: isError,
    error: errorComment,
    isFetching: isFetchingComment,
  } = useQuery({
    queryKey: ["detailComment", { page: commentPage, search: debouncedSearch, cabang: filterCabang, period: filterPeriod }],
    queryFn: () =>
      getDetailCommentService({
        limit: COMMENT_LIMIT,
        offset: commentPage,
        comment: debouncedSearch || "ALL",
        branchcode: filterCabang || "ALL",
        period: filterPeriod || "",
      }),
    placeholderData: keepPreviousData,
  });

  const commentList = commentData?.data?.data ?? [];
  const commentTotal = commentData?.data?.total ?? 0;
  const commentTotalPages = Math.max(1, Math.ceil(commentTotal / COMMENT_LIMIT));

  const commentRows = useMemo(
    () =>
      commentList.map((item, idx) => ({
        id: item.sessionid,
        no: (commentPage - 1) * COMMENT_LIMIT + idx + 1,
        tanggal: item.tanggal,
        penilai: item.penilai,
        name: item.name,
        code: item.code,
        comment: item.comment,
      })),
    [commentList, commentPage]
  );

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "tanggal",
      header: "Tanggal",
      accessor: "tanggal",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "penilai",
      header: "Penilai",
      accessor: "penilai",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "name",
      header: "Nama Cabang",
      accessor: "name",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "code",
      header: "Kode Cabang",
      accessor: "code",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "comment",
      header: "Kritik dan Saran",
      accessor: "comment",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
  ];

  const hasActiveFilter = Boolean(
  debouncedSearch.trim() ||
  filterCabang ||
  filterPeriod
);

const viewState = isError
  ? "error"
  : !isLoadingComment && commentRows.length === 0
    ? hasActiveFilter
      ? "not-found"
      : "no-data"
    : "table";

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Monitoring Kritik & Saran"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Monitoring Kritik Saran</h4>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari kritik dan saran..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCommentPage(1);
                  }}
                />
              </div>
              <div className="shrink-0">
              <Dropdown
                options={cabangOptions}
                value={filterCabang}
                onChange={(option) => {
                  setFilterCabang(option ? option.value : "");
                  setCommentPage(1);
                }}
                placeholder="Semua Cabang"
                width="190px"
              />
              </div>
              <div className="shrink-0">
                <Dropdown
                  options={periodOptions}
                  value={filterPeriod}
                  onChange={(option) => {
                    setFilterPeriod(option ? option.value : null);
                    setCommentPage(1);
                  }}
                  placeholder="Semua Periode"
                  width="190px"
                  size="medium"
                />
              </div>
            </div>
            
            {/* <div className="relative ml-auto shrink-0">
            <Button
              variant="primary"
              size="medium"
              leftIcon={ArrowDownTrayIcon}
              onClick={() => exportToCSV(commentRows)}
            >
              Export Data
            </Button>
          </div> */}
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data kritik & saran</p>
                <p className="b4 text-(--text-low-emphasis)">{errorComment?.message || "Coba muat ulang halaman."}</p>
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

          {(viewState === "table" || isLoadingComment) && (
            <div className="p-4">
              <Table
                columns={columns}
                data={commentRows}
                rowKey="id"
                selectable={false}
                loading={isLoadingComment}
              />
            </div>
          )}

         {/* Footer */}
          <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan total{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {hasActiveFilter ? commentRows.length : commentTotal}
              </span>{" "}
              kritik & saran
            </p>

            {commentTotalPages > 1 && (
              <Pagination
                currentPage={commentPage}
                totalPages={commentTotalPages}
                onPageChange={setCommentPage}
                showFirstLast
                className="w-auto! justify-end!"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
 
export default MonitoringKritikSaranPage;