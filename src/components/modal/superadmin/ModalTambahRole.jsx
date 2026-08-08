import { useState } from "react";
import { UserPlusIcon, IdentificationIcon, BriefcaseIcon } from "@heroicons/react/24/outline";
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

  const isValid = form.rolename.trim();

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Role"
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="medium" className="flex-1" onClick={handleClose} disabled={submitting}>
            Batalkan
          </Button>
          <Button variant="primary" size="medium" className="flex-1" onClick={handleSubmit} disabled={!isValid || submitting}>
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <div className="mb-4 flex items-center gap-3 border-b border-(--border) pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-500">
          <UserPlusIcon className="h-5 w-5" />
        </span>
        <h4 className="text-lg font-bold text-(--text-high-emphasis)">Tambah Role</h4>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          label="Role"
          placeholder="Masukkan nama role"
          leftIcon={BriefcaseIcon}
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