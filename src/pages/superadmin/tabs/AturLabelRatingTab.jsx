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
import noDataIllustration from "../../../assets/no-data.png";
import failedLoadIllustration from "../../../assets/failed-loaddata.png";
import notFoundIllustration from "../../../assets/not-found.png";
import deleteIllustration from "../../../assets/warning.png";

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

  const labelRatingQueryParams = { limit: 10, offset: 1, name: debouncedSearchLabelRating, status: "" };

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
      showAlert("warning", "Gagal memperbarui label rating", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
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
      showAlert("warning", "Gagal menghapus label rating", err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi.");
    } finally {
      setIsDeletingLabelRating(false);
    }
  };

  const viewState = isErrorLabelRating
    ? "error"
    : !isLoadingLabelRating && labelRatingList.length === 0
    ? "no-data"
    : !isLoadingLabelRating && filteredLabelRating.length === 0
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

      <div className="overflow-hidden rounded-xl border border-(--border) bg-(--bg)">
        <div className="flex items-center justify-between bg-white px-6 py-5">
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">Label Rating</h4>
            <p className="b4 text-(--text-medium-emphasis)">Kelola label rating untuk penilaian.</p>
          </div>
        </div>

        <div className="p-4">
          {viewState === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                <p className="b4 font-medium text-(--text-danger)">Gagal memuat data label rating</p>
                <p className="b4 text-(--text-low-emphasis)">{errorLabelRating?.message || "Coba muat ulang halaman."}</p>
              </div>
            </div>
          )}

          {viewState === "no-data" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
              <div>
                  <p className="b4 font-medium text-(--text-medium-emphasis)">Belum ada data label rating</p>
                  <p className="b4 text-(--text-low-emphasis)">Mulai dengan menambahkan label rating</p>
              </div>
            </div>
          )}

          {viewState === "not-found" && (
            <div className="flex flex-col items-center justify-center gap-3 px-2 py-10 text-center">
              <img src={notFoundIllustration} alt="" className="w-32 h-32 object-contain" />
              <p className="b4 font-medium text-(--text-medium-emphasis)">Label rating tidak ditemukan</p>
              <p className="b4 text-(--text-low-emphasis)">Coba ubah kata kunci pencarian</p>
            </div>
          )}

          {(viewState === "table" || isLoadingLabelRating) && (
            <Table
              columns={labelRatingColumns}
              data={filteredLabelRating}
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
            {/* Menampilkan{" "}
            <span className="font-semibold text-(--text-medium-emphasis)">{filteredLabelRating.length}</span>{" "}
            dari{" "} */}
            Menampilkan total <span className="font-semibold text-(--text-medium-emphasis)">{labelRatingList.length}</span>{" "}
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

export default AturLabelRatingTab;