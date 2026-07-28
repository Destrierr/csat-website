import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
    queryFn: () => getPosisiService({ limit: 100, offset: 0 }),
    enabled: open,
  });

  // Fetch kategori/subcategory penilaian petugas — hanya jalan saat modal open
  const { data: kategoriData, isLoading: isLoadingKategori } = useQuery({
    queryKey: ["kategori-penilaian-petugas"],
    queryFn: () => getKategoriPenilaianPegawaiService({ limit: 100, offset: 0 }),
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
          <Button variant="tertiary" size="medium" onClick={handleClose}>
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
      <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-1">
        {/* Dropdown Posisi */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Posisi</label>
          <Dropdown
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
          <label className="b4 font-medium text-(--text-high-emphasis)">Kategori Penilaian</label>
          <Dropdown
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

        <Input
          label="Pertanyaan"
          placeholder="Isi pertanyaan untuk penilaian"
          value={form.question}
          onChange={handleChange("question")}
          helperText=""
          size="medium"
          state="default"
        />

        {/* Dropdown Status */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Status</label>
          <Dropdown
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
    </Modal>
  );
}

export default ModalEditPertanyaanPetugas;