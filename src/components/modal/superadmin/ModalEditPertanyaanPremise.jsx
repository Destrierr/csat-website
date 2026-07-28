import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getSubKategoriPremiseService, getKategoriPremiseService } from "../../../services/superadmin/pertanyaan/crudKategoriPremise";

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  id: null,
  categoryid: null,
  subcategoryid: null,
  question: "",
  status: null,
};

function ModalEditPertanyaanPremise({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        categoryid: data.categoryid ?? null,
        subcategoryid: data.subcategoryid ?? null,
        question: data.question ?? "",
        status: data.status ?? null,
      });
    }
  }, [open, data]);

  // Fetch daftar kategori premise (parent) — hanya jalan saat modal open
  const { data: kategoriParentData, isLoading: isLoadingKategoriParent } = useQuery({
    queryKey: ["category-premise"],
    queryFn: () => getKategoriPremiseService({ limit: 100, offset: 0 }),
    enabled: open,
  });

  // Fetch daftar sub kategori/aspek premise — hanya jalan saat modal open
  const { data: kategoriData, isLoading: isLoadingKategori } = useQuery({
    queryKey: ["subcategory-premise"],
    queryFn: () => getSubKategoriPremiseService({ limit: 100, offset: 0 }),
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

  const isValid = form.categoryid && form.subcategoryid && form.question.trim() && form.status;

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
        {/* Dropdown Kategori Premise (parent) */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Kategori Premise</label>
          <Dropdown
            options={kategoriParentOptions}
            value={form.categoryid}
            onChange={(option) =>
              setForm((prev) => ({ ...prev, categoryid: option ? option.value : null }))
            }
            placeholder={isLoadingKategoriParent ? "Memuat kategori..." : "Pilih kategori premise"}
            width="100%"
            disabled={isLoadingKategoriParent}
          />
        </div>

        {/* Dropdown Sub Kategori/Aspek Premise */}
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">Aspek</label>
          <Dropdown
            options={kategoriOptions}
            value={form.subcategoryid}
            onChange={(option) =>
              setForm((prev) => ({ ...prev, subcategoryid: option ? option.value : null }))
            }
            placeholder={isLoadingKategori ? "Memuat aspek..." : "Pilih aspek"}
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

export default ModalEditPertanyaanPremise;