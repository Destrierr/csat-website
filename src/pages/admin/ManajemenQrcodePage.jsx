import { useState, useEffect } from "react";
import {
  QrCodeIcon,
  UserGroupIcon,
  PrinterIcon,
  MapPinIcon,
  RocketLaunchIcon,
  InformationCircleIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Alert from "../../components/alert/Alert";
import Button from "../../components/button/Button";
import QrCodeCard from "../../components/card/QrcodeCard";
import { getProfileService } from "../../services/me/getProfile";
import {
  getQrCodeService,
  getImageBarcodeService,
  createQrCodeService,
} from "../../services/admin/crudQrcode";
import QrIllustration from "../../assets/qr.svg";

// Kartu fitur kecil (Scan Instan, Siap Dicetak, Mudah Ditempatkan, Akses Cepat)
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-(--border) bg-(--bg) p-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--color-primary-50)">
        <Icon className="h-5 w-5 text-(--primary,#00AEEF)" />
      </div>
      <div>
        <h5 className="b3 font-semibold text-(--text-high-emphasis)">{title}</h5>
        <p className="b4 mt-0.5 text-(--text-medium-emphasis)">{description}</p>
      </div>
    </div>
  );
}

function ManajemenQrcodePage() {
  const [alert, setAlert] = useState(null);
  const [qrList, setQrList] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMap, setErrorMap] = useState({});

  const showAlert = (type, title, description) => {
    setAlert({ type, title, description, key: Date.now() });
  };

  const loadImage = async (item) => {
    try {
      const url = await getImageBarcodeService(item.url);
      setImageUrls((prev) => ({ ...prev, [item.id]: url }));
      setErrorMap((prev) => ({ ...prev, [item.id]: null }));
    } catch (err) {
      setErrorMap((prev) => ({ ...prev, [item.id]: err?.message || "Gagal memuat QR" }));
    }
  };

  const fetchQrList = async () => {
    setLoading(true);
    try {
      const res = await getQrCodeService();
      const list = res?.data?.dataQrCode ?? [];
      setQrList(list);
      list.forEach((item) => loadImage(item));
    } catch (err) {
      showAlert("warning", "Gagal memuat QR code", err?.message || "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQrList();
  }, []);

  const handleGenerateQr = async () => {
    setGenerating(true);
    try {
      await createQrCodeService();
      showAlert("success", "Berhasil", "QR code berhasil digenerate.");
      await fetchQrList();
    } catch (err) {
      if (err?.respCode === "0688") {
        showAlert("warning", "QR code sudah ada", "QR code untuk cabang ini sudah terdaftar sebelumnya.");
        await fetchQrList();
      } else {
        showAlert("warning", "Gagal generate QR", err?.respMessage || err?.message || "Terjadi kesalahan.");
      }
    } finally {
      setGenerating(false);
    }
  };

  // Cetak semua QR code sekaligus dalam satu halaman print,
  // menggantikan tombol cetak per-card yang sebelumnya ada di QrCodeCard.
  const handlePrintQr = () => {
    const printableItems = qrList.filter((item) => imageUrls[item.id]);
    if (printableItems.length === 0) {
      showAlert("warning", "Belum ada QR", "Tidak ada QR code yang siap dicetak.");
      return;
    }

    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    const cardsHtml = printableItems
      .map(
        (item) => `
          <div class="qr-card">
            <h2>${item.branchname}</h2>
            <p>QR Code Survey SAPA</p>
            <img src="${imageUrls[item.id]}" alt="QR Code ${item.branchname}" />
          </div>
        `
      )
      .join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code Cabang</title>
          <style>
            body {
              margin: 0;
              padding: 24px;
              font-family: sans-serif;
              text-align: center;
            }
            .grid {
              display: flex;
              flex-wrap: wrap;
              justify-content: center;
              gap: 24px;
            }
            .qr-card {
              width: 280px;
              page-break-inside: avoid;
            }
            .qr-card h2 { margin-bottom: 4px; font-size: 16px; }
            .qr-card p { margin-top: 0; color: #666; font-size: 12px; }
            .qr-card img { width: 240px; height: 240px; margin: 16px 0; }
          </style>
        </head>
        <body>
          <div class="grid">${cardsHtml}</div>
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

  const handleSavePdfQr = () => {
    // TODO: sambungkan ke service export PDF QR code kalau sudah tersedia
    showAlert("warning", "Belum tersedia", "Fitur simpan PDF belum tersambung ke backend.");
  };

  const hasQr = qrList.length > 0;

  return (
    <div className="flex flex-col h-full">
      {alert ? (
        <Alert
          key={alert.key}
          mode="absolute"
          type={alert.type}
          title={alert.title}
          description={alert.description}
          duration={4000}
          onClose={() => setAlert(null)}
        />
      ) : null}

      <Topbar breadcrumbs={["Generate QR"]} />

      <div className="flex-1 overflow-y-auto bg-(--bg-page) px-8 py-7">
        {/* Header: judul + deskripsi + ilustrasi */}
        <div className="mb-6 flex items-center justify-between overflow-hidden rounded-2xl border border-(--color-primary-300) bg-(--color-primary-50) px-8 py-7">
          <div>
            <h3 className="font-bold text-(--text-high-emphasis)">Cetak QR Code</h3>
            <p className="b4 mt-1 max-w-xl text-(--text-medium-emphasis)">
              QR Code ini akan mengarahkan nasabah ke halaman penilaian sesuai cabang yang dipilih.
            </p>
          </div>
          <div className="relative hidden shrink-0 items-center justify-center sm:flex">
            <img src={QrIllustration} alt="QR Code" className="h-24 w-24" />
          </div>
        </div>

        {/* Container putih lebar penuh */}
        <div className="w-full rounded-xl border border-(--border) bg-(--bg) p-6">
          {/* Judul section QR */}
          <div className="mb-6 flex items-center gap-3 border-b border-(--border) pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--color-primary-50)">
              <QrCodeIcon className="h-5 w-5 text-(--primary,#00AEEF)" />
            </div>
            <div>
              <h4 className="font-semibold text-(--text-high-emphasis)">QR Code Penilaian</h4>
              <p className="b4 text-(--text-medium-emphasis)">
                Gunakan QR code ini untuk mendapatkan penilaian nasabah
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-400 text-center py-12">Memuat QR code...</p>
          ) : hasQr ? (
            <>
              {/* Konten utama: kartu fitur kiri, QR di tengah, kartu fitur kanan */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
                {/* Kolom kiri */}
                <div className="flex flex-col gap-4">
                  <FeatureCard
                    icon={UserGroupIcon}
                    title="Scan Instan"
                    description="Nasabah cukup memindai QR Code untuk langsung membuka halaman penilaian."
                  />
                  <FeatureCard
                    icon={PrinterIcon}
                    title="Siap Dicetak"
                    description="Unduh dalam format PDF, atau cetak langsung sesuai kebutuhan."
                  />
                </div>

                {/* QR Code — tombol cetak per-card sudah dihapus, kini hanya menampilkan kartu */}
                <div className="flex flex-wrap justify-center gap-6">
                  {qrList.map((item) => (
                    <QrCodeCard
                      key={item.id}
                      branchName={item.branchname}
                      qrImageUrl={imageUrls[item.id]}
                      loading={!imageUrls[item.id] && !errorMap[item.id]}
                      error={errorMap[item.id]}
                      hasGenerated={true}
                    />
                  ))}
                </div>

                {/* Kolom kanan */}
                <div className="flex flex-col gap-4">
                  <FeatureCard
                    icon={MapPinIcon}
                    title="Mudah Ditempatkan"
                    description="Tempatkan QR Code di area layanan agar mudah terlihat dan dipindai oleh nasabah."
                  />
                  <FeatureCard
                    icon={RocketLaunchIcon}
                    title="Akses Cepat"
                    description="Proses pemindaian cepat sehingga pengalaman penilaian menjadi lebih nyaman."
                  />
                </div>
              </div>

              {/* Info box */}
              <div className="mt-8 flex items-start gap-3 rounded-xl border border-(--primary,#00AEEF) bg-(--color-primary-50) px-5 py-4">
                <InformationCircleIcon className="h-5 w-5 shrink-0 text-(--primary,#00AEEF)" />
                <div>
                  <p className="b3 font-semibold text-(--text-high-emphasis)">Info</p>
                  <p className="b4 text-(--text-medium-emphasis)">
                    Pastikan QR Code dicetak pada kertas A4 dengan kualitas yang baik untuk memastikan proses pemindaian berjalan optimal.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex justify-center">
              <QrCodeCard
                branchName="QR Code SAPA"
                qrImageUrl={null}
                loading={false}
                error={null}
                hasGenerated={false}
                generating={generating}
                onGenerate={handleGenerateQr}
              />
            </div>
          )}

          {/* Tombol aksi — dipindahkan ke sini, tepat di bawah banner info */}
            {hasQr && (
              <div className="mb-6 mt-6 flex flex-col gap-3 sm:flex-row">
                {/* <Button
                  variant="secondary"
                  size="medium"
                  leftIcon={ArrowDownTrayIcon}
                  onClick={handleSavePdfQr}
                  className="flex-1"
                >
                  Simpan PDF
                </Button> */}
                <Button
                  variant="primary"
                  size="medium"
                  leftIcon={PrinterIcon}
                  onClick={handlePrintQr}
                  className="flex-1"
                >
                  Cetak Sekarang
                </Button>
              </div>
            )}

        </div>
      </div>
    </div>
  );
}

export default ManajemenQrcodePage;