import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import logoBankLeft from "../assets/bank sumsel babel.png";
import logoBankRight from "../assets/bank sumsel syariah.png";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTH_NAMES_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatTanggalPanjangID(date) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function buildPeriodeLabel(filterMonth, filterYear) {
  if (!filterMonth || !filterYear) {
    return "Semua Periode";
  }

  const monthIndex = MONTH_NAMES_EN.indexOf(filterMonth);

  if (monthIndex === -1) {
    return "Semua Periode";
  }

  const monthLabel = MONTH_NAMES_ID[monthIndex];

  const lastDay = new Date(
    filterYear,
    monthIndex + 1,
    0
  ).getDate();

  return `1 ${monthLabel} ${filterYear} - ${lastDay} ${monthLabel} ${filterYear}`;
}

function drawReportHeader(
  doc,
  { subtitle, filterMonth, filterYear }
) {
  const pageWidth = doc.internal.pageSize.getWidth();

  const marginX = 40;

  // Ukuran default logo
  const logoWidth = 140;
  const logoHeight = 60;

  try {
    // Logo kiri
    doc.addImage(
      logoBankLeft,
      "PNG",
      marginX,
      30,
      logoWidth,
      logoHeight
    );

    // Logo kanan
    doc.addImage(
      logoBankRight,
      "PNG",
      pageWidth - marginX - logoWidth,
      30,
      logoWidth,
      logoHeight
    );
  } catch {
    // Kalau logo gagal dimuat, PDF tetap dibuat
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

  // Informasi tanggal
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
    `Periode Data : ${buildPeriodeLabel(
      filterMonth,
      filterYear
    )}`,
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

  doc.setDrawColor(226, 232, 240);

  doc.line(
    marginX,
    pageHeight - 32,
    pageWidth - marginX,
    pageHeight - 32
  );

  doc.text(
    "© PT Bank Pembangunan Daerah Sumatera Selatan dan Bangka Belitung",
    pageWidth / 2,
    pageHeight - 16,
    {
      align: "center",
    }
  );
}

export function exportFasilitasToPDF(
  rows,
  { filterMonth, filterYear } = {}
) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const marginX = 40;

  const startY = drawReportHeader(doc, {
    subtitle: "LAPORAN PENILAIAN FASILITAS",
    filterMonth,
    filterYear,
  });

  autoTable(doc, {
    startY,

    margin: {
      left: marginX,
      right: marginX,
    },

    head: [[
      "No",
      "Nama Fasilitas",
      "Kategori Penilaian",
      "Jumlah Penilaian",
      "Rating",
    ]],

    body: rows.map((r) => [
      r.no,
      r.name,
      "Fasilitas",
      r.totalPenilaian,
      Number(r.avgScore ?? 0).toFixed(1),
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
    },

    styles: {
      fontSize: 10,
      cellPadding: 8,
      lineColor: [226, 232, 240],
    },

    columnStyles: {
      0: {
        cellWidth: 40,
      },

      2: {
        cellWidth: 130,
      },

      3: {
        cellWidth: 130,
      },

      4: {
        cellWidth: 100,
      },
    },

    didDrawPage: (data) => {
      drawReportFooter(doc, data);
    },
  });

  doc.save(
    `laporan-penilaian-fasilitas-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`
  );
}