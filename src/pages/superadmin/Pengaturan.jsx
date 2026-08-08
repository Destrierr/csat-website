import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ChatBubbleLeftEllipsisIcon,
  UserIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import Input from "../../components/input/Input";
import Button from "../../components/button/Button";
import Alert from "../../components/alert/Alert";
import Topbar from "../../components/topbar/Topbar";
import { changePasswordService } from "../../services/superadmin/pengaturan/changePassword";
import { getProfileService } from "../../services/me/getProfile";

function getPasswordChecks(password) {
  return {
    number: /[0-9]/.test(password),
    length: password.length >= 8,
    upperLower: /[a-z]/.test(password) && /[A-Z]/.test(password),
  };
}

function getStrengthLabel(checks, password) {
  if (!password) return { label: "Belum diisi", tone: "text-(--text-low-emphasis)" };
  const score = Object.values(checks).filter(Boolean).length;
  if (score <= 1) return { label: "Lemah", tone: "text-red-500" };
  if (score === 2) return { label: "Sedang", tone: "text-orange-500" };
  return { label: "Kuat", tone: "text-green-600" };
}

const initialForm = {
  password: "",
  confirmpassword: "",
};

function PengaturanPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alert, setAlert] = useState(null);

  // Ambil data profil user yang sedang login (id dipakai saat submit, username cuma buat ditampilkan)
  const { data: profileData } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfileService,
  });

  const currentUser = profileData?.data ?? null;

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const checks = useMemo(() => getPasswordChecks(form.password), [form.password]);
  const strength = useMemo(
    () => getStrengthLabel(checks, form.password),
    [checks, form.password]
  );

  const passwordsMatch =
    form.confirmpassword.length === 0 || form.password === form.confirmpassword;

  const isValid =
    currentUser?.id &&
    form.password &&
    form.confirmpassword &&
    form.password === form.confirmpassword &&
    checks.length &&
    checks.upperLower &&
    checks.number;

  const handleSubmit = async () => {
    if (!isValid || submitting) return;
    setSubmitting(true);
    try {
      await changePasswordService({
        id: currentUser.id,
        password: form.password,
        confirmpassword: form.confirmpassword,
      });
      showAlert("success", "Berhasil", "Kata sandi berhasil diperbarui.");
      setForm(initialForm);
    } catch (err) {
      showAlert(
        "warning",
        "Gagal mengubah kata sandi",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full">    
        {alert ? (
          <Alert
            key={alert.key}
            mode="absolute"
            type={alert.type}
            title={alert.title}
            description={alert.description}
            duration={4000}
            onClose={() => setAlert(null)}
          />
        ) : null}

         <Topbar breadcrumbs={["Pengaturan"]} />

         <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
 
        <div className="rounded-2xl border border-(--border) bg-(--bg) p-8">
        {/* Header */}
        <div className="mb-4 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-blue-500" />
          </span>
          <div>
            <h4 className="text-xl font-bold text-(--text-high-emphasis)">Reset Kata Sandi</h4>
            <p className="b4 text-(--text-medium-emphasis)">
              Buat kata sandi baru untuk menjaga akun tetap aman
            </p>
          </div>
        </div>
        <div className="border-t border-(--border) mb-6" />

        {/* Alert info */}
          <div className="flex items-start gap-3 rounded-xl border border-blue-400 bg-blue-50 px-4 py-3.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white">
              <ExclamationCircleIcon className="h-4 w-4" />
            </span>
            <p className="b4 text-(--text-high-emphasis)">
              Pastikan kata sandi yang anda buat aman dan kuat, jangan gunakan kata sandi yang
              mudah ditebak
            </p>
          </div>
 
        <div className="flex flex-col gap-5 mt-4">
          <Input
            label="Username"
            placeholder="Masukkan username anda saat ini"
            value={currentUser?.username ?? ""}
            leftIcon={UserIcon}
            helperText=""
            size="medium"
            state="default"
            disabled
            readOnly
          />
 
          <Input
            label="Kata Sandi Baru"
            placeholder="Masukkan kata sandi baru"
            value={form.password}
            onChange={handleChange("password")}
            leftIcon={LockClosedIcon}
            helperText=""
            size="medium"
            state="default"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            rightIcon={showPassword ? EyeSlashIcon : EyeIcon}
            onRightIconClick={() => setShowPassword((v) => !v)}
          />
 
          <Input
            label="Konfirmasi Kata Sandi Baru"
            placeholder="Masukkan kata sandi baru"
            value={form.confirmpassword}
            onChange={handleChange("confirmpassword")}
            leftIcon={LockClosedIcon}
            helperText={passwordsMatch ? "" : "Konfirmasi kata sandi tidak sama"}
            size="medium"
            state={passwordsMatch ? "default" : "error"}
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            rightIcon={showConfirmPassword ? EyeSlashIcon : EyeIcon}
            onRightIconClick={() => setShowConfirmPassword((v) => !v)}
          />
 
          <div className="border-t border-(--border) pt-5">
            <p className="b4 mb-3 text-(--text-medium-emphasis)">
              Kekuatan Kata Sandi :{" "}
              <span className={`font-semibold ${strength.tone}`}>{strength.label}</span>
            </p>
 
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.number ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Sertakan angka</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.length ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Gunakan maksimal 8 karakter</span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${checks.upperLower ? "bg-blue-500" : "bg-(--text-low-emphasis)"}`}
                />
                <span className="b4 text-(--text-medium-emphasis)">Gunakan huruf besar dan kecil</span>
              </div>
            </div>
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
      </div>
      </div>
  );
}
 
export default PengaturanPage;