import { useState, useEffect } from "react";
import { PencilSquareIcon, IdentificationIcon, CheckCircleIcon, BriefcaseIcon } from "@heroicons/react/24/outline";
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
  name: "",
  status: null,
};

function ModalEditPosisi({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        name: data.name ?? "",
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

  const isValid = form.name && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Posisi"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" className="flex-1" onClick={handleClose}>
            Batalkan
          </Button>
          <Button
            variant="primary"
            size="medium"
            className="flex-1"
            onClick={handleSubmit}
            disabled={!isValid}
          >
            Simpan
          </Button>
        </>
      }
    >
      <div className="mb-4 flex items-center gap-3 border-b border-(--border) pb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-500">
          <PencilSquareIcon className="h-5 w-5" />
        </span>
        <h4 className="text-lg font-bold text-(--text-high-emphasis)">Edit Posisi</h4>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          label="Posisi"
          placeholder="Contoh: Customer Service"
          leftIcon={BriefcaseIcon}
          value={form.name}
          onChange={handleChange("name")}
          helperText=""
          size="medium"
          state="default"
        />
        <Dropdown
          label="Status Posisi"
          leftIcon={CheckCircleIcon}
          options={statusOptions}
          value={form.status}
          onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
          placeholder="Pilih status posisi"
          size="medium"
          width="100%"
        />
      </div>
    </Modal>
  );
}

export default ModalEditPosisi;