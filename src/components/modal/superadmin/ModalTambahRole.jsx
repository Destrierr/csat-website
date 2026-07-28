import { useState } from "react";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";

const initialForm = {
  rolename: "",
};

function ModalTambahRole({ open, onClose, onSubmit }) {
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

  const isValid = form.rolename;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Role"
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
          label="Role"
          placeholder="Contoh: Admin"
          value={form.rolename}
          onChange={handleChange("rolename")}
          helperText=""
          size="medium"
          state="default"
        />
      </div>
    </Modal>
  );
}

export default ModalTambahRole;