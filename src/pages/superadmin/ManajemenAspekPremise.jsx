import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  BuildingOffice2Icon,
  TagIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Input from "../../components/input/Input";
import Alert from "../../components/alert/Alert";
import Badge from "../../components/badge/Badge";
import { ModalConfirm } from "../../components/modal/Modal";
import ModalTambahAspekPremise from "../../components/modal/superadmin/ModalTambahAspekPremise";
import ModalTambahKategoriPremise from "../../components/modal/superadmin/ModalTambahKategoriPremise";
import ModalEditAspekPremise from "../../components/modal/superadmin/ModalEditAspekPremise";
import ModalEditKategoriPremise from "../../components/modal/superadmin/ModalEditKategoriPremise";
import {
  createKategoriPremiseService,
  createSubKategoriPremiseService,
  getKategoriPremiseService,
  getSubKategoriPremiseService,
  updateKategoriPremiseService,
  updateSubKategoriPremiseService,
  deleteKategoriPremiseService,
  deleteSubKategoriPremiseService,
} from "../../services/superadmin/pertanyaan/crudKategoriPremise";
import { useDebounce } from "../../data/hooks/useDebounce";
import deleteIllustration from "../../assets/warning.png";

function ManajemenAspekPremisePage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalTambahKategoriOpen, setIsModalTambahKategoriOpen] = useState(false);
  const [isModalEditKategoriOpen, setIsModalEditKategoriOpen] = useState(false);
  const [isModalEditAspekOpen, setIsModalEditAspekOpen] = useState(false);
  const [isModalDeleteAspekOpen, setIsModalDeleteAspekOpen] = useState(false);
  const [deleteTargetAspek, setDeleteTargetAspek] = useState(null);
  const [isDeletingAspek, setIsDeletingAspek] = useState(false);
  const [isModalDeleteKategoriOpen, setIsModalDeleteKategoriOpen] = useState(false);
  const [deleteTargetKategori, setDeleteTargetKategori] = useState(null);
  const [isDeletingKategori, setIsDeletingKategori] = useState(false);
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

  // Query 1: Aspek Premise (Card 1)
  const {
    data: kategoriData,
    isLoading: isLoadingKategori,
    isError: isErrorKategori,
    error: errorKategori,
  } = useQuery({
    queryKey: ["kategoriPremise", queryParams],
    queryFn: () => getKategoriPremiseService(queryParams),
    placeholderData: keepPreviousData,
  });

  // Query 2: Kategori Premise (Card 2)
  const {
    data: subKategoriData,
    isLoading: isLoadingSubKategori,
    isError: isErrorSubKategori,
    error: errorSubKategori,
  } = useQuery({
    queryKey: ["subKategoriPremise", queryParams],
    queryFn: () => getSubKategoriPremiseService(queryParams),
    placeholderData: keepPreviousData,
  });

  // Normalisasi data dari masing-masing response API
  const kategoriList = kategoriData?.data?.dataCategory ?? [];
  const totalKategori = kategoriData?.total ?? kategoriList.length;

  const subKategoriList = subKategoriData?.data?.dataSubCategory ?? [];
  const totalSubKategori = subKategoriData?.total ?? subKategoriList.length;

  const filteredKategori = useMemo(() => {
    return kategoriList.filter(
      (k) =>
        !debouncedSearch ||
        k.name?.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );
  }, [kategoriList, debouncedSearch]);

  const filteredSubKategori = useMemo(() => {
    return subKategoriList.filter(
      (k) =>
        !debouncedSearch ||
        k.name?.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );
  }, [subKategoriList, debouncedSearch]);

  const columns = [
    {
      key: "name",
      header: "Aspek Premise",
      accessor: "name",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "description",
      header: "Deskripsi",
      accessor: "description",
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

  const columns2 = [
    {
      key: "name",
      header: "Kategori Premise",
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

  // Row actions untuk tabel Aspek Premise (Card 1)
  const rowActionsAspekPremise = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRow(row); setIsModalEditAspekOpen(true); } },
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTargetAspek(row); setIsModalDeleteAspekOpen(true); } },
  ];

  // Row actions untuk tabel Kategori Premise (Card 2)
  const rowActionsKategoriPremise = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRow(row); setIsModalEditKategoriOpen(true); } },
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTargetKategori(row); setIsModalDeleteKategoriOpen(true); } },
  ];

  const handleCreateAspekPremise = async (form) => {
    try {
      await createKategoriPremiseService(form);
      showAlert("success", "Berhasil", "Aspek premise baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["kategoriPremise"] });
      setIsModalOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menambah aspek premise",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

  const handleCreateKategoriPremise = async (form) => {
    try {
      await createSubKategoriPremiseService(form);
      showAlert("success", "Berhasil", "Kategori premise baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["subKategoriPremise"] });
      setIsModalTambahKategoriOpen(false);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal menambah kategori premise",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    }
  };

   const handleUpdateAspekPremise = async (form) => {
          try {
            await updateKategoriPremiseService({
              id: form.id,
              name: form.name,
              description: form.description,
              status: form.status,           
            });
            showAlert("success", "Berhasil", "Data kategori penilaian berhasil diperbarui.");
            queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawai"] });
            setIsModalEditAspekOpen(false);
          } catch (err) {
            showAlert(
              "warning",
              "Gagal memperbarui kategori penilaian",
              err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
            );
          }
        };

    const handleUpdateKategoriPremise = async (form) => {
          try {
            await updateSubKategoriPremiseService({
              id: form.id,
              name: form.name,
              status: form.status,
            });
            showAlert("success", "Berhasil", "Data kategori penilaian berhasil diperbarui.");
            queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawai"] });
            setIsModalEditKategoriOpen(false);
          } catch (err) {
            showAlert(
            "warning",
            "Gagal memperbarui kategori penilaian",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };

    const handleDeleteAspekPremise = async () => {
      if (!deleteTargetAspek) return;
      setIsDeletingAspek(true);
      try {
        await deleteKategoriPremiseService(deleteTargetAspek.id);
        showAlert("success", "Berhasil", `${deleteTargetAspek.name} berhasil dihapus.`);
        queryClient.invalidateQueries({ queryKey: ["kategoriPremise"] });
        setIsModalDeleteAspekOpen(false);
        setDeleteTargetAspek(null);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal menghapus data",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      } finally {
        setIsDeletingAspek(false);
      }
    };

    const handleDeleteKategoriPremise = async () => {
      if (!deleteTargetKategori) return;
      setIsDeletingKategori(true);
      try {
        await deleteSubKategoriPremiseService(deleteTargetKategori.id);
        showAlert("success", "Berhasil", `${deleteTargetKategori.name} berhasil dihapus.`);
        queryClient.invalidateQueries({ queryKey: ["subKategoriPremise"] });
        setIsModalDeleteKategoriOpen(false);
        setDeleteTargetKategori(null);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal menghapus data",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      } finally {
        setIsDeletingKategori(false);
      }
    };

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

      <Topbar breadcrumbs={["Manajemen Pertanyaan", "Penilaian Aspek Premise"]} />

      <div className="flex-1 overflow-y-auto bg-(--bg-page) px-8 py-7">
        {/* Page Header */}
        <div className="mb-7">
          <h3 className="font-bold text-(--text-high-emphasis)">Manajemen Premise</h3>
          <p className="b4 mt-1 text-(--text-medium-emphasis)">
            Kelola aspek dan kategori premise.
          </p>
        </div>

        {/* Card 1: Aspek Premise */}
        <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
          <div className="flex items-center justify-between bg-white px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
                <UserGroupIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-(--text-high-emphasis)">Aspek Premise</h4>
                <p className="b4 text-(--text-medium-emphasis)">Kelola aspek premise.</p>
              </div>
            </div>

            <Button
              variant="primary"
              size="medium"
              leftIcon={PlusIcon}
              onClick={() => setIsModalOpen(true)}
            >
              Tambah Aspek Premise
            </Button>
          </div>

          {/* Search */}
          <div className="flex items-center gap-3 px-6 py-4 border-t border-(--border)">
            <div className="w-full max-w-xs">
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
            {isErrorKategori ? (
              <p className="b4 text-(--text-danger) px-2 py-6 text-center">
                Gagal memuat data aspek premise: {errorKategori?.message || "Coba muat ulang halaman."}
              </p>
            ) : (
              <Table
                columns={columns}
                data={filteredKategori}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActionsAspekPremise}
                actionsHeader="Aksi"
                defaultSort={{ key: "name", direction: "asc" }}
              />
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-(--border)">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {filteredKategori.length}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {kategoriList.length}
              </span>{" "}
              kategori
            </p>
          </div>
        </div>

        {/* Card 2: Kategori Premise */}
        <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg) mt-6">
          <div className="flex items-center justify-between bg-white px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
                <UserGroupIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-(--text-high-emphasis)">Kategori Premise</h4>
                <p className="b4 text-(--text-medium-emphasis)">Kelola kategori premise.</p>
              </div>
            </div>

            <Button
              variant="primary"
              size="medium"
              leftIcon={PlusIcon}
              onClick={() => setIsModalTambahKategoriOpen(true)}
            >
              Tambah Kategori Premise
            </Button>
          </div>

          {/* Search */}
          <div className="flex items-center gap-3 px-6 py-4 border-t border-(--border)">
            <div className="w-full max-w-xs">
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
            {isErrorSubKategori ? (
              <p className="b4 text-(--text-danger) px-2 py-6 text-center">
                Gagal memuat data kategori premise: {errorSubKategori?.message || "Coba muat ulang halaman."}
              </p>
            ) : (
              <Table
                columns={columns2}
                data={filteredSubKategori}
                loading={isLoading}
                rowKey="id"
                selectable={false}
                rowActions={rowActionsKategoriPremise}
                actionsHeader="Aksi"
                defaultSort={{ key: "name", direction: "asc" }}
              />
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-(--border)">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {filteredSubKategori.length}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">
                {subKategoriList.length}
              </span>{" "}
              sub kategori
            </p>
          </div>
        </div>
      </div>

      {/* Modal tambah aspek premise */}
      <ModalTambahAspekPremise
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateAspekPremise}
      />

      {/* Modal tambah kategori premise */}
      <ModalTambahKategoriPremise
        open={isModalTambahKategoriOpen}
        onClose={() => setIsModalTambahKategoriOpen(false)}
        onSubmit={handleCreateKategoriPremise}
      />

      {/* Modal Edit */}
      <ModalEditKategoriPremise
        open={isModalEditKategoriOpen}
        onClose={() => setIsModalEditKategoriOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateKategoriPremise}
      />

      {/* Modal Edit */}
      <ModalEditAspekPremise
        open={isModalEditAspekOpen}
        onClose={() => setIsModalEditAspekOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateAspekPremise}
      />

      {/* Modal Delete */}
      <ModalConfirm
        headerVariant="accent"
        open={isModalDeleteAspekOpen}
        onClose={() => { setIsModalDeleteAspekOpen(false); setDeleteTargetAspek(null); }}
        onConfirm={handleDeleteAspekPremise}
        title="Hapus Data"
        description={`Yakin ingin menghapus aspek ${deleteTargetAspek?.name ?? "data ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeletingAspek}
        variant="danger"
        illustration={
                  <img
                    src={deleteIllustration}
                    alt=""
                    className="h-28 w-28 object-contain"
                  />
                }
      />

      {/* Modal Delete */}
      <ModalConfirm
        headerVariant="accent"
        open={isModalDeleteKategoriOpen}
        onClose={() => { setIsModalDeleteKategoriOpen(false); setDeleteTargetKategori(null); }}
        onConfirm={handleDeleteKategoriPremise}
        title="Hapus Data"
        description={`Yakin ingin menghapus kategori ${deleteTargetKategori?.name ?? "data ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeletingKategori}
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

export default ManajemenAspekPremisePage;