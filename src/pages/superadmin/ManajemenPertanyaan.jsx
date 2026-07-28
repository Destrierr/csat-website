import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Squares2X2Icon,
  CheckCircleIcon,
  XCircleIcon,
  DocumentDuplicateIcon,
  AdjustmentsHorizontalIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import StatCard from "../../components/card/StatCard";
import { getCardQuestionService } from "../../services/superadmin/pertanyaan/crudPertanyaan";

import DaftarPertanyaanTab from "./tabs/DaftarPertanyaanTab";
import PenilaianFasilitasTab from "./tabs/PenilaianFasilitasTab";
import PenilaianPegawaiTab from "./tabs/PenilaianPegawaiTab";
import AturLabelRatingTab from "./tabs/AturLabelRatingTab";

const mainTabs = [
  { key: "daftar", label: "Daftar Pertanyaan", icon: DocumentDuplicateIcon },
  { key: "fasilitas", label: "Penilaian Fasilitas", icon: Squares2X2Icon },
  { key: "pegawai", label: "Penilaian Pegawai", icon: UserGroupIcon },
  { key: "atur", label: "Atur Label Rating", icon: AdjustmentsHorizontalIcon },
];

function ManajemenPertanyaanPage() {
  const [activeMainTab, setActiveMainTab] = useState("daftar");
  const [pendingStatusFilter, setPendingStatusFilter] = useState(null);

  // --- Summary card ---
  const { data: cardQuestionData, isLoading: isLoadingSummary } = useQuery({
    queryKey: ["cardQuestion"],
    queryFn: () => getCardQuestionService({ cardquestion: true }),
  });

  const summary = cardQuestionData?.data?.summary;
  const totalAktif = summary?.totalActiveQuestion ?? 0;
  const totalTidakAktif = summary?.totalInactiveQuestion ?? 0;
  const totalPertanyaan = summary?.totalQuestion ?? 0;

  // Dipakai supaya klik "Detail" di StatCard bisa pindah tab + set filter status
  // di DaftarPertanyaanTab. Tab itu membaca lalu me-reset nilai ini setelah dipakai.
  const goToDaftarWithStatus = (status) => {
    setActiveMainTab("daftar");
    setPendingStatusFilter({ status, key: Date.now() });
  };

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Management Pertanyaan"]} />

      <div className="flex-1 overflow-y-auto bg-(--bg-page) px-8 py-7">
        {/* Summary cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Pertanyaan Aktif"
            value={totalAktif}
            icon={<CheckCircleIcon className="h-5 w-5" />}
            color="green"
            loading={isLoadingSummary}
            onDetail={() => goToDaftarWithStatus("ACTIVE")}
          />
          <StatCard
            label="Pertanyaan Tidak Aktif"
            value={totalTidakAktif}
            icon={<XCircleIcon className="h-5 w-5" />}
            color="red"
            loading={isLoadingSummary}
            onDetail={() => goToDaftarWithStatus("INACTIVE")}
          />
          <StatCard
            label="Total Pertanyaan"
            value={totalPertanyaan}
            icon={<DocumentDuplicateIcon className="h-5 w-5" />}
            color="blue"
            loading={isLoadingSummary}
            onDetail={() => goToDaftarWithStatus(null)}
          />
        </div>

        {/* Tab switcher utama */}
        <div className="relative z-10 -mb-6 flex flex-wrap items-end gap-2">
          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveMainTab(tab.key)}
                className={`flex items-center gap-2 rounded-t-2xl px-6 pt-4 pb-8 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-(--bg) text-(--primary,#00AEEF)"
                    : "text-gray-400 hover:text-gray-500"
                }`}
              >
                <Icon className="h-5 w-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Card besar: isi tab aktif */}
        <div className="relative z-0 rounded-xl bg-(--bg)">
          {activeMainTab === "daftar" && (
            <DaftarPertanyaanTab
              pendingStatusFilter={pendingStatusFilter}
              onConsumePendingStatusFilter={() => setPendingStatusFilter(null)}
            />
          )}
          {activeMainTab === "fasilitas" && <PenilaianFasilitasTab />}
          {activeMainTab === "pegawai" && <PenilaianPegawaiTab />}
          {activeMainTab === "atur" && <AturLabelRatingTab />}
        </div>
      </div>
    </div>
  );
}

export default ManajemenPertanyaanPage;