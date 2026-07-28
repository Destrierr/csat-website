import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getPosisiService } from "../../../services/superadmin/posisi/crudPosisi";

const statusOptions = [
  { label: "Aktif",    value: "ACTIVE"   },
  { label: "Nonaktif", value: "INACTIVE" }, 
];

const initialForm = {
  id: null,
  name: "",
  status: null,
};

function ModalEditkategoriPenilaian({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 0, status: "" }),
    enabled: open,
  });

  const posisiOptions = [
  ...(posisiData?.data?.dataPosisi ?? [])
    .filter((p) => p.status === "ACTIVE")
    .map((p) => ({
      label: p.name,
      value: p.id,
      name: p.name,
    })),
];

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
      title="Edit Kategori Penilaian"
      size="lg"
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
          label="Kategori Penilaian"
          placeholder="Contoh: Pelayanan"
          value={form.name}
          onChange={handleChange("name")}
          helperText=""
          size="medium"
          state="default"
        />
         <div className="flex flex-col gap-1.5">
          <label className="b4 font-medium text-(--text-high-emphasis)">
            Status Kategori Penilaian
          </label>
          <Dropdown
            options={statusOptions}
            value={form.status}
            onChange={(option) => setForm((prev) => ({ ...prev, status: option ? option.value : null }))}
            placeholder="Pilih status kateogri penilaian"
            width="100%"
          />
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditkategoriPenilaian;