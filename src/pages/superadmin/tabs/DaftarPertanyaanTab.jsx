import { useState, useMemo, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserGroupIcon,
  BuildingOffice2Icon,
  BanknotesIcon,
  ChatBubbleLeftRightIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  CreditCardIcon,
  TagIcon,
} from "@heroicons/react/24/outline";
import Table from "../../../components/table/Table";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import Dropdown from "../../../components/dropdown/Dropdown";
import Alert from "../../../components/alert/Alert";
import Pagination from "../../../components/pagination/Pagination";
import ModalTambahPertanyaanPetugas from "../../../components/modal/superadmin/ModalTambahPertanyaanPetugas";
import ModalEditPertanyaanPetugas from "../../../components/modal/superadmin/ModalEditPertanyaanPetugas";
import ModalTambahPertanyaanPremise from "../../../components/modal/superadmin/ModalTambahPertanyaanPremise";
import ModalEditPertanyaanPremise from "../../../components/modal/superadmin/ModalEditPertanyaanPremise";
import { ModalConfirm } from "../../../components/modal/Modal";
import {
  createPertanyaanService,
  getPertanyaanService,
  updatePertanyaanService,
  deletePertanyaanService,
} from "../../../services/superadmin/pertanyaan/crudPertanyaan";
import { getKategoriPenilaianPegawaiService } from "../../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";
import { getSubKategoriPremiseService } from "../../../services/superadmin/pertanyaan/crudKategoriPremise";
import { useDebounce } from "../../../data/hooks/useDebounce";
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";
import deleteIllustration from "../../../assets/warning.png";

function KategoriPill({ type }) {
  const isPegawai = type === "PETUGAS";
  const Icon = isPegawai ? UserGroupIcon : BuildingOffice2Icon;
  const classes = isPegawai
    ? "border-teal-300 bg-teal-50 text-teal-600"
    : "border-rose-300 bg-rose-50 text-rose-600";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${classes}`}>
      <Icon className="h-3.5 w-3.5" />
      {isPegawai ? "Pegawai" : "Fasilitas"}
    </span>
  );
}

const targetStyles = {
  Teller: { icon: BanknotesIcon, classes: "border-emerald-300 bg-emerald-50 text-emerald-600" },
  "Customer Service": { icon: ChatBubbleLeftRightIcon, classes: "border-blue-300 bg-blue-50 text-blue-600" },
  Satpam: { icon: ShieldCheckIcon, classes: "border-orange-300 bg-orange-50 text-orange-600" },
  Kebersihan: { icon: SparklesIcon, classes: "border-teal-300 bg-teal-50 text-teal-600" },
  "Ruang Tunggu": { icon: Squares2X2Icon, classes: "border-amber-300 bg-amber-50 text-amber-600" },
  "ATM Gallery": { icon: CreditCardIcon, classes: "border-indigo-300 bg-indigo-50 text-indigo-600" },
  Toilet: { icon: TagIcon, classes: "border-sky-300 bg-sky-50 text-sky-600" },
};

function TargetPill({ label }) {
  const style = targetStyles[label] || { icon: TagIcon, classes: "border-neutral-300 bg-neutral-50 text-neutral-600" };
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style.classes}`}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}

const kategoriOptions = [
  { label: "Pegawai", value: "PETUGAS" },
  { label: "Fasilitas", value: "PREMISES" },
];

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

function DaftarPertanyaanTab({ pendingStatusFilter, onConsumePendingStatusFilter }) {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [filterKategori, setFilterKategori] = useState(null);
  const [filterTarget, setFilterTarget] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addTypeChoiceOpen, setAddTypeChoiceOpen] = useState(false);
  const [addType, setAddType] = useState("PETUGAS");
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_LIMIT = 10;
  const [alert, setAlert] = useState(null);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filterKategori, filterTarget, filterStatus]);

  // Terapkan filter status yang dikirim dari StatCard (klik "Detail" di halaman utama)
  useEffect(() => {
    if (!pendingStatusFilter) return;
    setFilterStatus(pendingStatusFilter.status);
    onConsumePendingStatusFilter();
  }, [pendingStatusFilter, onConsumePendingStatusFilter]);

  const petugasQuery = useQuery({
    queryKey: ["pertanyaan", "PETUGAS"],
    queryFn: () => getPertanyaanService({ limit: 100, offset: 1, type: "PETUGAS" }),
  });
  const { data: petugasData, isLoading: isLoadingPetugas, isFetching: isFetchingPetugas } = petugasQuery;

  const premisesQuery = useQuery({
    queryKey: ["pertanyaan", "PREMISES"],
    queryFn: () => getPertanyaanService({ limit: 100, offset: 1, type: "PREMISES" }),
  });
  const { data: premisesData, isLoading: isLoadingPremises, isFetching: isFetchingPremises } = premisesQuery;

  const subPetugasQuery = useQuery({
    queryKey: ["subcategory", "petugas"],
    queryFn: () => getKategoriPenilaianPegawaiService({ limit: 100, offset: 1 }),
  });
  const { data: subCategoryPetugasData, isLoading: isLoadingSubPetugas } = subPetugasQuery;

  const subPremiseQuery = useQuery({
    queryKey: ["subcategory", "premises"],
    queryFn: () => getSubKategoriPremiseService({ limit: 100, offset: 1 }),
  });
  const { data: subCategoryPremiseData, isLoading: isLoadingSubPremise } = subPremiseQuery;
  

  const isLoading =
    isLoadingPetugas || isLoadingPremises || isLoadingSubPetugas || isLoadingSubPremise;
  const isFetching = isFetchingPetugas || isFetchingPremises;

  const subCategoryPetugasMap = (subCategoryPetugasData?.data?.dataSubCategory ?? []).reduce(
    (acc, item) => { acc[item.id] = item.name; return acc; },
    {}
  );
  const subCategoryPremiseMap = (subCategoryPremiseData?.data?.dataSubCategory ?? []).reduce(
    (acc, item) => { acc[item.id] = item.name; return acc; },
    {}
  );

  const allQuestions = useMemo(() => {
    const petugas = (petugasData?.data?.dataQuestion ?? []).map((item) => ({
      id: item.id,
      pertanyaan: item.question,
      type: "PETUGAS",
      target: subCategoryPetugasMap[item.subcategoryid] ?? "-",
      status: item.status,
      raw: item,
    }));
    const premises = (premisesData?.data?.dataQuestion ?? []).map((item) => ({
      id: item.id,
      pertanyaan: item.question,
      type: "PREMISES",
      target: subCategoryPremiseMap[item.subcategoryid] ?? "-",
      status: item.status,
      raw: item,
    }));
    return [...petugas, ...premises];
  }, [petugasData, premisesData, subCategoryPetugasMap, subCategoryPremiseMap]);

  const filtered = useMemo(() => {
    return allQuestions.filter((q) => {
      const matchSearch = !debouncedSearch || q.pertanyaan?.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchKategori = !filterKategori || q.type === filterKategori;
      const matchTarget = !filterTarget || q.target === filterTarget;
      const matchStatus = !filterStatus || q.status === filterStatus;
      return matchSearch && matchKategori && matchTarget && matchStatus;
    });
  }, [allQuestions, debouncedSearch, filterKategori, filterTarget, filterStatus]);

  const filteredWithNumber = useMemo(
  () => filtered.map((item, idx) => ({ ...item, no: idx + 1 })),
  [filtered]
);

  const totalPages = Math.max(1, Math.ceil(filteredWithNumber.length / PAGE_LIMIT));

  const paginatedData = useMemo(
    () => filteredWithNumber.slice((page - 1) * PAGE_LIMIT, page * PAGE_LIMIT),
    [filteredWithNumber, page]
  );

  const targetOptions = useMemo(
    () => [...new Set(allQuestions.map((q) => q.target).filter(Boolean))].map((t) => ({ label: t, value: t })),
    [allQuestions]
  );

  const columns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "pertanyaan",
      header: "Pertanyaan",
      accessor: "pertanyaan",
      sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "type",
      header: "Aspek",
      accessor: "type",
      sortable: false,
      render: (val) => <KategoriPill type={val} />,
    },
    {
      key: "target",
      header: "Kategori",
      accessor: "target",
      sortable: false,
      render: (val) => <TargetPill label={val} />,
    },
    {
      key: "status",
      header: "Status",
      accessor: "status",
      sortable: false,
      render: (val) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
            val === "ACTIVE"
              ? "border-green-300 bg-green-50 text-green-600"
              : "border-red-300 bg-red-50 text-red-600"
          }`}
        >
          {val === "ACTIVE" ? <CheckCircleIcon className="h-3.5 w-3.5" /> : <XCircleIcon className="h-3.5 w-3.5" />}
          {val === "ACTIVE" ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
  ];

  const rowActions = [
    {
      key: "update",
      label: "Edit",
      icon: PencilSquareIcon,
      onClick: (row) => {
        setSelectedRow(row.raw);
        setAddType(row.type);
        setIsModalEditOpen(true);
      },
    },
  ];

  const handleCreatePertanyaan = async (form) => {
    try {
      await createPertanyaanService(form);
      showAlert("success", "Berhasil", "Pertanyaan baru berhasil ditambahkan.");
      queryClient.invalidateQueries({ queryKey: ["pertanyaan"] });
      queryClient.invalidateQueries({ queryKey: ["cardQuestion"] });
      setIsModalOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal menambah pertanyaan", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    }
  };

  const handleUpdatePertanyaan = async (form) => {
    try {
      await updatePertanyaanService({
        id: form.id,
        positionid: form.positionid,
        subcategoryid: form.subcategoryid,
        question: form.question,
        status: form.status,
      });
      showAlert("success", "Berhasil", "Data pertanyaan berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["pertanyaan"] });
      queryClient.invalidateQueries({ queryKey: ["cardQuestion"] });
      setIsModalEditOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal memperbarui pertanyaan", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    }
  };

  const handleDeletePertanyaan = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deletePertanyaanService(deleteTarget.id);
      showAlert("success", "Berhasil", "Pertanyaan berhasil dihapus.");
      queryClient.invalidateQueries({ queryKey: ["pertanyaan"] });
      queryClient.invalidateQueries({ queryKey: ["cardQuestion"] });
      setIsModalDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      showAlert("warning", "Gagal menghapus pertanyaan", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  };

  const isAddPetugas = addType === "PETUGAS";
  const isEditPetugas = selectedRow ? selectedRow?.type === "PETUGAS" || addType === "PETUGAS" : addType === "PETUGAS";

  const isError =
    petugasQuery.isError || premisesQuery.isError || subPetugasQuery.isError || subPremiseQuery.isError;
  
  const queryError = petugasQuery.error || premisesQuery.error || subPetugasQuery.error || subPremiseQuery.error;

  const viewState = isError
    ? "error"
    : !isLoading && allQuestions.length === 0
    ? "no-data"
    : !isLoading && filteredWithNumber.length === 0
    ? "not-found"
    : "table";

  return (
    <>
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

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-6 py-8 border-b border-(--border)">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="w-full max-w-2xs shrink-0 h-11 flex items-center [&_label]:hidden [&_.helper-text]:hidden">
            <Input
              size="medium"
              helperText=""
              leftIcon={MagnifyingGlassIcon}
              placeholder="Cari pertanyaan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Dropdown
            options={kategoriOptions}
            value={filterKategori}
            onChange={(option) => setFilterKategori(option ? option.value : null)}
            placeholder="Aspek"
            width="160px"
          />
          <Dropdown
            options={targetOptions}
            value={filterTarget}
            onChange={(option) => setFilterTarget(option ? option.value : null)}
            placeholder="Kategori"
            width="160px"
          />
          <Dropdown
            options={statusOptions}
            value={filterStatus}
            onChange={(option) => setFilterStatus(option ? option.value : null)}
            placeholder="Status"
            width="160px"
          />

          <div className="relative ml-auto">
            <Button
              variant="primary"
              size="medium"
              leftIcon={PlusIcon}
              onClick={() => setAddTypeChoiceOpen((v) => !v)}
            >
              Tambah Pertanyaan
            </Button>
            {addTypeChoiceOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-(--border) bg-(--bg) shadow-lg z-50 overflow-hidden">
                <button
                  onClick={() => { setAddType("PETUGAS"); setAddTypeChoiceOpen(false); setIsModalOpen(true); }}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors"
                >
                  <UserGroupIcon className="h-4 w-4" />
                  Pertanyaan Pegawai
                </button>
                <button
                  onClick={() => { setAddType("PREMISES"); setAddTypeChoiceOpen(false); setIsModalOpen(true); }}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-sm text-(--text-medium-emphasis) hover:bg-(--color-primary-50) transition-colors border-t border-(--border)"
                >
                  <BuildingOffice2Icon className="h-4 w-4" />
                  Pertanyaan Fasilitas
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4">
        {viewState === "error" && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
          <div>
              <p className="b4 font-medium text-(--text-danger)">Gagal memuat data pertanyaan</p>
              <p className="b4 text-(--text-low-emphasis)">{queryError?.message || "Coba muat ulang halaman."}</p>
            </div>
          </div>
      )}

      {viewState === "no-data" && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
          <div>
              <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data pertanyaan</p>
              <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan pertanyaan baru</p>
          </div>
        </div>
      )}

      {viewState === "not-found" && (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
          <p className="b4 font-medium text-(--text-medium-emphasis)">Pertanyaan tidak ditemukan</p>
          <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian atau filter yang digunakan</p>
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
      </div>

     {/* Footer */}
      <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
        <p className="b4 text-(--text-low-emphasis)">
            {/* Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{paginatedData.length}</span> dari{" "} */}
            Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> pertanyaan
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

      {isAddPetugas ? (
        <ModalTambahPertanyaanPetugas open={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleCreatePertanyaan} />
      ) : (
        <ModalTambahPertanyaanPremise open={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={handleCreatePertanyaan} />
      )}

      {isEditPetugas ? (
        <ModalEditPertanyaanPetugas open={isModalEditOpen} onClose={() => setIsModalEditOpen(false)} data={selectedRow} onSubmit={handleUpdatePertanyaan} />
      ) : (
        <ModalEditPertanyaanPremise open={isModalEditOpen} onClose={() => setIsModalEditOpen(false)} data={selectedRow} onSubmit={handleUpdatePertanyaan} />
      )}

      <ModalConfirm
        open={isModalDeleteOpen}
        onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
        onConfirm={handleDeletePertanyaan}
        title="Hapus Pertanyaan"
        description={`Yakin ingin menghapus pertanyaan "${deleteTarget?.pertanyaan ?? "ini"}"? Tindakan ini tidak dapat dibatalkan.`}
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
    </>
  );
}

export default DaftarPertanyaanTab;