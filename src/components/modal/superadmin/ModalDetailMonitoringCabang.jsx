import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCardIcon,
  PhoneIcon,
  ShieldCheckIcon,
  BuildingOffice2Icon,
  UserIcon,
} from "@heroicons/react/24/solid";
import Modal from "../../modal/Modal";
import Badge from "../../badge/Badge";
import Accordion from "../../accordion/Accordion";
import { getPegawaiPhotoService } from "../../../services/superadmin/pegawai/crudPegawai"; 

function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

const POSITION_CONFIG = {
  Teller: {
    key: "teller",
    icon: CreditCardIcon,
    iconBg: "bg-(--color-success-50)",
    iconColor: "text-(--color-success-500)",
  },
  "Customer Service": {
    key: "customerService",
    icon: PhoneIcon,
    iconBg: "bg-(--color-info-50)",
    iconColor: "text-(--color-info-500)",
  },
  Satpam: {
    key: "satpam",
    icon: ShieldCheckIcon,
    iconBg: "bg-(--color-warning-50)",
    iconColor: "text-(--color-warning-500)",
  },
  Fasilitas: {
    key: "fasilitas",
    icon: BuildingOffice2Icon,
    iconBg: "bg-(--color-pro-50)",
    iconColor: "text-(--color-pro-500)",
  },
};

// Ambil foto pegawai lewat endpoint blob, dengan fallback icon kalau path kosong/gagal.
// react-query yang pegang cache blob URL-nya, supaya tidak fetch ulang kalau
// modal dibuka-tutup untuk pegawai yang sama dalam sesi ini.
function EmployeePhoto({ photoProfilePath, alt }) {
  const { data: photoUrl, isLoading, isError } = useQuery({
    queryKey: ["employeePhoto", photoProfilePath],
    queryFn: () => getPegawaiPhotoService(photoProfilePath),
    enabled: Boolean(photoProfilePath),
    staleTime: Infinity, // blob URL tidak perlu di-refetch selama sesi masih sama
  });

  if (!photoProfilePath || isError) {
    return (
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-(--color-primary-50)">
        <UserIcon className="h-6 w-6 text-(--color-primary-300)" />
      </span>
    );
  }

  if (isLoading || !photoUrl) {
    return <span className="h-12 w-12 shrink-0 rounded-full bg-(--color-primary-50) animate-pulse" />;
  }

  return (
    <img
      src={photoUrl}
      alt={alt}
      className="h-12 w-12 shrink-0 rounded-full object-cover bg-(--color-primary-50)"
    />
  );
}

// Card untuk item pegawai (punya foto)
function EmployeeItemCard({ item }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-(--border) p-4">
      <div className="flex min-w-0 items-center gap-3">
        <EmployeePhoto photoProfilePath={item.photoprofile} alt={item.employee_name} />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="b3 truncate font-semibold text-(--text-high-emphasis)">{item.employee_name}</span>
          <span className="b4 truncate text-(--text-low-emphasis)">{item.nip}</span>
          <Badge
            label={item.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
            tone={item.status === "ACTIVE" ? "success" : "neutral"}
            variant="outline"
            size="small"
          />
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="rounded-lg bg-(--color-success-50) px-3 py-1 text-lg font-bold text-(--color-success-600)">
          {Number(item.avg_score).toFixed(1)}
        </span>
        <Badge label={`${item.total_penilaian} Penilaian`} tone="warning" variant="outline" size="small" />
      </div>
    </div>
  );
}

// Card untuk item kategori fasilitas (tanpa foto, cuma nama + status)
function FacilityItemCard({ item }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-(--border) p-4">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="b3 truncate font-semibold text-(--text-high-emphasis)">{item.category_name}</span>
        <Badge
          label={item.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
          tone={item.status === "ACTIVE" ? "success" : "neutral"}
          variant="outline"
          size="small"
        />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="rounded-lg bg-(--color-success-50) px-3 py-1 text-lg font-bold text-(--color-success-600)">
          {Number(item.avg_score).toFixed(1)}
        </span>
        <Badge label={`${item.total_penilaian} Penilaian`} tone="warning" variant="outline" size="small" />
      </div>
    </div>
  );
}

function CategoryRatingBadge({ avgRating }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-(--color-warning-300) bg-(--color-warning-50) px-3 py-1 text-sm font-bold text-(--color-warning-600)">
      ★ {Number(avgRating).toFixed(1)}
    </span>
  );
}

function ModalDetailMonitoringCabang({ open, onClose, data }) {
  const ringkasanLayanan = data?.ringkasan_layanan ?? [];

  const accordionItems = useMemo(
    () =>
      ringkasanLayanan.map((group) => {
        const config = POSITION_CONFIG[group.label] ?? {
          key: group.label?.toLowerCase() ?? "unknown",
          icon: BuildingOffice2Icon,
          iconBg: "bg-(--color-primary-50)",
          iconColor: "text-(--color-primary-500)",
        };

        const isFacility = group.label === "Fasilitas";
        const items = isFacility ? group.kategori ?? [] : group.pegawai ?? [];
        const ItemCard = isFacility ? FacilityItemCard : EmployeeItemCard;
        const itemKeyField = isFacility ? "category_name" : "employee_id";

        return {
          key: config.key,
          title: group.label,
          startContent: (
            <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl", config.iconBg)}>
              <config.icon className={cn("h-5 w-5", config.iconColor)} />
            </span>
          ),
          endContent: <CategoryRatingBadge avgRating={group.avg_score} />,
          content: (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((item) => (
                <ItemCard key={item[itemKeyField]} item={item} />
              ))}
            </div>
          ),
        };
      }),
    [ringkasanLayanan]
  );

  if (!data) return null;

  return (
    <Modal open={open} onClose={onClose} title="Detail monitoring" size="xl">
      <div className="flex flex-col gap-4">
        <h3 className="b1 font-bold text-(--text-high-emphasis)">Ringkasan penilaian layanan cabang</h3>

        <Accordion items={accordionItems} selectionMode="single" variant="light" />
      </div>
    </Modal>
  );
}

export default ModalDetailMonitoringCabang;