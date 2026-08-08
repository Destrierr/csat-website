import { useState, useEffect, useRef, useMemo } from "react";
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
  TrashIcon,
} from "@heroicons/react/24/outline";
import { getPosisiService } from "../../../services/superadmin/posisi/crudPosisi";
import {
  getPegawaiPhotoService,
  updatePegawaiCabangService,
  updatePhotoPegawaiCabangService,
  deleteProfilePegawaiCabangService,
} from "../../../services/admin/crudPegawai";

const MAX_PHOTO_SIZE_MB = 2;
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png"];

const initialForm = {
  id: null,
  nip: "",
  name: "",
  email: "",
  mobilenumber: "",
  positionid: "",
  status: null,
  photoProfile: null, 
};

function ModalEditPegawai({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);
  const [localPreviewUrl, setLocalPreviewUrl] = useState(null); // preview dari file baru yang dipilih user
  const [photoRemoved, setPhotoRemoved] = useState(false); // user klik "Hapus Foto"
  const [submitting, setSubmitting] = useState(false);
  const [deletingPhoto, setDeletingPhoto] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  const { data: posisiData, isLoading: isLoadingPosisi } = useQuery({
    queryKey: ["posisi"],
    queryFn: () => getPosisiService({ limit: 100, offset: 1 }),
    enabled: open,
  });

  const statusOptions = [
  { label: "Aktif", value: "ACTIVE" },
  { label: "Nonaktif", value: "INACTIVE" },
  { label: "Mutasi", value: "MUTATION" },
];

  const posisiOptions = useMemo(
  () =>
    (posisiData?.data?.dataPosisi ?? [])
      .filter((c) => c.status === "ACTIVE")
      .map((c) => ({ label: c.name, value: c.id })),
  [posisiData]
);

    console.log("form.positionid:", form.positionid, typeof form.positionid);
    console.log("posisiOptions:", posisiOptions);

  // Foto profil existing pegawai, di-fetch lewat endpoint khusus (blob),
  // bukan URL publik langsung.
  const { data: fetchedPhotoUrl, isLoading: isLoadingPhoto } = useQuery({
    queryKey: ["pegawaiPhoto", data?.id, data?.photoprofile],
    queryFn: () => getPegawaiPhotoService(data.photoprofile),
    enabled: open && !!data?.photoprofile,
  });

  // Prefill form dari data pegawai yang mau diedit setiap modal dibuka.
  useEffect(() => {
  if (open && data) {
    setForm({
      id: data.id ?? null,
      nip: data.nip ?? "",
      name: data.name ?? "",
      email: data.email ?? "",
      mobilenumber: data.mobilenumber ?? "",
      positionid: "", // belum bisa di-set di sini, posisiOptions belum tentu ready
      status: data.status ?? null,
      photoProfile: null,
    });
    setPhotoRemoved(false);
    setErrorMessage("");
  }
}, [open, data]);

useEffect(() => {
  if (!open || !data?.positionname || posisiOptions.length === 0) return;

  setForm((prev) => {
    // sudah ada positionid ter-set (baik dari prefill maupun dipilih user) → jangan timpa
    if (prev.positionid) return prev;

    const matched = posisiOptions.find((opt) => opt.label === data.positionname);
    return matched ? { ...prev, positionid: matched.value } : prev;
  });
}, [open, data, posisiOptions]);

  // Bersihkan object URL foto lokal (dari file yang dipilih user) saat ganti/unmount.
  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const photoPreview = photoRemoved ? null : localPreviewUrl || fetchedPhotoUrl || null;

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSelectChange = (field) => (option) => {
    setForm((prev) => ({ ...prev, [field]: option ? option.value : null }));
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
    setPhotoRemoved(false);
    setForm((prev) => ({ ...prev, photoProfile: file }));
    setLocalPreviewUrl((prevUrl) => {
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

  // Hapus foto profil yang sudah tersimpan di server (aksi langsung, terpisah
  // dari tombol "Simpan Pegawai").
  const handleDeletePhoto = async () => {
    if (!form.id || deletingPhoto) return;
    if (!window.confirm("Hapus foto profil pegawai ini?")) return;

    setDeletingPhoto(true);
    setErrorMessage("");
    try {
      await deleteProfilePegawaiCabangService(form.id);
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl(null);
      setForm((prev) => ({ ...prev, photoProfile: null }));
      setPhotoRemoved(true);
    } catch (err) {
      setErrorMessage(err?.message || "Gagal menghapus foto pegawai.");
    } finally {
      setDeletingPhoto(false);
    }
  };

  const resetState = () => {
    setForm(initialForm);
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    setLocalPreviewUrl(null);
    setPhotoRemoved(false);
    setErrorMessage("");
  };

  const handleClose = () => {
    if (submitting || deletingPhoto) return; // jangan biarkan modal ketutup di tengah proses
    resetState();
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submitting || !form.id) return;
    setSubmitting(true);
    setErrorMessage("");

    try {
      // 1) Update data teks pegawai
      await updatePegawaiCabangService({
        id: form.id,
        name: form.name,
        nip: form.nip,
        email: form.email,
        mobilenumber: form.mobilenumber,
        positionid: form.positionid,
        status: form.status,
      });

      // 2) Kalau user ganti foto, update foto lewat endpoint terpisah
      if (form.photoProfile) {
        await updatePhotoPegawaiCabangService({
          id: form.id,
          photoProfile: form.photoProfile,
        });
      }

      onSubmit?.(form);
      resetState();
      onClose?.();
    } catch (err) {
      setErrorMessage(err?.message || "Gagal menyimpan perubahan pegawai. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = form.nip && form.name && form.email && form.mobilenumber && form.positionid;
  const busy = submitting || deletingPhoto;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Edit Pegawai"
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={handleClose} disabled={busy}>
            Batal
          </Button>
          <Button
            variant="primary"
            size="medium"
            leftIcon={ArchiveBoxArrowDownIcon}
            onClick={handleSubmit}
            disabled={!isValid || busy}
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
              {isLoadingPhoto && !localPreviewUrl ? (
                <div className="w-20 h-20 rounded-full bg-gray-100 animate-pulse mb-3" />
              ) : photoPreview ? (
                <img src={photoPreview} alt="Preview" className="w-20 h-20 rounded-full object-cover mb-3" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-sky-500 flex items-center justify-center mb-3">
                  <CameraIcon className="w-7 h-7 text-white" />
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

              {photoPreview && (
                <button
                  type="button"
                  onClick={handleDeletePhoto}
                  disabled={deletingPhoto}
                  className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 mt-2 disabled:opacity-50"
                >
                  <TrashIcon className="w-4 h-4" />
                  {deletingPhoto ? "Menghapus..." : "Hapus Foto"}
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>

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
                onChange={handleSelectChange("positionid")}
                placeholder={isLoadingPosisi ? "Memuat posisi..." : "Pilih posisi"}
                width="100%"
                disabled={isLoadingPosisi}
              />
            </div>

            {/* Dropdown Status*/}
            <div className="flex flex-col gap-1.5">
              <label className="b4 font-medium text-(--text-high-emphasis)">Status Pegawai</label>
              <Dropdown
                leftIcon={BriefcaseIcon}
                options={statusOptions}
                value={form.status}
                onChange={handleSelectChange("status")}
                placeholder="Pilih status"
                width="100%"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalEditPegawai;