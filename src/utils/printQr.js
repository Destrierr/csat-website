// Utility untuk mencetak kartu QR Code cabang, terpisah dari komponen halaman
// supaya ManajemenQrcodePage.jsx tidak membengkak dengan string HTML/CSS.
//
// Cara pakai di ManajemenQrcodePage.jsx:
//
//   import { printQrCards } from "../../utils/printQr";
//   import bankLogo from "../../assets/logo-bank-sumselbabel.svg";
//   import bsbSapaLogo from "../../assets/logo-bsb-sapa.svg";
//
//   const handlePrintQr = () => {
//     const printableItems = qrList.filter((item) => imageUrls[item.id]);
//     if (printableItems.length === 0) {
//       showAlert("warning", "Belum ada QR", "Tidak ada QR code yang siap dicetak.");
//       return;
//     }
//     printQrCards({ items: printableItems, imageUrls, bankLogo, bsbSapaLogo });
//   };

/**
 * Buka window print baru berisi kartu-kartu QR Code untuk semua cabang.
 *
 * @param {Object} params
 * @param {Array<{id: string|number, branchname: string}>} params.items - daftar cabang yang QR-nya siap dicetak
 * @param {Record<string, string>} params.imageUrls - map id cabang -> URL gambar QR (blob URL atau data URL)
 * @param {string} params.bankLogo - path/import logo Bank Sumselbabel
 * @param {string} params.bsbSapaLogo - path/import logo BSB SAPA
 * @param {string} [params.tagline] - teks di footer biru, default "Melayani dengan sepenuh hati"
 * @param {number} [params.itemsPerPage] - jumlah kartu QR per lembar A4, default 2
 */
export function printQrCards({
  items,
  imageUrls,
  bankLogo,
  bsbSapaLogo,
  tagline = "Melayani dengan sepenuh hati",
  itemsPerPage = 2,
}) {
  if (!items || items.length === 0) return;

  const printWindow = window.open("", "_blank", "width=900,height=1000");
  if (!printWindow) return;

  // Bagi items jadi grup, tiap grup = 1 halaman cetak berisi maksimal
  // `itemsPerPage` kartu. Dengan grouping eksplisit begini, jumlah kartu per
  // halaman selalu konsisten — tidak bergantung pada flex-wrap "kebetulan pas".
  const pages = [];
  for (let i = 0; i < items.length; i += itemsPerPage) {
    pages.push(items.slice(i, i + itemsPerPage));
  }

  const pagesHtml = pages
    .map((pageItems, pageIndex) => {
      const isSinglePage = pageItems.length === 1;
      const cardClass = isSinglePage ? "qr-card qr-card-single" : "qr-card";

      const cardsHtml = pageItems
        .map(
          (item) => `
            <div class="${cardClass}">
              <div class="qr-card-header">
                <img src="${bankLogo}" class="brand-icon" alt="Bank Sumselbabel" />
                <img src="${bsbSapaLogo}" class="brand-icon-sapa" alt="BSB SAPA" />
              </div>

              <h2 class="qr-title">QR Code Penilaian</h2>
              <p class="qr-subtitle">Bantu kami memberikan penilaian layanan<br/>terbaik dengan penilaian anda</p>

              <div class="qr-box">
                <div class="qr-box-header">${item.branchname}</div>
                <div class="qr-box-body">
                  <img src="${imageUrls[item.id]}" alt="QR Code ${item.branchname}" class="qr-image" />
                  <p class="qr-caption">Pindai QR Code ini untuk memberikan<br/>penilaian atas layanan dan pengalaman anda.</p>
                </div>
              </div>

              <div class="qr-footer">&ldquo;${tagline}&rdquo;</div>
            </div>
          `
        )
        .join("");

      const isLastPage = pageIndex === pages.length - 1;
      return `<div class="print-page${isLastPage ? " print-page-last" : ""}">${cardsHtml}</div>`;
    })
    .join("");

  printWindow.document.write(`
    <html>
      <head>
        <title>QR Code Cabang</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            color-adjust: exact;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Arial, sans-serif;
            background: #fff;
          }
          .pages {
            display: flex;
            flex-direction: column;
          }
          .print-page {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-content: center;
            gap: 10mm;
            width: 186mm;
            min-height: 273mm;
            page-break-after: always;
          }
          .print-page-last {
            page-break-after: auto;
          }
          .qr-card {
            width: 88mm;
            border: 1px solid #E2E8F0;
            border-radius: 20px;
            overflow: hidden;
            page-break-inside: avoid;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .qr-card-single {
            width: 130mm;
          }
          .qr-card-single .qr-title { font-size: 26px; margin: 16px 0 6px; }
          .qr-card-single .qr-subtitle { font-size: 13px; margin: 0 26px 20px; }
          .qr-card-single .brand-icon { height: 30px; }
          .qr-card-single .brand-icon-sapa { height: 38px; }
          .qr-card-single .qr-box-header { font-size: 17px; padding: 12px 0; }
          .qr-card-single .qr-box-body { padding: 26px; }
          .qr-card-single .qr-image { width: 230px; height: 230px; }
          .qr-card-single .qr-caption { font-size: 11px; margin-top: 16px; }
          .qr-card-single .qr-footer { font-size: 16px; padding: 14px 0; }
          .qr-card-header {
            width: 100%;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 18px 0;
            gap: 12px;
          }
          .brand-icon { height: 22px; width: auto; }
          .brand-icon-sapa { height: 28px; width: auto; }
          .qr-title {
            font-size: 19px;
            font-weight: 800;
            color: #0F172A;
            margin: 10px 0 4px;
            text-align: center;
          }
          .qr-subtitle {
            font-size: 10.5px;
            color: #64748B;
            text-align: center;
            margin: 0 18px 14px;
            line-height: 1.4;
          }
          .qr-box {
            width: calc(100% - 32px);
            margin: 0 16px 16px;
            border: 1.5px solid #0EA5E9;
            border-radius: 16px;
            overflow: hidden;
          }
          .qr-box-header {
            background: #0EA5E9;
            color: #fff;
            font-weight: 700;
            font-size: 13px;
            text-align: center;
            padding: 8px 0;
          }
          .qr-box-body { padding: 16px; text-align: center; }
          .qr-image { width: 150px; height: 150px; margin: 0 auto; display: block; }
          .qr-caption {
            font-size: 8.5px;
            color: #64748B;
            margin-top: 10px;
            line-height: 1.4;
          }
          .qr-footer {
            width: 100%;
            background: #0EA5E9;
            color: #fff;
            font-weight: 400;
            text-align: center;
            padding: 10px 0;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="pages">${pagesHtml}</div>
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
}