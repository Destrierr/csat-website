import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Modal from "../../modal/Modal";
import Button from "../../button/Button";
import Badge from "../../badge/Badge";
import {
  getQrCodeService,
  getImageBarcodeService,
  updateQrcodeService,
} from "../../../services/superadmin/cabang/getQrCode";

function ModalQrCabang({ open, onClose, branch, showAlert }) {
  const queryClient = useQueryClient();
  const [isUpdating, setIsUpdating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageError, setImageError] = useState(null);

  const {
    data: qrResponse,
    isLoading: isLoadingQr,
    isError: isQrError,
  } = useQuery({
    queryKey: ["qrcode", branch?.name],
    queryFn: () => getQrCodeService({ limit: 1, offset: 1, branchname: branch?.name || "" }),
    enabled: open && !!branch?.name,
  });

  const qr =
    qrResponse?.data?.dataQrCode?.[0] ??
    qrResponse?.data?.data?.[0] ??
    qrResponse?.data?.[0] ??
    null;

  // Reset gambar tiap kali modal ditutup/ganti cabang, biar nggak nampilin QR cabang sebelumnya sekilas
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
        // Sama seperti loadImage() di ManajemenQrcodePage: pakai item.url, bukan item.path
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

  if (!branch) return null;

  const isActive = qr?.status === "ACTIVE";
  const isImageLoading = open && !!qr?.url && !imageUrl && !imageError;

  const handleToggleStatus = async () => {
    if (!qr?.id) return;
    setIsUpdating(true);
    try {
      const newStatus = isActive ? "INACTIVE" : "ACTIVE";
      await updateQrcodeService({ id: qr.id, status: newStatus });
      showAlert?.("success", "Berhasil", "Status QR code berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: ["qrcode", branch?.name] });
      queryClient.invalidateQueries({ queryKey: ["branches"] });
    } catch (err) {
      showAlert?.(
        "warning",
        "Gagal memperbarui status QR",
        err?.message || "Coba muat ulang halaman, silakan coba lagi.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`QR Code - ${branch.name}`} size="small">
      <div className="flex flex-col items-center gap-4 py-2">
        <div
          className={`flex h-55 w-55 items-center justify-center rounded-xl border border-(--border) p-4 transition-opacity ${
            isActive ? "opacity-100" : "opacity-40"
          }`}
        >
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
              alt={`QR Code ${branch.name}`}
              className="h-full w-full object-contain"
            />
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <span className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-mono font-semibold text-(--text-medium-emphasis)">
            {branch.branchcode || branch.code}
          </span>
          {qr ? (
            <Badge
              label={isActive ? "QR Aktif" : "QR Nonaktif"}
              tone={isActive ? "success" : "neutral"}
              variant="outline"
              size="small"
            />
          ) : null}
        </div>

        <p className="b4 text-center text-(--text-medium-emphasis)">
          {isActive
            ? "QR code ini aktif dan dapat digunakan di cabang."
            : "QR code ini nonaktif atau belum dibuat oleh cabang."}
        </p>
      </div>

      <div className="mt-2 flex items-center justify-center gap-3 border-t border-(--border) pt-4">
        <Button
          variant={isActive ? "danger" : "primary"}
          size="medium"
          loading={isUpdating}
          disabled={!qr}
          onClick={handleToggleStatus}
        >
          {isActive ? "Nonaktifkan QR" : "Aktifkan QR"}
        </Button>
      </div>
    </Modal>
  );
}

export default ModalQrCabang;