import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Input from "../input/Input";
import Button from "../button/Button";
import logoBank from "../../assets/bank sumsel babel.svg";
import logoSapa from "../../assets/BSBSapa.svg";
import Alert from "../../components/alert/Alert";
import useAppStore from "../../data/store/useAppStore";
import { loginService } from "../../services/auth/auth";

function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); 
  const navigate = useNavigate();
  const setUser = useAppStore((state) => state.setUser);
  
  useEffect(() => {
    const rememberedUsername = localStorage.getItem("remembered_username");
    if (rememberedUsername) {
      setUsername(rememberedUsername);
      setRememberMe(true);
    }
  }, []);

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      showAlert("warning", "Form tidak lengkap", "Username dan password wajib diisi");
      return;
    }
    
    setLoading(true);
    try {
      const res = await loginService(username, password);
 
      const token = res?.data?.access_token;
      const refreshToken = res?.data?.refresh_token;
      const role = res?.data?.rolename?.toLowerCase().replace(/\s+/g, "").trim();
 
      if (!token) {
        throw new Error("Token tidak ditemukan pada response");
      }
 
      sessionStorage.setItem("token", token);
        if (refreshToken) {
          sessionStorage.setItem("refresh_token", refreshToken);
        }

      setUser({
        role,
        username,
        ...res?.data, // simpan data lain dari response kalau ada (nama, id, dsb)
      })
 
      if (rememberMe) {
        localStorage.setItem("remembered_username", username);
      } else {
        localStorage.removeItem("remembered_username");
      }
 
      showAlert("success", "Berhasil", "Login berhasil, mengalihkan halaman...");
 
      if (role === "superadmin") {
        navigate("/dashboard");
      } else if (role === "admin") {
        navigate("/dashboard-admin");  
      } else {
        navigate("/");
      }
    } catch (err) {
      showAlert(
        "warning",
        "Login gagal",
        err?.respMessage || err?.message || "Coba muat ulang halaman, silakan coba lagi",
      );
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="relative flex h-full items-center justify-center px-6">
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
 
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-item justify-between mb-4">
        <div className="gap-4">
          <img src={logoBank} alt="Bank Sumsel Babel" className="h-14" />
        </div>
        <div className="gap-4">
          <img src={logoSapa} alt="Sapa" className="h-12" />
        </div>
        </div>
 
        {/* Title */}
        <div className="mb-6">
          <h3 className="text-sm text-gray-400">Selamat Datang</h3>
        </div>
 
        {/* Heading */}
        <div className="mb-8">
          <p className="b2 text-gray-400">
            Masuk ke halaman Backoffice BSB SAPA untuk melanjutkan
          </p>
        </div>
 
        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Username"
            placeholder="Masukkan username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            helperText=""
            size="large"
            state="default"
          />
 
          <Input
            label="Password"
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText=""
            size="large"
          />
 
          {/* Remember & Forgot */}
          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2.5 select-none">
              <div
                onClick={() => setRememberMe((prev) => !prev)}
                className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors duration-150 ${
                  rememberMe
                    ? "border-[#00AEEF] bg-[#00AEEF]"
                    : "border-gray-300 bg-white hover:border-[#00AEEF]"
                }`}
              >
                {rememberMe && (
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                    <path
                      d="M1.5 4.5L3.5 6.5L7.5 2.5"
                      stroke="white"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>
              <span className="text-sm text-gray-500">Ingat Saya</span>
            </label>
          </div>
 
          <div className="mt-2">
            <Button
              type="submit"
              text={loading ? "Memproses..." : "Masuk"}
              variant="primary"
              size="large"
              className="w-full"
              disabled={loading}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
 
export default LoginForm;