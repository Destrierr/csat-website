import { useState, useEffect } from "react";
import {
  HashtagIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  MapPinIcon,
  MapIcon,
  Square3Stack3DIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { CITY_OPTIONS } from "../../../constants/city";

const provinceOptions = [
  { label: "Sumatera Selatan", value: "Sumatera Selatan" },
  { label: "Bangka Belitung", value: "Bangka Belitung" },
];

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const levelOptions = [
  { label: "Kantor Cabang", value: "Kantor Cabang" },
  { label: "Kantor Cabang Pembantu", value: "Kantor Cabang Pembantu" },
];

const serviceTypeOptions = [
  { label: "Konvensional", value: "K" },
  { label: "Syariah", value: "S" },
];

// Key form disamakan persis dengan body update API
const initialForm = {
  id: null,
  code: "",
  parentid: "",
  name: "",
  address: "",
  mobilenumber: "",
  province: null,
  city: null,
  jenis: null,
  level: null,
  status: null,
};

function SectionHeader({ icon: Icon, iconTone, title }) {
  return (
    <div className="mb-4 flex items-center gap-3 border-b border-(--border) pb-4">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconTone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <h4 className="text-lg font-bold text-(--text-high-emphasis)">{title}</h4>
    </div>
  );
}

function ModalEditCabang({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);

  // Isi form otomatis dari data row yang diklik, setiap kali modal dibuka dengan data baru
  useEffect(() => {
    if (open && data) {
      setForm({
        id: data.id ?? null,
        code: data.branchcode ?? "",
        parentid: data.parentid ?? "",
        name: data.name ?? "",
        address: data.address ?? "",
        mobilenumber: data.mobilenumber ?? "",
        province: data.province ?? null,
        city: data.city ?? null,
        jenis: data.jenis ?? null,
        level: data.level ?? null,
        status: data.status ?? null,
      });
    }
  }, [open, data]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (option) => {
    setForm((prev) => ({ ...prev, [field]: option ? option.value : null }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = () => {
    // Payload disamakan persis dengan contoh body update API
    const payload = {
      id: form.id,
      code: form.code,
      parentid: form.parentid,
      name: form.name,
      address: form.address,
      mobilenumber: form.mobilenumber,
      province: form.province,
      city: form.city,
      jenis: form.jenis,
      level: form.level,
      status: form.status,
    };
    onSubmit?.(payload);
  };

  const isValid =
    form.code &&
    form.name &&
    form.address &&
    form.mobilenumber &&
    form.jenis &&
    form.level &&
    form.status;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Cabang"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} className="flex-1">
            Batal
          </Button>
          <Button variant="primary" size="medium" onClick={handleSubmit} disabled={!isValid} className="flex-1">
            Simpan
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Data Kantor Cabang */}
        <section className="rounded-2xl border border-(--border) p-5">
          <SectionHeader icon={BuildingOfficeIcon} iconTone="bg-blue-50 text-blue-500" title="Data Kantor Cabang" />
          <div className="flex flex-col gap-4">
            <Input
              label="Kode Cabang"
              placeholder="Contoh: 001"
              leftIcon={HashtagIcon}
              value={form.code}
              onChange={handleChange("code")}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="Parent ID"
              placeholder="Masukkan parent id cabang"
              leftIcon={HashtagIcon}
              value={form.parentid}
              onChange={handleChange("parentid")}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="Nama Cabang"
              placeholder="Contoh: Cabang Jakarta"
              leftIcon={BuildingOfficeIcon}
              value={form.name}
              onChange={handleChange("name")}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="No Telfon"
              placeholder="Contoh: 081112345678"
              leftIcon={PhoneIcon}
              value={form.mobilenumber}
              onChange={handleChange("mobilenumber")}
              helperText=""
              size="medium"
              state="default"
            />
          </div>
        </section>

        {/* Status Kantor Cabang */}
        <section className="rounded-2xl border border-(--border) p-5">
          <SectionHeader icon={BookOpenIcon} iconTone="bg-purple-50 text-purple-500" title="Status Kantor Cabang" />
          <div className="flex flex-col gap-4">
            <Dropdown
              label="Status Kantor Cabang"
              options={statusOptions}
              value={form.status}
              onChange={handleSelectChange("status")}
              placeholder="Pilih status cabang"
              size="medium"
              width="100%"
            />
            <Dropdown
              label="Level Kantor Cabang"
              leftIcon={Square3Stack3DIcon}
              options={levelOptions}
              value={form.level}
              onChange={handleSelectChange("level")}
              placeholder="Pilih Level Kantor Cabang"
              size="medium"
              width="100%"
            />
            <Dropdown
              label="Jenis Layanan Kantor Cabang"
              leftIcon={Square3Stack3DIcon}
              options={serviceTypeOptions}
              value={form.jenis}
              onChange={handleSelectChange("jenis")}
              placeholder="Pilih jenis layanan kantor cabang"
              size="medium"
              width="100%"
            />
          </div>
        </section>

        {/* Alamat Kantor Cabang */}
        <section className="rounded-2xl border border-(--border) p-5">
          <SectionHeader icon={MapPinIcon} iconTone="bg-orange-50 text-orange-500" title="Alamat Kantor Cabang" />
          <div className="flex flex-col gap-4">
            <Input
              label="Alamat Kantor"
              placeholder="Masukkan alamat lengkap cabang"
              leftIcon={MapPinIcon}
              value={form.address}
              onChange={handleChange("address")}
              helperText=""
              size="medium"
              state="default"
            />
            <Dropdown
              label="Pilih Provinsi"
              leftIcon={MapIcon}
              options={provinceOptions}
              value={form.province}
              onChange={handleSelectChange("province")}
              placeholder="Pilih provinsi kantor cabang"
              size="medium"
            />
            <Dropdown
              label="Pilih Kota/Kabupaten"
              leftIcon={BuildingOfficeIcon}
              options={CITY_OPTIONS}
              value={form.city}
              onChange={handleSelectChange("city")}
              placeholder="Pilih kota/kabupaten kantor cabang"
              size="medium"
            />
          </div>
        </section>
      </div>
    </Modal>
  );
}

export default ModalEditCabang;