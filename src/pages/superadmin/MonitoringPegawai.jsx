import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { MagnifyingGlassIcon, ArrowDownTrayIcon, ArrowLeftIcon,
  StarIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  BanknotesIcon,
  ShieldCheckIcon,
  UsersIcon, } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import Alert from "../../components/alert/Alert";
import Pagination from "../../components/pagination/Pagination";
import ModalDetailPegawai from "../../components/modal/superadmin/ModalDetailPegawai";
import { getPegawaiCabangService, getPegawaiPhotoService } from "../../services/superadmin/pegawai/crudPegawai";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";

function exportToCSV(data) {
  const headers = ["Nama", "NIP", "Posisi", "Cabang"];
  const rows = data.map((p) => [p.name, p.nip, p.positionname, p.branchname]);
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-pegawai-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function AvatarPhoto({ photoprofile, name }) {
  const { data: photoUrl } = useQuery({
    queryKey: ["photoEmployee", photoprofile],
    queryFn: () => getPegawaiPhotoService(photoprofile),
    enabled: !!photoprofile,
    staleTime: 10 * 60 * 1000,
  });

  const initials = (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const colors = [
    "bg-blue-100 text-blue-600",
    "bg-purple-100 text-purple-600",
    "bg-green-100 text-green-600",
    "bg-amber-100 text-amber-600",
    "bg-red-100 text-red-600",
    "bg-pink-100 text-pink-600",
  ];
  const colorClass = colors[(name ?? "a").charCodeAt(0) % colors.length];

  return (
    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full overflow-hidden text-xs font-bold ${!photoUrl ? colorClass : ""}`}>
      {photoUrl ? (
        <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

function MonitoringPegawaiPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterCabang, setFilterCabang] = useState(null);
  const [filterPosisi, setFilterPosisi] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  "Teller": { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  "Satpam": { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

  const isNipSearch = /^\d+$/.test(debouncedSearch);

  const queryParams = {
    limit: 100,
    offset: 1,
    name: isNipSearch ? "" : debouncedSearch,
    nip: isNipSearch ? debouncedSearch : "",
    positionname: filterPosisi || "",
    branchname: filterCabang || "",
    status: "",
  };

  // const { data, isLoading, isError, error, isFetching } = useQuery({
  //   queryKey: ["pegawaiCabang", queryParams],
  //   queryFn: () => getPegawaiCabangService(queryParams),
  //   placeholderData: keepPreviousData,
  // });

  // const pegawaiCabangData = data?.data?.dataEmployee ?? [];

  const {
  data,
  isLoading,
  isError,
  error,
  isFetching,
} = useQuery({
  queryKey: ["pegawaiCabang", queryParams],
  queryFn: () => getPegawaiCabangService(queryParams),
  placeholderData: keepPreviousData,
});

const pegawaiCabangData = data?.data?.dataEmployee ?? [];

  const filtered = useMemo(() => {
  return pegawaiCabangData.filter((u) => {
    const matchPosisi =
      !filterPosisi || u.positionname === filterPosisi;

    const matchCabang =
      !filterCabang || u.branchname === filterCabang;

    return matchPosisi && matchCabang;
  });
}, [pegawaiCabangData, filterPosisi, filterCabang]);

  // Nomor urut dihitung dari index hasil filter, supaya tetap 1,2,3,... walau ada filter/search aktif.
  const filteredWithNumber = useMemo(
      () => filtered.map((item, idx) => ({ ...item, no: idx + 1 })),
      [filtered]
    );

  const totalPages = Math.max(1, Math.ceil(filteredWithNumber.length / PAGE_LIMIT));

  const paginatedData = useMemo(
    () => filteredWithNumber.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT),
    [filteredWithNumber, page]
  );

  const cabangOptions = useMemo(
    () => [...new Set(pegawaiCabangData.map((u) => u.branchname))].map((c) => ({ label: c, value: c })),
    [pegawaiCabangData]
  );

  const posisiOptions = useMemo(
    () => [...new Set(pegawaiCabangData.map((u) => u.positionname))].map((p) => ({ label: p, value: p })),
    [pegawaiCabangData]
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
      header: "Nama",
      accessor: "name",
      sortable: false,
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <AvatarPhoto photoprofile={row?.photoprofile} name={val} />
          <span className="b3 text-(--text-high-emphasis)">{val}</span>
        </div>
      ),
    },
    {
      key: "nip",
      header: "NIP",
      accessor: "nip",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    // {
    //   key: "positionname",
    //   header: "Posisi",
    //   accessor: "positionname",
    //   sortable: false,
    //   render: (val) => <Badge label={val} tone="default" variant="outline" size="small" />,
    // },
    {
      key: "positionname",
      header: "Posisi",
      accessor: "positionname",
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
      key: "branchname",
      header: "Cabang",
      accessor: "branchname",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
  ];

  const rowActions = [
    {
      key: "detail",
      label: "Detail",
      onClick: (row) => { setDetailTarget(row); setIsModalDetailOpen(true); },
    },
  ];

  const viewState = isError
    ? "error"
    : !isLoading && pegawaiCabangData.length === 0
    ? "no-data"
    : !isLoading && filteredWithNumber.length === 0
    ? "not-found"
    : "table";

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

      <Topbar breadcrumbs={["Monitoring Pegawai"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Monitoring Pegawai</h4>

          {/* Toolbar: search + filter + tombol Export, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari nama atau NIP pegawai..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="shrink-0">
                <Dropdown
                  options={cabangOptions}
                  value={filterCabang}
                  onChange={(option) => setFilterCabang(option ? option.value : null)}
                  placeholder="Semua Cabang"
                  width="200px"
                  size="medium"
                />
              </div>

              <div className="shrink-0">
                <Dropdown
                  options={posisiOptions}
                  value={filterPosisi}
                  onChange={(option) => setFilterPosisi(option ? option.value : null)}
                  placeholder="Semua Posisi"
                  width="180px"
                  size="medium"
                />
              </div>

              {/* <div className="relative ml-auto shrink-0">
                <Button
                  variant="primary"
                  size="medium"
                  leftIcon={ArrowDownTrayIcon}
                  onClick={() => setExportOpen((v) => !v)}
                >
                  Export Data
                </Button>
                {exportOpen && (
                  <div className="absolute right-0 mt-2 w-44 rounded-xl border border-(--border) bg-(--bg) shadow-lg z-50 overflow-hidden">
                    <button
                      onClick={() => { exportToCSV(filtered); setExportOpen(false); }}
                      className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors"
                    >
                      <span className="text-green-600 font-bold text-xs">CSV</span>
                      Export CSV
                    </button>
                    <button
                      onClick={() => { window.print(); setExportOpen(false); }}
                      className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors border-t border-(--border)"
                    >
                      <span className="text-red-500 font-bold text-xs">PDF</span>
                      Export PDF
                    </button>
                  </div>
                )}
              </div> */}
            </div>
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data pegawai</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data pegawai</p>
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
            <div className="p-4">
              <Table
                columns={columns}
                data={paginatedData}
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
              {/* Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{paginatedData.length}</span> dari{" "} */}
              Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> pegawai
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

      <ModalDetailPegawai
        open={isModalDetailOpen}
        onClose={() => { setIsModalDetailOpen(false); setDetailTarget(null); }}
        data={detailTarget}
      />
    </div>
  );
}

export default MonitoringPegawaiPage;