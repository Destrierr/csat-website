import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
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
import Dropdown from "../../dropdown/Dropdown";
import Button from "../../button/Button";
import { getRegionCabangService } from "../../../services/superadmin/cabang/crudCabang";

// Key form disamakan persis dengan body yang diterima API
const initialForm = {
  code: "",
  parentid: "",
  name: "",
  address: "",
  mobilenumber: "",
  city: null,
  province: null,
  jenis: null,
  level: null,
  status: "ACTIVE", // konsisten dengan value status di ModalEditCabang
};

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

function ModalTambahCabang({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  // Fetch kota/kabupaten dari API berdasarkan provinsi yang dipilih.
  // Hanya jalan kalau form.province sudah terisi.
  const { data: regionData, isLoading: isLoadingCity } = useQuery({
    queryKey: ["region", form.province],
    queryFn: () => getRegionCabangService({ province: form.province }),
    enabled: open && !!form.province,
  });

  // Susun options dari response API.
  // TODO: sesuaikan key ini dengan field asli di response getRegionCabangService
  // (saya asumsikan array of string ATAU array of object dengan field city/name/region —
  // cek dulu bentuk response aslinya lalu sesuaikan mapping di bawah).
  const cityOptions = useMemo(() => {
    const list = regionData?.data ?? [];
    return list.map((item) => {
      if (typeof item === "string") return { label: item, value: item };
      const label = item.city ?? item.name ?? item.region ?? String(item);
      return { label, value: label };
    });
  }, [regionData]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (option) => {
    setForm((prev) => ({ ...prev, [field]: option ? option.value : null }));
  };

  // Provinsi berubah -> reset kota/kabupaten yang sudah dipilih sebelumnya,
  // karena daftar kota akan berbeda untuk provinsi yang baru.
  const handleProvinceChange = (option) => {
    setForm((prev) => ({
      ...prev,
      province: option ? option.value : null,
      city: null,
    }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        code: form.code,
        parentid: form.parentid,
        name: form.name,
        address: form.address,
        mobilenumber: form.mobilenumber,
        city: form.city,
        province: form.province,
        jenis: form.jenis,
        level: form.level,
        status: form.status,
      };
      await onSubmit?.(payload);
    } finally {
      setSubmitting(false);
      handleClose();
    }
  };

  const isValid =
    form.code &&
    form.name &&
    form.mobilenumber &&
    form.address &&
    form.province &&
    form.city &&
    form.level &&
    form.jenis &&
    form.status;

  const cityPlaceholder = !form.province
    ? "Pilih provinsi terlebih dahulu"
    : isLoadingCity
      ? "Memuat kota/kabupaten..."
      : "Pilih kota/kabupaten kantor cabang";

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Data Cabang"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} disabled={submitting} className="flex-1">
            Batalkan
          </Button>
          <Button variant="primary" size="medium" onClick={handleSubmit} disabled={!isValid || submitting} className="flex-1">
            {submitting ? "Menyimpan..." : "Simpan Data"}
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
              placeholder="Masukkan kode cabang"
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
              placeholder="Masukkan nama kantor cabang"
              leftIcon={BuildingOfficeIcon}
              value={form.name}
              onChange={handleChange("name")}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="No Telepon"
              placeholder="Masukkan nomor telepon kantor cabang"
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
              placeholder="Pilih status kantor cabang"
              size="medium"
            />
            <Dropdown
              label="Level Kantor Cabang"
              leftIcon={Square3Stack3DIcon}
              options={levelOptions}
              value={form.level}
              onChange={handleSelectChange("level")}
              placeholder="Pilih Level Kantor Cabang"
              size="medium"
            />
            <Dropdown
              label="Jenis Layanan Kantor Cabang"
              leftIcon={Square3Stack3DIcon}
              options={serviceTypeOptions}
              value={form.jenis}
              onChange={handleSelectChange("jenis")}
              placeholder="Pilih jenis layanan kantor cabang"
              size="medium"
            />
          </div>
        </section>

        {/* Alamat Kantor Cabang */}
        <section className="rounded-2xl border border-(--border) p-5">
          <SectionHeader icon={MapPinIcon} iconTone="bg-orange-50 text-orange-500" title="Alamat Kantor Cabang" />
          <div className="flex flex-col gap-4">
            <Input
              label="Alamat Kantor"
              placeholder="Masukkan alamat kantor cabang"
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
              onChange={handleProvinceChange}
              placeholder="Pilih provinsi kantor cabang"
              size="medium"
            />
            <Dropdown
              label="Pilih Kota/Kabupaten"
              leftIcon={BuildingOfficeIcon}
              options={cityOptions}
              value={form.city}
              onChange={handleSelectChange("city")}
              placeholder={cityPlaceholder}
              size="medium"
              disabled={!form.province || isLoadingCity}
            />
          </div>
        </section>
      </div>
    </Modal>
  );
}

export default ModalTambahCabang;