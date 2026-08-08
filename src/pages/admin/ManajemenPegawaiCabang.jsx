import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  ArrowDownTrayIcon, 
  PhoneIcon,
  BanknotesIcon,
  ShieldCheckIcon,
  UsersIcon, 
  DocumentArrowDownIcon} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import Alert from "../../components/alert/Alert";
import Pagination from "../../components/pagination/Pagination";
import ModalTambahPegawai from "../../components/modal/admin/ModalTambahPegawai";
import ModalDetailPegawai from "../../components/modal/superadmin/ModalDetailPegawai";
import ModalEditPegawai from "../../components/modal/admin/ModalEditPegawai";
import { ModalConfirm } from "../../components/modal/Modal";
import { createPegawaiCabangService, getPegawaiCabangService, getPegawaiPhotoService, updatePegawaiCabangService, updatePhotoPegawaiCabangService, importPegawaiService } from "../../services/admin/crudPegawai";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";
import ModalImportPegawai from "../../components/modal/admin/ModalUploadFile";

// Icon & warna pill kolom "Posisi", dikunci berdasarkan positionname dari backend
const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  Teller: { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  Satpam: { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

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

function ManajemenPegawaiCabangPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterCabang, setFilterCabang] = useState(null);
  const [filterPosisi, setFilterPosisi] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const handleCreatePegawai = async (form) => {
      try {
        await createPegawaiCabangService(form);
        showAlert("success", "Berhasil", "Pegawai baru berhasil ditambahkan.");
        queryClient.invalidateQueries({ queryKey: ["pegawai"] });
        setIsModalOpen(false);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal menambah pegawai",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      }
    };

    const handleUpdatePegawaiCabang = async (form) => {
      try {
        await updatePegawaiCabangService({
          id: form.id,
          name: form.name,
          nip: form.nip,
          email: form.email,
          mobilenumber: form.mobilenumber,
          positionid: form.positionid,
          status: form.status,
        });
        showAlert("success", "Berhasil", "Data pegawai berhasil diperbarui.");
        queryClient.invalidateQueries({ queryKey: ["pegawaiCabang"] });
        setIsModalEditOpen(false);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal memperbarui pegawai",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      }
    };

    const handleImportPegawai = async (file) => {
      await importPegawaiService(file);
    };


  const queryParams = {
    limit: 100,
    offset: 1,
    name: debouncedSearch,
    nip: "",
    positionname: filterPosisi || "",
    branchname: filterCabang || "",
    status: "",
  };

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["pegawaiCabang", queryParams],
    queryFn: () => getPegawaiCabangService(queryParams),
    placeholderData: keepPreviousData,
  });

  const pegawaiCabangData = data?.data?.dataEmployee ?? [];

  const filtered = useMemo(() => {
    return pegawaiCabangData.filter((u) => {
      const matchSearch = !debouncedSearch ||
        u.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        u.nip?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchPosisi = !filterPosisi || u.positionname === filterPosisi;
      const matchCabang = !filterCabang || u.branchname === filterCabang;
      return matchSearch && matchPosisi && matchCabang;
    });
  }, [pegawaiCabangData, debouncedSearch, filterPosisi, filterCabang]);

  const cabangOptions = useMemo(
    () => [...new Set(pegawaiCabangData.map((u) => u.branchname))].map((c) => ({ label: c, value: c })),
    [pegawaiCabangData]
  );

  const posisiOptions = useMemo(
    () => [...new Set(pegawaiCabangData.map((u) => u.positionname))].map((p) => ({ label: p, value: p })),
    [pegawaiCabangData]
  );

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

  // Search & filter posisi/cabang dikirim ke backend (queryParams) DAN sekaligus
  // difilter lagi di client (filtered) — jadi cek "belum ada data sama sekali" pakai
  // hasil mentah dari backend (pegawaiCabangData), bukan hasil filter client (filtered).
  const hasActiveFilter = Boolean(debouncedSearch || filterPosisi || filterCabang);

  const viewState = isError
    ? "error"
    : !isLoading && pegawaiCabangData.length === 0
    ? hasActiveFilter
      ? "not-found"
      : "no-data"
    : !isLoading && filtered.length === 0
    ? "not-found"
    : "table";

  const columns = [
    {
      key: "name",
      header: "Nama",
      accessor: "name",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>
    },
    {
      key: "nip",
      header: "NIP",
      accessor: "nip",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "positionname",
      header: "Posisi",
      accessor: "positionname",
      sortable: false,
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
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRow(row); setIsModalEditOpen(true); } },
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

      <Topbar breadcrumbs={["Manajemen Pegawai"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Manajemen Pegawai</h4>

          {/* Toolbar: search + filter + tombol Tambah Data, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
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
              <div className="shrink-0">
                <Dropdown
                  options={posisiOptions}
                  value={filterPosisi}
                  onChange={(option) => setFilterPosisi(option ? option.value : null)}
                  placeholder="Semua posisi"
                  width="180px"
                />
              </div>
              <div className="ml-auto flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="medium"
                leftIcon={DocumentArrowDownIcon}
                onClick={() => setIsImportModalOpen(true)}
              >
                Import Data
              </Button>

              <Button
                variant="primary"
                size="medium"
                leftIcon={PlusIcon}
                onClick={() => setIsModalOpen(true)}
              >
                Tambah Pegawai
              </Button>
            </div>
            </div>
          </div>

          {/* Table */}
          <div className="p-4">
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
                  <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan pegawai baru</p>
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
                columns={columns}
                data={filtered}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActions}
                actionsHeader="Aksi"
                defaultSort={{ key: "name", direction: "asc" }}
              />
            )}
          </div>

         {/* Footer */}
          <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              {/* Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{paginatedData.length}</span> dari{" "} */}
              Menampilkan<span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> cabang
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
      <ModalDetailPegawai
        open={isModalDetailOpen}
        onClose={() => { setIsModalDetailOpen(false); setDetailTarget(null); }}
        data={detailTarget}
      />
      <ModalImportPegawai
        open={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSubmit={handleImportPegawai}
      />
      {/* Modal Tambah */}
      <ModalTambahPegawai
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreatePegawai}
      />
      {/* Modal Edit Pegawai */}
      <ModalEditPegawai
        open={isModalEditOpen}
        onClose={() => { setIsModalEditOpen(false); setSelectedRow(null); }}
        data={selectedRow}
        onSubmit={handleUpdatePegawaiCabang}
      />
    </div>
  );
}

export default ManajemenPegawaiCabangPage;