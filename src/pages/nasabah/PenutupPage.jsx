import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  InformationCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import CategoryCard from "../../components/card/CategoryCard";
import Button from "../../components/button/Button";
import petugasIllustration from "../../assets/pegawai.svg";

import facilityIcon from "../../assets/icons/nasabah/building.svg";
import { useSurveyStore } from "../../data/store/surveyStore";
import { navigateToQueueFront } from "../../utils/surveyNavigation";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

const FACILITY_CATEGORY = {
  id: "fasilitas",
  type: "fasilitas",
  title: "Fasilitas & Area Cabang",
  description: "Nilai kenyamanan dan kebersihan cabang",
  icon: facilityIcon,
  color: "purple",
};

function PenutupPage() {
  const navigate = useNavigate();
  const { branchCode } = useParams();

  const completedCategories = useSurveyStore((s) => s.completedCategories);
  const selectedFacilities = useSurveyStore((s) => s.selectedFacilities);
  const positions = useSurveyStore((s) => s.positions); // UUID asli dari API, sudah di-fetch di PilihLayananPage
  const queueAdditionalCategories = useSurveyStore((s) => s.queueAdditionalCategories);

  const [selected, setSelected] = useState([]);

  // Sumber kategori sekarang konsisten dengan PilihLayananPage: fasilitas statis + posisi dari API
  const categories = useMemo(() => [FACILITY_CATEGORY, ...positions], [positions]);

  const ratedCategories = useMemo(() => {
    const ids = [...completedCategories];
    if (selectedFacilities.length > 0 && !ids.includes("fasilitas")) {
      ids.push("fasilitas");
    }
    return ids;
  }, [completedCategories, selectedFacilities]);

  const unratedCategories = categories.filter((cat) => !ratedCategories.includes(cat.id));

  useEffect(() => {
    setSelected([]);
  }, [completedCategories]);

  const lastCompletedCategoryTitle = useMemo(() => {
  const lastId = completedCategories[completedCategories.length - 1];
  if (!lastId) return "";
  const found = categories.find((c) => c.id === lastId);
  return found?.title ?? "";
  }, [completedCategories, categories]);

  const toggleCategory = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleContinue = () => {
    queueAdditionalCategories(selected);
    const updatedQueue = useSurveyStore.getState().queue;
    navigateToQueueFront(navigate, branchCode, updatedQueue);
  };

  const handleFinish = () => {
    navigate(`/sapa/${branchCode}/kritik-saran`);
  };

  const isValid = selected.length > 0;

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <Stepper steps={steps} currentStep={4} />

        <div className="bg-white rounded-3xl shadow-sm p-8">
          {/* <div className="bg-sky-50 border border-sky-400 rounded-2xl p-4 flex items-center gap-8 overflow-hidden relative"> */}
            {/* Ilustrasi + latar bulat dekoratif */}
            {/* <div className="relative shrink-0 w-40 h-40 flex items-center justify-center">
              <img
                src={petugasIllustration}
                alt="Petugas"
                className="relative w-full h-full object-contain"
              />
            </div> */}

            {/* Teks */}
            {/* <div className="flex flex-col gap-3">
              <span className="inline-flex items-center gap-2 self-start text-green-600 text-xs font-semibold bg-green-50 border border-green-500 rounded-full px-3 py-1">
                <CheckCircleIcon className="w-4 h-4" />
                Penilaian Tersimpan
              </span>

              <h3 className="text-3xl font-bold text-gray-900">Terima Kasih!</h3>

              <h4>
                Anda telah memberikan penilaian untuk{" "}
                <span className="text-sky-500">{lastCompletedCategoryTitle}</span>
              </h4>

              <p className="text-sm text-gray-400">
                Masukan Anda sangat berarti bagi kami untuk meningkatkan kualitas pelayanan
              </p>
            </div> */}
          {/* </div> */}

          {unratedCategories.length > 0 && (
            <>
              <div className="text-center mt-4">
                {/* <hr className="w-100 max-w-full mx-auto border border-t border-neutral-200 mb-4" /> */}

                <h3 className="font-bold text-xl">Apakah anda ingin menilai layanan lainnya?</h3>
                <div className="inline-flex items-center gap-2 mb-4 mt-4 text-sky-500 text-xs bg-sky-50 border border-sky-200 rounded-full px-3 py-1">
                  <InformationCircleIcon className="w-4 h-4" />
                  Anda dapat memilih lebih dari satu layanan
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 ">
                {unratedCategories.map((item) => (
                  <CategoryCard
                    key={item.id}
                    icon={item.icon}
                    title={item.title}
                    description={item.description}
                    color={item.color}
                    selected={selected.includes(item.id)}
                    onClick={() => toggleCategory(item.id)}
                  />
                ))}
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4 mt-6">
            <Button variant="secondary" onClick={handleFinish}>
              Lanjut ke Kritik & Saran
            </Button>

            {unratedCategories.length > 0 ? (
              <Button
                variant="primary"
                disabled={!isValid}
                rightIcon={ArrowRightIcon}
                onClick={handleContinue}
              >
                Nilai Layanan Lain
              </Button>
            ) : (
              <Button variant="primary" rightIcon={ArrowRightIcon} onClick={handleFinish}>
                Lanjut
              </Button>
            )}
          </div>
        </div>
      </div>
    </SurveyPageBackground>
  );
}

export default PenutupPage;