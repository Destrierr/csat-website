import { QrCodeIcon, ArrowPathIcon, PrinterIcon } from "@heroicons/react/24/outline";

function QrCodeCard({
  branchName,
  qrImageUrl,
  loading = false,
  error = null,
  hasGenerated = false,
  onGenerate,
  generating = false,
}) {
  const handlePrint = () => {
    if (!qrImageUrl) return;

    const printWindow = window.open("", "_blank", "width=400,height=500");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code - ${branchName}</title>
          <style>
            body {
              margin: 0;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              font-family: sans-serif;
              text-align: center;
            }
            h2 { margin-bottom: 4px; }
            p { margin-top: 0; color: #666; font-size: 12px; }
            img { width: 280px; height: 280px; margin: 16px 0; }
          </style>
        </head>
        <body>
          <h2>${branchName}</h2>
          <p>QR Code Survey SAPA</p>
          <img src="${qrImageUrl}" alt="QR Code ${branchName}" />
          <script>
            window.onload = function () {
              window.print();
              window.onafterprint = function () { window.close(); };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="w-full max-w-xs bg-white border border-gray-100 rounded-3xl p-5 flex flex-col items-center gap-4 shadow-sm">
      <div className="w-full text-center">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {branchName}
        </p>
        <p className="text-xs text-gray-400">QR Code Survey SAPA</p>
      </div>

      <div className="w-full aspect-square rounded-2xl bg-sky-50 flex items-center justify-center overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-2 text-sky-400">
            <ArrowPathIcon className="w-6 h-6 animate-spin" />
            <span className="text-xs">Memuat...</span>
          </div>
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

      {!hasGenerated ? (
        <button
          type="button"
          onClick={onGenerate}
          disabled={generating}
          className="w-full py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 bg-sky-500 text-white hover:bg-sky-600 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <QrCodeIcon className="w-4 h-4" />
          {generating ? "Memproses..." : "Generate QR Code"}
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePrint}
          disabled={!qrImageUrl}
          className="w-full py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 bg-sky-500 text-white hover:bg-sky-600 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <PrinterIcon className="w-4 h-4" />
          Cetak QR Code
        </button>
      )}
    </div>
  );
}

export default QrCodeCard;