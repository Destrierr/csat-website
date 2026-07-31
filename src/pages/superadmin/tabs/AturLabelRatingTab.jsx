import { useState, useMemo } from "react";
import { useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import Table from "../../../components/table/Table";
import Alert from "../../../components/alert/Alert";
import Badge from "../../../components/badge/Badge";
import ModalEditLabelRating from "../../../components/modal/superadmin/ModalEditLabelRating";
import { ModalConfirm } from "../../../components/modal/Modal";
import {
  getLabelRatingService,
  updateLabelRatingService,
  deleteLabelRatingService,
} from "../../../services/superadmin/pertanyaan/crudLabelRating";
import { useDebounce } from "../../../data/hooks/useDebounce";

function AturLabelRatingTab() {
  const queryClient = useQueryClient();

  const [searchLabelRating, setSearchLabelRating] = useState("");
  const debouncedSearchLabelRating = useDebounce(searchLabelRating, 400);

  const [isModalEditLabelRatingOpen, setIsModalEditLabelRatingOpen] = useState(false);
  const [selectedRowLabelRating, setSelectedRowLabelRating] = useState(null);

  const [isModalDeleteLabelRatingOpen, setIsModalDeleteLabelRatingOpen] = useState(false);
  const [deleteTargetLabelRating, setDeleteTargetLabelRating] = useState(null);
  const [isDeletingLabelRating, setIsDeletingLabelRating] = useState(false);

  const [alert, setAlert] = useState(null);
  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const labelRatingQueryParams = { limit: 10, offset: 0, name: debouncedSearchLabelRating, status: "" };

  const {
    data: labelRatingData,
    isLoading: isLoadingLabelRating,
    isError: isErrorLabelRating,
    error: errorLabelRating,
  } = useQuery({
    queryKey: ["labelRating", labelRatingQueryParams],
    queryFn: () => getLabelRatingService(labelRatingQueryParams),
    placeholderData: keepPreviousData,
  });

  const labelRatingList = labelRatingData?.data?.dataLabelRating ?? [];

  const filteredLabelRating = useMemo(
    () => labelRatingList.filter(
      (u) => !debouncedSearchLabelRating || u.label?.toLowerCase().includes(debouncedSearchLabelRating.toLowerCase())
    ),
    [labelRatingList, debouncedSearchLabelRating]
  );

  const labelRatingColumns = [
    { key: "label", header: "Label Rating", accessor: "label", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "value", header: "Nilai Label", accessor: "value", sortable: false,
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span> },
    { key: "status", header: "Status", accessor: "status", sortable: false,
      render: (val) => (
        <Badge label={val === "ACTIVE" ? "Aktif" : "Nonaktif"} tone={val === "ACTIVE" ? "success" : "neutral"} variant="outline" size="small" />
      ) },
  ];

  const rowActionsLabelRating = [
    { key: "update", label: "Edit", onClick: (row) => { setSelectedRowLabelRating(row); setIsModalEditLabelRatingOpen(true); } },
  ];

  const handleUpdateLabelRating = async (form) => {
    try {
      await updateLabelRatingService({ id: form.id, label: form.label, value: form.value, status: form.status });
      showAlert("success", "Berhasil", "Data label rating berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["labelRating"] });
      setIsModalEditLabelRatingOpen(false);
    } catch (err) {
      showAlert("warning", "Gagal memperbarui label rating", err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.");
    }
  };

  const handleDeleteLabelRating = async () => {
    if (!deleteTargetLabelRating) return;
    setIsDeletingLabelRating(true);
    try {
      await deleteLabelRatingService(deleteTargetLabelRating.id);
      showAlert("success", "Berhasil", `Label Rating ${deleteTargetLabelRating.label} berhasil dihapus.`);
      queryClient.invalidateQueries({ queryKey: ["labelRating"] });
      setIsModalDeleteLabelRatingOpen(false);
      setDeleteTargetLabelRating(null);
    } catch (err) {
      showAlert("warning", "Gagal menghapus label rating", err?.respMessage || err?.message || "Terjadi kesalahan, silakan coba lagi.");
    } finally {
      setIsDeletingLabelRating(false);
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

      <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
        <div className="flex items-center justify-between bg-white px-6 py-5">
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">Label Rating</h4>
            <p className="b4 text-(--text-medium-emphasis)">Kelola label rating untuk penilaian.</p>
          </div>
        </div>

        <div className="p-4">
          {isErrorLabelRating ? (
            <p className="b4 text-(--text-danger) px-2 py-6 text-center">
              Gagal memuat data: {errorLabelRating?.message || "Terjadi kesalahan."}
            </p>
          ) : (
            <Table
              columns={labelRatingColumns}
              data={filteredLabelRating}
              // loading={isLoading}
              rowKey="id"
              selectable={false}
              rowActions={rowActionsLabelRating}
              actionsHeader="Aksi"
              loading={isLoadingLabelRating}
            />
          )}
        </div>

        <div className="border-t border-(--border) px-6 py-3">
          <p className="b4 text-(--text-low-emphasis)">
            Menampilkan{" "}
            <span className="font-semibold text-(--text-medium-emphasis)">{filteredLabelRating.length}</span>{" "}
            dari{" "}
            <span className="font-semibold text-(--text-medium-emphasis)">{labelRatingList.length}</span>{" "}
            label rating
          </p>
        </div>
      </div>

      <ModalEditLabelRating
        open={isModalEditLabelRatingOpen}
        onClose={() => setIsModalEditLabelRatingOpen(false)}
        data={selectedRowLabelRating}
        onSubmit={handleUpdateLabelRating}
      />

      <ModalConfirm
        open={isModalDeleteLabelRatingOpen}
        onClose={() => { setIsModalDeleteLabelRatingOpen(false); setDeleteTargetLabelRating(null); }}
        onConfirm={handleDeleteLabelRating}
        title="Hapus Label Rating"
        description={`Yakin ingin menghapus label ${deleteTargetLabelRating?.label ?? "label rating ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        loading={isDeletingLabelRating}
        variant="danger"
      />
    </div>
  );
}

export default AturLabelRatingTab;