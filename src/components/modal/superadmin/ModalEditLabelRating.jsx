import { useState, useEffect } from "react";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";

const statusOptions = [
  { label: "Aktif",    value: "ACTIVE"   },
  { label: "Nonaktif", value: "INACTIVE" }, 
];

const initialForm = {
  value: null,
  label: "",
  status: null,
};

function ModalEditLabelRating({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        value: data.value ?? null,
        label: data.label ?? "",
        status: data.status ?? null,
      });
    }
  }, [open, data]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = () => {
  onSubmit?.({
    ...form,
    value: Number(form.value),
    });
  };

  const isValid = form.value && form.label && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Label Rating"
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
      <div className="flex flex-col gap-4">
        <Input
          label="Nilai Label"
          type="number"
          placeholder="Contoh: 5"
          value={form.value}
          onChange={handleChange("value")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Label"
          placeholder="Contoh: Sangat Baik"
          value={form.label}
          onChange={handleChange("label")}
          helperText=""
          size="medium"
          state="default"
        />
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">
            Status Label
          </label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
            placeholder="Pilih status label"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditLabelRating;