import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import { ModalConfirm } from "../../components/modal/Modal";
import { useSurveyStore } from "../../data/store/surveyStore";
import { submitSurveyService } from "../../services/nasabah/penilaianNasabah";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

const feedbackSuggestions = [
  "Pelayanan sangat memuaskan, petugas ramah dan responsif.",
  "Proses transaksi berjalan cepat dan efisien.",
  "Petugas menjelaskan dengan jelas dan sabar.",
  "Fasilitas kantor bersih dan nyaman.",
  "Mohon tingkatkan kecepatan pelayanan saat jam sibuk.",
  "Ruang tunggu sebaiknya lebih nyaman dan luas.",
];

function KritikSaranPage() {
  const navigate = useNavigate();
  const { branchCode } = useParams();

  const branch = useSurveyStore((s) => s.branch);
  const nasabah = useSurveyStore((s) => s.nasabah);
  const setNasabah = useSurveyStore((s) => s.setNasabah);
  const petugasAnswers = useSurveyStore((s) => s.petugasAnswers);
  const facilityAnswers = useSurveyStore((s) => s.facilityAnswers);
  const feedbackFromStore = useSurveyStore((s) => s.feedback);
  const setFeedback = useSurveyStore((s) => s.setFeedback);
  const clearSession = useSurveyStore((s) => s.clearSession);

  const [feedback, setFeedbackLocal] = useState(feedbackFromStore || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const hasFeedback = feedback.trim().length > 0;
  const MAX_CHAR = 250;

  const handleSelectSuggestion = (text) => {
    setFeedbackLocal(text);
    setFeedback(text);
  };

  const handleChange = (e) => {
    setFeedbackLocal(e.target.value);
    setFeedback(e.target.value);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const employeeAnswers = Object.entries(petugasAnswers).map(([employeeId, answersMap]) => ({
        employeeId,
        answers: Object.entries(answersMap).map(([questionId, ratingId]) => ({
          questionId,
          ratingId,
        })),
      }));

      const premisesAnswers = Object.entries(facilityAnswers).map(([facilityId, answersMap]) => ({
        categoryId: facilityId,
        answers: Object.entries(answersMap).map(([questionId, ratingId]) => ({
          questionId,
          ratingId,
        })),
      }));

      await submitSurveyService({
        branchId: branch?.id,
        comment: hasFeedback ? feedback.trim() : "",
        premisesAnswers,
        employeeAnswers,
        idToken: nasabah?.idToken,
      });

      clearSession();
      navigate(`/sapa/${branchCode}/selesai`);
    } catch (err) {
      if (err?.respCode === "0718") {
        setNasabah(null);
        clearSession();
        navigate(`/sapa/${branchCode}`, { replace: true });
        return;
      }

      setSubmitError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <Stepper steps={steps} currentStep={4} />

        <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-10 flex flex-col gap-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold">Bagikan Masukan Anda</h3>
            <p className="text-gray-400 mt-2">
              Masukan Anda sangat berarti bagi kami untuk meningkatkan kualitas pelayanan.
            </p>
          </div>

          <textarea
              value={feedback}
              onChange={handleChange}
              rows={7}
              maxLength={MAX_CHAR}
              placeholder="Tuliskan pengalaman Anda (opsional)"
              className="w-full resize-none rounded-2xl border border-gray-200 px-5 py-4 text-sm focus:ring-2 focus:ring-sky-300 outline-none"
            />

            <div className="mt-2 flex justify-between text-xs text-sky-500">
              <span>
                Maksimal {MAX_CHAR} karakter
              </span>
              <span>
                {feedback.length}/{MAX_CHAR}
              </span>
            </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs text-gray-400">Atau pilih salah satu contoh</span>
            <div className="flex flex-wrap gap-2">
              {feedbackSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  className={`px-3 py-2 rounded-full text-xs border transition ${
                    feedback === item
                      ? "bg-sky-500 border-sky-500 text-white"
                      : "bg-sky-50 border-sky-200 text-sky-600"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="w-full py-4 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {submitting ? "Mengirim..." : "Kirim Penilaian"}
            {!submitting && <ArrowRightIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <ModalConfirm
        open={Boolean(submitError)}
        onClose={() => setSubmitError(null)}
        onConfirm={() => {
          setSubmitError(null);
          handleSubmit();
        }}
        title="Gagal Mengirim Penilaian"
        description={
          submitError?.respMessage ||
          submitError?.message ||
          "Terjadi kesalahan saat mengirim penilaian Anda. Silakan coba lagi."
        }
        confirmText="Coba Lagi"
        cancelText="Tutup"
        loading={submitting}
        variant="warning"
      />
    </SurveyPageBackground>
  );
}

export default KritikSaranPage;