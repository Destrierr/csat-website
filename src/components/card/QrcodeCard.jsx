import { QrCodeIcon } from "@heroicons/react/24/outline";
import BsbSapaIllustration from "../../assets/BSBSapa.svg";

function QrCodeCard({
  branchName,
  qrImageUrl,
  loading = false,
  error = null,
  hasGenerated = false,
  onGenerate,
  generating = false,
}) {
  return (
    <div className="w-80 shrink-0 bg-white border border-gray-100 rounded-3xl p-5 flex flex-col items-center gap-4 shadow-sm">
      <div className="w-full text-center">
        {loading ? (
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-4 w-32 rounded-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-shimmer" />
            <div className="h-3 w-24 rounded-full bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-[length:200%_100%] animate-shimmer" />
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-gray-900 truncate">
              {branchName}
            </p>
            <p className="text-xs text-gray-400">QR Code Survey SAPA</p>
          </>
        )}
      </div>

      {/* Gambar QR */}
      <div className="w-full aspect-square rounded-2xl bg-sky-50 flex items-center justify-center overflow-hidden">
        {loading ? (
          <div className="w-full h-full rounded-2xl bg-gradient-to-r from-sky-50 via-sky-100 to-sky-50 bg-[length:200%_100%] animate-shimmer" />
        ) : error ? (
          <div className="flex flex-col items-center gap-2 text-gray-400 px-4 text-center">
            <QrCodeIcon className="w-8 h-8" />
            <span className="text-xs">{error}</span>
          </div>
        ) : qrImageUrl ? (
          <img
            src={qrImageUrl}
            alt={`QR Code ${branchName}`}
            className="w-full h-full object-contain p-4"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-gray-300">
            <QrCodeIcon className="w-10 h-10" />
            <span className="text-xs">Belum ada QR</span>
          </div>
        )}
      </div>

      {/* Ilustrasi BSB Sapa — tetap di bawah gambar QR */}
      <div className="w-full flex items-center justify-center py-1">
        <img src={BsbSapaIllustration} alt="BSB Sapa" className="h-8 w-auto" />
      </div>

      {/* Tombol cetak per-card sudah dipindahkan ke halaman (di bawah banner info) */}
      {!hasGenerated && (
        <button
          type="button"
          onClick={onGenerate}
          disabled={generating || loading}
          className="w-full py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 bg-sky-500 text-white hover:bg-sky-600 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <QrCodeIcon className="w-4 h-4" />
          {generating ? "Memproses..." : "Generate QR Code"}
        </button>
      )}
    </div>
  );
}

export default QrCodeCard;