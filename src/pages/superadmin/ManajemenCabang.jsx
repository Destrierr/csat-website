import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon, QrCodeIcon } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import Pagination from "../../components/pagination/Pagination";
import { ModalConfirm } from "../../components/modal/Modal";
import ModalTambahCabang from "../../components/modal/superadmin/ModalTambahCabang";
import ModalEditCabang from "../../components/modal/superadmin/ModalEditCabang";
import ModalDetailCabang from "../../components/modal/superadmin/ModalDetailCabang";
import ModalQrCabang from "../../components/modal/superadmin/ModalQrCabang";
import Alert from "../../components/alert/Alert";
import {
  createCabangService,
  getCabangService,
  updateCabangService,
  deleteCabangService,
} from "../../services/superadmin/cabang/crudCabang";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";
import deleteIllustration from "../../assets/warning.png";


function ManajemenCabangPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [filterStatus, setFilterStatus] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  // --- state untuk modal QR ---
  const [isModalQrOpen, setIsModalQrOpen] = useState(false);
  const [qrTarget, setQrTarget] = useState(null);

  const [togglingId, setTogglingId] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const queryParams = {
    limit: 100,
    offset: 1,
    name: debouncedSearch,
    address: "",
    status: filterStatus || "",
  };

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["branches", queryParams],
    queryFn: () => getCabangService(queryParams),
    placeholderData: keepPreviousData,
  });

  const cabangData = data?.data?.dataBranch ?? [];

  // Filter tambahan di client untuk pencarian yang juga mencocokkan kode
  // (karena API mungkin cuma filter by "name")
  const filtered = useMemo(() => {
    return cabangData.filter((u) => {
      const matchKode = !debouncedSearch || u.branchcode?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchSearch = !debouncedSearch ||
        u.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        matchKode;
      return matchSearch;
    });
  }, [cabangData, debouncedSearch]);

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

  const statusOptions = [
    { label: "Aktif", value: "ACTIVE" },
    { label: "Nonaktif", value: "INACTIVE" },
  ];

  const handleToggleOperasional = async (row) => {
    setTogglingId(row.id);
    try {
      const newStatus = row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await updateCabangService({ id: row.id, status: newStatus });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    } catch (err) {
      showAlert(
        "warning",
        "Gagal memperbarui status operasional",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    } finally {
      setTogglingId(null);
    }
  };

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "branchcode",
      header: "Kode Cabang",
      accessor: "branchcode",
      sortable: false,
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "name",
      header: "Nama Cabang",
      accessor: "name",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "employeeCount",
      header: "Jumlah Pegawai",
      accessor: "employeeCount", // ASUMSI: sesuaikan nama field aslinya dari getCabangService
      render: (val) => <span className="text-(--text-medium-emphasis)">{val ?? "0 Pegawai"}</span>,
    },
    {
      key: "status",
      header: "Status Cabang",
      accessor: "status",
      sortable: false,
      render: (val) => (
        <Badge
          label={val === "ACTIVE" ? "Aktif" : "Non Aktif"}
          tone={val === "ACTIVE" ? "success" : "danger"}
          variant="outline"
          size="small"
        />
      ),
    },
  ];

  const rowActions = [
    { key: "detail", label: "Detail", onClick: (row) => { setDetailTarget(row); setIsModalDetailOpen(true); } },
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRow(row); setIsModalEditOpen(true); } },
    { key: "qr", label: "QR Code", icon: QrCodeIcon, onClick: (row) => { setQrTarget(row); setIsModalQrOpen(true); } },
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
  ];

  const handleCreateCabang = async (form) => {
    try {
      await createCabangService(form);
      showAlert("success", "Berhasil", "Cabang baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      setIsModalOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menambah cabang",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleUpdateCabang = async (form) => {
  try {
    await updateCabangService(form);

    showAlert("success", "Berhasil", "Data cabang berhasil diperbarui.");
    queryClient.invalidateQueries({ queryKey: ["branches"] });
    setIsModalEditOpen(false);
  } catch (err) {
    showAlert(
      "warning",
      "Gagal memperbarui cabang",
      err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
    );
  }
};

  const handleDeleteCabang = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCabangService(deleteTarget.id);
      showAlert("success", "Berhasil", `Cabang ${deleteTarget.name} berhasil dihapus.`);
      queryClient.invalidateQueries({ queryKey: ["branches"] });
      setIsModalDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menghapus cabang",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const viewState = isError
    ? "error"
    : !isLoading && cabangData.length === 0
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

      <Topbar breadcrumbs={["Management Cabang"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Manajemen Cabang</h4>

          {/* Toolbar: search + filter + tombol Tambah Data, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari cabang..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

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

              <Button
                variant="primary"
                size="medium"
                leftIcon={PlusIcon}
                className="ml-auto shrink-0"
                onClick={() => setIsModalOpen(true)}
              >
                Tambah Cabang
              </Button>
            </div>
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data cabang</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data cabang</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan cabang baru</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Cabang tidak ditemukan</p>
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

      {/* Modal tambah cabang */}
      <ModalTambahCabang
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateCabang}
      />
      {/* Modal Edit */}
      <ModalEditCabang
        open={isModalEditOpen}
        onClose={() => setIsModalEditOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateCabang}
      />
      {/* Modal Delete */}
      <ModalConfirm
        open={isModalDeleteOpen}
        onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
        onConfirm={handleDeleteCabang}
        title="Hapus Cabang"
        description={`Yakin ingin menghapus ${deleteTarget?.name ?? "cabang ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeleting}
        variant="danger"
        illustration={
            <img
            src={deleteIllustration}
            alt=""
            className="h-28 w-28 object-contain"
          />
        }
      />
      {/* Modal Detail */}
      <ModalDetailCabang
        open={isModalDetailOpen}
        onClose={() => { setIsModalDetailOpen(false); setDetailTarget(null); }}
        data={detailTarget}
      />
      {/* Modal QR Code */}
      <ModalQrCabang
        open={isModalQrOpen}
        onClose={() => { setIsModalQrOpen(false); setQrTarget(null); }}
        branch={qrTarget}
        showAlert={showAlert}
      />
    </div>
  );
}

export default ManajemenCabangPage;