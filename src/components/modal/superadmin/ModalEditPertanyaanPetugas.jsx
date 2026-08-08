import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  PencilSquareIcon,
  BriefcaseIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftEllipsisIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getPosisiService } from "../../../services/superadmin/posisi/crudPosisi";
import { getKategoriPenilaianPegawaiService } from "../../../services/superadmin/pertanyaan/crudKategoriPenilaianPegawai";

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  id: null,
  positionid: null,
  subcategoryid: null,
  question: "",
  status: null,
};

function ModalEditPertanyaanPetugas({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        positionid: data.positionid ?? null,
        subcategoryid: data.subcategoryid ?? null,
        question: data.question ?? "",
        status: data.status ?? null,
      });
    }
  }, [open, data]);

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

  const handleSubmit = () => {
    onSubmit?.(form);
  };

  const isValid =
    form.positionid && form.subcategoryid && form.question.trim() && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Pertanyaan"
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
            Simpan
          </Button>
        </>
      }
    >
      <div className="rounded-2xl border border-(--border) p-6">
        {/* Icon + judul + sub-judul */}
        <div className="flex items-start gap-4 pb-5 border-b border-(--border)">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--color-primary-50)">
            <PencilSquareIcon className="h-5 w-5 text-(--primary,#00AEEF)" />
          </div>
          <div>
            <h4 className="font-semibold text-(--text-high-emphasis)">
              Edit Pertanyaan Penilaian Pegawai
            </h4>
            <p className="b4 mt-1 text-(--text-medium-emphasis)">
              Perbarui detail pertanyaan yang digunakan untuk penilaian pegawai.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-5 max-h-[50vh] overflow-y-auto pr-1">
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

          {/* Dropdown Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Status</label>
            <Dropdown
              leftIcon={CheckCircleIcon}
              options={statusOptions}
              value={form.status}
              onChange={(option) =>
                setForm((prev) => ({ ...prev, status: option ? option.value : null }))
              }
              placeholder="Pilih status"
              width="100%"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditPertanyaanPetugas;