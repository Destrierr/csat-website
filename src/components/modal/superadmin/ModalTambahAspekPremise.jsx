import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";

const initialForm = {
  name: "",
  description: "",
};

function ModalTambahAspekPremise({ open, onClose, onSubmit, headerVariant = "default" }) {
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
      await onSubmit?.({
        name: form.name,
        description: form.description,
        });
    } finally {
      setSubmitting(false);
      handleClose();
    }
  };

  const isValid = form.name && form.description;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Aspek Premise"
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
          label="Aspek Premise"
          placeholder="Contoh: ATM"
          value={form.name}
          onChange={handleChange("name")}
          helperText=""
          size="medium"
          state="default"
        />
         <Input
          label="Deskripsi"
          placeholder="Isi deskripsi layanan"
          value={form.description}
          onChange={handleChange("description")}
          helperText=""
          size="medium"
          state="default"
        />
      </div>
    </Modal>
  );
}

export default ModalTambahAspekPremise;