import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  UserGroupIcon,
  BriefcaseIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftEllipsisIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getPosisiService } from "../../../services/superadmin/posisi/crudPosisi";
import { getKategoriPenilaianPegawaiService } from "../../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";

const initialForm = {
  positionid: null,
  subcategoryid: null,
  question: "",
};

function ModalTambahPertanyaanPetugas({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // Fetch posisi dari API — hanya jalan saat modal open
  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  // Fetch kategori/subcategory penilaian petugas — hanya jalan saat modal open
  const { data: kategoriData, isLoading: isLoadingKategori } = useQuery({
    queryKey: ["kategori-penilaian-petugas"],
    queryFn: () => getKategoriPenilaianPegawaiService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  const posisiOptions = (posisiData?.data?.dataPosisi ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // kirim UUID ke backend
    }));

  const kategoriOptions = (kategoriData?.data?.dataSubCategory ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // kirim UUID ke backend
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

  const isValid = form.positionid && form.subcategoryid && form.question.trim();

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Pertanyaan Pegawai"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button variant="primary" size="medium" onClick={handleSubmit} disabled={!isValid || submitting}>
            {submitting ? "Menyimpan..." : "Simpan Pertanyaan"}
          </Button>
        </>
      }
    >
      <div className="rounded-2xl border border-(--border) p-6">
        {/* Icon + judul + sub-judul */}
        <div className="flex items-start gap-4 pb-5 border-b border-(--border)">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--color-primary-50)">
            <UserGroupIcon className="h-5 w-5 text-(--primary,#00AEEF)" />
          </div>
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">
              Tambah Pertanyaan Penilaian
            </h4>
            <p className="b4 mt-1 text-(--text-medium-emphasis)">
              Tambahkan pertanyaan baru yang akan digunakan untuk penilaian pegawai.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-5">
          {/* Dropdown Posisi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Posisi</label>
            <Dropdown
              leftIcon={BriefcaseIcon}
              options={posisiOptions}
              value={form.positionid}
              onChange={(option) =>
                setForm((prev) => ({ ...prev, positionid: option ? option.value : null }))
              }
              placeholder={isLoadingPosisi ? "Memuat posisi..." : "Pilih posisi"}
              width="100%"
              disabled={isLoadingPosisi}
            />
          </div>

          {/* Dropdown Kategori Penilaian */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Kategori Penilaian</label>
            <Dropdown
              leftIcon={ClipboardDocumentListIcon}
              options={kategoriOptions}
              value={form.subcategoryid}
              onChange={(option) =>
                setForm((prev) => ({ ...prev, subcategoryid: option ? option.value : null }))
              }
              placeholder={isLoadingKategori ? "Memuat kategori..." : "Pilih kategori penilaian"}
              width="100%"
              disabled={isLoadingKategori}
            />
          </div>

          {/* Pertanyaan Penilaian */}
          <div className="flex flex-col gap-1.5">
            <Input
              leftIcon={ChatBubbleLeftEllipsisIcon}
              label="Pertanyaan"
              placeholder="Contoh: Apakah petugas melayani dengan ramah?"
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

export default ModalTambahPertanyaanPetugas;