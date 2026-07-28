import { useState, useEffect } from "react";
import { PencilSquareIcon, BuildingOffice2Icon } from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  id: null,
  name: "",
  description: "",
  status: null,
};

const MAX_DESCRIPTION_LENGTH = 50;

function ModalEditAspekPremise({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        name: data.name ?? "",
        description: data.description ?? "",
        status: data.status ?? null,
      });
    }
  }, [open, data]);

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = () => {
    onSubmit?.(form);
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value.slice(0, MAX_DESCRIPTION_LENGTH);
    setForm((prev) => ({ ...prev, description: value }));
  };

  const isValid = form.name && form.description && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Ubah Deskripsi Fasilitas"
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
            Simpan Perubahan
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
              Ubah Deskripsi Penilaian Fasilitas
            </h4>
            <p className="b4 mt-1 text-(--text-medium-emphasis)">
              Perbarui deskripsi yang akan tampil pada halaman penilaian nasabah.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-5">
          {/* Label — read only, hanya menampilkan nama aspek yang sedang diedit */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Label</label>
            <div className="flex items-center gap-2 rounded-full border border-(--border) bg-(--bg-disabled,#F5F6F8) px-4 py-3 text-(--text-low-emphasis)">
              <BuildingOffice2Icon className="h-4 w-4 shrink-0" />
              <span className="b3">{form.name || "-"}</span>
            </div>
          </div>

          {/* Status Aspek */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Status Aspek</label>
            <Dropdown
              options={statusOptions}
              value={form.status}
              onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
              placeholder="Pilih status aspek"
              width="100%"
            />
          </div>

          {/* Deskripsi Singkat */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-(--text-high-emphasis)">Deskripsi Singkat</label>
            <textarea
              value={form.description}
              onChange={handleDescriptionChange}
              rows={4}
              maxLength={MAX_DESCRIPTION_LENGTH}
              placeholder="Isi deskripsi singkat"
              className="b3 w-full resize-none rounded-2xl border border-(--border) px-4 py-3 text-(--text-high-emphasis) outline-none focus:border-(--primary,#00AEEF)"
            />
            <span className="b4 self-end text-(--primary,#00AEEF)">
              {form.description.length} / {MAX_DESCRIPTION_LENGTH} karakter
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditAspekPremise;