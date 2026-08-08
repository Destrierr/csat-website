import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import {
  BuildingOffice2Icon,
  CalendarDaysIcon,
  QrCodeIcon,
  CheckCircleIcon,
  StarIcon,
  UserGroupIcon,
  ComputerDesktopIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolid } from "@heroicons/react/24/solid";
import toiletIcon from "../../../assets/icons/nasabah/toilet.svg";
import atmIcon from "../../../assets/icons/nasabah/atmcard.svg";
import bankingHallIcon from "../../../assets/icons/nasabah/bank.svg";
import waitingRoomIcon from "../../../assets/icons/nasabah/sofa.svg";
import moneyIcon from "../../../assets/icons/nasabah/money.svg";

// ── Helpers ───────────────────────────────────────────────────────────────

const FACILITY_META = {
  "Antrean": { icon: waitingRoomIcon, color: "orange" },
  "ATM Gallery": { icon: atmIcon, color: "violet" },
  "Toilet": { icon: toiletIcon, color: "indigo" },
  "Ruang Tunggu": { icon: waitingRoomIcon, color: "orange" },
  "Kondisi Bangunan": { icon: bankingHallIcon, color: "sky" },
  "Sistem Layanan Bank": { icon: moneyIcon, color: "green" },
};
const DEFAULT_FACILITY_META = { icon: bankingHallIcon, color: "sky" };

const FACILITY_COLOR_CLASSES = {
  orange: "bg-orange-50",
  violet: "bg-violet-50",
  indigo: "bg-indigo-50",
  sky: "bg-sky-50",
  green: "bg-green-50",
};

const getRatingLabel = (score) => {
  if (score >= 4.5) return { label: "Sangat Baik", color: "text-green-600 bg-green-50 border-green-200" };
  if (score >= 3.5) return { label: "Baik", color: "text-blue-600 bg-blue-50 border-blue-200" };
  if (score >= 2.5) return { label: "Cukup", color: "text-yellow-600 bg-yellow-50 border-yellow-200" };
  if (score >= 1.5) return { label: "Tidak Baik", color: "text-orange-600 bg-orange-50 border-orange-200" };
  return { label: "Sangat Tidak Baik", color: "text-red-600 bg-red-50 border-red-200" };
};

const StarRating = ({ score, max = 5 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }, (_, i) => (
      <StarSolid
        key={i}
        className={`w-4 h-4 ${i < Math.round(score) ? "text-orange-400" : "text-gray-200"}`}
      />
    ))}
  </div>
);

// ── Sub-components ────────────────────────────────────────────────────────

const StatCard = ({ value, label, icon: Icon, iconBg, iconColor }) => (
  <div className="flex-1 bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-3">
    <div className="flex items-start justify-between">
      <h3 className="text-gray-900">{value}</h3>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
    </div>
    <hr className="border-gray-100" />
    <p className="b4">{label}</p>
  </div>
);

const AspekCard = ({ label, score, ratingLabel }) => {
  const fallback = getRatingLabel(score);
  const finalLabel = ratingLabel ?? fallback.label;
  const color = fallback.color;
  return (
    <div className="flex-1 bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-2">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <h3 className="text-gray-900">{Number(score).toFixed(1)}</h3>
        <span className="text-xs text-gray-400">dari 5,0</span>
        <span className={`text-xs font-semibold border rounded-full px-2.5 py-0.5 ${color}`}>
          {finalLabel}
        </span>
      </div>
      <StarRating score={score} />
    </div>
  );
};

const DistribusiRow = ({ bintang, persen, respons, isLast }) => (
  <div className={`grid grid-cols-3 items-center py-3 ${!isLast ? "border-b border-gray-100" : ""}`}>
    <div className="flex items-center justify-center gap-1.5">
      <span className="text-sm font-medium text-gray-700">{bintang}</span>
      <StarSolid className="w-4 h-4 text-orange-400" />
    </div>
    <div className="flex justify-center">
      <span className="text-xs font-medium text-blue-500 border border-blue-200 rounded-full px-3 py-0.5 bg-blue-50">
        {persen}%
      </span>
    </div>
    <div className="text-center text-sm font-medium text-gray-700">{respons}</div>
  </div>
);

// ── Main Modal ────────────────────────────────────────────────────────────

function ModalDetailPenilaianFasilitas({ isOpen, onClose, data }) {
  if (!data) return null;

  const {
    name = "-",
    status = "Aktif",
    branch = "-",
    period = "-",
    totalAspek = 0,
    jumlahPenilaian = 0,
    ratingKeseluruhan = 0,
    aspekPenilaian = [],
    distribusi = [],
    totalRespons = jumlahPenilaian,
  } = data;

  const facilityMeta = FACILITY_META[name] ?? DEFAULT_FACILITY_META;
  const facilityBg = FACILITY_COLOR_CLASSES[facilityMeta.color] ?? "bg-sky-50";

  return (
    <Modal open={isOpen} onClose={onClose} title="Detail Penilaian Fasilitas" size="xl">
      <div className="flex flex-col gap-4">
        {/* Profil fasilitas */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${facilityBg}`}>
            <img src={facilityMeta.icon} alt={name} className="w-8 h-8" />
          </div>

          <div className="flex flex-col gap-2 flex-1 min-w-0">
            {/* Nama + Badge */}
            <div className="flex items-center gap-4 flex-wrap">
              <h4 className="font-bold text-gray-900 text-base">{name}</h4>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 rounded-full px-2.5 py-0.5">
                <CheckCircleIcon className="w-3.5 h-3.5" />
                {status}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 bg-rose-50 rounded-full px-2.5 py-0.5">
                <BuildingOffice2Icon className="w-3.5 h-3.5" />
                Fasilitas
              </span>
            </div>

            {/* Branch & Period */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                  <BuildingOffice2Icon className="w-4 h-4 text-orange-500" />
                </div>
                <div>
                  <p className="b4 text-[10px] text-gray-400">Kantor Cabang</p>
                  <p className="b2 text-gray-700">{branch}</p>
                </div>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
                  <CalendarDaysIcon className="w-4 h-4 text-purple-500" />
                </div>
                <div>
                  <p className="b4 text-[10px] text-gray-400">Periode</p>
                  <p className="b2 text-gray-700">{period}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="flex gap-3">
          <StatCard
            value={totalAspek}
            label="Total Aspek Penilaian"
            icon={QrCodeIcon}
            iconBg="bg-blue-50"
            iconColor="text-blue-500"
          />
          <StatCard
            value={jumlahPenilaian}
            label="Jumlah Penilaian"
            icon={CheckCircleIcon}
            iconBg="bg-green-50"
            iconColor="text-green-500"
          />
          <StatCard
            value={Number(ratingKeseluruhan).toFixed(1)}
            label="Rating Keseluruhan"
            icon={StarIcon}
            iconBg="bg-orange-50"
            iconColor="text-orange-400"
          />
        </div>

        {/* Rincian Aspek */}
        {aspekPenilaian.length > 0 && (
          <div className="flex flex-col gap-3">
            <h4 className="text-gray-900">Rincian Aspek Penilaian</h4>
            <div className="flex gap-3">
              {aspekPenilaian.map((aspek, i) => (
                <AspekCard
                  key={i}
                  label={aspek.label}
                  score={aspek.score}
                  ratingLabel={aspek.ratingLabel}
                />
              ))}
            </div>
          </div>
        )}

        {/* Distribusi Rating */}
        {distribusi.length > 0 && (
          <div className="flex flex-col gap-3">
            <h4 className="text-gray-900">Distribusi Rating</h4>
            <div className="bg-white border border-gray-100 rounded-2xl px-4 overflow-hidden">
              <div className="grid grid-cols-3 py-3 border-b border-gray-100">
                {["Rating", "Persentase", "Respons"].map((h) => (
                  <p key={h} className="text-sm text-gray-400 text-center font-medium">{h}</p>
                ))}
              </div>
              {distribusi.map((row, i) => (
                <DistribusiRow
                  key={row.bintang}
                  bintang={row.bintang}
                  persen={row.persen}
                  respons={row.respons}
                  isLast={i === distribusi.length - 1}
                />
              ))}
              <div className="border-t border-gray-100 py-3 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">Total Respons</span>
                <span className="text-sm font-bold text-gray-900">{totalRespons} Respons</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default ModalDetailPenilaianFasilitas;