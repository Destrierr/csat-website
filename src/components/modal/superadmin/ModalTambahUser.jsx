import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CameraIcon,
  ArrowUpTrayIcon,
  IdentificationIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  MapPinIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getRoleService } from "../../../services/superadmin/role/crudRole";
import { getCabangService } from "../../../services/superadmin/cabang/crudCabang";

// Status user disamakan polanya dengan status di modal cabang (ACTIVE/INACTIVE)
const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  nip: "",
  name: "",
  email: "",
  mobilenumber: "",
  photoProfile: null,
  status: null,
  roleid: null, // ditampilkan sebagai dropdown "Posisi Pegawai", lihat catatan di bawah
  branchid: null, // ditampilkan sebagai dropdown "Tempat Bertugas"
  username: "",
  password: "",
};

function ModalTambahUser({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch role dari API — hanya jalan saat modal open
  // Catatan: di gambar dropdown ini berlabel "Posisi Pegawai". Sistem kamu
  // punya halaman terpisah "Manajemen Posisi" vs "Manajemen Role" — kalau
  // "Posisi Pegawai" di sini seharusnya ambil dari master data Posisi
  // (bukan Role), kasih tahu saya nama service-nya, tinggal ganti query ini.
  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getRoleService({ limit: 100, offset: 1, status: "" }),
    enabled: open,
  });

  // Fetch cabang dari API — hanya jalan saat modal open
  const { data: cabangData, isLoading: isLoadingCabang } = useQuery({
    queryKey: ["branches"],
    queryFn: () => getCabangService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  // Susun options dari response API
  const roleOptions = (roleData?.data?.dataRole ?? [])
    .filter((r) => r.status === "ACTIVE")
    .map((r) => ({
      label: r.rolename.charAt(0) + r.rolename.slice(1).toLowerCase(), // "ADMIN" → "Admin"
      value: r.id, // kirim UUID ke backend
    }));

  const cabangOptions = (cabangData?.data?.dataBranch ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // kirim UUID ke backend
    }));

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (option) => {
    setForm((prev) => ({ ...prev, [field]: option ? option.value : null }));
  };

  const handleClose = () => {
    setForm(initialForm);
    setShowPassword(false);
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

  const setPhoto = (file) => {
    if (file) setForm((prev) => ({ ...prev, photoProfile: file }));
  };

  const handleFileInputChange = (e) => {
    setPhoto(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setPhoto(e.dataTransfer.files?.[0] ?? null);
  };

  const isValid =
    form.name &&
    form.email &&
    form.mobilenumber &&
    // form.status &&
    form.roleid &&
    form.branchid &&
    form.username &&
    form.password;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah User"
      size="xl"
      footer={
        <div className="col-span-2 w-full flex">
          <Button
            variant="primary"
            size="medium"
            className="w-full"
            onClick={handleSubmit}
            disabled={!isValid || submitting}
          >
            {submitting ? "Menyimpan..." : "Buat Akun Pengguna"}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Section: Foto Profil */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Foto Profil (opsional)</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Foto ini akan tampil di profil dan daftar pegawai
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
              isDragging ? "border-blue-400 bg-blue-50" : "border-(--border) bg-(--bg-page)"
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500">
              <CameraIcon className="h-6 w-6 text-white" />
            </div>
            <p className="font-semibold text-(--text-high-emphasis)">Tarik &amp; lepas foto di sini</p>
            <p className="b4 text-(--text-low-emphasis)">
              atau klik tombol di samping. Format JPG/PNG, maks. 2MB
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-(--color-primary-500) hover:underline"
            >
              <ArrowUpTrayIcon className="h-4 w-4" />
              Tambahkan Foto
            </button>

            {form.photoProfile && (
              <p className="b4 text-(--text-low-emphasis) mt-1">{form.photoProfile.name}</p>
            )}
          </div>
        </div>

        {/* Section: Isi Data Pegawai */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Isi Data Pegawai</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Lengkapi informasi pegawai untuk menambahkan data ke dalam sistem.
          </p>
          <div className="border-t border-(--border) mb-4" />

          <div className="flex flex-col gap-4">
            <Input
              label="NIP Pegawai (opsional)"
              placeholder="Masukkan NIP pegawai"
              value={form.nip}
              onChange={handleChange("nip")}
              leftIcon={IdentificationIcon}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="Nama Pegawai"
              placeholder="Masukkan nama lengkap pegawai"
              value={form.name}
              onChange={handleChange("name")}
              leftIcon={UserIcon}
              helperText=""
              size="medium"
              state="default"
            />
            {/* Email & Nomor Telepon dipertahankan dari versi sebelumnya —
                tidak terlihat di screenshot karena posisinya ter-crop di
                antara "Nama Pegawai" dan "Status User". Hapus kalau memang
                sudah tidak diperlukan lagi di form ini. */}
            <Input
              label="Email"
              placeholder="Contoh: admin@gmail.com"
              value={form.email}
              onChange={handleChange("email")}
              leftIcon={EnvelopeIcon}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="Nomor Telepon"
              placeholder="Contoh: 081212313238"
              value={form.mobilenumber}
              onChange={handleChange("mobilenumber")}
              leftIcon={PhoneIcon}
              helperText=""
              size="medium"
              state="default"
            />

            {/* Dropdown Status User */}
            {/* <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Status User</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={statusOptions}
                value={form.status}
                onChange={handleSelectChange("status")}
                placeholder="Status User"
                width="100%"
              />
            </div> */}

            {/* Dropdown Role User (data role) */}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Role User</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={roleOptions}
                value={form.roleid}
                onChange={handleSelectChange("roleid")}
                placeholder={isLoadingRole ? "Memuat posisi..." : "Pilih role user"}
                width="100%"
                disabled={isLoadingRole}
              />
            </div>

            {/* Dropdown Tempat Bertugas (data cabang) */}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Tempat Bertugas</label>
              <Dropdown
                leftIcon={MapPinIcon}
                options={cabangOptions}
                value={form.branchid}
                onChange={handleSelectChange("branchid")}
                placeholder={isLoadingCabang ? "Memuat kantor tugas..." : "Pilih Kantor tugas"}
                width="100%"
                searchable
                disabled={isLoadingCabang}
              />
            </div>
          </div>
        </div>

        {/* Section: Buat Akun Pengguna */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Buat Akun Pengguna</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Buat akun login yang akan digunakan pengguna untuk mengakses sistem.
          </p>
          <div className="border-t border-(--border) mb-4" />

          <div className="flex flex-col gap-4">
            <Input
              label="Username"
              placeholder="Masukkan Username"
              value={form.username}
              onChange={handleChange("username")}
              leftIcon={UserIcon}
              helperText="Username 8 karakter, kombinasi huruf besar, huruf kecil, dan angka."
              size="medium"
              state="default"
            />
            <Input
              label="Password"
              placeholder="Buat Password"
              value={form.password}
              onChange={handleChange("password")}
              leftIcon={IdentificationIcon}
              helperText="Password 8 karakter, kombinasi huruf besar, huruf kecil, dan angka."
              size="medium"
              state="default"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              rightIcon={showPassword ? EyeSlashIcon : EyeIcon}
              onRightIconClick={() => setShowPassword((v) => !v)}
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalTambahUser;