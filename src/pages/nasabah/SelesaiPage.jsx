import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { InformationCircleIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import Button from "../../components/button/Button";
import petugasIllustration from "../../assets/pegawai.svg";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

const REDIRECT_SECONDS = 5;

function SelesaiPage() {
  const navigate = useNavigate();
  const { branchCode } = useParams();
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);

  const handleFinish = () => navigate(`/sapa/${branchCode}`);

  useEffect(() => {
    if (countdown <= 0) {
      handleFinish();
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <Stepper steps={steps} currentStep={5} />

        <div className="w-full bg-white rounded-3xl shadow-sm px-6 py-10 sm:px-16 sm:py-14 flex flex-col items-center text-center gap-8">

          {/* ── Ilustrasi ── */}
          <div className="relative flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64">
            {/* Lingkaran latar */}
            <div className="absolute inset-0 rounded-full bg-blue-50" />

            {/* Sparkle decorations */}
            <span className="absolute top-2 left-4 text-blue-300 text-xl">✦</span>
            <span className="absolute top-16 right-2 text-blue-300 text-sm">✦</span>
            <span className="absolute bottom-10 left-0 text-blue-300 text-base">✦</span>

            <img
              src={petugasIllustration}
              alt="Petugas"
              className="relative w-full h-full object-contain"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </div>

          {/* ── Teks ── */}
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-snug">
              Terima Kasih!
              <br />
              Penilaian Anda telah berhasil kami terima.
            </h2>
            <p className="text-sm sm:text-base text-gray-400 max-w-xl leading-relaxed mx-auto">
              Masukan Anda membantu kami terus meningkatkan kualitas layanan
              dan kenyamanan bagi seluruh nasabah.
            </p>
          </div>

          {/* ── Tombol Selesai ── */}
          <Button
            className="w-full"
            variant="primary"
            size="medium"
            rightIcon={ArrowRightIcon}
            onClick={handleFinish}
          >
            Selesai
          </Button>

          {/* ── Countdown ── */}
          <span className="inline-flex items-center gap-1.5 text-xs text-sky-500 border border-sky-200 rounded-full px-3 py-1.5">
            <InformationCircleIcon className="w-4 h-4" />
            Anda akan diarahkan ke halaman awal dalam {countdown} detik.
          </span>
        </div>
      </div>
    </SurveyPageBackground>
  );
}

export default SelesaiPage;