import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  InformationCircleIcon,
  ArrowRightIcon,
  BuildingOfficeIcon,
} from "@heroicons/react/24/outline";

import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import FacilityCard from "../../components/card/FacilityCard";
import Button from "../../components/button/Button";
import { useSurveyStore } from "../../data/store/surveyStore";
import { navigateToQueueFront } from "../../utils/surveyNavigation";
import { getPremisesService } from "../../services/nasabah/penilaianNasabah";
import FacilityCardSkeleton from "../../components/skeleton/FacilityCardSkeleton";

import toiletIcon from "../../assets/icons/nasabah/toilet.svg";
import atmIcon from "../../assets/icons/nasabah/atmcard.svg";
import bankingHallIcon from "../../assets/icons/nasabah/bank.svg";
import waitingRoomIcon from "../../assets/icons/nasabah/sofa.svg";
import cleanlinessIcon from "../../assets/icons/nasabah/broom.svg";
import comfortIcon from "../../assets/icons/nasabah/leaf.svg";
import buildingIcon from "../../assets/icons/nasabah/building.svg";
import moneyIcon from "../../assets/icons/nasabah/money.svg"

const steps = [
  "Pilih Layanan Anda",
  "Pilih Fasilitas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

// Mapping icon & warna lokal, dikombinasikan dengan data dari API by id.
// Mapping icon & warna lokal berdasarkan NAME dari API (bukan id, karena id di API adalah UUID).
const FACILITY_META = {
  "Antrean": { icon: waitingRoomIcon, color: "orange" },
  "ATM Gallery": { icon: atmIcon, color: "violet" },
  "Toilet": { icon: toiletIcon, color: "indigo" },
  "Ruang Tunggu": { icon: waitingRoomIcon, color: "orange" },
  "Kondisi Bangunan": { icon: bankingHallIcon, color: "sky" },
  "Sistem Layanan Bank": { icon: moneyIcon, color: "green" },
};

// Fallback kalau ada facility baru dari admin yang belum ada di mapping icon lokal.
const DEFAULT_META = { icon: bankingHallIcon, color: "sky" };

function PilihFasilitasPage() {
  const navigate = useNavigate();
  const { branchCode } = useParams();

  const queue = useSurveyStore((s) => s.queue);
  const setSelectedFacilities = useSurveyStore((s) => s.setSelectedFacilities);
  const completeCurrentCategory = useSurveyStore((s) => s.completeCurrentCategory);
  const selectedCategories = useSurveyStore((s) => s.selectedCategories);

  const [selected, setSelected] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isNavigatingAwayRef = useRef(false);

  useEffect(() => {
    if (isNavigatingAwayRef.current) return;
    if (queue[0] !== "fasilitas") {
      navigate(`/sapa/${branchCode}`, { replace: true });
    }
  }, [queue, branchCode, navigate]);

  // useEffect(() => {
  //   if (queue[0] !== "fasilitas") {
  //     navigate(`/sapa/${branchCode}`, { replace: true });
  //   }
  // }, [queue, branchCode, navigate]);
  

  useEffect(() => {
  if (queue[0] !== "fasilitas") return;
  let isMounted = true;
  async function fetchPremises() {
    try {
      setLoading(true);
      setError(null);
      const res = await getPremisesService({ premises: true });
      if (isMounted) {
        const list = res?.data?.dataPremises ?? [];
        const mapped = list
          .filter((item) => item.status === "ACTIVE")
          .map((item) => {
            const meta = FACILITY_META[item.name] || DEFAULT_META;
            return {
              id: item.id,
              title: item.name,
              description: item.description,
              icon: meta.icon,
              color: meta.color,
            };
          });
        setFacilities(mapped);
        setSelected(mapped.map((item) => item.id)); 
      }
    } catch (err) {
      if (isMounted) setError(err);
    } finally {
      if (isMounted) setLoading(false);
    }
  }
  fetchPremises();
  return () => { isMounted = false; };
}, [queue, branchCode]);

  if (queue[0] !== "fasilitas") return null;

  const toggleFacility = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isValid = selected.length > 0;

  const isOnlyFacilitySelected = selectedCategories.length === 1 && selectedCategories[0] === "fasilitas";

  // const handleSkip = () => {
  //   completeCurrentCategory();
  //   navigate(`/sapa/${branchCode}/kritik-saran`);
  // };

  const handleBack = () => {
  navigate(-1);
};

  const handleSkip = () => {
  isNavigatingAwayRef.current = true;
  completeCurrentCategory();
  navigate(`/sapa/${branchCode}/kritik-saran`);
};

//   const handleStart = () => {
//   const selectedObjects = facilities.filter((f) => selected.includes(f.id));
//   setSelectedFacilities(selectedObjects); // array of { id, title, ... }
//   navigate(`/sapa/${branchCode}/penilaian-fasilitas`);
// };

const handleStart = () => {
  isNavigatingAwayRef.current = true;
  const selectedObjects = facilities.filter((f) => selected.includes(f.id));
  setSelectedFacilities(selectedObjects);
  navigate(`/sapa/${branchCode}/penilaian-fasilitas`);
};

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <Stepper steps={steps} currentStep={2} />

        <div className="w-full bg-white rounded-3xl shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
              Nilai Fasilitas & Area Cabang
            </h3>
            <p className="text-sm text-gray-400 max-w-xl leading-relaxed">
              Pilih area yang ingin Anda beri penilaian.
              Bagian ini bersifat opsional dan membantu kami
              meningkatkan kenyamanan layanan.
            </p>
            {/* <div className="mt-4 inline-flex items-center gap-1.5 bg-sky-50 text-sky-500 text-xs font-medium px-3 py-1 rounded-full border border-sky-500">
              <InformationCircleIcon className="w-4 h-4" />
              Anda dapat memilih lebih dari 1 fasilitas
            </div> */}
            <div className="mt-4 mb-4 inline-flex items-center gap-1.5 bg-sky-50 text-sky-500 text-xs font-medium px-3 py-1 rounded-full border border-sky-500">
              <InformationCircleIcon className="w-4 h-4" />
              Semua fasilitas telah dipilih, batalkan pilihan fasilitas yang tidak ingin dinilai. Anda dapat menilai lebih dari 1 fasilitas
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <FacilityCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <p className="text-sm text-red-500 text-center">
              Gagal memuat data fasilitas. Silakan coba lagi.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {facilities.map((item) => (
                <FacilityCard
                  key={item.id}
                  icon={item.icon}
                  title={item.title}
                  description={item.description}
                  color={item.color}
                  selected={selected.includes(item.id)}
                  onClick={() => toggleFacility(item.id)}
                />
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 mt-2">
            {isOnlyFacilitySelected ? (
              <Button className="w-full" variant="secondary" size="medium" onClick={handleBack}>
                Kembali
              </Button>
            ) : (
              <Button className="w-full" variant="secondary" size="medium" onClick={handleSkip}>
                Lewati Penilaian
              </Button>
            )}
            <Button
              className="w-full"
              disabled={!isValid}
              variant="primary"
              size="medium"
              rightIcon={ArrowRightIcon}
              onClick={handleStart}
            >
              Mulai Penilaian
            </Button>
          </div>
        </div>
      </div>
    </SurveyPageBackground>
  );
}

export default PilihFasilitasPage;