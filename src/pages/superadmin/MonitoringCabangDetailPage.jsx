import { useState, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  StarIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  BanknotesIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import Topbar from "../../components/topbar/Topbar";
import Table from "../../components/table/Table";
import Badge from "../../components/badge/Badge";
import Pagination from "../../components/pagination/Pagination";
import { getMonitoringDetailService } from "../../services/superadmin/dashboard/dashboardSuperadmin";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";
import notFoundIllustration from "../../assets/not-found.png";

// Tone badge berdasarkan label yang dikirim backend (Sangat Baik/Baik/Cukup/Kurang)
const ratingTone = (label) => {
  switch (label) {
    case "Sangat Baik":
      return "success";
    case "Baik":
      return "default";
    case "Cukup":
      return "warning";
    default:
      return "error";
  }
};

// Tone badge berdasarkan nilai avg_score itu sendiri (skala 1-5), dipakai untuk
// tabel pegawai & fasilitas karena row-nya tidak punya field label.
const scoreTone = (score) => {
  const num = Number(score) || 0;
  if (num >= 4.5) return "success";
  if (num >= 3.5) return "default";
  if (num >= 2.5) return "warning";
  return "error";
};

// Kategori penilaian pegawai -> icon & warna pill "Detail" (kolom tabel pegawai)
const CATEGORY_META = {
  "Customer Service": { label: "Customer Service", icon: PhoneIcon, color: "text-blue-600", bg: "bg-blue-50" },
  "Teller": { label: "Teller", icon: BanknotesIcon, color: "text-green-600", bg: "bg-green-50" },
  "Satpam": { label: "Satpam", icon: ShieldCheckIcon, color: "text-orange-600", bg: "bg-orange-50" },
};

// Meta untuk kartu ringkasan (card.rating_cards) — dikunci berdasarkan label,
// karena backend mengirim daftar dinamis, bukan field tetap per kategori.
const RATING_CARD_META = {
  "Customer Service": { icon: PhoneIcon, tone: "text-blue-600 bg-blue-50" },
  Teller: { icon: BanknotesIcon, tone: "text-green-600 bg-green-50" },
  Satpam: { icon: ShieldCheckIcon, tone: "text-orange-600 bg-orange-50" },
  Fasilitas: { icon: BuildingOfficeIcon, tone: "text-purple-600 bg-purple-50" },
};
const DEFAULT_RATING_CARD_META = { icon: BuildingOfficeIcon, tone: "text-gray-600 bg-gray-50" };

const FEEDBACK_PAGE_LIMIT = 10;

function MonitoringCabangDetailPage() {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const period = searchParams.get("period");
  const [feedbackPage, setFeedbackPage] = useState(1);

  const {
    data: branchDetailData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["monitoringDetail", branchId, period],
    queryFn: () => getMonitoringDetailService(branchId, period),
    enabled: !!branchId,
  });

  const detail = branchDetailData?.data ?? null;

  // Backend mengirim: { card, kritik_saran, ringkasan_fasilitas, ringkasan_pegawai }
  const card = detail?.card ?? {};
  const employees = detail?.ringkasan_pegawai ?? [];
  const facilities = detail?.ringkasan_fasilitas ?? [];
  const feedbacks = detail?.kritik_saran ?? [];

  // Kartu ringkasan sekarang dinamis (card.rating_cards), bukan field tetap
  const summaryCards = useMemo(() => {
    const ratingCards = card.rating_cards ?? [];
    return ratingCards.map((rc) => {
      const meta = RATING_CARD_META[rc.label] ?? DEFAULT_RATING_CARD_META;
      return {
        key: rc.label,
        label: rc.label,
        value: rc.avg_score ?? 0,
        icon: meta.icon,
        tone: meta.tone,
      };
    });
  }, [card]);

  const employeeColumns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "employeename",
      header: "Nama Pegawai",
      accessor: "employeename",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "nip",
      header: "NIP",
      accessor: "nip",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "category",
      header: "Kategori Penilaian",
      accessor: "category",
      render: () => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
          <UsersIcon className="h-3.5 w-3.5" />
          Pegawai
        </span>
      ),
    },
    {
      key: "positionname",
      header: "Posisi",
      accessor: "positionname",
      render: (val) => {
        const meta = CATEGORY_META[val] ?? {
          label: val,
          icon: UsersIcon,
          color: "text-(--text-medium-emphasis)",
          bg: "bg-gray-50",
        };
        const Icon = meta.icon;
        return (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-xs ${meta.color} ${meta.bg}`}
          >
            <Icon className="h-4 w-4" />
            {meta.label}
          </span>
        );
      },
    },
    {
      key: "total_penilaian",
      header: "Jumlah Penilaian",
      accessor: "total_penilaian",
      render: (val) => <span className="font-semibold text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "avg_score",
      header: "Rating",
      accessor: "avg_score",
      render: (val) => (
        <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />
      ),
    },
  ];

  const facilityColumns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "categoryname",
      header: "Nama Fasilitas",
      accessor: "categoryname",
      render: (val) => <span className="b3 text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "category",
      header: "Kategori Penilaian",
      accessor: "category",
      render: () => (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
          <BuildingOfficeIcon className="h-3.5 w-3.5" />
          Fasilitas
        </span>
      ),
    },
    {
      key: " categorystatus",
      header: "Status",
      accessor: "categorystatus",
      render: (val) => (
        <Badge label={val === "ACTIVE" ? "Aktif" : "Nonaktif"} tone={val === "ACTIVE" ? "success" : "error"} variant="outline" size="small" />
      ),
    },
    {
      key: "total_penilaian",
      header: "Jumlah Penilaian",
      accessor: "total_penilaian",
      render: (val) => <span className="font-semibold text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "avg_score",
      header: "Rating",
      accessor: "avg_score",
      render: (val) => (
        <Badge label={`★ ${val}`} tone={scoreTone(val)} variant="outline" size="small" />
      ),
    },
  ];

  const feedbackColumns = [
    {
      key: "no",
      header: "No",
      accessor: "no",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "createddate",
      header: "Tanggal",
      accessor: "createddate",
      render: (val) => <span className="whitespace-nowrap text-(--text-medium-emphasis)">{val}</span>,
    },
    {
      key: "penilai",
      header: "Penilai",
      accessor: "penilai",
      render: (val) => <span className="whitespace-nowrap font-semibold text-(--text-high-emphasis)">{val}</span>,
    },
    {
      key: "kritiksaran",
      header: "Kritik & Saran",
      accessor: "kritiksaran",
      render: (val) => <span className="text-(--text-medium-emphasis)">{val}</span>,
    },
  ];

  const employeesWithNumber = useMemo(
    () => employees.map((item, idx) => ({ ...item, no: idx + 1 })),
    [employees]
  );
  const facilitiesWithNumber = useMemo(
    () => facilities.map((item, idx) => ({ ...item, no: idx + 1 })),
    [facilities]
  );
  const feedbacksWithNumber = useMemo(
    () => feedbacks.map((item, idx) => ({ ...item, no: idx + 1 })),
    [feedbacks]
  );

  // Pagination untuk tabel kritik & saran (dilakukan di client, backend mengirim seluruh list sekaligus)
  const feedbackTotalPages = Math.max(1, Math.ceil(feedbacksWithNumber.length / FEEDBACK_PAGE_LIMIT));
  const paginatedFeedbacks = useMemo(
    () => feedbacksWithNumber.slice((feedbackPage - 1) * FEEDBACK_PAGE_LIMIT, feedbackPage * FEEDBACK_PAGE_LIMIT),
    [feedbacksWithNumber, feedbackPage]
  );

  const employeeViewState = isError
  ? "error"
  : !isLoading && employees.length === 0
    ? "no-data"
    : "table";

  const facilityViewState = isError
    ? "error"
    : !isLoading && facilities.length === 0
      ? "no-data"
      : "table";

  const feedbackViewState = isError
    ? "error"
    : !isLoading && feedbacks.length === 0
      ? "no-data"
      : "table";

  return (
    <div className="flex flex-col h-full">
      <Topbar breadcrumbs={["Monitoring Cabang"]} />

      <div className="mt-6 flex-1 overflow-y-auto bg-(--bg-page) px-8 pb-8">
        {isError && (
          <p className="b4 text-(--text-danger) px-6 py-6 text-center">
            Gagal memuat detail cabang: {error?.message || "Coba muat ulang halaman."}
          </p>
        )}

        {!isError && (
          <>
            {/* Header + ringkasan skor */}
            <div className="mb-6 rounded-2xl border border-(--border) bg-(--bg) p-6">
              <div className="mb-5 flex items-center gap-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-(--color-primary-400) text-(--color-primary-500) hover:bg-(--color-primary-50) transition-colors"
                  aria-label="Kembali"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                </button>
                <div>
                  <h4 className="font-semibold text-(--text-medium-emphasis)">
                    Ringkasan Penilaian Layanan Cabang
                  </h4>
                  <h2 className="text-2xl font-bold text-(--text-high-emphasis)">
                    {isLoading ? "Memuat..." : card.branch_name ?? "-"}
                  </h2>
                </div>
                <div className="ml-auto flex h-12 w-12 items-center justify-center rounded-xl bg-(--color-primary-50) text-(--color-primary-500)">
                  <BuildingOfficeIcon className="h-6 w-6" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl border border-(--border) p-5 sm:grid-cols-2 xl:grid-cols-5">
                <div className="flex flex-col justify-center border-b border-(--border) pb-4 xl:border-b-0 xl:border-r xl:pb-0 xl:pr-4">
                  <div className="flex items-center gap-2">
                    <span className="text-4xl font-bold text-(--text-high-emphasis)">
                      {card.avg_score ?? 0}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
                      <StarIcon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-(--text-low-emphasis)">Rata rata penilaian</p>
                  <Badge
                    label={card.label ?? "-"}
                    tone={ratingTone(card.label)}
                    variant="outline"
                    size="small"
                    className="mt-2 mb-2 w-fit"
                  />
                  <p className="mt-3 border-t border-(--border) pt-2 text-sm text-(--text-low-emphasis)">
                    Total <span className="font-semibold text-(--color-primary-500)">{card.total_penilaian ?? 0}</span> Penilaian
                  </p>
                </div>

                {summaryCards.map((sc) => {
                  const Icon = sc.icon;
                  return (
                    <div key={sc.key} className="flex flex-col items-center justify-center rounded-xl border border-(--border) py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-(--text-high-emphasis)">{sc.value}</span>
                        <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-sm ${sc.tone}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-(--text-medium-emphasis)">{sc.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tabel Ringkasan Penilaian Pegawai */}
            <div className="mb-6 rounded-2xl border border-(--border) bg-(--bg)">
              <h4 className="px-6 py-4 font-bold text-(--text-high-emphasis)">
                Ringkasan Penilaian Pegawai
              </h4>
              <div className="p-4 pt-0">
                {employeeViewState === "error" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={failedLoadIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-danger)">
                        Gagal memuat data pegawai
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        {error?.message || "Coba muat ulang halaman."}
                      </p>
                    </div>
                  </div>
                )}

                {employeeViewState === "no-data" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={noDataIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-medium-emphasis)">
                        Belum ada data penilaian pegawai
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        Data penilaian pegawai belum tersedia
                      </p>
                    </div>
                  </div>
                )}

                {employeeViewState === "table" && (
                  <Table
                    columns={employeeColumns}
                    data={employeesWithNumber}
                    loading={isLoading}
                    rowKey="employee_id"
                    selectable={false}
                  />
                )}
              </div>
            </div>

            {/* Tabel Ringkasan Penilaian Fasilitas */}
            <div className="mb-6 rounded-2xl border border-(--border) bg-(--bg)">
              <h4 className="px-6 py-4 font-bold text-(--text-high-emphasis)">
                Ringkasan Penilaian Fasilitas
              </h4>
              <div className="p-4 pt-0">
                {facilityViewState === "error" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={failedLoadIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-danger)">
                        Gagal memuat data fasilitas
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        {error?.message || "Coba muat ulang halaman."}
                      </p>
                    </div>
                  </div>
                )}

                {facilityViewState === "no-data" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={noDataIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-medium-emphasis)">
                        Belum ada data penilaian fasilitas
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        Data penilaian fasilitas belum tersedia
                      </p>
                    </div>
                  </div>
                )}

                {facilityViewState === "table" && (
                  <Table
                    columns={facilityColumns}
                    data={facilitiesWithNumber}
                    loading={isLoading}
                    rowKey="facility_id"
                    selectable={false}
                  />
                )}
              </div>
            </div>

            {/* Tabel Ringkasan Kritik & Saran */}
            <div className="mb-6 rounded-2xl border border-(--border) bg-(--bg)">
              <h4 className="px-6 py-4 font-bold text-(--text-high-emphasis)">
                Ringkasan Kritik &amp; Saran
              </h4>
              <div className="p-4 pt-0">
                {feedbackViewState === "error" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={failedLoadIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-danger)">
                        Gagal memuat kritik & saran
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        {error?.message || "Coba muat ulang halaman."}
                      </p>
                    </div>
                  </div>
                )}

                {feedbackViewState === "no-data" && (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 px-2 py-10 text-center">
                    <img
                      src={noDataIllustration}
                      alt=""
                      className="h-32 w-32 object-contain"
                    />

                    <div>
                      <p className="b4 font-medium text-(--text-medium-emphasis)">
                        Belum ada kritik & saran
                      </p>

                      <p className="b4 text-(--text-low-emphasis)">
                        Kritik & saran dari nasabah belum tersedia
                      </p>
                    </div>
                  </div>
                )}

                {feedbackViewState === "table" && (
                  <Table
                    columns={feedbackColumns}
                    data={paginatedFeedbacks}
                    loading={isLoading}
                    rowKey="feedback_id"
                    selectable={false}
                  />
                )}
              </div>

              <div className="flex flex-col gap-3 px-6 py-3 border-t border-(--border) sm:flex-row sm:items-center sm:justify-between">
                <p className="b4 text-(--text-low-emphasis)">
                  Menampilkan{" "}
                  <span className="font-semibold text-(--text-medium-emphasis)">{paginatedFeedbacks.length}</span> dari{" "}
                  <span className="font-semibold text-(--text-medium-emphasis)">{feedbacksWithNumber.length}</span> kritik & saran
                </p>

                {feedbackTotalPages > 1 && (
                  <Pagination
                    currentPage={feedbackPage}
                    totalPages={feedbackTotalPages}
                    onPageChange={setFeedbackPage}
                    showFirstLast
                    className="w-auto! justify-end!"
                  />
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MonitoringCabangDetailPage;