import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";

const initialForm = {
  value: "",
  label: "",
};

function ModalTambahLabelRating({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);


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

  const isValid = form.value.trim() && form.label.trim();

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Label Rating"
      size="lg"
      footer={
          <>
            <Button variant="secondary" size="medium" onClick={handleClose} disabled={submitting}>
              Batal
            </Button>
            <Button variant="primary" size="medium" onClick={handleSubmit} disabled={!isValid || submitting}>
              {submitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </>
        }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Nilai Label"
          type="number"
          placeholder="Nilai dari rentang 1-5"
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
      </div>
    </Modal>
  );
}

export default ModalTambahLabelRating;