import { useState, useEffect } from "react";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";

const statusOptions = [
  { label: "Aktif",    value: "ACTIVE"   },
  { label: "Nonaktif", value: "INACTIVE" }, // sesuaikan kalau value asli backend beda
];

const initialForm = {
  id: null,
  name: "",
  branchcode: "",
  address: "",
  mobilenumber: "",
  status: null,
};

function ModalEditCabang({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        name: data.name ?? "",
        branchcode: data.branchcode ?? "",
        address: data.address ?? "",
        mobilenumber: data.mobilenumber ?? "",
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

  const isValid = form.name && form.branchcode && form.address && form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Cabang"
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
            Simpan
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
          placeholder="Contoh: 001"
          value={form.branchcode}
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
          placeholder="Contoh: 081112345678"
          value={form.mobilenumber}
          onChange={handleChange("mobilenumber")}
          helperText=""
          size="medium"
          state="default"
        />
        <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">
            Status Cabang
          </label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
            placeholder="Pilih status cabang"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditCabang;