import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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

function ModalEditKategoriPremise({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

    useEffect(() => {
        if (open && data) {
        console.log("DATA MASUK MODAL:", JSON.stringify(data));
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

  const isValid = form.name && form.status ;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Aspek Premise"
      size="lg"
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
            Simpan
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
         <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">
            Status Aspek Premise
          </label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
            placeholder="Pilih status aspek premise"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditKategoriPremise;