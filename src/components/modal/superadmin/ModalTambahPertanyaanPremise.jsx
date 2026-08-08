import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChatBubbleLeftRightIcon,
  BuildingOffice2Icon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftEllipsisIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getSubKategoriPremiseService, getKategoriPremiseService } from "../../../services/superadmin/pertanyaan/crudKategoriPremise";

const initialForm = {
  categoryid: null,
  subcategoryid: null,
  question: "",
};

function ModalTambahPertanyaanPremise({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const { data: kategoriParentData, isLoading: isLoadingKategoriParent } = useQuery({
    queryKey: ["category-premise"],
    queryFn: () => getKategoriPremiseService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  const { data: kategoriData, isLoading: isLoadingKategori } = useQuery({
    queryKey: ["subcategory-premise"],
    queryFn: () => getSubKategoriPremiseService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  const kategoriParentOptions = (kategoriParentData?.data?.dataCategory ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id,
    }));

  const kategoriOptions = (kategoriData?.data?.dataSubCategory ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id,
    }));

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit?.(form);
    } finally {
      setSubmitting(false);
      handleClose();
    }
  };

  const isValid = form.categoryid && form.subcategoryid && form.question.trim();

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Pertanyaan Fasilitas"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            Simpan Pertanyaan
          </Button>
        </>
      }
    >
      <div className="rounded-2xl border border-(--border) p-6">
        {/* Icon + judul + sub-judul */}
        <div className="flex items-start gap-4 pb-5 border-b border-(--border)">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--color-primary-50)">
            <ChatBubbleLeftRightIcon className="h-5 w-5 text-(--primary,#00AEEF)" />
          </div>
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">
              Tambah Pertanyaan Penilaian
            </h4>
            <p className="b4 mt-1 text-(--text-medium-emphasis)">
              Tambahkan pertanyaan baru yang akan digunakan untuk penilaian fasilitas cabang.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-5">
          {/* Dropdown Kategori Premise (parent) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Kategori Fasilitas</label>
            <Dropdown
              leftIcon={BuildingOffice2Icon}
              options={kategoriParentOptions}
              value={form.categoryid}
              onChange={(option) =>
                setForm((prev) => ({ ...prev, categoryid: option ? option.value : null }))
              }
              placeholder={isLoadingKategoriParent ? "Memuat kategori..." : "Pilih kategori fasilitas"}
              width="100%"
              disabled={isLoadingKategoriParent}
            />
          </div>

          {/* Dropdown Sub Kategori/Aspek Premise */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Aspek Penilaian</label>
            <Dropdown
              leftIcon={ClipboardDocumentListIcon}
              options={kategoriOptions}
              value={form.subcategoryid}
              onChange={(option) =>
                setForm((prev) => ({ ...prev, subcategoryid: option ? option.value : null }))
              }
              placeholder={isLoadingKategori ? "Memuat aspek..." : "Pilih aspek penilaian"}
              width="100%"
              disabled={isLoadingKategori}
            />
          </div>

          {/* Pertanyaan Penilaian */}
          <div className="flex flex-col gap-1.5">
            <Input
              leftIcon={ChatBubbleLeftEllipsisIcon}
              label="Pertanyaan"
              placeholder="Contoh: Apakah area ruang tunggu dalam kondisi bersih?"
              value={form.question}
              onChange={handleChange("question")}
              helperText=""
              size="medium"
              state="default"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalTambahPertanyaanPremise;