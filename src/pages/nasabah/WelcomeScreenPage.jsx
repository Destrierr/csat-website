import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ShieldCheckIcon,
  ClockIcon,
  ArrowRightIcon,
} from "@heroicons/react/24/outline";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import Button from "../../components/button/Button";
import SurveyPageBackground from "../nasabah/SurveyBackgroundPage";
import petugasIllustration from "../../assets/pegawai.svg";
import banksumsellogo from "../../assets/Bank Sumsel Babel.svg";
import bsbsapalogo from "../../assets/BSBSapa.svg"
import shieldIcon from "../../assets/icons/shield-blank.svg";
import smileIcon from "../../assets/icons/face-smile.svg";
import loveIcon from "../../assets/icons/love.svg";
import { getBranchService } from "../../services/nasabah/penilaianNasabah";
import { useSurveyStore } from "../../data/store/surveyStore";

const features = [
  { icon: shieldIcon, text: "Penilaian anda aman dan rahasia" },
  { icon: smileIcon, text: "Bantu kami menjadi lebih baik" },
  { icon: loveIcon, text: "Terimakasih atas waktu anda" },
];

function WelcomeScreenPage({ onStart }) {
  const { branchCode } = useParams();
  const navigate = useNavigate();
  const branch = useSurveyStore((s) => s.branch);
  const setBranch = useSurveyStore((s) => s.setBranch);
  const nasabah = useSurveyStore((s) => s.nasabah);
  const setNasabah = useSurveyStore((s) => s.setNasabah);
  const [loading, setLoading] = useState(!branch);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('branch from store:', branch, 'branchCode:', branchCode)
    if (branch && branch.code === branchCode) {
    setLoading(false);
    return;
  }

  let isMounted = true;
  async function fetchBranch() {
    try {
      setLoading(true);
      setError(null);
      const res = await getBranchService({ code: branchCode });
      if (isMounted) setBranch(res?.data?.dataBranch ?? null);
    } catch (err) {
      if (isMounted) setError(err);
    } finally {
      if (isMounted) setLoading(false);
    }
  }
  fetchBranch();
  return () => { isMounted = false; };
}, [branchCode, branch, setBranch]);

  const handleGoogleSuccess = (credentialResponse) => {
    const decoded = jwtDecode(credentialResponse.credential);
    setNasabah({
      name: decoded.name,
      email: decoded.email,
      idToken: credentialResponse.credential,
    });
  };

  const handleStart = () => {
    navigate(`/sapa/${branchCode}/pilih-layanan`, {
      state: { branchCode, branch },
    });
  };

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-sm px-6 py-8 sm:px-12 sm:py-10 flex flex-col items-center text-center">
        {/* Logo */}
        <div className="flex items-center gap-8 mb-6">
          <img src={banksumsellogo} alt="Ilustrasi petugas menyapa" className="w-32 sm:w-32" />
          <img src={bsbsapalogo} alt="Ilustrasi petugas menyapa" className="w-32 sm:w-32" />
        </div>

        {/* Illustration */}
        <img src={petugasIllustration} alt="Ilustrasi petugas menyapa" className="w-56 sm:w-64" />

        {/* Badge waktu */}
        <div className="mt-4 mb-6 inline-flex items-center gap-1.5 bg-sky-50 text-sky-500 text-xs font-medium px-3 py-1 rounded-full border border-sky-500">
          <ClockIcon className="w-4 h-4" />
          Waktu penilaian kurang dari 1 menit
        </div>

        {/* Heading */}
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
          Bagikan Pengalaman Layanan Anda
        </h2>

        {/* Nama cabang (dari hasil fetch) */}
        {loading ? (
          <p className="text-sm text-gray-400 mb-6 animate-pulse">Memuat data cabang...</p>
        ) : error ? (
          <p className="text-sm text-red-500 mb-6">Gagal memuat data cabang. Silakan coba lagi.</p>
        ) : branch ? (
          <div className="mb-6">
            <p className="text-sm font-semibold text-gray-700">{branch.name}</p>
            {/* <p className="text-xs text-gray-400">{branch.address}</p> */}
          </div>
        ) : (
          <div className="mb-6" />
        )}

        {nasabah && (
            <>
              {/* Features */}
              <div className="w-full flex items-stretch justify-center gap-4 mb-8 mt-4">
                {features.map(({ icon, text }, idx) => (
                  <div key={idx} className="flex items-center">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 shrink-0 rounded-xl bg-orange-50 flex items-center justify-center">
                        <img src={icon} alt="" className="w-5 h-5" />
                      </div>
                      <p className="text-[11px] leading-snug text-gray-600 text-left max-w-25">
                        {text}
                      </p>
                    </div>

                    {idx < features.length - 1 && (
                      <span className="w-px bg-gray-200 mx-4 self-stretch" />
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

        {/* Google Sign-In — WAJIB, bukan opsional lagi */}
        {nasabah ? (
          <div className="mb-6 w-full max-w-sm flex items-center gap-3 bg-emerald-50 rounded-2xl px-4 py-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-100 flex items-center justify-center">
              <ShieldCheckIcon className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-emerald-700">Terverifikasi</p>
              <p className="text-xs text-emerald-600">{nasabah.name}</p>
            </div>
          </div>
        ) : (
          <div className="mb-4 w-full max-w-sm flex flex-col items-center gap-3">
            <div className="flex items-center gap-3 w-full">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-sky-50 flex items-center justify-center">
                <ShieldCheckIcon className="w-5 h-5 text-sky-500" />
              </div>
              <p className="text-xs text-gray-500 text-left leading-relaxed">
                Masuk dengan akun Google untuk memastikan penilaian ini
                berasal dari nasabah yang sah.
              </p>
            </div>
            {/* <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => console.error("Google Sign-In gagal")}
              text="continue_with"
              shape="pill"
            /> */}
            <div className="w-full max-w-md">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => console.error("Google Sign-In gagal")}
                text="continue_with"
                shape="pill"
                width="100%"
              />
            </div>
          </div>
        )}

        {/* CTA */}
        {nasabah ? (
          <Button
            className="w-full"
            variant="primary"
            size="medium"
            rightIcon={ArrowRightIcon}
            disabled={loading || Boolean(error)}
            onClick={handleStart}
          >
            Mulai Penilaian
          </Button>
        ) : (
          <p className="text-xs text-gray-400">
            Masuk dengan Google di atas untuk melanjutkan
          </p>
        )}
      </div>
    </SurveyPageBackground>
  );
}
export default WelcomeScreenPage;