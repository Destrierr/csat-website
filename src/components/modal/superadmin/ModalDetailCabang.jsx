import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BuildingOfficeIcon,
  CalendarDaysIcon,
  ClockIcon,
  BoltIcon,
  BanknotesIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import Modal from "../../modal/Modal";
import Badge from "../../badge/Badge";
import { getQrCodeService, getImageBarcodeService } from "../../../services/superadmin/cabang/getQrCode";

function formatDate(val) {
  if (!val || val.startsWith("0001-01-01")) return "—";
  return new Date(val).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// jenis: "K" = Konvensional, "S" = Syariah (sesuaikan kalau ada kode lain dari BE)
function formatJenis(jenis) {
  if (jenis === "K") return "Konvensional";
  if (jenis === "S") return "Syariah";
  return "tidak ada data";
}

function InfoField({ label, value }) {
  return (
    <div>
      <p className="b4 text-(--text-low-emphasis) mb-1">{label}</p>
      <p className="b3 font-medium text-(--text-high-emphasis)">{value || "tidak ada data"}</p>
    </div>
  );
}

function StatCard({ icon: Icon, iconBg, iconColor, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-(--border) p-3 flex-1">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}>
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <div>
        <p className="b4 text-(--text-low-emphasis) leading-tight">{label}</p>
        <p className="b3 font-semibold text-(--text-high-emphasis)">{value} Pegawai</p>
      </div>
    </div>
  );
}

function ModalDetailCabang({ open, onClose, data }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [imageError, setImageError] = useState(null);

  const {
    data: qrResponse,
    isLoading: isLoadingQr,
    isError: isQrError,
  } = useQuery({
    queryKey: ["qrcode", data?.name],
    queryFn: () => getQrCodeService({ limit: 1, offset: 1, branchname: data?.name || "" }),
    enabled: open && !!data?.name,
  });

  const qr =
    qrResponse?.data?.dataQrCode?.[0] ??
    qrResponse?.data?.data?.[0] ??
    qrResponse?.data?.[0] ??
    null;

  useEffect(() => {
    if (!open) {
      setImageUrl(null);
      setImageError(null);
    }
  }, [open]);

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    async function loadImage() {
      setImageUrl(null);
      setImageError(null);
      try {
        const url = await getImageBarcodeService(qr.url);
        if (!cancelled) {
          objectUrl = url;
          setImageUrl(url);
        } else {
          URL.revokeObjectURL(url);
        }
      } catch (err) {
        if (!cancelled) setImageError(err?.message || "Gagal memuat gambar QR");
      }
    }

    if (open && qr?.url) loadImage();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, qr?.url]);

  if (!data) return null;

  const isActive = data.status === "ACTIVE";
  const isImageLoading = open && !!qr?.url && !imageUrl && !imageError;

  return (
    <Modal open={open} onClose={onClose} title="Detail Cabang" size="xl">
      <div className="flex flex-col gap-4 rounded-2xl border border-(--border) p-4">
        {/* Header: Nama Cabang + Kode Cabang */}
        <div className="flex items-start justify-between">
          <h3 className="sm:text-2xl text-(--text-high-emphasis)">
            {data.name || "tidak ada data"}
          </h3>
          <div className="b4 flex flex-col items-center shrink-0">
            <Badge
              label={data.branchcode || data.parentid || "-"}
              tone="default"
              variant="outline"
              size="large"
            />
            <span className="b4 text-(--text-low-emphasis) mt-1">Kode Cabang</span>
          </div>
        </div>

        <div className="border-t border-(--border)" />

        {/* Informasi Cabang */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50">
              <BuildingOfficeIcon className="h-5 w-5 text-sky-500" />
            </div>
            <h4 className="text-(--text-high-emphasis)">Informasi Cabang</h4>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-0 rounded-xl border border-(--border) p-2">
            <div className="flex items-center gap-3 flex-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 shrink-0">
                <CalendarDaysIcon className="h-4.5 w-4.5 text-violet-500" />
              </div>
              <div>
                <p className="b4 text-(--text-low-emphasis)">Hari Operasional</p>
                <p className="b2 font-medium text-(--text-high-emphasis)">
                  {data.operatingdays || "tidak ada data"}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-gray-100 mx-4" />

            <div className="flex items-center gap-3 flex-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 shrink-0">
                <ClockIcon className="h-4.5 w-4.5 text-sky-500" />
              </div>
              <div>
                <p className="b4 text-(--text-low-emphasis)">Jam Operasional</p>
                <p className="b2 font-medium text-(--text-high-emphasis)">
                  {data.operatinghours || "tidak ada data"}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-gray-100 mx-4" />

            <div className="flex items-center gap-3 flex-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 shrink-0">
                <BoltIcon className="h-4.5 w-4.5 text-emerald-500" />
              </div>
              <div>
                <p className="b4 text-(--text-low-emphasis)">Status Cabang</p>
                <Badge
                  label={isActive ? "Aktif" : "Nonaktif"}
                  tone={isActive ? "success" : "neutral"}
                  variant="outline"
                  size="small"
                />
              </div>
            </div>
          </div>

          {/* Detail fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            <InfoField label="Kode Cabang" value={data.parentid} />
            <InfoField label="Level Cabang" value={data.level} />
            <InfoField label="No Telfon Cabang" value={data.mobilenumber} />
            <InfoField label="Alamat Kantor Cabang" value={data.address} />
            <InfoField label="Status Kantor Cabang" value={formatJenis(data.jenis)} />
            <InfoField label="Kota/Kabupaten" value={data.city} />
            <InfoField label="Provinsi" value={data.province} />
            {/* <InfoField label="Tanggal Dibuat" value={formatDate(data.createdDate)} /> */}
          </div>
        </div>

        <div className="border-t border-(--border)" />

        {/* Jumlah Pegawai */}
        <div className="flex flex-col gap-3">
          <p className="b4 text-(--text-low-emphasis)">Jumlah Pegawai Kantor Cabang</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <StatCard
              icon={BanknotesIcon}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-500"
              label="Total Pegawai Teller"
              value={data.totalTeller ?? 0}
            />
            <StatCard
              icon={PhoneIcon}
              iconBg="bg-sky-50"
              iconColor="text-sky-500"
              label="Pegawai Customer Service"
              value={data.totalCustomerService ?? 0}
            />
            <StatCard
              icon={ShieldCheckIcon}
              iconBg="bg-amber-50"
              iconColor="text-amber-500"
              label="Total Pegawai Satpam"
              value={data.totalSecurity ?? 0}
            />
          </div>
          <p className="b3 font-semibold text-(--text-high-emphasis)">
            Total Pegawai : {data.totalEmployee ?? 0} Pegawai
          </p>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-(--border) p-6">
          <p className="b2 font-bold text-(--text-high-emphasis)">QR Code Penilaian</p>
          <div className="flex h-48 w-48 items-center justify-center">
            {isLoadingQr || isImageLoading ? (
              <span className="b4 text-(--text-low-emphasis)">Memuat QR...</span>
            ) : isQrError || !qr ? (
              <span className="b4 text-center text-(--text-low-emphasis)">
                QR code belum dibuat oleh cabang ini
              </span>
            ) : imageError ? (
              <span className="b4 text-center text-(--text-danger)">{imageError}</span>
            ) : (
              <img
                src={imageUrl}
                alt={`QR Code ${data.name}`}
                className="h-full w-full object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default ModalDetailCabang;