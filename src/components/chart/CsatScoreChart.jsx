import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import { ChartBarIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import {
  getStatsDailyService,
  getStatsMonthlyService,
  getStatsYearlyService,
} from "../../services/superadmin/dashboard/dashboardSuperadmin";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatFullDate(date) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ---------- Mapper: response API -> shape chart { time, sublabel, fullDate, avg, total, isCurrent } ----------
// Bentuk response terkonfirmasi: { data: { dataStats: [...] } }, dan `dataStats` bisa `null`
// kalau tidak ada data sama sekali pada rentang yang diminta. Yearly sekarang menerima
// startyear/endyear langsung (satu request untuk seluruh rentang), sama seperti daily/monthly.

function mapDailyResponse(rows, today) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return [...rows]
    .sort((a, b) => new Date(a.summary_date) - new Date(b.summary_date))
    .map((row) => {
      const date = new Date(row.summary_date);
      return {
        time: String(row.day ?? date.getDate()),
        sublabel: MONTH_SHORT[date.getMonth()],
        fullDate: formatFullDate(date),
        avg: Number(row.avg_score ?? 0),
        total: Number(row.total_penilaian ?? 0),
        isCurrent: toISO(date) === toISO(today),
      };
    });
}

function mapMonthlyResponse(rows, today) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return [...rows]
    .sort((a, b) => (a.year - b.year) || (a.month - b.month))
    .map((row) => {
      const monthIndex = Number(row.month) - 1;
      return {
        time: MONTH_SHORT[monthIndex],
        sublabel: String(row.year),
        fullDate: `${MONTH_NAMES[monthIndex]} ${row.year}`,
        avg: Number(row.avg_score ?? 0),
        total: Number(row.total_penilaian ?? 0),
        isCurrent: row.year === today.getFullYear() && monthIndex === today.getMonth(),
      };
    });
}

function mapYearlyResponse(rows, today) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return [...rows]
    .sort((a, b) => a.year - b.year)
    .map((row) => ({
      time: String(row.year),
      sublabel: null,
      fullDate: String(row.year),
      avg: Number(row.avg_score ?? 0),
      total: Number(row.total_penilaian ?? 0),
      isCurrent: Number(row.year) === today.getFullYear(),
    }));
}

// ---------- Reusable select dengan chevron custom ----------

function Select({ className = "", children, ...props }) {
  return (
    <div className="relative inline-block">
      <select
        {...props}
        className={`appearance-none rounded-lg border border-gray-200 bg-white pl-2.5 pr-7 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 ${className}`}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
    </div>
  );
}

// ---------- Custom chart bits ----------

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { avg, total, isCurrent, fullDate } = payload[0].payload;
  return (
    <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-lg min-w-40">
      <p className="text-xs font-medium text-gray-400 mb-2">{fullDate}</p>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl font-bold text-blue-500">
          ★ {avg}
        </span>
      </div>
      <p className="text-xs text-gray-400">{total} responden</p>
      <p className="text-xs font-medium mt-1 text-blue-500">
        {isCurrent ? "Data Berjalan" : "Rekap Final"}
      </p>
    </div>
  );
};

const CustomXAxisTick = ({ x, y, payload, data }) => {
  const item = data.find((d) => d.time === payload.value);
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={14} textAnchor="middle" fill="#9CA3AF" fontSize={11}>
        {payload.value}
      </text>
      {item?.sublabel && (
        <text x={0} y={0} dy={28} textAnchor="middle" fill="#C4C4C4" fontSize={10}>
          {item.sublabel}
        </text>
      )}
    </g>
  );
};

const CustomLegend = () => (
  <div className="flex items-center justify-center gap-6 mt-4 flex-wrap">
    <div className="flex items-center gap-2">
      <span className="w-4 h-4 rounded-full bg-sky-500 shrink-0" />
      <span className="text-xs text-gray-500 font-medium">Rekap Final</span>
    </div>
  </div>
);

// ---------- Filter controls ----------

const PERIOD_TABS = [
  { key: "daily", label: "Harian" },
  { key: "monthly", label: "Bulanan" },
  { key: "yearly", label: "Tahunan" },
];

function PeriodTabs({ value, onChange }) {
  return (
    <div className="inline-flex rounded-lg bg-gray-50 p-1 gap-1">
      {PERIOD_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
            value === tab.key
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function DateRangeFilter({ startDate, endDate, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="date"
        value={toISO(startDate)}
        max={toISO(endDate)}
        onChange={(e) => onChange(new Date(e.target.value), endDate)}
        className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
      />
      <span className="text-xs text-gray-400">s.d.</span>
      <input
        type="date"
        value={toISO(endDate)}
        min={toISO(startDate)}
        onChange={(e) => onChange(startDate, new Date(e.target.value))}
        className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
      />
    </div>
  );
}

function MonthRangeFilter({ year, startMonth, endMonth, onYearChange, onMonthChange, yearOptions }) {
  return (
    <div className="flex items-center gap-2">
      <Select value={year} onChange={(e) => onYearChange(Number(e.target.value))}>
        {yearOptions.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </Select>

      <Select value={startMonth} onChange={(e) => onMonthChange(Number(e.target.value), endMonth)}>
        {MONTH_NAMES.map((m, i) => (
          <option key={m} value={i} disabled={i > endMonth}>{m}</option>
        ))}
      </Select>

      <span className="text-xs text-gray-400">s.d.</span>

      <Select value={endMonth} onChange={(e) => onMonthChange(startMonth, Number(e.target.value))}>
        {MONTH_NAMES.map((m, i) => (
          <option key={m} value={i} disabled={i < startMonth}>{m}</option>
        ))}
      </Select>
    </div>
  );
}

function YearRangeFilter({ startYear, endYear, onChange, yearOptions }) {
  return (
    <div className="flex items-center gap-2">
      <Select value={startYear} onChange={(e) => onChange(Number(e.target.value), endYear)}>
        {yearOptions.filter((y) => y <= endYear).map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </Select>
      <span className="text-xs text-gray-400">s.d.</span>
      <Select value={endYear} onChange={(e) => onChange(startYear, Number(e.target.value))}>
        {yearOptions.filter((y) => y >= startYear).map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </Select>
    </div>
  );
}

// ---------- Main component ----------

// `branchid` opsional: sengaja belum diwajibkan karena filter cabang di halaman
// dashboard belum ditambahkan. Kalau nanti sudah ada, cukup passing prop ini dari
// DashboardSuperadminPage, semua query di bawah otomatis ikut ke-filter.
function CsatScoreChart({ branchid } = {}) {
  const today = useMemo(() => new Date(), []);
  const currentYear = today.getFullYear();

  const [period, setPeriod] = useState("monthly");

  // Harian: date range
  const [dateRange, setDateRange] = useState(() => {
    const end = new Date(today);
    const start = new Date(today);
    start.setDate(start.getDate() - 13); // default 14 hari terakhir
    return { start, end };
  });

  // Bulanan: 1 tahun + multi-select bulan
  const [monthlyYear, setMonthlyYear] = useState(currentYear);
  const [monthRange, setMonthRange] = useState({ start: 0, end: 11 });

  // Tahunan: rentang tahun
  const [yearRangeFilter, setYearRangeFilter] = useState({
    start: currentYear - 4,
    end: currentYear,
  });

  const yearOptions = useMemo(() => {
    const list = [];
    for (let y = currentYear; y >= currentYear - 9; y--) list.push(y);
    return list.reverse();
  }, [currentYear]);

  // ── Query: Harian ──────────────────────────────────────────────────────
  const dailyQuery = useQuery({
    queryKey: ["statsDaily", toISO(dateRange.start), toISO(dateRange.end), branchid],
    queryFn: () =>
      getStatsDailyService({
        year: dateRange.start.getFullYear(),
        month: dateRange.start.getMonth() + 1,
        startdate: toISO(dateRange.start),
        enddate: toISO(dateRange.end),
        branchid,
      }),
    enabled: period === "daily",
  });

  // ── Query: Bulanan ─────────────────────────────────────────────────────
  const monthlyQuery = useQuery({
    queryKey: ["statsMonthly", monthlyYear, monthRange.start, monthRange.end, branchid],
    queryFn: () =>
      getStatsMonthlyService({
        year: monthlyYear,
        startmonth: monthRange.start + 1,
        endmonth: monthRange.end + 1,
        branchid,
      }),
    enabled: period === "monthly",
  });

  // ── Query: Tahunan ─────────────────────────────────────────────────────
  // getStatsYearlyService menerima startyear/endyear langsung, jadi cukup satu
  // request untuk seluruh rentang tahun (sama seperti pola daily/monthly).
  const yearlyQuery = useQuery({
    queryKey: ["statsYearly", yearRangeFilter.start, yearRangeFilter.end, branchid],
    queryFn: () =>
      getStatsYearlyService({
        startyear: yearRangeFilter.start,
        endyear: yearRangeFilter.end,
        branchid,
      }),
    enabled: period === "yearly",
  });

  const isLoading =
    (period === "daily" && dailyQuery.isLoading) ||
    (period === "monthly" && monthlyQuery.isLoading) ||
    (period === "yearly" && yearlyQuery.isLoading);

  const isError =
    (period === "daily" && dailyQuery.isError) ||
    (period === "monthly" && monthlyQuery.isError) ||
    (period === "yearly" && yearlyQuery.isError);

  const data = useMemo(() => {
    if (period === "daily") {
      return mapDailyResponse(dailyQuery.data?.data?.dataStats, today);
    }
    if (period === "yearly") {
      return mapYearlyResponse(yearlyQuery.data?.data?.dataStats, today);
    }
    return mapMonthlyResponse(monthlyQuery.data?.data?.dataStats, today);
  }, [period, dailyQuery.data, monthlyQuery.data, yearlyQuery.data, today]);

  const subtitleByPeriod = {
    daily: `${formatFullDate(dateRange.start)} – ${formatFullDate(dateRange.end)}`,
    monthly: `${MONTH_NAMES[monthRange.start]} – ${MONTH_NAMES[monthRange.end]} ${monthlyYear}`,
    yearly: `${yearRangeFilter.start} – ${yearRangeFilter.end}`,
  };

  return (
    <div className="rounded-xl bg-white border border-gray-100 p-6 flex flex-col">
      {/* Header */}
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                <ChartBarIcon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900">Statistik Performa Penilaian</h4>
                <p className="text-xs text-gray-400 mt-0.5">{subtitleByPeriod[period]}</p>
              </div>
            </div>

            <PeriodTabs value={period} onChange={setPeriod} />
          </div>

          {/* Filter detail, sejajar di kanan, di bawah baris tab */}
          <div className="flex justify-end">
            {period === "daily" && (
              <DateRangeFilter
                startDate={dateRange.start}
                endDate={dateRange.end}
                onChange={(start, end) => setDateRange({ start, end })}
              />
            )}

            {period === "monthly" && (
              <MonthRangeFilter
                year={monthlyYear}
                startMonth={monthRange.start}
                endMonth={monthRange.end}
                onYearChange={setMonthlyYear}
                onMonthChange={(start, end) => setMonthRange({ start, end })}
                yearOptions={yearOptions}
              />
            )}

            {period === "yearly" && (
              <YearRangeFilter
                startYear={yearRangeFilter.start}
                endYear={yearRangeFilter.end}
                onChange={(start, end) => setYearRangeFilter({ start, end })}
                yearOptions={yearOptions}
              />
            )}
          </div>
        </div>

      {/* Chart */}
      <div style={{ height: 360 }}>
        {(() => {
          const viewState = isLoading
            ? "loading"
            : isError
            ? "error"
            : data.length === 0
            ? "empty"
            : "chart";

          if (viewState === "loading") {
            return (
              <div className="h-full flex items-center justify-center">
                <p className="text-sm text-gray-400">Memuat data...</p>
              </div>
            );
          }
          if (viewState === "error") {
            return (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                <img src={failedLoadIllustration} alt="" className="w-32 h-32 object-contain" />
                <div>
                  <p className="text-sm font-medium text-(--text-danger)">Gagal memuat data statistik</p>
                  <p className="text-xs text-gray-400">Coba muat ulang halaman</p>
                </div>
              </div>
            );
          }
          if (viewState === "empty") {
            return (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
                <img src={noDataIllustration} alt="" className="w-32 h-32 object-contain" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Tidak ada data pada rentang ini</p>
                  <p className="text-xs text-gray-400">Coba pilih rentang waktu lain</p>
                </div>
              </div>
            );
          }
          return (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 24, left: 0, bottom: 24 }}
                barCategoryGap="30%"
              >
                <CartesianGrid strokeDasharray="4 4" stroke="#A1A1A1" vertical={false} />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={<CustomXAxisTick data={data} />}
                  height={45}
                  interval={data.length > 14 ? Math.floor(data.length / 12) : 0}
                />
                <YAxis
                  domain={[0, 5]}
                  ticks={[0, 1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: "#9CA3AF" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
                <Bar dataKey="avg" radius={[20, 20, 20, 20]} maxBarSize={48} fill="#00A6F4" />
              </BarChart>
            </ResponsiveContainer>
          );
        })()}
      </div>

      <CustomLegend />

      <p className="mt-3 text-[11px] text-gray-400 leading-relaxed border-t border-gray-100 pt-3">
        Bar berwarna biru menunjukkan rata-rata penilaian pada periode tersebut. Tanggal tanpa data penilaian tidak ditampilkan.
      </p>
    </div>
  );
}

export default CsatScoreChart;