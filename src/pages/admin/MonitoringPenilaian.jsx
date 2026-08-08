import { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  PhoneIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  BuildingOffice2Icon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import StatCard from "../../components/card/Statcard";
import DistribusiRatingChart from "../../components/chart/DistribusiRatingChart";
import EmployeeRanking from "../../components/ranking/EmployeeRanking";
import { getMonitoringPenilaianService } from "../../services/admin/monitoringAdmin";

import PegawaiTab from "./tabs/PegawaiTab";
import FasilitasTab from "./tabs/FasilitasTab";
import KritikSaranTab from "./tabs/KritikSaranTab";

const TABS = [
  { key: "pegawai", label: "Pegawai", icon: UserGroupIcon },
  { key: "fasilitas", label: "Fasilitas", icon: BuildingOffice2Icon },
  { key: "kritik", label: "Kritik & Saran", icon: ChatBubbleLeftRightIcon },
];

// Judul section berubah mengikuti tab aktif, sesuai desain
const TAB_TITLES = {
  pegawai: "Ringkasan Penilaian Pegawai",
  fasilitas: "Ringkasan Penilaian Fasilitas",
  kritik: "Ringkasan Kritik dan Saran",
};

// Label distribusi rating sesuai field flat yang dikirim backend
const DISTRIBUTION_LABELS = [
  { key: "sangat_baik", label: "Sangat Baik" },
  { key: "baik", label: "Baik" },
  { key: "cukup", label: "Cukup" },
  { key: "tidak_baik", label: "Tidak Baik" },
  { key: "sangat_tidak_baik", label: "Sangat Tidak Baik" },
];

function MonitoringPenilaianPage() {
  const [activeTab, setActiveTab] = useState("pegawai");
  const [filterPeriod, setFilterPeriod] = useState(null);
  const [pendingKategori, setPendingKategori] = useState(null);

  // Ringkasan/dashboard (4 kartu, distribusi rating, pegawai terbaik) —
  // tidak tergantung tab aktif, cuma tergantung periode.
  const { data } = useQuery({
    queryKey: ["monitoringPenilaianSummary", { period: filterPeriod }],
    queryFn: () => getMonitoringPenilaianService({ period: filterPeriod }),
    placeholderData: keepPreviousData,
  });

  const ratingCards = data?.data?.ratingCards ?? [];
  const distributionRaw = data?.data?.distribution ?? {};
  const topEmployees = data?.data?.topEmployee ?? [];

  const topEmployeeItems = useMemo(
    () =>
      topEmployees.map((emp) => ({
        rank: emp.rank,
        name: emp.employee_name,
        position: emp.position_name,
        penilaian: emp.total_penilaian,
        rating: emp.avg_score,
      })),
    [topEmployees]
  );

  const getRatingCard = (label) => ratingCards.find((c) => c.label === label);
  const csCard = getRatingCard("Customer Service");
  const tellerCard = getRatingCard("Teller");
  const satpamCard = getRatingCard("Satpam");
  const premisesCard = getRatingCard("Premises");

  const distributionItems = useMemo(
    () =>
      DISTRIBUTION_LABELS.map(({ key, label }) => ({
        key,
        label,
        value: distributionRaw[key] ?? 0,
        percentage: distributionRaw[`${key}_pct`] ?? 0,
      })),
    [distributionRaw]
  );

  // Klik StatCard "Customer Service"/"Teller"/"Satpam" -> pindah ke tab
  // pegawai sambil bawa filter kategori yang relevan.
  const goToPegawaiWithKategori = (kategori) => {
    setActiveTab("pegawai");
    setPendingKategori(kategori);
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Monitoring Penilaian"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Customer Service"
            value={csCard?.total_penilaian ?? 0}
            icon={<PhoneIcon className="w-5 h-5" />}
            color="blue"
            onDetail={() => goToPegawaiWithKategori("Customer Service")}
          />
          <StatCard
            label="Teller"
            value={tellerCard?.total_penilaian ?? 0}
            icon={<CreditCardIcon className="w-5 h-5" />}
            color="green"
            onDetail={() => goToPegawaiWithKategori("Teller")}
          />
          <StatCard
            label="Satpam"
            value={satpamCard?.total_penilaian ?? 0}
            icon={<ShieldCheckIcon className="w-5 h-5" />}
            color="amber"
            onDetail={() => goToPegawaiWithKategori("Satpam")}
          />
          <StatCard
            label="Fasilitas"
            value={premisesCard?.total_penilaian ?? 0}
            icon={<BuildingOffice2Icon className="w-5 h-5" />}
            color="red"
            onDetail={() => setActiveTab("fasilitas")}
          />
        </div>

        {/* Distribusi rating + Pegawai terbaik */}
        <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-(--border) bg-(--bg) p-6 overflow-hidden">
            <h4 className="mb-4 text-(--text-high-emphasis)">Distribusi rating bulan ini</h4>
            <div className="border-t border-(--border) pt-5">
              <DistribusiRatingChart total={distributionRaw.total ?? 0} data={distributionItems} />
            </div>
          </div>

          <div className="rounded-2xl border border-(--border) bg-(--bg) p-6 overflow-hidden">
            <EmployeeRanking items={topEmployeeItems} />
          </div>
        </div>

        {/* Ringkasan Penilaian (tabs + table) */}
        <div className="rounded-2xl border border-(--border) bg-(--bg)">
          <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-(--border)">
            <h3 className="b1 font-bold text-(--text-high-emphasis)">{TAB_TITLES[activeTab]}</h3>

            <div className="flex items-center gap-1 rounded-xl border border-(--border) p-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={
                      active
                        ? "flex items-center gap-2 rounded-lg bg-(--color-primary-50) px-3 py-2 b4 font-semibold text-(--color-primary-500) border border-(--color-primary-300)"
                        : "flex items-center gap-2 rounded-lg px-3 py-2 b4 font-medium text-(--text-low-emphasis) hover:bg-(--bg-page)"
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === "pegawai" && (
            <PegawaiTab
              initialKategori={pendingKategori}
              onDetail={(row) => {
                // TODO: sambungkan ke ModalDetailPegawai kalau sudah siap dipasang di sini
                console.log("Detail pegawai:", row);
              }}
            />
          )}
          {activeTab === "fasilitas" && (
            <FasilitasTab
              onDetail={(row) => {
                // TODO: sambungkan ke modal detail fasilitas kalau sudah ada
                console.log("Detail fasilitas:", row);
              }}
            />
          )}
          {activeTab === "kritik" && <KritikSaranTab />}
        </div>
      </div>
    </div>
  );
}

export default MonitoringPenilaianPage;