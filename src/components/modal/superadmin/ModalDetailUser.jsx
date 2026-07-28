import { useQuery } from "@tanstack/react-query";
import {
  BuildingOfficeIcon,
  UserIcon,
  IdentificationIcon,
  BriefcaseIcon,
  BoltIcon,
  EnvelopeIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import Modal from "../../modal/Modal";
import Badge from "../../badge/Badge";
import Button from "../../button/Button";
import { getUserPhotoService } from "../../../services/superadmin/user/crudUserAdmin";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// Satu item detail: icon bulat + label kecil + value tebal, sesuai layout gambar
function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50">
        <Icon className="h-5 w-5 text-blue-500" />
      </div>
      <div>
        <p className="b4 text-(--text-low-emphasis)">{label}</p>
        <div className="b2 text-(--text-high-emphasis) mt-0.5">{value || "—"}</div>
      </div>
    </div>
  );
}

function ModalDetailUser({ open, onClose, data }) {
  const { data: photoUrl } = useQuery({
    queryKey: ["photoUser", data?.photoprofile],
    queryFn: () => getUserPhotoService(data.photoprofile),
    enabled: open && !!data?.photoprofile,
    staleTime: 10 * 60 * 1000,
  });

  if (!data) return null;

  const isActive = data.status === "ACTIVE";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail User"
      size="xl"
    >
      <div className="rounded-2xl border border-(--border) p-6">
        {/* Header section */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <BuildingOfficeIcon className="h-5 w-5 text-blue-500" />
          </div>
          <h4 className="text-(--text-high-emphasis)">Informasi User</h4>
        </div>

        {/* Profil ringkas */}
        <div className="flex items-center gap-4 pb-5 mb-5 border-b border-(--border)">
          <div className="h-20 w-20 rounded-full overflow-hidden bg-blue-50 flex items-center justify-center shrink-0">
            {photoUrl ? (
              <img src={photoUrl} alt={data.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-2xl font-bold text-blue-500">{getInitials(data.name)}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <h4 className="text-(--text-high-emphasis)">{data.name}</h4>
              <Badge
                label={isActive ? "Aktif" : "Nonaktif"}
                tone={isActive ? "success" : "neutral"}
                variant="outline"
                size="small"
              />
            </div>
            <div className="flex items-center gap-2 text-(--text-medium-emphasis)">
              <BriefcaseIcon className="h-4 w-4 text-blue-500 shrink-0" />
              <span className="b4">{data.rolename || "—"}</span>
            </div>
            <div className="flex items-center gap-2 text-(--text-medium-emphasis)">
              <BuildingOfficeIcon className="h-4 w-4 text-blue-500 shrink-0" />
              <span className="b4">{data.branchname || "—"}</span>
            </div>
          </div>
        </div>

        {/* Detail 2 kolom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
          <div className="flex flex-col gap-6">
            <InfoItem icon={IdentificationIcon} label="Username" value={data.username} />
            <InfoItem icon={UserIcon} label="Nama Lengkap" value={data.name} />
            <InfoItem icon={BriefcaseIcon} label="Jabatan" value={data.rolename} />
            <InfoItem
              icon={BoltIcon}
              label="Status"
              value={
                <Badge
                  label={isActive ? "Aktif" : "Nonaktif"}
                  tone={isActive ? "success" : "neutral"}
                  variant="outline"
                  size="small"
                />
              }
            />
          </div>

          <div className="flex flex-col gap-6">
            <InfoItem icon={BuildingOfficeIcon} label="Nama Cabang" value={data.branchname} />
            <InfoItem icon={EnvelopeIcon} label="Email" value={data.email} />
            <InfoItem icon={PhoneIcon} label="Nomor Telepon" value={data.mobilenumber} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalDetailUser;