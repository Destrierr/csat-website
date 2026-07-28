import Modal from "../../modal/Modal";
import Badge from "../../badge/Badge";
import Button from "../../button/Button";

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
      <span className="b3 font-medium text-(--text-high-emphasis) text-right">{value || "tidak ada data"}</span>
    </div>
  );
}

function ModalDetailCabang({ open, onClose, data }) {
  if (!data) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Cabang"
      size="xl"
    >
      <div className="flex flex-col">
        <DetailRow label="Nama Cabang" value={data.name} />
        <DetailRow label="Kode Cabang" value={data.branchcode} />
        <DetailRow label="Alamat" value={data.address} />
        <DetailRow label="Nomor Telepon" value={data.mobilenumber} />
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
        <DetailRow label="Tanggal Dibuat" value={formatDate(data.createdDate)} />
      </div>
    </Modal>
  );
}

export default ModalDetailCabang;