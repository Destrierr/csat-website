import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
// TODO: sesuaikan path logo dengan lokasi aset asli di project ini —
// logo kiri (biru, "Bank Sumsel Babel") dan logo kanan (hijau, "...Syariah")
import logoBankLeft from "../assets/bank sumsel babel.png";
import logoBankRight from "../assets/bank sumsel syariah.png";

const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTH_NAMES_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Format tanggal panjang ala Indonesia, mis. "6 Agustus 2026"
function formatTanggalPanjangID(date) {
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

// Bangun label rentang periode dari filterMonth ("July") + filterYear (2026) ->
// "1 Juli 2026 - 31 Juli 2026". Kalau filter belum dipilih (bulan/tahun null),
// tampilkan "Semua Periode" karena tidak ada rentang tunggal yang bisa dihitung.
function buildPeriodeLabel(filterMonth, filterYear) {
  if (!filterMonth || !filterYear) return "Semua Periode";
  const monthIndex = MONTH_NAMES_EN.indexOf(filterMonth);
  if (monthIndex === -1) return "Semua Periode";
  const monthLabel = MONTH_NAMES_ID[monthIndex];
  const lastDay = new Date(filterYear, monthIndex + 1, 0).getDate();
  return `1 ${monthLabel} ${filterYear} - ${lastDay} ${monthLabel} ${filterYear}`;
}

/**
 * Bangun header laporan resmi (logo kiri-kanan, judul bank, subjudul, info
 * tanggal cetak & periode, garis pemisah). Dipakai bareng oleh semua export
 * laporan PDF supaya formatnya konsisten satu sama lain.
 * Return: posisi Y setelah header, buat startY tabel autoTable.
 */
function drawReportHeader(doc, { subtitle, filterMonth, filterYear }) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  const logoWidth = 140;
  const logoHeight = 60;

  try {
    doc.addImage(logoBankLeft, "PNG", marginX, 30, logoWidth, logoHeight);
    doc.addImage(logoBankRight, "PNG", pageWidth - marginX - 150, 30, logoWidth, logoHeight);
  } catch {
    // Kalau gambar logo gagal dimuat (mis. path belum disesuaikan), lanjutkan tanpa logo
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text("BANK SUMSEL BABEL", pageWidth / 2, 45, { align: "center" });

  doc.setFontSize(16);
  doc.text(subtitle, pageWidth / 2, 68, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  const now = new Date();
  doc.text(
    `Dicetak Pada : ${formatTanggalPanjangID(now)} - ${now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`,
    pageWidth / 2,
    88,
    { align: "center" }
  );
  doc.text(`Periode Data : ${buildPeriodeLabel(filterMonth, filterYear)}`, pageWidth / 2, 104, { align: "center" });

  doc.setDrawColor(203, 213, 225);
  doc.line(marginX, 118, pageWidth - marginX, 118);

  return 132; // startY tabel
}

/**
 * Bangun footer laporan (nomor halaman kanan bawah + copyright rata tengah).
 * Dipanggil via didDrawPage di config autoTable, jadi otomatis ter-render di
 * setiap halaman kalau tabelnya lebih dari satu halaman.
 */
function drawReportFooter(doc, data) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 40;
  const pageCount = doc.internal.getNumberOfPages();

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Halaman ${data.pageNumber} dari ${pageCount}`, pageWidth - marginX, pageHeight - 20, { align: "right" });

  doc.setDrawColor(226, 232, 240);
  doc.line(marginX, pageHeight - 32, pageWidth - marginX, pageHeight - 32);
  doc.text(
    "© PT Bank Pembangunan Daerah Sumatera Selatan dan Bangka Belitung",
    pageWidth / 2,
    pageHeight - 16,
    { align: "center" }
  );
}

/**
 * Export laporan penilaian pegawai ke PDF.
 * rows: array hasil map dari tabel PegawaiTab (no, name, category, position, totalPenilaian, avgScore)
 * filterMonth/filterYear: filter periode yang sedang aktif di tabel (boleh null)
 */
export function exportPenilaianToPDF(rows, { filterMonth, filterYear } = {}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const marginX = 40;

  const startY = drawReportHeader(doc, {
    subtitle: "LAPORAN PENILAIAN PEGAWAI",
    filterMonth,
    filterYear,
  });

  autoTable(doc, {
    startY,
    margin: { left: marginX, right: marginX },
    head: [["No", "Nama Pegawai", "Kategori Penilaian", "Posisi", "Jumlah Penilaian", "Rating"]],
    body: rows.map((r) => [
      r.no,
      r.name,
      r.category,
      r.position,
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
      0: { cellWidth: 40 },
    },
    didDrawPage: (data) => drawReportFooter(doc, data),
  });

  doc.save(`laporan-penilaian-pegawai-${new Date().toISOString().slice(0, 10)}.pdf`);
}