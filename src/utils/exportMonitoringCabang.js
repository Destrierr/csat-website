import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import logoBankLeft from "../assets/bank sumsel babel.png";
import logoBankRight from "../assets/bank sumsel syariah.png";

const STATUS_LABEL = {
  ACTIVE: "Aktif",
  INACTIVE: "Nonaktif",
};

const PERIOD_LABEL = {
  "7 days": "7 Hari Terakhir",
  "30 days": "30 Hari Terakhir",
  "60 days": "60 Hari Terakhir",
  "90 days": "90 Hari Terakhir",
};

function formatTanggal(val) {
  if (!val) return "-";

  return new Date(val).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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

  return PERIOD_LABEL[filterPeriod] ?? "Semua Periode";
}

/**
 * Header laporan resmi.
 * Format disamakan dengan export:
 * - Pegawai
 * - Fasilitas
 * - Kritik & Saran
 */
function drawReportHeader(doc, {
  subtitle,
  filterPeriod,
  filterStatus,
  search,
}) {
  const pageWidth = doc.internal.pageSize.getWidth();

  const marginX = 40;

  // =========================================================
  // LOGO
  // =========================================================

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
    // Jika logo gagal dimuat, PDF tetap dibuat
  }

  // =========================================================
  // NAMA BANK
  // =========================================================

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

  // =========================================================
  // JUDUL LAPORAN
  // =========================================================

  doc.setFontSize(16);

  doc.text(
    subtitle,
    pageWidth / 2,
    68,
    {
      align: "center",
    }
  );

  // =========================================================
  // TANGGAL CETAK
  // =========================================================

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

  // =========================================================
  // PERIODE
  // =========================================================

  doc.text(
    `Periode Data : ${buildPeriodeLabel(filterPeriod)}`,
    pageWidth / 2,
    104,
    {
      align: "center",
    }
  );

  // =========================================================
  // FILTER TAMBAHAN
  // =========================================================
  //
  // Monitoring Cabang memiliki filter Status dan Search.
  // Supaya header tetap sama dengan laporan lain, informasi ini
  // ditampilkan setelah periode.
  //

  let filterY = 118;

  const filterParts = [];

  if (filterStatus) {
    filterParts.push(
      `Status : ${STATUS_LABEL[filterStatus] ?? filterStatus}`
    );
  }

  if (search) {
    filterParts.push(`Pencarian : "${search}"`);
  }

  if (filterParts.length > 0) {
    doc.text(
      filterParts.join("   |   "),
      pageWidth / 2,
      filterY,
      {
        align: "center",
      }
    );

    filterY += 14;
  }

  // =========================================================
  // GARIS PEMISAH
  // =========================================================

  doc.setDrawColor(203, 213, 225);

  doc.line(
    marginX,
    filterY,
    pageWidth - marginX,
    filterY
  );

  return filterY + 14;
}

/**
 * Footer laporan.
 */
function drawReportFooter(doc, data) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const marginX = 40;

  const pageCount = doc.internal.getNumberOfPages();

  // Nomor halaman
  doc.setFont("helvetica", "normal");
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

// Warna label kualitas
function labelColor(label) {
  switch (label) {
    case "Sangat Baik":
      return [22, 163, 74];

    case "Baik":
      return [14, 165, 233];

    case "Cukup":
      return [217, 119, 6];

    default:
      return [220, 38, 38];
  }
}

/**
 * Generate & download laporan Monitoring Cabang.
 */
export async function exportMonitoringCabangPdf({
  branches = [],
  stats = {},
  filterStatus,
  filterPeriod,
  search,
}) {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  const marginX = 40;

  // =========================================================
  // HEADER
  // =========================================================

  const startY = drawReportHeader(doc, {
    subtitle: "LAPORAN MONITORING CABANG",
    filterPeriod,
    filterStatus,
    search,
  });

  // =========================================================
  // DATA TABLE
  // =========================================================

  const columnWidths = [
    35,  // No
    150, // Nama Cabang
    65,  // Status
    80,  // Rating Pegawai
    85,  // Rating Fasilitas
    70,  // Rata-rata
    85,  // Total Penilaian
    100, // Terakhir Penilaian
    70,  // Label
  ];

  const tableWidth = columnWidths.reduce(
    (sum, width) => sum + width,
    0
  );

  const tableMarginX = Math.max(
    marginX,
    (pageWidth - tableWidth) / 2
  );

  const tableRows = branches.map((row, index) => [
    index + 1,
    row.branch_name ?? "-",
    STATUS_LABEL[row.branch_status] ??
      row.branch_status ??
      "-",
    Number(row.avg_pegawai ?? 0).toFixed(2),
    Number(row.avg_premises ?? 0).toFixed(2),
    Number(row.avg_score ?? 0).toFixed(2),
    row.total_penilaian ?? 0,
    formatTanggal(row.last_penilaian),
    row.label ?? "-",
  ]);

  // =========================================================
  // RATA-RATA KESELURUHAN
  // =========================================================

  const footRow = [
    "",
    "Rata-rata Keseluruhan",
    "",
    Number(stats.rating_pegawai ?? 0).toFixed(2),
    Number(stats.rating_fasilitas ?? 0).toFixed(2),
    Number(stats.rata_rata_penilaian ?? 0).toFixed(2),
    stats.total_penilaian ?? 0,
    "",
    "",
  ];

  autoTable(doc, {
    startY,

    margin: {
      left: tableMarginX,
      right: tableMarginX,
    },

    head: [[
      "No",
      "Nama Cabang",
      "Status",
      "Rating Pegawai",
      "Rating Fasilitas",
      "Rata-rata",
      "Total Penilaian",
      "Terakhir Penilaian",
      "Label",
    ]],

    body: tableRows,

    foot: [footRow],

    theme: "grid",

    // =======================================================
    // STYLE
    // =======================================================

    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 6,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
      valign: "middle",
    },

    headStyles: {
      fillColor: [219, 234, 254],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      halign: "left",
      valign: "middle",
    },

    bodyStyles: {
      textColor: [30, 41, 59],
    },

    footStyles: {
      fillColor: [239, 246, 255],
      textColor: [15, 23, 42],
      fontStyle: "bold",
      halign: "center",
      lineColor: [226, 232, 240],
    },

    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },

    // =======================================================
    // COLUMN WIDTH
    // =======================================================

    columnStyles: {
      0: {
        cellWidth: columnWidths[0],
        halign: "center",
      },

      1: {
        cellWidth: columnWidths[1],
        halign: "left",
      },

      2: {
        cellWidth: columnWidths[2],
        halign: "center",
      },

      3: {
        cellWidth: columnWidths[3],
        halign: "center",
      },

      4: {
        cellWidth: columnWidths[4],
        halign: "center",
      },

      5: {
        cellWidth: columnWidths[5],
        halign: "center",
      },

      6: {
        cellWidth: columnWidths[6],
        halign: "center",
      },

      7: {
        cellWidth: columnWidths[7],
        halign: "center",
      },

      8: {
        cellWidth: columnWidths[8],
        halign: "center",
      },
    },

    // =======================================================
    // WARNA LABEL
    // =======================================================

    didParseCell: (data) => {
      if (
        data.section === "body" &&
        data.column.index === 8
      ) {
        const [r, g, b] = labelColor(data.cell.raw);

        data.cell.styles.textColor = [r, g, b];
        data.cell.styles.fontStyle = "bold";
      }
    },

    // =======================================================
    // FOOTER SETIAP HALAMAN
    // =======================================================

    didDrawPage: (data) => {
      drawReportFooter(doc, data);
    },
  });

  // =========================================================
  // TOTAL DATA
  // =========================================================

  const finalY = doc.lastAutoTable.finalY + 12;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);

  doc.text(
    `Total ${branches.length} cabang ditampilkan dalam laporan ini.`,
    tableMarginX,
    finalY
  );

  // =========================================================
  // SAVE
  // =========================================================

  const filenameDate = new Date()
    .toISOString()
    .slice(0, 10);

  doc.save(
    `laporan-monitoring-cabang-${filenameDate}.pdf`
  );
}