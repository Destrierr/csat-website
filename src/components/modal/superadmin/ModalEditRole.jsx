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
  id: null,
  rolename: "",
  status: null,
};

function ModalEditRole({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        rolename: data.rolename ?? "",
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
    onSubmit?.(form);
  };

  const isValid = form.rolename && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Role"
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
          label="Role"
          placeholder="Contoh: Admin"
          value={form.rolename}
          onChange={handleChange("rolename")}
          helperText=""
          size="medium"
          state="default"
        />
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">
            Status Role
          </label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
            placeholder="Pilih status role"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditRole;