import { useQuery } from "@tanstack/react-query"; 
import Modal from "../../modal/Modal";
import Badge from "../../badge/Badge";
import Button from "../../button/Button";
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

function formatDate(val) {
  if (!val || val.startsWith("0001-01-01")) return "—";
  return new Date(val).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-(--border) last:border-b-0">
      <span className="b4 text-(--text-low-emphasis)">{label}</span>
      <span className="b3 font-medium text-(--text-high-emphasis) text-right">{value || "—"}</span>
    </div>
  );
}

function ModalDetailPegawai({ open, onClose, data }) {
  // Log pertama — sebelum apapun
  console.log("📦 data masuk ke modal:", data);
  console.log("📸 photoprofile:", data?.photoprofile);

  const { data: photoUrl, error: photoError } = useQuery({
    queryKey: ["photoPegawai", data?.photoprofile],
    queryFn: () => getPegawaiPhotoService(data.photoprofile),
    enabled: open && !!data?.photoprofile,
    staleTime: 10 * 60 * 1000,
  });

  console.log("🖼️ photoUrl:", photoUrl);
  console.log("❌ photoError:", photoError);

  // Early return SETELAH semua hooks
  if (!data) return null;
  
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Pegawai"
      size="xl"
    >
      <div className="flex flex-col">
        <div className="flex flex-col items-center gap-3 pb-5 mb-1 border-b border-(--border)">
          <div className="h-20 w-20 rounded-full overflow-hidden bg-blue-50 flex items-center justify-center shrink-0">
            {photoUrl ? (
              <img src={photoUrl} alt={data.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-2xl font-bold text-blue-500">
                {getInitials(data.name)}
              </span>
            )}
          </div>
          <div className="text-center">
            <p className="font-bold text-(--text-high-emphasis)">{data.name}</p>
            <p className="text-xs text-(--text-low-emphasis)">{data.nip}</p>
          </div>
        </div>

        <DetailRow label="Nama" value={data.name} />
        <DetailRow label="NIP" value={data.nip} />
        <DetailRow label="Email" value={data.email} />
        <DetailRow label="Nomor Telepon" value={data.mobilenumber} />
        <DetailRow label="Posisi" value={data.positionname} />
        <DetailRow label="Cabang" value={data.branchname} />
        <DetailRow
          label="Status"
          value={
            <Badge
              label={data.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
              tone={data.status === "ACTIVE" ? "success" : "neutral"}
              variant="outline"
              size="small"
            />
          }
        />
      </div>
    </Modal>
  );
}

export default ModalDetailPegawai;