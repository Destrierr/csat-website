import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CameraIcon,
  ArrowUpTrayIcon,
  UserIcon,
  EnvelopeIcon,
  AtSymbolIcon,
  PhoneIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";
import Dropdown from "../../dropdown/Dropdown";
import { getRoleService } from "../../../services/superadmin/role/crudRole";
import { getCabangService } from "../../../services/superadmin/cabang/crudCabang";

const initialForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  mobilenumber: "",
  photoProfile: null,
  roleid: null,
  branchid: null,
};

function ModalTambahUser({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch role dari API — hanya jalan saat modal open
  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getRoleService({ limit: 100, offset: 0, status: "" }),
    enabled: open,
  });

  // Fetch cabang dari API — hanya jalan saat modal open
  const { data: cabangData, isLoading: isLoadingCabang } = useQuery({
    queryKey: ["branches"],
    queryFn: () => getCabangService({ limit: 100, offset: 0 }),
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
    form.username &&
    form.password &&
    form.mobilenumber &&
    form.roleid &&
    form.branchid;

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
          <h4 className="font-bold text-(--text-high-emphasis)">Foto Profil</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Foto ini akan tampil di profil dan daftar pegawai
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex-1 w-full flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                isDragging ? "border-blue-400 bg-blue-50" : "border-(--border) bg-(--bg-page)"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50">
                <CameraIcon className="h-5 w-5 text-blue-500" />
              </div>
              <p className="font-semibold text-(--text-high-emphasis)">Tarik &amp; lepas foto di sini</p>
              <p className="b4 text-(--text-low-emphasis)">
                atau klik tombol di samping.
                <br />
                Format JPG/PNG, maks. 2MB
              </p>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <Button
                variant="secondary"
                size="medium"
                leftIcon={ArrowUpTrayIcon}
                onClick={() => fileInputRef.current?.click()}
              >
                Pilih Foto
              </Button>
              {form.photoProfile && (
                <p className="b4 text-(--text-low-emphasis) mt-2 text-center">{form.photoProfile.name}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section: Isi Data User */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Isi Data User</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Lengkapi informasi user untuk menambahkan data ke dalam sistem.
          </p>
          <div className="border-t border-(--border) mb-4" />

          <div className="flex flex-col gap-4">
            <Input
              label="Nama"
              placeholder="Masukkan nama lengkap user"
              value={form.name}
              onChange={handleChange("name")}
              leftIcon={UserIcon}
              helperText=""
              size="medium"
              state="default"
            />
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

            {/* Dropdown Role */}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Role</label>
              <Dropdown
                options={roleOptions}
                value={form.roleid}
                onChange={(option) =>
                  setForm((prev) => ({ ...prev, roleid: option ? option.value : null }))
                }
                placeholder={isLoadingRole ? "Memuat role..." : "Pilih role"}
                width="100%"
                disabled={isLoadingRole}
              />
            </div>

            {/* Dropdown Cabang */}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Cabang</label>
              <Dropdown
                options={cabangOptions}
                value={form.branchid}
                onChange={(option) =>
                  setForm((prev) => ({ ...prev, branchid: option ? option.value : null }))
                }
                placeholder={isLoadingCabang ? "Memuat cabang..." : "Pilih cabang"}
                width="100%"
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
              placeholder="Masukkan username"
              value={form.username}
              onChange={handleChange("username")}
              leftIcon={AtSymbolIcon}
              helperText=""
              size="medium"
              state="default"
            />
            <Input
              label="Password"
              placeholder="Buat password"
              value={form.password}
              onChange={handleChange("password")}
              helperText="Minimal 8 karakter, kombinasi huruf dan angka."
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