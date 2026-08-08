import { useState, useMemo, useEffect } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import Alert from "../../components/alert/Alert";
import Pagination from "../../components/pagination/Pagination";
import ModalTambahUser from "../../components/modal/superadmin/ModalTambahUser";
import ModalDetailuser from "../../components/modal/superadmin/ModalDetailUser"
import ModalEditUserCabang from "../../components/modal/superadmin/ModalEditUser";
import ModalUbahPasswordUserCabang from "../../components/modal/superadmin/ModalUbahPasswordUserCabang";
import { ModalConfirm } from "../../components/modal/Modal";
import { createUserCabangService, getUserCabangService, updateUserCabangService, deleteUserCabangService, ubahPasswordUserCabangService } from "../../services/superadmin/user/crudUserAdmin";
import { getRoleService } from "../../services/superadmin/role/crudRole";
import { useDebounce } from "../../data/hooks/useDebounce";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";
import deleteIllustration from "../../assets/warning.png";

const roleTone = (role) => {
  switch (role) {
    case "Admin Cabang":
      return "success";
    case "Pemimpin Cabang":
      return "warning";
    case "Super Admin OPR":
      return "info";
    default:
      return "default";
  }
};

function ManajemenUserCabangPage() {
  const queryClient = useQueryClient(); 

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const [filterCabang, setFilterCabang] = useState(null);
  const [filterRole,   setFilterRole]   = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [isModalChangePasswordOpen, setIsModalChangePasswordOpen] = useState(false);
  const [changePasswordTarget, setChangePasswordTarget] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const queryParams = {
  limit: 100,
  offset: 1,
  name: debouncedSearch,
  username: "",
  rolename: filterRole || "",  
  branchname: filterCabang || "",
  status: "",
};
  
    const {
      data,
      isLoading,
      isError,
      error,
      isFetching,
    } = useQuery({
      queryKey: ["userCabang", queryParams],
      queryFn: () => getUserCabangService(queryParams),
      placeholderData: keepPreviousData,
    });
  
    const userCabangData = data?.data?.dataUser ?? []; 
    const totalUserCabang = data?.total ?? userCabangData.length;

    const roleQueryParams = { limit: 100, offset: 1, name: "", status: "" };

    const { data: roleData, isLoading: isLoadingRole } = useQuery({
      queryKey: ["roles", roleQueryParams],
      queryFn: () => getRoleService(roleQueryParams),
      placeholderData: keepPreviousData,
    });

    const roleList = roleData?.data?.dataRole ?? [];
    

  // Filter tambahan di client untuk dropdown "Semua Cabang" (filter exact-match nama)
    // dan untuk pencarian yang juga mencocokkan kode (karena API mungkin cuma filter by "name")
    const filtered = useMemo(() => {
      return userCabangData.filter((u) => {
        const matchSearch = !debouncedSearch ||
          u.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
          u.username?.toLowerCase().includes(debouncedSearch.toLowerCase());
        const matchRole = !filterRole || u.rolename === filterRole;
        const matchCabang = !filterCabang || u.branchname === filterCabang;
        return matchSearch && matchRole && matchCabang;
      });
    }, [userCabangData, debouncedSearch, filterRole, filterCabang]);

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
      () => [...new Set(userCabangData.map((u) => u.branchname))].map((c) => ({ label: c, value: c })),
      [userCabangData]
    );

    const roleOptions = useMemo(
      () => roleList.map((r) => ({ label: r.rolename, value: r.rolename })),
      [roleList]
    );

    const getInitials = (nama = "") =>
      nama.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]).join("").toUpperCase();

    const avatarColor = (nama) => {
      const colors = [
        "bg-blue-100 text-blue-600",
        "bg-purple-100 text-purple-600",
        "bg-green-100 text-green-600",
        "bg-amber-100 text-amber-600",
        "bg-red-100 text-red-600",
        "bg-pink-100 text-pink-600",
      ];
      return colors[nama.charCodeAt(0) % colors.length];
    };

    const columns = [
      {
        key: "no",
        header: "No",
        accessor: "no",
        render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
      },
      {
        key: "name",
        header: "Nama User",
        accessor: "name",
        sortable: false,
        render: (val) => (
          <div className="flex items-center gap-3">
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarColor(val)}`}>
              {getInitials(val)}
            </div>
            <span className="b3 text-(--text-high-emphasis)">{val}</span>
          </div>
        ),
      },
      {
        key: "branchname",
        header: "Nama Kantor",
        accessor: "branchname",
        sortable: false,
        render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
      },
      {
        key: "rolename",
        header: "Role",
        accessor: "rolename",
        sortable: false,
        render: (val) => <Badge label={val} tone={roleTone(val)} variant="outline" size="small" />,
      },
    ];

    const rowActions = [
      { key: "detail",         label: "Detail",         onClick: (row) => { setDetailTarget(row); setIsModalDetailOpen(true); } },
      { key: "update",         label: "Edit",           onClick: (row) => { setSelectedRow(row); setIsModalEditOpen(true); } },
      { key: "password",       label: "Ubah Password",  onClick: (row) => { setChangePasswordTarget(row); setIsModalChangePasswordOpen(true); } },
      { key: "delete",         label: "Hapus",          onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
    ];

      const handleCreateUserCabang = async (form) => {
        try {
          await createUserCabangService(form);
          showAlert("success", "Berhasil", "Admin cabang baru berhasil ditambahkan.");
          queryClient.invalidateQueries({ queryKey: ["userCabang"] });
          setIsModalOpen(false);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal menambah admin cabang",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };

      const handleUpdateUserCabang = async (form) => {
        try {
          await updateUserCabangService(form);
          showAlert("success", "Berhasil", "Data user berhasil diperbarui.");
          queryClient.invalidateQueries({ queryKey: ["userCabang"] });
          setIsModalEditOpen(false);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal memperbarui user",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };

      const handleChangePasswordUserCabang = async (form) => {
        try {
          await ubahPasswordUserCabangService(form);
          showAlert("success", "Berhasil", "Password user berhasil diperbarui.");
          queryClient.invalidateQueries({ queryKey: ["userCabang"] });
          setIsModalChangePasswordOpen(false);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal memperbarui password",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };

      const handleDeleteUserCabang = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
          await deleteUserCabangService(deleteTarget.id);
          showAlert("success", "Berhasil", `User ${deleteTarget.name} berhasil dihapus.`);
          queryClient.invalidateQueries({ queryKey: ["userCabang"] });
          setIsModalDeleteOpen(false);
          setDeleteTarget(null);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal menghapus user",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        } finally {
          setIsDeleting(false);
        }
      };

  const viewState = isError
    ? "error"
    : !isLoading && userCabangData.length === 0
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

      <Topbar breadcrumbs={["Manajemen user"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">

        {/* Card besar: heading + toolbar + table + footer, semua dalam satu wrapper */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <h4 className="mb-4 px-6 py-3 text-lg font-bold text-(--text-high-emphasis)">Manajemen User</h4>

          {/* Toolbar: search + filter + tombol Buat User, satu baris sejajar */}
           <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-4 border-b border-(--border)">
              <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* Search */}
              <div className="w-full max-w-xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
                <Input
                  size="medium"
                  helperText = ""
                  leftIcon={MagnifyingGlassIcon}
                  placeholder="Cari user..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

            <div className="shrink-0">
              <Dropdown
                options={roleOptions}
                value={filterRole}
                onChange={(option) => setFilterRole(option ? option.value : null)}
                placeholder="Semua Role"
                width="160px"
                size="medium"
                loading={isLoadingRole}
              />
            </div>

            <div className="shrink-0">
              <Dropdown
                options={cabangOptions}
                value={filterCabang}
                onChange={(option) => setFilterCabang(option ? option.value : null)}
                placeholder="Semua Cabang"
                width="190px"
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
              Buat User
            </Button>
          </div>
          </div>

          {/* Table */}
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data user</p>
                <p className="b4 text-(--text-low-emphasis)">{error?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data user</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan membuat user baru</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">User tidak ditemukan</p>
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
              Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> user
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

      {/* Modal tambah user */}
       <ModalTambahUser
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateUserCabang}
      />
      {/* Modal Detail */}
      <ModalDetailuser
        open={isModalDetailOpen}
        onClose={() => { setIsModalDetailOpen(false); setDetailTarget(null); }}
        data={detailTarget}
      />
      {/* Modal Edit user */}
      <ModalEditUserCabang
        open={isModalEditOpen}
        onClose={() => { setIsModalEditOpen(false); setSelectedRow(null); }}
        data={selectedRow}
        onSubmit={handleUpdateUserCabang}
      />
      {/* Modal Delete */}
      <ModalConfirm
        open={isModalDeleteOpen}
        onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
        onConfirm={handleDeleteUserCabang}
        title="Hapus User"
        description={`Yakin ingin menghapus ${deleteTarget?.name ?? "user ini"}? Tindakan ini tidak dapat dibatalkan.`}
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
      {/* Modal Change Password User */}
        <ModalUbahPasswordUserCabang
          open={isModalChangePasswordOpen}
          onClose={() => { setIsModalChangePasswordOpen(false); setChangePasswordTarget(null); }}
          data={changePasswordTarget}
          onSubmit={handleChangePasswordUserCabang}
        />
    </div>
  );
}

export default ManajemenUserCabangPage;