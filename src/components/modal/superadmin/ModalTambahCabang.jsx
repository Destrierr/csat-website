import { useState } from "react";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";

const initialForm = {
  name: "",
  code: "",
  address: "",
  mobilenumber: "",
};

function ModalTambahCabang({ open, onClose, onSubmit }) {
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

  const isValid = form.name && form.code && form.address && form.mobilenumber;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Cabang"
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
          label="Nama Cabang"
          placeholder="Contoh: Cabang Jakarta"
          value={form.name}
          onChange={handleChange("name")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Kode Cabang"
          placeholder="Contoh: 002"
          value={form.code}
          onChange={handleChange("code")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Alamat Cabang"
          placeholder="Masukkan alamat lengkap cabang"
          value={form.address}
          onChange={handleChange("address")}
          helperText=""
          size="medium"
          state="default"
        />
        <Input
          label="Nomor Telepon"
          placeholder="Contoh: 08112345678"
          value={form.mobilenumber}
          onChange={handleChange("mobilenumber")}
          helperText=""
          size="medium"
          state="default"
        />
      </div>
    </Modal>
  );
}

export default ModalTambahCabang;