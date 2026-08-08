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
import ModalTambahLabelRating from "../../components/modal/superadmin/ModalTambahLabelRating";
import ModalEditLabelRating from "../../components/modal/superadmin/ModalEditLabelRating";
import { createLabelRatingService, getLabelRatingService, updateLabelRatingService, deleteLabelRatingService } from "../../services/superadmin/pertanyaan/crudLabelRating";
import { useDebounce } from "../../data/hooks/useDebounce";
import deleteIllustration from "../../assets/warning.png";

function ManajemenLabelRatingPage() {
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
    queryKey: ["labelRating", queryParams],
    queryFn: () => getLabelRatingService(queryParams),
    placeholderData: keepPreviousData,
  });

  const labelRatingData = data?.data?.dataLabelRating ?? [];
  const totalLabelRating = data?.total ?? labelRatingData.length;

  const filtered = useMemo(() => {
      return labelRatingData.filter((u) => {
        const matchSearch = !debouncedSearch ||
          u.name?.toLowerCase().includes(debouncedSearch.toLowerCase());  
        return matchSearch;
      });
    }, [labelRatingData, debouncedSearch]);

  const columns = [
    {
      key: "label",
      header: "Label Rating",
      accessor: "label",
      sortable: false,
    },
    {
      key: "value",
      header: "Nilai Label",
      accessor: "value",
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
        // { key: "delete", label: "Hapus",  onClick: (row) => { setDeleteTarget(row); setIsModalDeleteOpen(true); } },
      ];

  const handleCreateLabelRating = async (form) => {
      try {
        await createLabelRatingService(form);
        showAlert("success", "Berhasil", "Label rating baru berhasil ditambahkan.");
        queryClient.invalidateQueries({ queryKey: ["labelRating"] });
        setIsModalOpen(false);
      } catch (err) {
        showAlert(
          "warning",
          "Gagal menambah label rating",
          err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
        );
      }
    };  
    
     const handleUpdateLabelRating = async (form) => {
        try {
          await updateLabelRatingService({
            id: form.id,
            label: form.label,
            value: form.value,
            status: form.status,
          });
          showAlert("success", "Berhasil", "Data label rating berhasil diperbarui.");
          queryClient.invalidateQueries({ queryKey: ["labelRating"] });
          setIsModalEditOpen(false);
        } catch (err) {
          showAlert(
            "warning",
            "Gagal memperbarui label rating",
            err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.",
          );
        }
      };

      const handleDeleteLabelRating = async () => {
          if (!deleteTarget) return;
          setIsDeleting(true);
          try {
            await deleteLabelRatingService(deleteTarget.id);
            showAlert("success", "Berhasil", `Label Rating ${deleteTarget.label} berhasil dihapus.`);
            queryClient.invalidateQueries({ queryKey: ["labelRating"] });
            setIsModalDeleteOpen(false);
            setDeleteTarget(null);
          } catch (err) {
            showAlert(
              "warning",
              "Gagal menghapus label rating",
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
            Manajemen label Rating
          </h3>

          <p className="b4 mt-1 text-(--text-medium-emphasis)">
            Kelola label rating untuk penilaian.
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
                  Label Rating
                </h4>

                <p className="b4 text-(--text-medium-emphasis)">
                  Kelola label rating untuk penilaian.
                </p>
              </div>
            </div>

            {/* <Button
              variant="primary"
              size="medium"
              leftIcon={PlusIcon}
              onClick={() => setIsModalOpen(true)}
            >
              Tambah Label Rating
            </Button> */}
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
                {labelRatingData.length}
              </span>{" "}
              label rating
            </p>
          </div>
        </div>
      </div>
      {/* Modal tambah kategori */}
       <ModalTambahLabelRating
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateLabelRating}
      />
      {/* Modal Edit */}
      <ModalEditLabelRating
        open={isModalEditOpen}
        onClose={() => setIsModalEditOpen(false)}
        data={selectedRow}
        onSubmit={handleUpdateLabelRating}
      />
      {/* Modal Delete */}
        <ModalConfirm
          open={isModalDeleteOpen}
          onClose={() => { setIsModalDeleteOpen(false); setDeleteTarget(null); }}
          onConfirm={handleDeleteLabelRating}
          title="Hapus Label Rating"
          description={`Yakin ingin menghapus label ${deleteTarget?.label ?? "label rating ini"}? Tindakan ini tidak dapat dibatalkan.`}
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

export default ManajemenLabelRatingPage;