import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Input from "../../components/input/Input";
import Alert from "../../components/alert/Alert";
import Badge from "../../components/badge/Badge";
import { ModalConfirm } from "../../components/modal/Modal";
import ModalTambahKategoriPenilaianPegawai from "../../components/modal/superadmin/ModalTambahKategoriPenilaian";
import ModalEditKategoriPenilaian from "../../components/modal/superadmin/ModalEditKategoriPenilaian";
import {
  createKategoriPenilaianPegawaiService,
  getKategoriPenilaianPegawaiService,
  updateKategoriPenilaianPegawaiService,
  deleteKategoriPenilaianPegawaiService,
} from "../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";
import { useDebounce } from "../../data/hooks/useDebounce";
import deleteIllustration from "../../assets/warning.png";

function ManajemenKategoriPenilaianPage() {
  const queryClient = useQueryClient();
  
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const queryParams = {
    limit: 10,
    offset: 1,
    name: debouncedSearch,
    status: "",
  };
    
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useQuery({
    queryKey: ["kategoriPenilaianPegawai", queryParams],
    queryFn: () => getKategoriPenilaianPegawaiService(queryParams),
    placeholderData: keepPreviousData,
  });

  const kategoriData = data?.data?.dataSubCategory ?? [];
  const totalKategori = data?.total ?? kategoriData.length;

  const filtered = useMemo(() => {
      return kategoriData.filter((k) => {
        const matchSearch = !debouncedSearch ||
          u.name?.toLowerCase().includes(debouncedSearch.toLowerCase());  
        return matchSearch;
      });
    }, [kategoriData, debouncedSearch]);

  const columns = [
    {
      key: "name",
      header: "Aspek penilaian",
      accessor: "name",
      sortable: false,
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
        { key: "update", label: "Edit",   onClick: (row) => { setSelectedRow(row); setIsModalEditOpen(true); }   },
        { key: "delete", label: "Hapus",  onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
      ];

  const handleCreateKategoriPenilaianPegawai = async (form) => {
      try {
        await createKategoriPenilaianPegawaiService(form);
        showAlert("success", "Berhasil", "Kategori penilaian baru berhasil ditambahkan.");
        queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawai"] });
        setIsModalOpen(false);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal menambah kategori",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      }
    };  
    
     const handleUpdateKategoriPenilaian = async (form) => {
        try {
          await updateKategoriPenilaianPegawaiService({
            id: form.id,
            name: form.name,
            status: form.status,
          });
          showAlert("success", "Berhasil", "Data kategori penilaian berhasil diperbarui.");
          queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawai"] });
          setIsModalEditOpen(false);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal memperbarui kategori penilaian",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };
      
      const handleDeleteKategoriPenilaian = async () => {
                if (!deleteTarget) return;
                setIsDeleting(true);
                try {
                  await deleteKategoriPenilaianPegawaiService(deleteTarget.id);
                  showAlert("success", "Berhasil", `Kategori Penilaian ${deleteTarget.name} berhasil dihapus.`);
                  queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawai"] });
                  setIsModalDeleteOpen(false);
                  setDeleteTarget(null);
                } catch (err) {
                  showAlert(
                    "warning",
                    "Gagal menghapus kategori penilaian",
                    err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
                  );
                } finally {
                  setIsDeleting(false);
                }
              };
      

  return (
    <div className="flex h-full flex-col">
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

      <Topbar
        breadcrumbs={[
          "Manajemen Pertanyaan",
          "Penilaian Petugas",
        ]}
      />

      <div className="flex-1 overflow-y-auto bg-(--bg-page) px-8 py-7">
        {/* Page Header */}
        <div className="mb-7">
          <h3 className="font-bold text-(--text-high-emphasis)">
            Manajemen Penilaian Pegawai
          </h3>

          <p className="b4 mt-1 text-(--text-medium-emphasis)">
            Kelola aspek dan kategori penilaian pegawai.
          </p>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
          {/* Card Header */}
          <div className="flex items-center justify-between bg-white px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
                <UserGroupIcon className="h-5 w-5 text-blue-600" />
              </div>

              <div>
                <h4 className="font-semibold text-(--text-high-emphasis)">
                  Aspek dan Kategori Penilaian
                </h4>

                <p className="b4 text-(--text-medium-emphasis)">
                  Kelola aspek dan kategori penilaian pegawai.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="medium"
              leftIcon={PlusIcon}
              onClick={() => setIsModalOpen(true)}
            >
              Tambah Aspek Penilaian
            </Button>
          </div>

          {/* Search */}
          <div className="border-t border-(--border) px-6 py-4">
            <div className="w-full max-w-sm">
              <Input
                label=""
                helperText=""
                size="medium"
                leftIcon={MagnifyingGlassIcon}
                placeholder="Cari..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Table */}
          <div className="p-4">
            {isError ? (
              <p className="b4 text-(--text-danger) px-2 py-6 text-center">
                Gagal memuat data: {error?.message || "Coba muat ulang halaman."}
              </p>
            ) : (
            <Table
              columns={columns}
              data={filtered}
              loading={isLoading}
              rowKey="id"
              selectable={false}
              rowActions={rowActions}
              actionsHeader="Aksi"
              defaultSort={{
                key: "name",
                direction: "asc",
              }}
            />
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-(--border) px-6 py-3">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {filtered.length}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {kategoriData.length}
              </span>{" "}
              kategori
            </p>
          </div>
        </div>
      </div>
      {/* Modal tambah kategori */}
       <ModalTambahKategoriPenilaianPegawai
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateKategoriPenilaianPegawai}
      />

      {/* Modal Edit */}
      <ModalEditKategoriPenilaian
        open={isModalEditOpen}
        onClose={() => setIsModalEditOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateKategoriPenilaian}
      />

      {/* Modal Delete */}
        <ModalConfirm
          open={isModalDeleteOpen}
          onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
          onConfirm={handleDeleteKategoriPenilaian}
          title="Hapus Kategori Penilaian"
          description={`Yakin ingin menghapus kategori ${deleteTarget?.name ?? "kategori ini"}? Tindakan ini tidak dapat dibatalkan.`}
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

export default ManajemenKategoriPenilaianPage;