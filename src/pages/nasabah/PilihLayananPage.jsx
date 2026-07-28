import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { InformationCircleIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import CategoryCard from "../../components/card/CategoryCard";
import Button from "../../components/button/Button";
import { useSurveyStore } from "../../data/store/surveyStore";
import { getPosisiPetugasService } from "../../services/nasabah/penilaianNasabah";

import facilityIcon from "../../assets/icons/nasabah/building.svg";
import csIcon from "../../assets/icons/nasabah/headset.svg";
import tellerIcon from "../../assets/icons/nasabah/banknotes.svg";
import satpamIcon from "../../assets/icons/nasabah/shield.svg";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

const POSITION_META = {
  "Teller": { icon: tellerIcon, color: "green", description: "Nilai pelayanan Teller selama proses transaksi Anda." },
  "Customer Service": { icon: csIcon, color: "blue", description: "Nilai pelayanan Customer Service yang telah melayani Anda." },
  "Satpam": { icon: satpamIcon, color: "yellow", description: "Nilai keramahan dan bantuan Satpam selama berada di kantor cabang." },
};
const DEFAULT_POSITION_META = { icon: csIcon, color: "blue" };

const FACILITY_CATEGORY = {
  id: "fasilitas",
  type: "fasilitas",
  title: "Fasilitas & Area Cabang",
  description: "Nilai kenyamanan dan kebersihan cabang",
  icon: facilityIcon,
  color: "purple",
};

function PilihLayananPage() {
  const { branchCode } = useParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState([]);

  const clearSession = useSurveyStore((s) => s.clearSession);
  const startSession = useSurveyStore((s) => s.startSession);
  const positions = useSurveyStore((s) => s.positions);
  const setPositions = useSurveyStore((s) => s.setPositions);

  const [loadingPositions, setLoadingPositions] = useState(true);

  useEffect(() => {
    clearSession();
  }, [clearSession]);

  // Fetch posisi petugas sekali saja per sesi; kalau sudah ada di store, tidak fetch ulang.
  useEffect(() => {
    if (positions.length > 0) {
      setLoadingPositions(false);
      return;
    }
    let isMounted = true;
    async function fetchPositions() {
      try {
        setLoadingPositions(true);
        const res = await getPosisiPetugasService({ position: true });
        if (isMounted) {
          const list = res?.data?.dataPosition ?? []; 
          const mapped = list
          .filter((item) => item.status === "ACTIVE")
          .map((item) => {
            const meta = POSITION_META[item.name] || DEFAULT_POSITION_META;
            return {
              id: item.id,           
              type: "petugas",
              title: item.name,     
              description: meta.description, 
              icon: meta.icon,       
              color: meta.color,    
            };
          });
          setPositions(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoadingPositions(false);
      }
    }
    fetchPositions();
    return () => { isMounted = false; };
  }, [positions.length, setPositions]);

  // Fasilitas langsung ada; posisi menyusul setelah fetch selesai.
  const categories = [FACILITY_CATEGORY, ...positions];

  const handleBack = () => navigate(-1);

  const toggleCategory = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isValid = selected.length > 0;

  const handleNext = () => {
    startSession(selected);

    const firstCategory = categories.find((c) => c.id === selected[0]);
    if (firstCategory?.type === "petugas") {
      navigate(`/sapa/${branchCode}/pilih-petugas`);
    } else {
      navigate(`/sapa/${branchCode}/pilih-fasilitas`);
    }
  };

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-sm px-6 py-8 sm:px-12 sm:py-10 flex flex-col items-center text-center">
        <Stepper steps={steps} currentStep={1} />

        <div className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
              Layanan apa saja yang ingin Anda nilai?
            </h3>
            <div className="mt-4 mb-6 inline-flex items-center gap-1.5 bg-sky-50 text-sky-500 text-xs font-medium px-3 py-1 rounded-full border border-sky-500">
              <InformationCircleIcon className="w-4 h-4" />
              Anda dapat memilih lebih dari 1 layanan
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((item) => (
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
            {loadingPositions && (
              <p className="col-span-full text-sm text-gray-400 animate-pulse">
                Memuat data petugas...
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mt-2">
            <Button className="w-full" variant="secondary" size="medium" onClick={handleBack}>
              Kembali
            </Button>
            <Button
              className="w-full"
              disabled={!isValid}
              variant="primary"
              size="medium"
              rightIcon={ArrowRightIcon}
              onClick={handleNext}
            >
              Lanjutkan
            </Button>
          </div>
        </div>
      </div>
    </SurveyPageBackground>
  );
}

export default PilihLayananPage;