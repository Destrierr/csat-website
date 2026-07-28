import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import Input from "../../input/Input";
import Dropdown from "../../dropdown/Dropdown";
import Button from "../../button/Button";
import {
  IdentificationIcon,
  UserIcon,
  BriefcaseIcon,
  CameraIcon,
  ArrowUpTrayIcon,
  ArchiveBoxArrowDownIcon,
  EnvelopeIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import { getPosisiService } from "../../../services/superadmin/posisi/crudPosisi";
import { createPegawaiCabangService } from "../../../services/admin/crudPegawai";

const MAX_PHOTO_SIZE_MB = 2;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"];

const initialForm = {
  nip: "",
  name: "",
  email: "",
  mobilenumber: "",
  positionid: "",
  photoProfile: null,
};

function ModalTambahPegawai({ open, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 0 }),
    enabled: open,
  });

  const posisiOptions = (posisiData?.data?.dataPosisi ?? [])
    .filter((c) => c.status === "ACTIVE")
    .map((c) => ({
      label: c.name,
      value: c.id, // kirim UUID ke backend
    }));

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handlePhotoFile = (file) => {
    if (!file) return;

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setErrorMessage("Format foto harus JPG atau PNG.");
      return;
    }
    if (file.size > MAX_PHOTO_SIZE_MB * 1024 * 1024) {
      setErrorMessage(`Ukuran foto maksimal ${MAX_PHOTO_SIZE_MB}MB.`);
      return;
    }

    setErrorMessage("");
    setForm((prev) => ({ ...prev, photoProfile: file }));
    setPhotoPreview((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return URL.createObjectURL(file);
    });
  };

  const handleFileInputChange = (e) => {
    handlePhotoFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handlePhotoFile(e.dataTransfer.files?.[0]);
  };

  const resetState = () => {
    setForm(initialForm);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
    setErrorMessage("");
  };

  const handleClose = () => {
    if (submitting) return;
    resetState();
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage("");
    try {
      await onSubmit?.(form);
      resetState();
      onClose?.();
    } catch (err) {
      setErrorMessage(err?.message || "Gagal menambahkan pegawai. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = form.nip && form.name && form.email && form.mobilenumber && form.positionid;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Tambah Pegawai"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} disabled={submitting}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="medium"
            leftIcon={ArchiveBoxArrowDownIcon}
            onClick={handleSubmit}
            disabled={!isValid || submitting}
          >
            {submitting ? "Menyimpan..." : "Simpan Pegawai"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {errorMessage && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errorMessage}</p>
        )}

        {/* Foto Profil */}
        <div className="border border-gray-100 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-900 mb-2">Foto Profil</p>
          <p className="text-xs text-gray-400 pt-2 pb-2">Foto ini akan tampil di profil dan daftar pegawai</p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`w-full rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center text-center transition-colors ${
              isDragging ? "border-sky-400 bg-sky-50" : "border-gray-200 bg-gray-50"
            }`}
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-full object-cover mb-3" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-sky-500 flex items-center justify-center mb-3">
                <CameraIcon className="w-6 h-6 text-white" />
              </div>
            )}

            <p className="text-base font-semibold text-gray-900">Tarik & lepas foto di sini</p>
            <p className="text-sm text-gray-400 mt-1 mb-3">
              atau klik tombol di bawah. Format JPG/PNG, maks. {MAX_PHOTO_SIZE_MB}MB
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-sm font-semibold text-sky-500 hover:text-sky-600"
            >
              <ArrowUpTrayIcon className="w-4 h-4" />
              {photoPreview ? "Ganti Foto" : "Tambahkan Foto"}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileInputChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Isi Data Pegawai */}
        <div className="border border-gray-100 rounded-2xl p-4">
          <p className="text-sm font-semibold text-gray-900 pb-2">Isi Data Pegawai</p>
          <p className="text-xs text-gray-400 pb-4">
            Lengkapi data pegawai terlebih dahulu agar dapat digunakan dalam proses penilaian dan pengelolaan.
          </p>

          <div className="flex flex-col gap-4">
            <Input
              label="NIP Pegawai"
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
              label="Email Pegawai"
              placeholder="Masukkan email pegawai"
              value={form.email}
              onChange={handleChange("email")}
              leftIcon={EnvelopeIcon}
              helperText=""
              size="medium"
              state="default"
            />

            <Input
              label="Nomor Telepon"
              placeholder="Masukkan Nomor telepon pegawai"
              value={form.mobilenumber}
              onChange={handleChange("mobilenumber")}
              leftIcon={PhoneIcon}
              helperText=""
              size="medium"
              state="default"
            />

            <div className="inline-grid w-full gap-1">
              <label className="b4 font-semibold! text-(--text-high-emphasis)">Posisi Pegawai</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={posisiOptions}
                value={form.positionid}
                onChange={(option) =>
                  setForm((prev) => ({ ...prev, positionid: option ? option.value : null }))
                }
                placeholder={isLoadingPosisi ? "Memuat posisi..." : "Pilih posisi"}
                width="100%"
                disabled={isLoadingPosisi}
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalTambahPegawai;