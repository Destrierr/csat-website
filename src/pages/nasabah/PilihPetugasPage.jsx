import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { InformationCircleIcon, ArrowRightIcon } from "@heroicons/react/24/outline";

import SurveyPageBackground from "./SurveyBackgroundPage";
import Stepper from "../../components/stepper/Stepper";
import EmployeeCard from "../../components/card/EmployeeCard";
import Button from "../../components/button/Button";

import { useSurveyStore } from "../../data/store/surveyStore";
import { getPetugasService, getPetugasPhotoService } from "../../services/nasabah/penilaianNasabah";
import { getCachedPhoto, setCachedPhoto } from "../../utils/employeePhotoCache";

const steps = [
  "Pilih Layanan Anda",
  "Pilih Petugas",
  "Berikan Penilaian Anda",
  "Kritik & Saran",
  "Selesai",
];

function PilihPetugasPage() {
  const navigate = useNavigate();
  const { branchCode } = useParams();

  const queue = useSurveyStore((s) => s.queue);
  const branch = useSurveyStore((s) => s.branch);
  const selectedEmployeesStore = useSurveyStore((s) => s.selectedEmployees);
  const setEmployeesForCategory = useSurveyStore((s) => s.setEmployeesForCategory);

  const currentCategoryId = queue[0];

  const [selected, setSelected] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentCategoryId) {
      navigate(`/sapa/${branchCode}`, { replace: true });
    }
  }, [currentCategoryId, navigate, branchCode]);

  useEffect(() => {
    if (!currentCategoryId) return;
    const savedEmployees = selectedEmployeesStore[currentCategoryId] ?? [];
    setSelected(savedEmployees.map((emp) => emp.id));
  }, [currentCategoryId, selectedEmployeesStore]);

  useEffect(() => {
  if (!currentCategoryId) return;
  let isMounted = true;
  const objectUrls = [];

  async function fetchEmployees() {
    try {
      setLoading(true);
      setError(null);
      const res = await getPetugasService({
        branchid: branch?.id,
        positionid: currentCategoryId,
      });
      const list = res?.data?.employees ?? [];

      const baseMapped = list.map((item) => ({
        id: item.id,
        name: item.name,
        photo: null,
        position: item.positionname,
        positionid: item.positionid,
        photoPath: item.photoprofile,
      }));

      if (isMounted) {
        setEmployees(baseMapped);
        setLoading(false); // ← pindah ke sini — begitu data dasar ada, langsung tampilkan
      }

      // Foto tetap di-fetch di background, mengisi satu per satu tanpa memblokir UI
      await Promise.all(
        baseMapped.map(async (emp) => {
          if (!emp.photoPath) return;

          const cached = getCachedPhoto(emp.photoPath);
          if (cached) {
            if (isMounted) {
              setEmployees((prev) =>
                prev.map((e) => (e.id === emp.id ? { ...e, photo: cached } : e))
              );
            }
            return;
          }

          try {
            const objectUrl = await getPetugasPhotoService(emp.photoPath);
            setCachedPhoto(emp.photoPath, objectUrl);
            objectUrls.push(objectUrl);
            if (isMounted) {
              setEmployees((prev) =>
                prev.map((e) => (e.id === emp.id ? { ...e, photo: objectUrl } : e))
              );
            }
          } catch {
            // Foto gagal dimuat — biarkan photo tetap null, fallback ke inisial nama
          }
        })
      );
    } catch (err) {
      if (isMounted) {
        setError(err);
        setLoading(false);
      }
    }
  }

  fetchEmployees();
  return () => {
    isMounted = false;
  };
}, [currentCategoryId, branch]);

  const toggleEmployee = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isValid = selected.length > 0;

  const handleBack = () => navigate(-1);

  const handleNext = () => {
    const employeeList = employees.filter((emp) => selected.includes(emp.id));
    setEmployeesForCategory(currentCategoryId, employeeList);
    navigate(`/sapa/${branchCode}/penilaian-petugas`);
  };

  const positionName = employees[0]?.position;
  const pageTitle = positionName
    ? `Silakan Pilih ${positionName} yang Melayani Anda`
    : "Silakan Pilih Petugas yang Melayani Anda";

  if (!currentCategoryId) return null;

  return (
    <SurveyPageBackground>
      <div className="w-full max-w-4xl flex flex-col gap-6">
        <Stepper steps={steps} currentStep={2} />

        <div className="w-full bg-white rounded-3xl shadow-sm p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
              {pageTitle}
            </h3>
            <div className="mt-2 mb-2 inline-flex items-center gap-1.5 bg-sky-50 text-sky-500 text-xs font-medium px-3 py-1 rounded-full border border-sky-500">
              <InformationCircleIcon className="w-4 h-4" />
              Anda dapat memilih lebih dari 1 petugas
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-400 text-center animate-pulse">Memuat data petugas...</p>
          ) : error ? (
            <p className="text-sm text-red-500 text-center">Gagal memuat data petugas. Silakan coba lagi.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {employees.map((employee) => (
                <EmployeeCard
                  key={employee.id}
                  photo={employee.photo}
                  name={employee.name}
                  position={employee.position}
                  selected={selected.includes(employee.id)}
                  onClick={() => toggleEmployee(employee.id)}
                />
              ))}
            </div>
          )}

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

export default PilihPetugasPage;