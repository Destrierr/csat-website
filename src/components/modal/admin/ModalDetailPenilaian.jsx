import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Modal from "../Modal";
import {
  PhoneIcon,
  ShieldCheckIcon,
  UsersIcon,
  BanknotesIcon,
  BuildingOffice2Icon,
  ChevronDownIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import { getPegawaiPhotoService } from "../../../services/superadmin/pegawai/crudPegawai";
import toiletIcon from "../../../assets/icons/nasabah/toilet.svg";
import atmIcon from "../../../assets/icons/nasabah/atmcard.svg";
import bankingHallIcon from "../../../assets/icons/nasabah/bank.svg";
import waitingRoomIcon from "../../../assets/icons/nasabah/sofa.svg";
import moneyIcon from "../../../assets/icons/nasabah/money.svg";

// Icon & warna pill posisi pegawai — disamakan dengan CATEGORY_META di
// RiwayatPenilaianPage.jsx supaya tampilannya konsisten dengan kolom "Posisi" di tabel.
const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  Teller: { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  Satpam: { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

// Icon fasilitas pakai SVG (bukan heroicons) — disamakan dengan FACILITY_META di
// RiwayatPenilaianPage.jsx / ModalDetailPenilaianFasilitas.jsx. Key harus persis
// sama dengan category_name yang dikirim backend.
const FACILITY_META = {
  "Antrean": { icon: waitingRoomIcon, bg: "bg-orange-50" },
  "ATM Gallery": { icon: atmIcon, bg: "bg-violet-50" },
  "Toilet": { icon: toiletIcon, bg: "bg-indigo-50" },
  "Ruang Tunggu": { icon: waitingRoomIcon, bg: "bg-orange-50" },
  "Kondisi Bangunan": { icon: bankingHallIcon, bg: "bg-sky-50" },
  "Sistem Layanan Bank": { icon: moneyIcon, bg: "bg-green-50" },
};
const DEFAULT_FACILITY_META = { icon: bankingHallIcon, bg: "bg-sky-50" };

// Tone/warna badge rating & kotak skor per-aspek — dipakai di DetailBreakdown
// saat item pegawai/fasilitas di-expand.
const getRatingLabel = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return { label: "Sangat Baik", color: "text-green-600 bg-green-50 border-green-200" };
  if (num >= 3.5) return { label: "Baik", color: "text-blue-600 bg-blue-50 border-blue-200" };
  if (num >= 2.5) return { label: "Cukup", color: "text-yellow-600 bg-yellow-50 border-yellow-200" };
  if (num >= 1.5) return { label: "Tidak Baik", color: "text-orange-600 bg-orange-50 border-orange-200" };
  return { label: "Sangat Tidak Baik", color: "text-red-600 bg-red-50 border-red-200" };
};

// Kotak skor pakai 2 warna saja (hijau/merah) supaya kontras & cepat dibaca —
// beda dari badge rating yang pakai skala 5 tingkat.
const scoreBoxClass = (score) =>
  Number(score) >= 3 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600";

const StarRating = ({ score, max = 5 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }, (_, i) => (
      <StarIcon
        key={i}
        className={`w-4 h-4 ${i < Math.round(score) ? "text-orange-400" : "text-gray-200"}`}
      />
    ))}
  </div>
);

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function ScoreBadge({ value }) {
  return (
    <span className="flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-orange-50">
      <span className="flex items-center gap-1 text-lg font-bold text-orange-600">
        <StarIcon className="h-4 w-4" />
        {value ?? "—"}
      </span>
    </span>
  );
}

// Ukuran, padding, dan divider disamakan persis dengan StatCard di
// ModalDetailPenilaianPegawai (p-4, icon box 10x10, divider hr, value h3, label b4).
function SummaryStat({ icon: Icon, iconBg, iconColor, value, label }) {
  return (
    <div className="flex-1 rounded-2xl border border-(--border) p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <span className="text-2xl font-bold text-(--text-high-emphasis)">{value ?? "—"}</span>
        <div className={`h-12 w-12 shrink-0 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </div>
      </div>
      <hr className="border-(--border)" />
      <p className="text-sm text-(--text-low-emphasis)">{label}</p>
    </div>
  );
}

function DetailBreakdown({ details }) {
  if (!details?.length) return null;
  return (
    <div className="mt-3 flex flex-col gap-3">
      {details.map((d) => {
        const fallback = getRatingLabel(d.value);
        const finalLabel = d.ratingLabel ?? fallback.label;
        return (
          <div key={d.label} className="flex items-center gap-4 rounded-xl border border-(--border) p-4">
            <div
              className={`text-xl flex h-16 w-20 shrink-0 items-center justify-center rounded-xl ${scoreBoxClass(d.value)}`}
            >
              <span className="text-xl font-bold">{Number(d.value).toFixed(1)}</span>
            </div>
            <div className="flex flex-1 flex-col gap-1 min-w-0">
              <span className="text-sm text-(--text-low-emphasis)">Aspek Penilaian</span>
              <span className="s2 text-(--text-high-emphasis)">{d.label}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <StarRating score={d.value} />
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${fallback.color}`}>
                {finalLabel}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EmployeeItem({ item, expanded, onToggle }) {
  const meta = CATEGORY_META[item.position] ?? {
    label: item.position,
    icon: UsersIcon,
    color: "text-(--text-medium-emphasis)",
    bg: "bg-gray-50",
  };
  const Icon = meta.icon;

  // photoprofile dari backend cuma path relatif (mis. "employee/XXX/profile.jpg"),
  // bukan URL langsung — harus di-resolve dulu lewat service, sama seperti di
  // ModalDetailPenilaianPegawai.
  const { data: photoUrl } = useQuery({
    queryKey: ["photoPegawaiPenilaian", item.photoprofile],
    queryFn: () => getPegawaiPhotoService(item.photoprofile),
    enabled: !!item.photoprofile,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <div className="rounded-xl border border-(--border) p-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 text-left"
      >
        <ScoreBadge value={item.score} />
        {photoUrl ? (
          <img src={photoUrl} alt={item.name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--color-primary-50) text-sm font-bold text-(--color-primary-500)">
            {getInitials(item.name)}
          </span>
        )}
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="s2 text-(--text-high-emphasis)">{item.name}</span>
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.color} ${meta.bg}`}
          >
            <Icon className="h-4 w-4" />
            {meta.label}
          </span>
        </div>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-(--color-primary-500) transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      {expanded && <DetailBreakdown details={item.details} />}
    </div>
  );
}

function FacilityItem({ item, expanded, onToggle }) {
  const meta = FACILITY_META[item.name] ?? DEFAULT_FACILITY_META;
  return (
    <div className="rounded-xl border border-(--border) p-4">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-4 text-left">
        <ScoreBadge value={item.score} />
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${meta.bg}`}>
          <img src={meta.icon} alt={item.name} className="h-6 w-6" />
        </span>
        <span className="flex-1 s2 text-(--text-high-emphasis)">{item.name}</span>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-(--color-primary-500) transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      {expanded && <DetailBreakdown details={item.details} />}
    </div>
  );
}

function ModalDetailPenilaian({ open, onClose, data, loading = false }) {
  const [expandedKey, setExpandedKey] = useState(null);

  if (!open) return null;

  if (loading || !data) {
    return (
      <Modal open={open} onClose={onClose} title="Detail Penilaian" size="xl">
        <div className="flex items-center justify-center py-16">
          <span className="b4 text-(--text-low-emphasis)">Memuat detail penilaian...</span>
        </div>
      </Modal>
    );
  }

  const employees = data.employees ?? [];
  const facilities = data.facilities ?? [];

  const toggle = (key) => setExpandedKey((prev) => (prev === key ? null : key));

  return (
    <Modal open={open} onClose={onClose} title="Detail Penilaian" size="xl">
      <div className="flex flex-col gap-4">
        {/* Kartu penilai */}
        <div className="rounded-2xl border border-(--border) p-4 flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-(--color-primary-50) text-lg font-bold text-(--color-primary-500)">
            {getInitials(data.reviewerName)}
          </span>
          <div className="flex flex-col gap-1">
            <p className="b4 text-[10px] text-(--text-low-emphasis)">Penilai</p>
            <p className="text-base font-bold text-(--text-high-emphasis)">{data.reviewerName || "—"}</p>
          </div>
        </div>

        {/* Ringkasan penilaian */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
              <ChartBarIcon className="h-5 w-5 text-orange-500" />
            </span>
            <h4 className="text-lg font-bold text-(--text-high-emphasis)">Ringkasan Penilaian</h4>
          </div>
          <div className="flex gap-3">
            <SummaryStat
              icon={UsersIcon}
              iconBg="bg-blue-50"
              iconColor="text-blue-500"
              value={data.avgEmployeeScore}
              label="Penilaian Pegawai"
            />
            <SummaryStat
              icon={BuildingOffice2Icon}
              iconBg="bg-green-50"
              iconColor="text-green-500"
              value={data.avgFacilityScore}
              label="Penilaian Fasilitas"
            />
            <SummaryStat
              icon={StarIcon}
              iconBg="bg-orange-50"
              iconColor="text-orange-500"
              value={data.avgScore}
              label="Rata-rata Penilaian"
            />
          </div>
        </div>

        {/* Pegawai yang dinilai */}
        <div className="flex flex-col gap-3 rounded-2xl border border-(--border) p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--color-blue-50)">
              <UsersIcon className="h-5 w-5 text-(--color-blue-500)" />
            </span>
            <h4 className="text-(--text-high-emphasis)">Pegawai yang dinilai</h4>
          </div>
          <div className="flex flex-col gap-3">
            {employees.length > 0 ? (
              employees.map((item) => (
                <EmployeeItem
                  key={item.id}
                  item={item}
                  expanded={expandedKey === `emp-${item.id}`}
                  onToggle={() => toggle(`emp-${item.id}`)}
                />
              ))
            ) : (
              <span className="b4 text-(--text-low-emphasis)">Tidak ada pegawai yang dinilai.</span>
            )}
          </div>
        </div>

        {/* Fasilitas yang dinilai */}
        <div className="flex flex-col gap-3 rounded-2xl border border-(--border) p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--color-green-50)">
              <BuildingOffice2Icon className="h-5 w-5 text-(--color-success-500)" />
            </span>
            <h4 className="text-(--text-high-emphasis)">Fasilitas yang dinilai</h4>
          </div>
          <div className="flex flex-col gap-3">
            {facilities.length > 0 ? (
              facilities.map((item) => (
                <FacilityItem
                  key={item.id}
                  item={item}
                  expanded={expandedKey === `fac-${item.id}`}
                  onToggle={() => toggle(`fac-${item.id}`)}
                />
              ))
            ) : (
              <span className="b4 text-(--text-low-emphasis)">Tidak ada fasilitas yang dinilai.</span>
            )}
          </div>
        </div>

        {/* Kritik & saran */}
        <div className="flex flex-col gap-2 rounded-2xl border border-(--border) p-4">
          <h4 className="text-(--text-high-emphasis)">Kritik & Saran</h4>
          {data.hasSuggestion && data.suggestionText ? (
            <p className="b3 text-(--text-high-emphasis)">{data.suggestionText}</p>
          ) : (
            <span className="b4 text-(--text-low-emphasis)">Tidak Tersedia</span>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ModalDetailPenilaian;