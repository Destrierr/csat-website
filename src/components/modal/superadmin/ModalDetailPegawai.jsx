import { useQuery } from "@tanstack/react-query";
import {
  UserIcon,
  IdentificationIcon,
  BriefcaseIcon,
  BoltIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  MapIcon,
} from "@heroicons/react/24/outline";
import Modal from "../Modal";
import Badge from "../../badge/Badge";
import { getPegawaiPhotoService } from "../../../services/superadmin/pegawai/crudPegawai";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function getStatusBadge(status) {
  switch (status) {
    case "ACTIVE":
      return { label: "Aktif", tone: "success" };
    case "INACTIVE":
      return { label: "Nonaktif", tone: "neutral" };
    case "MUTATION":
      return { label: "Mutasi", tone: "warning" };
    default:
      return { label: status || "—", tone: "neutral" };
  }
}

// Baris detail dengan icon bulat di kiri, dipakai berulang di section bawah
function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="b4 text-(--text-low-emphasis)">{label}</p>
        <div className="b2 text-(--text-high-emphasis)">{children || "—"}</div>
      </div>
    </div>
  );
}

function ModalDetailPegawai({ open, onClose, data }) {
  const { data: photoUrl } = useQuery({
    queryKey: ["photoPegawai", data?.photoprofile],
    queryFn: () => getPegawaiPhotoService(data.photoprofile),
    enabled: open && !!data?.photoprofile,
    staleTime: 10 * 60 * 1000,
  });

  if (!data) return null;

  const isActive = data.status === "ACTIVE";

  const statusBadge = getStatusBadge(data.status);
  
  return (
    <Modal open={open} onClose={onClose} title="Detail Pegawai" size="xl">
      <div className="flex flex-col gap-5">
        {/* Section: Informasi Pegawai */}
        <div className="rounded-2xl border border-(--border) p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                <UserIcon className="h-5 w-5" />
              </span>
              <h4 className="text-(--text-high-emphasis)">Informasi Pegawai</h4>
            </div>
          </div>
          <div className="border-t border-(--border) my-4" />

          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-blue-50 flex items-center justify-center">
              {photoUrl ? (
                <img src={photoUrl} alt={data.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg mb-2 font-bold text-blue-500">{getInitials(data.name)}</span>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <h4 className="text-(--text-high-emphasis)">{data.name}</h4>
              <div className="flex items-center gap-1.5 text-(--text-medium-emphasis)">
                <UserIcon className="h-4 w-4 text-blue-500" />
                <span className="b4">{data.positionname || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5 text-(--text-medium-emphasis)">
                <BuildingOfficeIcon className="h-4 w-4 text-blue-500" />
                <span className="b4">{data.branchname || "—"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Data Pegawai */}
        <div className="rounded-2xl border border-(--border) p-5">

          <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
            <InfoRow icon={IdentificationIcon} label="NIP Pegawai">
              {data.nip}
            </InfoRow>
            <InfoRow icon={UserIcon} label="Nama Lengkap">
              {data.name}
            </InfoRow>
            <InfoRow icon={BriefcaseIcon} label="Posisi">
              {data.positionname}
            </InfoRow>
            <InfoRow icon={BoltIcon} label="Status">
              <Badge
                label={statusBadge.label}
                tone={statusBadge.tone}
                variant="outline"
                size="small"
              />
            </InfoRow>
            <InfoRow icon={BuildingOfficeIcon} label="Nama Cabang">
              {data.branchname}
            </InfoRow>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalDetailPegawai;