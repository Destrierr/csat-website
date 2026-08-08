import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CameraIcon,
  ArrowUpTrayIcon,
  ArrowPathIcon,
  TrashIcon,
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

const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
];

const initialForm = {
  id: null,
  nip: "",
  name: "",
  email: "",
  username: "",
  mobilenumber: "",
  roleid: null, 
  branchid: null,
  status: null,
};

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1).replace(".", ",")} MB`;
}

function getFileNameFromUrl(url) {
  if (!url) return "";
  try {
    return decodeURIComponent(url.split("/").pop().split("?")[0]);
  } catch {
    return url;
  }
}

function ModalEditUserCabang({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [existingPhotoUrl, setExistingPhotoUrl] = useState(null);
  const [newPhotoFile, setNewPhotoFile] = useState(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);

  // Fetch role dari API
  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ["roles"],
    queryFn: () => getRoleService({ limit: 100, offset: 1, status: "" }),
    enabled: open,
  });

  // Fetch cabang dari API
  const { data: cabangData, isLoading: isLoadingCabang } = useQuery({
    queryKey: ["branches"],
    queryFn: () => getCabangService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  const roleOptions = (roleData?.data?.dataRole ?? [])
    .filter((r) => r.status === "ACTIVE")
    .map((r) => ({
      label: r.rolename.charAt(0) + r.rolename.slice(1).toLowerCase(),
      value: r.id, // UUID
    }));

  const cabangOptions = (cabangData?.data?.dataBranch ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // UUID
    }));

  useEffect(() => {
    if (open && data) {
      const matchedRole = roleOptions.find(
        (r) => r.label.toUpperCase() === data.rolename?.toUpperCase()
      );
      const matchedCabang = cabangOptions.find(
        (c) => c.label === data.branchname
      );

      setForm({
        id: data.id ?? null,
        nip: data.nip ?? "",
        name: data.name ?? "",
        email: data.email ?? "",
        username: data.username ?? "",
        mobilenumber: data.mobilenumber ?? "",
        roleid: matchedRole?.value ?? null,
        branchid: matchedCabang?.value ?? null,
        status: data.status ?? null,
      });

      // TODO: sesuaikan nama field foto dari response API (photourl/photoUrl/photoProfile dst)
      setExistingPhotoUrl(data.photourl ?? data.photoUrl ?? null);
      setNewPhotoFile(null);
      setPhotoRemoved(false);
    }
  }, [open, data, roleOptions.length, cabangOptions.length]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (option) => {
    setForm((prev) => ({ ...prev, [field]: option ? option.value : null }));
  };

  const handleClose = () => {
    setForm(initialForm);
    setShowPassword(false);
    setExistingPhotoUrl(null);
    setNewPhotoFile(null);
    setPhotoRemoved(false);
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        photoProfile: newPhotoFile,
        removePhoto: photoRemoved && !newPhotoFile,
      };
      await onSubmit?.(payload);
    } finally {
      setSubmitting(false);
      handleClose();
    }
  };

  const setPhoto = (file) => {
    if (file) {
      setNewPhotoFile(file);
      setPhotoRemoved(false);
    }
  };

  const handleFileInputChange = (e) => {
    setPhoto(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setPhoto(e.dataTransfer.files?.[0] ?? null);
  };

  const handleRemovePhoto = () => {
    setNewPhotoFile(null);
    setExistingPhotoUrl(null);
    setPhotoRemoved(true);
  };

  const previewUrl = newPhotoFile ? URL.createObjectURL(newPhotoFile) : !photoRemoved ? existingPhotoUrl : null;
  const previewName = newPhotoFile ? newPhotoFile.name : getFileNameFromUrl(existingPhotoUrl) || "foto_profil.jpg";
  const previewSize = newPhotoFile ? formatBytes(newPhotoFile.size) : null;

  const isValid =
    form.name &&
    form.email &&
    form.username &&
    form.mobilenumber &&
    form.status &&
    form.roleid &&
    form.branchid;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Data User"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} className="flex-1" disabled={submitting}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="medium"
            onClick={handleSubmit}
            disabled={!isValid || submitting}
            className="flex-1"
          >
            {submitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Section: Foto Profil */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Foto Profil</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Foto ini akan tampil di profil dan daftar pegawai
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex items-center gap-4 rounded-2xl border-2 border-dashed p-4 transition-colors ${
                isDragging ? "border-blue-400 bg-blue-50" : "border-blue-200 bg-blue-50/40"
              }`}
            >
              <img src={previewUrl} alt="Foto profil" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-(--text-high-emphasis)">{previewName}</p>
                <p className="b4 mt-1 flex items-center gap-1.5 text-(--text-low-emphasis)">
                  {previewSize && <span>{previewSize}</span>}
                  {previewSize && <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />}
                  <span>{newPhotoFile ? "Berhasil Diunggah" : "Tersimpan"}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button
                  variant="secondary"
                  size="small"
                  leftIcon={ArrowPathIcon}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Ganti
                </Button>
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  aria-label="Hapus foto"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-red-300 text-red-500 hover:bg-red-50 transition-colors"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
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
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-(--color-primary-500) hover:underline"
              >
                <ArrowUpTrayIcon className="h-4 w-4" />
                Tambahkan Foto
              </button>
            </div>
          )}
        </div>

        {/* Section: Isi Data Pegawai */}
        <div className="rounded-2xl border border-(--border) p-5">
          <h4 className="font-bold text-(--text-high-emphasis)">Isi Data Pegawai</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Lengkapi data pegawai terlebih dahulu agar dapat digunakan dalam proses penilaian dan pengelolaan.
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
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Status User</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={statusOptions}
                value={form.status}
                onChange={handleSelectChange("status")}
                placeholder="Pilih status user"
                width="100%"
              />
            </div>

            {/* Dropdown Posisi Pegawai (data role) */}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Posisi Pegawai</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={roleOptions}
                value={form.roleid}
                onChange={handleSelectChange("roleid")}
                placeholder={isLoadingRole ? "Memuat posisi..." : "Pilih posisi pegawai"}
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
          <h4 className="font-bold text-(--text-high-emphasis)">Ubah Akun Pengguna</h4>
          <p className="b4 text-(--text-medium-emphasis) mt-0.5 mb-4">
            Ubah akun login yang digunakan pengguna untuk mengakses sistem.
          </p>
          <div className="border-t border-(--border) mb-4" />

          <div className="flex flex-col gap-4">
            <Input
              label="Username"
              placeholder="Masukkan Username"
              value={form.username}
              onChange={handleChange("username")}
              leftIcon={UserIcon}
              helperText=""
              size="medium"
              state="default"
            />
            {/* <Input
              label="Password"
              placeholder="Masukkan password baru"
              value={form.password}
              onChange={handleChange("password")}
              leftIcon={IdentificationIcon}
              helperText="Isi password baru jika ingin menggantinya"
              size="medium"
              state="default"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              rightIcon={showPassword ? EyeSlashIcon : EyeIcon}
              onRightIconClick={() => setShowPassword((v) => !v)}
            /> */}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditUserCabang;