import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import RatingStarOption from "../../components/card/RatingOptionCard";
import Button from "../../components/button/Button";

import { useSurveyStore } from "../../data/store/surveyStore";
import { navigateToQueueFront } from "../../utils/surveyNavigation";
import { getQuestionService, getLabelRatingService, getPetugasPhotoService } from "../../services/nasabah/penilaianNasabah";
import { getCachedPhoto, setCachedPhoto } from "../../utils/employeePhotoCache";
import RatingOptionsSkeleton from "../../components/skeleton/RatingOptionsSkeleton";

import star1 from "../../assets/icons/nasabah/star1.svg";
import star2 from "../../assets/icons/nasabah/star2.svg";
import star3 from "../../assets/icons/nasabah/star3.svg";
import star4 from "../../assets/icons/nasabah/star4.svg";
import star5 from "../../assets/icons/nasabah/star5.svg";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

const STAR_ICONS = { 1: star1, 2: star2, 3: star3, 4: star4, 5: star5 };


function PenilaianPetugasPage() {

  const navigate = useNavigate();
  const { branchCode } = useParams();

  const selectedEmployeesStore = useSurveyStore((s) => s.selectedEmployees);
  const completeCurrentCategory = useSurveyStore((s) => s.completeCurrentCategory);
  const employeeAnswers = useSurveyStore((s) => s.petugasAnswers);
  const addEmployeeAnswers = useSurveyStore((s) => s.addPetugasAnswers);
  const ratingLabels = useSurveyStore((s) => s.ratingLabels);
  const setRatingLabels = useSurveyStore((s) => s.setRatingLabels);
  const isFinishingRef = useRef(false);

 const queue = useSurveyStore((s) => s.queue);
 const currentCategoryId = queue[0];

 const allEmployees = useMemo(
    () => selectedEmployeesStore[currentCategoryId] ?? [],
    [selectedEmployeesStore, currentCategoryId]
 );

  const [employeeIndex, setEmployeeIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [resolvedPhoto, setResolvedPhoto] = useState(null);

  const currentEmployee = allEmployees[employeeIndex];

  useEffect(() => {
    if (ratingLabels.length > 0) return;
    let isMounted = true;
    async function fetchRatingLabels() {
      try {
        const res = await getLabelRatingService({ labelrating: true });
        if (isMounted) {
          const list = res?.data?.dataLabelRating ?? [];
          const mapped = list
            .filter((item) => item.status === "ACTIVE")
            .sort((a, b) => a.value - b.value)
            .map((item) => ({
              id: item.id,
              value: item.value,
              label: item.label,
              icon: STAR_ICONS[item.value],
            }));
          setRatingLabels(mapped);
        }
      } catch (err) {
        console.error(err);
      }
    }
    fetchRatingLabels();
    return () => { isMounted = false; };
  }, [ratingLabels.length, setRatingLabels]);


  useEffect(() => {
    if (!currentEmployee && !isFinishingRef.current) {
      navigate(`/sapa/${branchCode}/pilih-petugas`);
    }
  }, [currentEmployee, navigate, branchCode]);

  useEffect(() => {
    if (!currentEmployee) return;
    let isMounted = true;
    async function fetchQuestions() {
      try {
        setLoading(true);
        setError(null);
        const res = await getQuestionService({
          type: "PETUGAS",
          positionids: [currentEmployee.positionid],
        });
        if (isMounted) {
          const list = res?.data?.dataQuestion ?? [];
          const mapped = list
            .filter((item) => item.status === "ACTIVE")
            .map((item) => ({ id: item.id, text: item.question }));
          setQuestions(mapped);
          setQuestionIndex(0);
        }
      } catch (err) {
        if (isMounted) setError(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchQuestions();
    return () => { isMounted = false; };
  }, [currentEmployee]);

  // Resolve foto petugas: pakai photo dari store kalau sudah ada,
  // lalu cek cache global, baru fetch baru kalau belum ada sama sekali.
  // Ini menambal kondisi race di halaman sebelumnya, di mana foto bisa
  // belum selesai di-fetch saat user klik "Lanjutkan".
  useEffect(() => {
    if (!currentEmployee) {
      setResolvedPhoto(null);
      return;
    }

    if (currentEmployee.photo) {
      setResolvedPhoto(currentEmployee.photo);
      return;
    }

    if (!currentEmployee.photoPath) {
      setResolvedPhoto(null);
      return;
    }

    const cached = getCachedPhoto(currentEmployee.photoPath);
    if (cached) {
      setResolvedPhoto(cached);
      return;
    }

    let isMounted = true;
    setResolvedPhoto(null);
    getPetugasPhotoService(currentEmployee.photoPath)
      .then((objectUrl) => {
        setCachedPhoto(currentEmployee.photoPath, objectUrl);
        if (isMounted) setResolvedPhoto(objectUrl);
      })
      .catch(() => {
        // Foto gagal dimuat — biarkan null, fallback ke placeholder
      });

    return () => { isMounted = false; };
  }, [currentEmployee]);

  if (!currentEmployee) return null;

const isLoadingContent = loading || ratingLabels.length === 0;
const hasError = !isLoadingContent && (error || questions.length === 0);
const currentQuestion = !isLoadingContent && !hasError ? questions[questionIndex] : null;

const currentAnswer = currentQuestion
  ? employeeAnswers[currentEmployee.id]?.[currentQuestion.id]
  : undefined;

const selectedOption = ratingLabels.find((o) => o.id === currentAnswer);
const selectedRatingValue = selectedOption ? selectedOption.value : null;

const isValid = Boolean(currentAnswer);

const isFirstEmployee = employeeIndex === 0;
const isLastEmployee = employeeIndex === allEmployees.length - 1;
const isFirstQuestion = questionIndex === 0;
const isLastQuestion = !isLoadingContent && questionIndex === questions.length - 1;

const handleSelect = (option) => {
  addEmployeeAnswers(currentEmployee.id, { [currentQuestion.id]: option.id });
};

const handleBack = () => {
  if (isFirstQuestion && isFirstEmployee) {
    navigate(-1);
    return;
  }
  if (isFirstQuestion) {
    setEmployeeIndex((prev) => prev - 1);
    return;
  }
  setQuestionIndex((prev) => prev - 1);
};

const handleNext = () => {
  if (!isLastQuestion) {
    setQuestionIndex((prev) => prev + 1);
    return;
  }

  if (!isLastEmployee) {
    setEmployeeIndex((prev) => prev + 1);
    return;
  }

  isFinishingRef.current = true;
  completeCurrentCategory();
  const updatedQueue = useSurveyStore.getState().queue;
  navigateToQueueFront(navigate, branchCode, updatedQueue);
};

return (
  <SurveyPageBackground>
    <div className="w-full max-w-4xl flex flex-col gap-6">
      <Stepper steps={steps} currentStep={3} />

      <div className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 flex flex-col gap-8">
        <div className="text-center">
            <div className="flex flex-col items-center gap-3">
              {allEmployees.length > 1 && (
                <p className="text-xs font-medium text-blue-500">
                  Menilai Petugas {employeeIndex + 1} dari {allEmployees.length}
                </p>
              )}

              
            </div>

            {isLoadingContent ? (
              <>
                <div className="flex justify-center mt-4 gap-2">
                  <div className="h-1.5 w-8 rounded-full bg-gray-200 animate-pulse" />
                  <div className="h-1.5 w-4 rounded-full bg-gray-200 animate-pulse" />
                </div>
                <div className="h-3 w-28 mx-auto rounded animate-pulse bg-gray-200 mt-2" />
              </>
            ) : !hasError && (
              <>
                <div className="flex justify-center mt-4 gap-2">
                  {questions.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === questionIndex ? "w-8 bg-blue-500" : i < questionIndex ? "w-4 bg-blue-300" : "w-4 bg-gray-200"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-xs text-gray-400 mt-2">
                  Pertanyaan {questionIndex + 1} dari {questions.length}
                </p>
              </>
            )}
          </div>

        {isLoadingContent ? (
          <>
            <div className="h-7 w-3/4 mx-auto rounded-full animate-pulse bg-gray-200" />
            <RatingOptionsSkeleton />
          </>
        ) : hasError ? (
          <p className="text-sm text-red-500 text-center">Gagal memuat pertanyaan. Silakan coba lagi.</p>
        ) : (
          <>
            <h3 className="text-xl sm:text-2xl font-bold text-center">{currentQuestion.text}</h3>
            <div className="inline-flex self-center items-center gap-2 bg-sky-50 border border-sky-300 rounded-2xl pl-2 pr-6 py-1">
                <div className="w-10 h-10 sm:w-15 sm:h-15 rounded-full overflow-hidden bg-gray-200 shrink-0">
                  {resolvedPhoto ? (
                    <img
                      src={resolvedPhoto}
                      alt={currentEmployee.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full animate-pulse bg-gray-200" />
                  )}
                </div>

                <div className="flex flex-col text-left">
                  <p className="text-xl sm:text-md font-bold text-gray-900 leading-tight">
                    {currentEmployee.name}
                  </p>
                  <p className="text-sm sm:text-base font-regular text-sky-500 leading-tight">
                    {currentEmployee.position}
                  </p>
                </div>
              </div>

            <div className="flex justify-center flex-wrap gap-4">
              {ratingLabels.map((option) => (
                <RatingStarOption
                  key={option.id}
                  icon={option.icon}
                  label={option.label}
                  value={option.value}
                  onSelect={() => handleSelect(option)}
                  filled={selectedRatingValue !== null && option.value <= selectedRatingValue}
                  isActive={option.id === currentAnswer}
                />
              ))}
            </div>
          </>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Button variant="secondary" onClick={handleBack}>
            Kembali
          </Button>
          <Button
            variant="primary"
            disabled={!isValid || isLoadingContent || hasError}
            rightIcon={ArrowRightIcon}
            onClick={handleNext}
          >
            {isLastEmployee && isLastQuestion ? "Lanjutkan" : "Pertanyaan Berikutnya"}
          </Button>
        </div>
      </div>
    </div>
  </SurveyPageBackground>
);
}

export default PenilaianPetugasPage;