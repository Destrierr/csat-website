import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Button from "../../components/button/Button";
import Badge from "../../components/badge/Badge";
import Input from "../../components/input/Input";
import Dropdown from "../../components/dropdown/Dropdown";
import Alert from "../../components/alert/Alert";
import ModalTambahPegawai from "../../components/modal/admin/ModalTambahPegawai";
import ModalDetailPegawai from "../../components/modal/superadmin/ModalDetailPegawai";
import ModalEditPegawai from "../../components/modal/admin/ModalEditPegawai";
import { ModalConfirm } from "../../components/modal/Modal";
import { createPegawaiCabangService, getPegawaiCabangService, getPegawaiPhotoService } from "../../services/admin/crudPegawai";
import { useDebounce } from "../../data/hooks/useDebounce";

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
  const [isModalDetailOpen, setIsModalDetailOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [isModalEditOpen, setIsModalEditOpen] = useState(false);
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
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
          err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.",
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
          err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.",
        );
      }
    };


  const queryParams = {
    limit: 100,
    offset: 0,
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
      render: (val) => <Badge label={val} tone="default" variant="outline" size="small" />,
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

      <div className="flex-1 overflow-y-auto bg-(--bg-page) px-8 py-7">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-bold text-(--text-high-emphasis)">Manajemen Pegawai</h3>
            <p className="b4 mt-0.5 text-(--text-medium-emphasis)">Kelola data pegawai cabang.</p>
          </div>

          <div className="relative">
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

        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <div className="flex flex-wrap items-center gap-3 px-6 py-4 border-b border-(--border)">
            <div className="w-full max-w-xs">
              <Input
                label=""
                helperText=""
                size="medium"
                leftIcon={MagnifyingGlassIcon}
                placeholder="Cari nama atau NIP pegawai..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Dropdown
                options={posisiOptions}
                value={filterPosisi}
                onChange={(option) => setFilterPosisi(option ? option.value : null)}
                placeholder="Semua Posisi"
                width="180px"
              />
            </div>
          </div>

          <div className="p-4">
            {isError ? (
              <p className="b4 text-red-500 px-2 py-6 text-center">
                Gagal memuat data pegawai: {error?.message || "Terjadi kesalahan."}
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
                defaultSort={{ key: "name", direction: "asc" }}
              />
            )}
          </div>

          <div className="px-6 py-3 border-t border-(--border) flex items-center justify-between">
            <p className="b4 text-(--text-low-emphasis)">
              Menampilkan <span className="font-semibold text-(--text-medium-emphasis)">{filtered.length}</span> dari{" "}
              <span className="font-semibold text-(--text-medium-emphasis)">{pegawaiCabangData.length}</span> pegawai
            </p>
            {isFetching && !isLoading && (
              <span className="b4 text-(--text-active)">Memperbarui...</span>
            )}
          </div>
        </div>
      </div>
    {/* Modal Detail */}
      <ModalDetailPegawai
        open={isModalDetailOpen}
        onClose={() => { setIsModalDetailOpen(false); setDetailTarget(null); }}
        data={detailTarget}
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