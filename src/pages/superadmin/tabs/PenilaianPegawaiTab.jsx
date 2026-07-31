import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import Alert from "../../../components/alert/Alert";
import Badge from "../../../components/badge/Badge";
import ModalTambahKategoriPenilaianPegawai from "../../../components/modal/superadmin/ModalTambahKategoriPenilaian";
import ModalEditKategoriPenilaian from "../../../components/modal/superadmin/ModalEditKategoriPenilaian";
import { ModalConfirm } from "../../../components/modal/Modal";
import {
  getKategoriPenilaianPegawaiService,
  createKategoriPenilaianPegawaiService,
  updateKategoriPenilaianPegawaiService,
  deleteKategoriPenilaianPegawaiService,
} from "../../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";
import { useDebounce } from "../../../data/hooks/useDebounce";

function PenilaianPegawaiTab() {
  const queryClient = useQueryClient();

  const [searchPegawai, setSearchPegawai] = useState("");
  const debouncedSearchPegawai = useDebounce(searchPegawai, 400);

  const [isModalTambahKategoriPegawaiOpen, setIsModalTambahKategoriPegawaiOpen] = useState(false);
  const [isModalEditKategoriPegawaiOpen, setIsModalEditKategoriPegawaiOpen] = useState(false);
  const [selectedRowKategoriPegawai, setSelectedRowKategoriPegawai] = useState(null);

  const [isModalDeleteKategoriPegawaiOpen, setIsModalDeleteKategoriPegawaiOpen] = useState(false);
  const [deleteTargetKategoriPegawai, setDeleteTargetKategoriPegawai] = useState(null);
  const [isDeletingKategoriPegawai, setIsDeletingKategoriPegawai] = useState(false);

  const [alert, setAlert] = useState(null);
  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const kategoriPegawaiQueryParams = { limit: 10, offset: 0, name: debouncedSearchPegawai, status: "" };

  const {
    data: kategoriPegawaiData,
    isLoading: isLoadingKategoriPegawai,
    isError: isErrorKategoriPegawai,
    error: errorKategoriPegawai,
  } = useQuery({
    queryKey: ["kategoriPenilaianPegawaiTab", kategoriPegawaiQueryParams],
    queryFn: () => getKategoriPenilaianPegawaiService(kategoriPegawaiQueryParams),
    placeholderData: keepPreviousData,
  });

  const kategoriPegawaiList = kategoriPegawaiData?.data?.dataSubCategory ?? [];

  const filteredKategoriPegawai = useMemo(
    () => kategoriPegawaiList.filter(
      (k) => !debouncedSearchPegawai || k.name?.toLowerCase().includes(debouncedSearchPegawai.toLowerCase())
    ),
    [kategoriPegawaiList, debouncedSearchPegawai]
  );

  const kategoriPegawaiColumns = [
    { key: "name", header: "Aspek Penilaian", accessor: "name", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "status", header: "Status", accessor: "status", sortable: false,
      render: (val) => (
        <Badge label={val === "ACTIVE" ? "Aktif" : "Nonaktif"} tone={val === "ACTIVE" ? "success" : "neutral"} variant="outline" size="small" />
      ) },
  ];

  const rowActionsKategoriPegawai = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRowKategoriPegawai(row); setIsModalEditKategoriPegawaiOpen(true); } },
    { key: "delete", label: "Hapus", onClick: (row) => { setDeleteTargetKategoriPegawai(row); setIsModalDeleteKategoriPegawaiOpen(true); } },
  ];

  const handleCreateKategoriPenilaianPegawai = async (form) => {
    try {
      await createKategoriPenilaianPegawaiService(form);
      showAlert("success", "Berhasil", "Kategori penilaian baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawaiTab"] });
      queryClient.invalidateQueries({ queryKey: ["subcategory", "petugas"] });
      setIsModalTambahKategoriPegawaiOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal menambah kategori", err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.");
    }
  };

  const handleUpdateKategoriPenilaianPegawai = async (form) => {
    try {
      await updateKategoriPenilaianPegawaiService({ id: form.id, name: form.name, status: form.status });
      showAlert("success", "Berhasil", "Data kategori penilaian berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawaiTab"] });
      queryClient.invalidateQueries({ queryKey: ["subcategory", "petugas"] });
      setIsModalEditKategoriPegawaiOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal memperbarui kategori penilaian", err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.");
    }
  };

  const handleDeleteKategoriPenilaianPegawai = async () => {
    if (!deleteTargetKategoriPegawai) return;
    setIsDeletingKategoriPegawai(true);
    try {
      await deleteKategoriPenilaianPegawaiService(deleteTargetKategoriPegawai.id);
      showAlert("success", "Berhasil", `Kategori Penilaian ${deleteTargetKategoriPegawai.name} berhasil dihapus.`);
      queryClient.invalidateQueries({ queryKey: ["kategoriPenilaianPegawaiTab"] });
      queryClient.invalidateQueries({ queryKey: ["subcategory", "petugas"] });
      setIsModalDeleteKategoriPegawaiOpen(false);
      setDeleteTargetKategoriPegawai(null);
    } catch (err) {
      showAlert("warning", "Gagal menghapus kategori penilaian", err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.");
    } finally {
      setIsDeletingKategoriPegawai(false);
    }
  };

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
          value={searchPegawai}
          onChange={(e) => setSearchPegawai(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
        <div className="flex items-center justify-between bg-white px-6 py-5">
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">Kategori Penilaian Pegawai</h4>
            <p className="b4 text-(--text-medium-emphasis)">Kelola kategori penilaian pegawai</p>
          </div>
          <Button variant="primary" size="medium" leftIcon={PlusIcon} onClick={() => setIsModalTambahKategoriPegawaiOpen(true)}>
            Tambah Kategori Penilaian
          </Button>
        </div>

        <div className="p-4">
          {isErrorKategoriPegawai ? (
            <p className="b4 text-(--text-danger) px-2 py-6 text-center">
              Gagal memuat data: {errorKategoriPegawai?.message || "Terjadi kesalahan."}
            </p>
          ) : (
            <Table
              columns={kategoriPegawaiColumns}
              data={filteredKategoriPegawai}
              // loading={isLoading}
              rowKey="id"
              selectable={false}
              rowActions={rowActionsKategoriPegawai}
              actionsHeader="Aksi"
              loading={isLoadingKategoriPegawai}
            />
          )}
        </div>

        <div className="border-t border-(--border) px-6 py-3">
          <p className="b4 text-(--text-low-emphasis)">
            Menampilkan{" "}
            <span className="font-semibold text-(--text-medium-emphasis)">{filteredKategoriPegawai.length}</span>{" "}
            dari{" "}
            <span className="font-semibold text-(--text-medium-emphasis)">{kategoriPegawaiList.length}</span>{" "}
            kategori
          </p>
        </div>
      </div>

      <ModalTambahKategoriPenilaianPegawai
        open={isModalTambahKategoriPegawaiOpen}
        onClose={() => setIsModalTambahKategoriPegawaiOpen(false)}
        onSubmit={handleCreateKategoriPenilaianPegawai}
      />

      <ModalEditKategoriPenilaian
        open={isModalEditKategoriPegawaiOpen}
        onClose={() => setIsModalEditKategoriPegawaiOpen(false)}
        data={selectedRowKategoriPegawai}
        onSubmit={handleUpdateKategoriPenilaianPegawai}
      />

      <ModalConfirm
        open={isModalDeleteKategoriPegawaiOpen}
        onClose={() => { setIsModalDeleteKategoriPegawaiOpen(false); setDeleteTargetKategoriPegawai(null); }}
        onConfirm={handleDeleteKategoriPenilaianPegawai}
        title="Hapus Kategori Penilaian"
        description={`Yakin ingin menghapus kategori ${deleteTargetKategoriPegawai?.name ?? "kategori ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeletingKategoriPegawai}
        variant="danger"
      />
    </div>
  );
}

export default PenilaianPegawaiTab;