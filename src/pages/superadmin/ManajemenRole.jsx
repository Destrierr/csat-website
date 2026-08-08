import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Alert from "../../components/alert/Alert";
import ModalTambahRole from "../../components/modal/superadmin/ModalTambahRole";
import ModalEditRole from "../../components/modal/superadmin/ModalEditRole";
import { ModalConfirm } from "../../components/modal/Modal";
import { createRoleService, getRoleService, updateRoleService, deleteRoleService } from "../../services/superadmin/role/crudRole";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";
import deleteIllustration from "../../assets/warning.png";

function ManajemenRolePage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [filterRole, setFilterRole] = useState(null);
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
    rolename: debouncedSearch,
    status: filterStatus || "",
  };

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ["roles", queryParams],
    queryFn: () => getRoleService(queryParams),
    placeholderData: keepPreviousData,
  });

  const roleData = data?.data?.dataRole ?? [];

  // Filter tambahan di client untuk pencarian yang juga mencocokkan kode
  // (karena API mungkin cuma filter by "rolename")
  const filtered = useMemo(() => {
    return roleData.filter((u) => {
      const matchKode = !debouncedSearch || u.code?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchSearch = !debouncedSearch ||
        u.rolename?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        matchKode;
      const matchRole = !filterRole || u.rolename === filterRole;
      return matchSearch && matchRole;
    });
  }, [roleData, debouncedSearch, filterRole]);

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
      key: "rolename",
      header: "Role",
      accessor: "rolename",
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
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
  ];

  const handleCreateRole = async (form) => {
    try {
      await createRoleService(form);
      showAlert("success", "Berhasil", "Role baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setIsModalOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menambah role",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleUpdateRole = async (form) => {
    try {
      await updateRoleService({
        id: form.id,
        rolename: form.rolename,
        status: form.status,
      });
      showAlert("success", "Berhasil", "Data role berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setIsModalEditOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal memperbarui role",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleDeleteRole = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteRoleService(deleteTarget.id);
      showAlert("success", "Berhasil", `Role ${deleteTarget.rolename} berhasil dihapus.`);
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      setIsModalDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menghapus role",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const viewState = isError
    ? "error"
    : !isLoading && roleData.length === 0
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

      <Topbar breadcrumbs={["Manajemen Role"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Daftar Role</h4>

          {/* Toolbar: search + tombol Tambah Role, satu baris sejajar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText=""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari role..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Button
                variant="primary"
                size="medium"
                leftIcon={PlusIcon}
                className="ml-auto shrink-0"
                onClick={() => setIsModalOpen(true)}
              >
                Tambah Role
              </Button>
            </div>
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data role</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data role</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan role baru</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Role tidak ditemukan</p>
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
              Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{roleData.length}</span> role
            </p>
            {isFetching && !isLoading && (
              <span className="b4 text-(--text-active)">Memperbarui...</span>
            )}
          </div>
        </div>
      </div>

      {/* Modal Tambah */}
      <ModalTambahRole
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateRole}
      />
      {/* Modal Edit */}
      <ModalEditRole
        open={isModalEditOpen}
        onClose={() => setIsModalEditOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateRole}
      />
      {/* Modal Delete */}
      <ModalConfirm
        open={isModalDeleteOpen}
        onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
        onConfirm={handleDeleteRole}
        title="Hapus Role"
        description={`Yakin ingin menghapus ${deleteTarget?.rolename ?? "role ini"}? Tindakan ini tidak dapat dibatalkan.`}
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

export default ManajemenRolePage;