import { useState } from "react";
import Modal from "../Modal";
import Badge from "../../badge/Badge";
import {
  PhoneIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  UsersIcon,
  BuildingLibraryIcon,
  SparklesIcon,
  MapPinIcon,
  BanknotesIcon,
  BuildingOffice2Icon,
  ChevronDownIcon,
} from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";

const EMPLOYEE_CONFIG = {
  "Customer Service": { icon: PhoneIcon, tone: "info" },
  Teller: { icon: CreditCardIcon, tone: "success" },
  Satpam: { icon: ShieldCheckIcon, tone: "warning" },
};

const FACILITY_CONFIG = {
  "Ruang Tunggu": { icon: UsersIcon, tone: "warning" },
  "Banking Hall": { icon: BuildingLibraryIcon, tone: "info" },
  Kenyamanan: { icon: SparklesIcon, tone: "pro" },
  Toilet: { icon: MapPinIcon, tone: "info" },
  "ATM Galerry": { icon: BanknotesIcon, tone: "pro" },
};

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
    <span className="flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-(--color-warning-50)">
      <span className="flex items-center gap-1 text-lg font-bold text-(--color-warning-600)">
        <StarIcon className="h-4 w-4" />
        {value ?? "—"}
      </span>
    </span>
  );
}

function SummaryStat({ icon: Icon, iconBg, iconColor, value, label }) {
  return (
    <div className="flex flex-1 flex-col rounded-2xl border border-(--border) p-5">
      <div className="flex items-center justify-between">
        <span className="h2 text-(--text-high-emphasis)">{value ?? "—"}</span>
        <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className={`h-6 w-6 ${iconColor}`} />
        </span>
      </div>
      <div className="my-3 border-t border-(--border)" />
      <span className="b4 text-(--text-low-emphasis)">{label}</span>
    </div>
  );
}

function DetailBreakdown({ details }) {
  if (!details?.length) return null;
  return (
    <div className="mt-3 flex flex-col gap-2 border-t border-(--border) pt-3">
      {details.map((d) => (
        <div key={d.label} className="flex items-center justify-between">
          <span className="b4 text-(--text-low-emphasis)">{d.label}</span>
          <span className="inline-flex items-center gap-1 b4 font-semibold text-(--color-warning-600)">
            <StarIcon className="h-3 w-3" />
            {d.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmployeeItem({ item, expanded, onToggle }) {
  const cfg = EMPLOYEE_CONFIG[item.position];
  const Icon = cfg?.icon;
  return (
    <div className="rounded-xl border border-(--border) p-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 text-left"
      >
        <ScoreBadge value={item.score} />
        {item.photoUrl ? (
          <img src={item.photoUrl} alt={item.name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--color-primary-50) text-sm font-bold text-(--color-primary-500)">
            {getInitials(item.name)}
          </span>
        )}
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="b2 font-semibold text-(--text-high-emphasis)">{item.name}</span>
          <span className="inline-flex w-fit items-center gap-1.5">
            {Icon && <Icon className="h-3.5 w-3.5 text-(--text-low-emphasis)" />}
            <Badge label={item.position} tone={cfg?.tone ?? "neutral"} variant="outline" size="small" />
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
  const cfg = FACILITY_CONFIG[item.name];
  const Icon = cfg?.icon ?? BuildingOffice2Icon;
  return (
    <div className="rounded-xl border border-(--border) p-4">
      <button type="button" onClick={onToggle} className="flex w-full items-center gap-4 text-left">
        <ScoreBadge value={item.score} />
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--color-info-50)">
          <Icon className="h-6 w-6 text-(--color-info-500)" />
        </span>
        <span className="b2 flex-1 font-semibold text-(--text-high-emphasis)">{item.name}</span>
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-(--color-primary-500) transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>
      {expanded && <DetailBreakdown details={item.details} />}
    </div>
  );
}

/**
 * @param {boolean} open
 * @param {() => void} onClose
 * @param {object} data
 */
function ModalDetailPenilaian({ open, onClose, data }) {
  const [expandedKey, setExpandedKey] = useState(null);

  if (!data) return null;

  const employees = data.employees ?? [];
  const facilities = data.facilities ?? [];

  const toggle = (key) => setExpandedKey((prev) => (prev === key ? null : key));

  return (
    <Modal open={open} onClose={onClose} title="Detail Penilaian" size="xl">
      <div className="flex flex-col gap-6">
        {/* Kartu penilai */}
        <div className="flex items-center gap-5 rounded-2xl border border-(--color-primary-300) bg-(--color-primary-50) p-6">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-(--color-primary-100) text-2xl font-bold text-(--color-primary-500)">
            {getInitials(data.reviewerName)}
          </span>
          <div className="flex flex-col gap-1">
            <span className="b4 text-(--text-low-emphasis)">Penilai</span>
            <span className="h3 font-semibold text-(--text-high-emphasis)">{data.reviewerName || "—"}</span>
          </div>
        </div>

        {/* Ringkasan penilaian */}
        <div className="flex flex-col gap-3">
          <h3 className="b1 font-semibold text-(--text-high-emphasis)">Ringkasan Penilaian</h3>
          <div className="flex flex-col gap-4 sm:flex-row">
            <SummaryStat
              icon={UsersIcon}
              iconBg="bg-(--color-info-50)"
              iconColor="text-(--color-info-500)"
              value={data.avgEmployeeScore}
              label="Penilaian Pegawai"
            />
            <SummaryStat
              icon={BuildingOffice2Icon}
              iconBg="bg-(--color-success-50)"
              iconColor="text-(--color-success-500)"
              value={data.avgFacilityScore}
              label="Penilaian Fasilitas"
            />
            <SummaryStat
              icon={StarIcon}
              iconBg="bg-(--color-warning-50)"
              iconColor="text-(--color-warning-500)"
              value={data.avgScore}
              label="Rata-rata Penilaian"
            />
          </div>
        </div>

        {/* Pegawai yang dinilai */}
        <div className="flex flex-col gap-4 rounded-2xl border border-(--border) p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--color-primary-50)">
              <UsersIcon className="h-5 w-5 text-(--color-primary-500)" />
            </span>
            <h3 className="b1 font-semibold text-(--text-high-emphasis)">Pegawai yang dinilai</h3>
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
        <div className="flex flex-col gap-4 rounded-2xl border border-(--border) p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--color-success-50)">
              <BuildingOffice2Icon className="h-5 w-5 text-(--color-success-500)" />
            </span>
            <h3 className="b1 font-semibold text-(--text-high-emphasis)">Fasilitas yang dinilai</h3>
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
        <div className="flex flex-col gap-2 rounded-2xl border border-(--border) p-6">
          <h3 className="b1 font-semibold text-(--text-high-emphasis)">Kritik & Saran</h3>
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