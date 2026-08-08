import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import logoBankLeft from "../assets/bank sumsel babel.png";
import logoBankRight from "../assets/bank sumsel syariah.png";

const PERIOD_LABELS = {
  "7d": "7 Hari Terakhir",
  "30D": "30 Hari Terakhir",
  "60D": "60 Hari Terakhir",
  "90D": "90 Hari Terakhir",
};

function formatTanggalPanjangID(date) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buildPeriodeLabel(filterPeriod) {
  if (!filterPeriod) {
    return "Semua Periode";
  }

  return PERIOD_LABELS[filterPeriod] ?? "Semua Periode";
}

function drawReportHeader(doc, { subtitle, filterPeriod }) {
  const pageWidth = doc.internal.pageSize.getWidth();

  const marginX = 40;

  // Ukuran default logo
  const logoWidth = 140;
  const logoHeight = 60;

  try {
    // Logo Bank Sumsel Babel
    doc.addImage(
      logoBankLeft,
      "PNG",
      marginX,
      30,
      logoWidth,
      logoHeight
    );

    // Logo Bank Sumsel Babel Syariah
    doc.addImage(
      logoBankRight,
      "PNG",
      pageWidth - marginX - logoWidth,
      30,
      logoWidth,
      logoHeight
    );
  } catch {
    // Jika logo gagal dimuat, PDF tetap dibuat
  }

  // Judul utama
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);

  doc.text(
    "BANK SUMSEL BABEL",
    pageWidth / 2,
    45,
    {
      align: "center",
    }
  );

  // Subjudul
  doc.setFontSize(16);

  doc.text(
    subtitle,
    pageWidth / 2,
    68,
    {
      align: "center",
    }
  );

  // Informasi tanggal cetak
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);

  const now = new Date();

  doc.text(
    `Dicetak Pada : ${formatTanggalPanjangID(now)} - ${now.toLocaleTimeString(
      "id-ID",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    )} WIB`,
    pageWidth / 2,
    88,
    {
      align: "center",
    }
  );

  // Periode
  doc.text(
    `Periode Data : ${buildPeriodeLabel(filterPeriod)}`,
    pageWidth / 2,
    104,
    {
      align: "center",
    }
  );

  // Garis pemisah
  doc.setDrawColor(203, 213, 225);

  doc.line(
    marginX,
    118,
    pageWidth - marginX,
    118
  );

  return 132;
}

function drawReportFooter(doc, data) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const marginX = 40;

  const pageCount = doc.internal.getNumberOfPages();

  // Nomor halaman
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);

  doc.text(
    `Halaman ${data.pageNumber} dari ${pageCount}`,
    pageWidth - marginX,
    pageHeight - 20,
    {
      align: "right",
    }
  );

  // Garis footer
  doc.setDrawColor(226, 232, 240);

  doc.line(
    marginX,
    pageHeight - 32,
    pageWidth - marginX,
    pageHeight - 32
  );

  // Copyright
  doc.text(
    "© PT Bank Pembangunan Daerah Sumatera Selatan dan Bangka Belitung",
    pageWidth / 2,
    pageHeight - 16,
    {
      align: "center",
    }
  );
}

export function exportKritikSaranToPDF(
  rows,
  { filterPeriod } = {}
) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const marginX = 40;

  const startY = drawReportHeader(doc, {
    subtitle: "LAPORAN KRITIK & SARAN",
    filterPeriod,
  });

  autoTable(doc, {
    startY,

    margin: {
      left: marginX,
      right: marginX,
    },

    head: [[
      "No",
      "Tanggal",
      "Penilai",
      "Kritik & Saran",
    ]],

    body: rows.map((r) => [
      r.no,
      r.date,
      r.reviewer,
      r.comment ?? "-",
    ]),

    theme: "grid",

    headStyles: {
      fillColor: [219, 234, 254],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      halign: "left",
    },

    bodyStyles: {
      textColor: [30, 41, 59],
      valign: "top",
    },

    styles: {
      fontSize: 10,
      cellPadding: 8,
      lineColor: [226, 232, 240],
      overflow: "linebreak",
    },

    columnStyles: {
      // No
      0: {
        cellWidth: 40,
      },

      // Tanggal
      1: {
        cellWidth: 100,
      },

      // Penilai
      2: {
        cellWidth: 160,
      },

      // Kritik & Saran
      3: {
        cellWidth: "auto",
      },
    },

    didDrawPage: (data) => {
      drawReportFooter(doc, data);
    },
  });

  doc.save(
    `laporan-kritik-saran-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`
  );
}