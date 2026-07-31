import { useState, useEffect, useMemo } from "react";
import {
  ChatBubbleLeftEllipsisIcon,
  UserIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Input from "../../input/Input";
import Button from "../../button/Button";

const initialForm = {
  newPassword: "",
  confirmPassword: "",
};

// Kriteria kekuatan password sesuai checklist di gambar.
// Catatan: teks di gambar tertulis "Gunakan maksimal 8 karakter" — kemungkinan
// ini typo dari desainer dan maksudnya "minimal 8 karakter" (maksimal 8 karakter
// tidak umum sebagai aturan keamanan password). Saya replikasi persis teks di
// gambar dulu, tapi LOGIKA validasi di bawah saya buat pakai "minimal 8 karakter"
// karena itu yang masuk akal. Ganti comparator-nya kalau ternyata maksudnya
// memang membatasi maksimal panjang password.
function getPasswordChecks(password) {
  return {
    length: password.length >= 8,
    upperLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
  };
}

function getStrengthLabel(checks, password) {
  if (!password) return { label: "Belum diisi", tone: "text-(--text-low-emphasis)" };
  const score = Object.values(checks).filter(Boolean).length;
  if (score <= 1) return { label: "Lemah", tone: "text-red-500" };
  if (score === 2) return { label: "Sedang", tone: "text-orange-500" };
  return { label: "Kuat", tone: "text-green-600" };
}

function ModalUbahPasswordUserCabang({ open, onClose, onSubmit, data }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // id user diambil langsung dari prop `data` (row yang dipilih), tidak
  // perlu ditampilkan/diketik ulang di form — cukup dikirim apa adanya saat submit.
  useEffect(() => {
    if (open) {
      setForm({
        newPassword: "",
        confirmPassword: "",
      });
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    }
  }, [open, data]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(initialForm);
    onClose?.();
  };

  const checks = useMemo(() => getPasswordChecks(form.newPassword), [form.newPassword]);
  const strength = useMemo(
    () => getStrengthLabel(checks, form.newPassword),
    [checks, form.newPassword]
  );

  const passwordsMatch =
    form.confirmPassword.length === 0 || form.newPassword === form.confirmPassword;

  const isValid =
    data?.id &&
    form.newPassword &&
    form.confirmPassword &&
    form.newPassword === form.confirmPassword &&
    checks.length &&
    checks.upperLower &&
    checks.number;

  const handleSubmit = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit?.({
        id: data?.id ?? null,
        password: form.newPassword,
        confirmpassword: form.confirmPassword,
      });
    } finally {
      setSubmitting(false);
      handleClose();
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title="Reset Kata Sandi" size="lg">
      <div className="rounded-2xl border border-(--border) p-5">
        {/* Header section */}
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <ChatBubbleLeftEllipsisIcon className="h-5 w-5 text-blue-500" />
          </span>
          <div>
            <h4 className="text-lg font-bold text-(--text-high-emphasis)">Reset Kata Sandi</h4>
            <p className="b4 text-(--text-medium-emphasis)">
              Buat kata sandi baru untuk menjaga akun tetap aman
            </p>
          </div>
        </div>
        <div className="border-t border-(--border) mb-5" />

        {/* Alert info */}
          <div className="flex items-start gap-3 rounded-2xl border border-blue-400 bg-blue-50 px-4 py-3.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white">
              <ExclamationCircleIcon className="h-4 w-4" />
            </span>
            <p className="b4 text-(--text-high-emphasis)">
              Pastikan kata sandi yang anda buat aman dan kuat, jangan gunakan kata sandi yang
              mudah ditebak
            </p>
          </div>

        <div className="flex flex-col gap-4 mt-4">
          {(data?.name || data?.username) && (
            <Input
              label="Nama User"
              value={data?.name ?? data?.username ?? ""}
              leftIcon={UserIcon}
              helperText=""
              size="medium"
              state="default"
              disabled
              readOnly
            />
          )}

          <Input
            label="Kata Sandi Baru"
            placeholder="Masukkan kata sandi baru"
            value={form.newPassword}
            onChange={handleChange("newPassword")}
            leftIcon={LockClosedIcon}
            helperText=""
            size="medium"
            state="default"
            type={showNewPassword ? "text" : "password"}
            autoComplete="new-password"
            rightIcon={showNewPassword ? EyeSlashIcon : EyeIcon}
            onRightIconClick={() => setShowNewPassword((v) => !v)}
          />

          <Input
            label="Konfirmasi Kata Sandi Baru"
            placeholder="Masukkan kata sandi baru"
            value={form.confirmPassword}
            onChange={handleChange("confirmPassword")}
            leftIcon={LockClosedIcon}
            helperText={passwordsMatch ? "" : "Konfirmasi kata sandi tidak sama"}
            size="medium"
            state={passwordsMatch ? "default" : "error"}
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            rightIcon={showConfirmPassword ? EyeSlashIcon : EyeIcon}
            onRightIconClick={() => setShowConfirmPassword((v) => !v)}
          />

          <div className="border-t border-(--border) pt-4">
            <p className="b4 text-(--text-medium-emphasis)">
              Kekuatan Kata Sandi :{" "}
              <span className={`font-semibold ${strength.tone}`}>{strength.label}</span>
            </p>

            <ul className="mt-3 flex flex-col gap-2">
              <li className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.length ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Gunakan maksimal 8 karakter</span>
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.upperLower ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Gunakan huruf besar dan kecil</span>
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.number ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Sertakan angka</span>
              </li>
            </ul>
          </div>

          <Button
            variant="primary"
            size="medium"
            className="w-full"
            onClick={handleSubmit}
            disabled={!isValid || submitting}
          >
            {submitting ? "Menyimpan..." : "Ubah Kata Sandi"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default ModalUbahPasswordUserCabang;