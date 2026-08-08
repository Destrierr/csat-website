import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Alert from "../../components/alert/Alert";
import ModalTambahPosisi from "../../components/modal/superadmin/ModalTambahPosisi";
import ModalEditPosisi from "../../components/modal/superadmin/ModalEditPosisi";
import { ModalConfirm } from "../../components/modal/Modal";
import { getPosisiService, createPosisiService, updatePosisiService, deletePosisiService } from "../../services/superadmin/posisi/crudPosisi";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";
import deleteIllustration from "../../assets/warning.png";

function ManajemenPosisiPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [filterPosisi, setFilterPosisi] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const queryParams = {
    limit: 100,
    offset: 1,
    name: debouncedSearch,
    status: filterStatus || "",
  };

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["posisi", queryParams],
    queryFn: () => getPosisiService(queryParams),
    placeholderData: keepPreviousData,
  });

  const posisiData = data?.data?.dataPosisi ?? [];

  // Filter tambahan di client untuk pencarian yang juga mencocokkan kode
  // (karena API mungkin cuma filter by "name")
  const filtered = useMemo(() => {
    return posisiData.filter((u) => {
      const matchKode = !debouncedSearch || u.code?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchSearch = !debouncedSearch ||
        u.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        matchKode;
      const matchPosisi = !filterPosisi || u.name === filterPosisi;
      return matchSearch && matchPosisi;
    });
  }, [posisiData, debouncedSearch, filterPosisi]);

  // Nomor urut dihitung dari index hasil filter, supaya tetap 1,2,3,... walau ada filter/search aktif.
  const filteredWithNumber = useMemo(
    () => filtered.map((item, idx) => ({ ...item, no: idx + 1 })),
    [filtered]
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
      header: "Posisi",
      accessor: "name",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "status",
      header: "Status",
      accessor: "status",
      sortable: false,
      render: (val) => (
        <Badge
          label={val === "ACTIVE" ? "Aktif" : "Nonaktif"}
          tone={val === "ACTIVE" ? "success" : "neutral"}
          variant="outline"
          size="small"
        />
      ),
    },
  ];

  const rowActions = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRow(row); setIsModalEditOpen(true); } },
    // { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
  ];

  const handleCreatePosisi = async (form) => {
    try {
      await createPosisiService(form);
      showAlert("success", "Berhasil", "Posisi baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["posisi"] });
      setIsModalOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menambah posisi",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleUpdatePosisi = async (form) => {
    try {
      await updatePosisiService({
        id: form.id,
        name: form.name,
        status: form.status,
      });
      showAlert("success", "Berhasil", "Data posisi berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["posisi"] });
      setIsModalEditOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal memperbarui posisi",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleDeletePosisi = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deletePosisiService(deleteTarget.id);
      showAlert("success", "Berhasil", `Posisi ${deleteTarget.name} berhasil dihapus.`);
      queryClient.invalidateQueries({ queryKey: ["posisi"] });
      setIsModalDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menghapus posisi",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const viewState = isError
    ? "error"
    : !isLoading && posisiData.length === 0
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

      <Topbar breadcrumbs={["Manajemen Posisi"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Daftar Posisi</h4>

          {/* Toolbar: search + tombol Tambah Posisi, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari posisi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* <Button
                variant="primary"
                size="medium"
                leftIcon={PlusIcon}
                className="ml-auto shrink-0"
                onClick={() => setIsModalOpen(true)}
              >
                Tambah Posisi
              </Button> */}
            </div>
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data posisi</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data posisi</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan posisi baru</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Posisi tidak ditemukan</p>
                <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian yang digunakan</p>
              </div>
            </div>
          )}

          {(viewState === "table" || isLoading) && (
            <div className="p-4">
              <Table
                columns={columns}
                data={filteredWithNumber}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActions}
                actionsHeader="Aksi"
              />
            </div>
          )}

          {/* Footer */}
          <div className="px-6 py-3 border-t border-(--border) flex items-center justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              {/* Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> dari{" "} */}
              Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{posisiData.length}</span> posisi
            </p>
            {isFetching && !isLoading && (
              <span className="b4 text-(--text-active)">Memperbarui...</span>
            )}
          </div>
        </div>
      </div>

      {/* Modal Tambah */}
      <ModalTambahPosisi
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreatePosisi}
      />
      {/* Modal Edit */}
      <ModalEditPosisi
        open={isModalEditOpen}
        onClose={() => setIsModalEditOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdatePosisi}
      />
      {/* Modal Delete */}
      <ModalConfirm
        open={isModalDeleteOpen}
        onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
        onConfirm={handleDeletePosisi}
        title="Hapus Posisi"
        description={`Yakin ingin menghapus ${deleteTarget?.name ?? "posisi ini"}? Tindakan ini tidak dapat dibatalkan.`}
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
    </div>
  );
}

export default ManajemenPosisiPage;