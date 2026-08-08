import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import Alert from "../../../components/alert/Alert";
import Badge from "../../../components/badge/Badge";
import ModalTambahAspekPremise from "../../../components/modal/superadmin/ModalTambahAspekPremise";
import ModalTambahKategoriPremise from "../../../components/modal/superadmin/ModalTambahKategoriPremise";
import ModalEditAspekPremise from "../../../components/modal/superadmin/ModalEditAspekPremise";
import ModalEditKategoriPremise from "../../../components/modal/superadmin/ModalEditKategoriPremise";
import { ModalConfirm } from "../../../components/modal/Modal";
import {
  createKategoriPremiseService,
  createSubKategoriPremiseService,
  getKategoriPremiseService,
  getSubKategoriPremiseService,
  updateKategoriPremiseService,
  updateSubKategoriPremiseService,
  deleteKategoriPremiseService,
  deleteSubKategoriPremiseService,
} from "../../../services/superadmin/pertanyaan/crudKategoriPremise";
import { useDebounce } from "../../../data/hooks/useDebounce";
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";
import deleteIllustration from "../../../assets/warning.png";

function PenilaianFasilitasTab() {
  const queryClient = useQueryClient();

  const [searchPremise, setSearchPremise] = useState("");
  const debouncedSearchPremise = useDebounce(searchPremise, 400);

  const [isModalTambahAspekOpen, setIsModalTambahAspekOpen] = useState(false);
  const [isModalTambahKategoriOpen, setIsModalTambahKategoriOpen] = useState(false);
  const [isModalEditAspekOpen, setIsModalEditAspekOpen] = useState(false);
  const [isModalEditKategoriOpen, setIsModalEditKategoriOpen] = useState(false);
  const [selectedRowPremise, setSelectedRowPremise] = useState(null);

  const [isModalDeleteAspekOpen, setIsModalDeleteAspekOpen] = useState(false);
  const [deleteTargetAspek, setDeleteTargetAspek] = useState(null);
  const [isDeletingAspek, setIsDeletingAspek] = useState(false);

  const [isModalDeleteKategoriOpen, setIsModalDeleteKategoriOpen] = useState(false);
  const [deleteTargetKategori, setDeleteTargetKategori] = useState(null);
  const [isDeletingKategori, setIsDeletingKategori] = useState(false);

  const [alert, setAlert] = useState(null);
  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const premiseQueryParams = { limit: 10, offset: 1, name: debouncedSearchPremise, status: "" };

  const {
    data: kategoriPremiseData,
    isLoading: isLoadingKategoriPremise,
    isError: isErrorKategoriPremise,
    error: errorKategoriPremise,
  } = useQuery({
    queryKey: ["kategoriPremise", premiseQueryParams],
    queryFn: () => getKategoriPremiseService(premiseQueryParams),
    placeholderData: keepPreviousData,
  });

  const {
    data: subKategoriPremiseDataTab,
    isLoading: isLoadingSubKategoriPremiseTab,
    isError: isErrorSubKategoriPremiseTab,
    error: errorSubKategoriPremiseTab,
  } = useQuery({
    queryKey: ["subKategoriPremise", premiseQueryParams],
    queryFn: () => getSubKategoriPremiseService(premiseQueryParams),
    placeholderData: keepPreviousData,
  });

  const kategoriPremiseList = kategoriPremiseData?.data?.dataCategory ?? [];
  const subKategoriPremiseListTab = subKategoriPremiseDataTab?.data?.dataSubCategory ?? [];

  const filteredKategoriPremise = useMemo(
    () => kategoriPremiseList.filter(
      (k) => !debouncedSearchPremise || k.name?.toLowerCase().includes(debouncedSearchPremise.toLowerCase())
    ),
    [kategoriPremiseList, debouncedSearchPremise]
  );

  const filteredSubKategoriPremiseTab = useMemo(
    () => subKategoriPremiseListTab.filter(
      (k) => !debouncedSearchPremise || k.name?.toLowerCase().includes(debouncedSearchPremise.toLowerCase())
    ),
    [subKategoriPremiseListTab, debouncedSearchPremise]
  );

  const premiseColumns = [
    { key: "name", header: "Fasilitas", accessor: "name", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "description", header: "Deskripsi", accessor: "description", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "status", header: "Status", accessor: "status", sortable: false,
      render: (val) => (
        <Badge label={val === "ACTIVE" ? "Aktif" : "Nonaktif"} tone={val === "ACTIVE" ? "success" : "neutral"} variant="outline" size="small" />
      ) },
  ];

  const premiseColumns2 = [
    { key: "name", header: "Kategori Penilaian", accessor: "name", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "status", header: "Status", accessor: "status", sortable: false,
      render: (val) => (
        <Badge label={val === "ACTIVE" ? "Aktif" : "Nonaktif"} tone={val === "ACTIVE" ? "success" : "neutral"} variant="outline" size="small" />
      ) },
  ];

  const rowActionsAspekPremise = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRowPremise(row); setIsModalEditAspekOpen(true); } },
  ];

  const rowActionsKategoriPremise = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRowPremise(row); setIsModalEditKategoriOpen(true); } },
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTargetKategori(row); setIsModalDeleteKategoriOpen(true); } },
  ];

  const handleCreateAspekPremise = async (form) => {
    try {
      await createKategoriPremiseService(form);
      showAlert("success", "Berhasil", "Aspek premise baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["kategoriPremise"] });
      setIsModalTambahAspekOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal menambah aspek premise", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    }
  };

  const handleCreateKategoriPremise = async (form) => {
    try {
      await createSubKategoriPremiseService(form);
      showAlert("success", "Berhasil", "Kategori premise baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["subKategoriPremise"] });
      setIsModalTambahKategoriOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal menambah kategori premise", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    }
  };

  const handleUpdateAspekPremise = async (form) => {
    try {
      await updateKategoriPremiseService({ id: form.id, name: form.name, description: form.description, status: form.status });
      showAlert("success", "Berhasil", "Data aspek premise berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["kategoriPremise"] });
      setIsModalEditAspekOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal memperbarui aspek premise", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    }
  };

  const handleUpdateKategoriPremise = async (form) => {
    try {
      await updateSubKategoriPremiseService({ id: form.id, name: form.name, status: form.status });
      showAlert("success", "Berhasil", "Data kategori premise berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["subKategoriPremise"] });
      setIsModalEditKategoriOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal memperbarui kategori premise", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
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
      showAlert("warning", "Gagal menghapus data", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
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
      showAlert("warning", "Gagal menghapus data", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    } finally {
      setIsDeletingKategori(false);
    }
  };

  const viewStateAspek = isErrorKategoriPremise
    ? "error"
    : !isLoadingKategoriPremise && kategoriPremiseList.length === 0
    ? "no-data"
    : !isLoadingKategoriPremise && filteredKategoriPremise.length === 0
    ? "not-found"
    : "table";

  const viewStateKategori = isErrorSubKategoriPremiseTab
    ? "error"
    : !isLoadingSubKategoriPremiseTab && subKategoriPremiseListTab.length === 0
    ? "no-data"
    : !isLoadingSubKategoriPremiseTab && filteredSubKategoriPremiseTab.length === 0
    ? "not-found"
    : "table";

  return (
    <div className="p-6 space-y-6">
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

      <div className="w-full max-w-xs">
        <Input
          label=""
          helperText=""
          size="medium"
          leftIcon={MagnifyingGlassIcon}
          placeholder="Cari..."
          value={searchPremise}
          onChange={(e) => setSearchPremise(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
        <div className="flex items-center justify-between bg-white px-6 py-4">
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">Penilaian Fasilitas</h4>
            <p className="b4 text-(--text-medium-emphasis)">Kelola fasilitas yang dinilai</p>
          </div>
        </div>
        
        <div className="p-4">
          {viewStateAspek === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data fasilitas</p>
                <p className="b4 text-(--text-low-emphasis)">{errorKategoriPremise?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewStateAspek === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data fasilitas</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan fasilitas</p>
              </div>
            </div>
          )}

          {viewStateAspek === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <p className="b4 font-medium text-(--text-medium-emphasis)">Fasilitas tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian</p>
            </div>
          )}

          {(viewStateAspek === "table" || isLoadingKategoriPremise) && (
            <Table
              columns={premiseColumns}
              data={filteredKategoriPremise}
              rowKey="id"
              selectable={false}
              rowActions={rowActionsAspekPremise}
              actionsHeader="Aksi"
              loading={isLoadingKategoriPremise}
            />
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
        <div className="flex items-center justify-between bg-white px-6 py-5">
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">Kategori Penilaian Fasilitas</h4>
            <p className="b4 text-(--text-medium-emphasis)">Kelola kategori penilaian fasilitas</p>
          </div>
          <Button variant="primary" size="medium" leftIcon={PlusIcon} onClick={() => setIsModalTambahKategoriOpen(true)}>
            Tambah Kategori Penilaian
          </Button>
        </div>

        <div className="p-4">
          {viewStateKategori === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data kategori penilaian fasilitas</p>
                <p className="b4 text-(--text-low-emphasis)">{errorSubKategoriPremiseTab?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewStateKategori === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data kategori penilaian fasilitas</p>
                <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan kategori penilaian fasilitas</p>
              </div>
            </div>
          )}

          {viewStateKategori === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <p className="b4 font-medium text-(--text-medium-emphasis)">Kategori tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian</p>
            </div>
          )}

          {(viewStateKategori === "table" || isLoadingSubKategoriPremiseTab) && (
            <Table
              columns={premiseColumns2}
              data={filteredSubKategoriPremiseTab}
              rowKey="id"
              selectable={false}
              rowActions={rowActionsKategoriPremise}
              actionsHeader="Aksi"
              loading={isLoadingSubKategoriPremiseTab}
            />
          )}
        </div>
      </div>

      <ModalTambahAspekPremise open={isModalTambahAspekOpen} onClose={() => setIsModalTambahAspekOpen(false)} onSubmit={handleCreateAspekPremise} />
      <ModalTambahKategoriPremise open={isModalTambahKategoriOpen} onClose={() => setIsModalTambahKategoriOpen(false)} onSubmit={handleCreateKategoriPremise} />
      <ModalEditAspekPremise open={isModalEditAspekOpen} onClose={() => setIsModalEditAspekOpen(false)} data={selectedRowPremise} onSubmit={handleUpdateAspekPremise} />
      <ModalEditKategoriPremise open={isModalEditKategoriOpen} onClose={() => setIsModalEditKategoriOpen(false)} data={selectedRowPremise} onSubmit={handleUpdateKategoriPremise} />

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
      />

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

export default PenilaianFasilitasTab;