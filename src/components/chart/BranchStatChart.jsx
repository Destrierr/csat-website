import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { BuildingOfficeIcon } from "@heroicons/react/24/outline";
import Dropdown from "../../components/dropdown/Dropdown";

const branches = [
  { key: "palembang",      label: "Cabang Palembang"      },
  { key: "jakarta_pusat",  label: "Cabang Jakarta Pusat"  },
  { key: "surabaya_timur", label: "Cabang Surabaya Timur" },
];

// Dropdown component butuh options berbentuk { label, value }
const branchOptions = branches.map((b) => ({ label: b.label, value: b.key }));

const branchData = {
  palembang: [
    { kategori: "Customer Service", score: 4.1 },
    { kategori: "Teller",           score: 3.8 },
    { kategori: "Satpam",         score: 4.3 },
    { kategori: "Fasilitas",        score: 3.5 },
  ],
  jakarta_pusat: [
    { kategori: "Customer Service", score: 4.5 },
    { kategori: "Teller",           score: 4.2 },
    { kategori: "Satpam",         score: 4.0 },
    { kategori: "Fasilitas",        score: 4.3 },
  ],
  surabaya_timur: [
    { kategori: "Customer Service", score: 4.7 },
    { kategori: "Teller",           score: 4.5 },
    { kategori: "Satpam",         score: 4.6 },
    { kategori: "Fasilitas",        score: 4.2 },
  ],
};

const getBarColor = (score) => {
  if (score >= 4.5) return "var(--color-success-500)";
  if (score >= 4.0) return "var(--color-primary-500)";
  if (score >= 3.5) return "var(--color-warning-500)";
  return "var(--color-error-500)";
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const score = payload[0].value;
  return (
    <div className="rounded-xl border border-(--border) bg-(--bg) px-4 py-3 shadow-lg">
      <p className="b4 mb-1 text-(--text-low-emphasis)">{label}</p>
      <p className="text-lg font-bold" style={{ color: getBarColor(score) }}>★ {score}</p>
    </div>
  );
};

function BranchStatChart({ filterCabang }) {
  const [activeBranch, setActiveBranch] = useState("palembang");
  const currentBranch = filterCabang ?? activeBranch;
  const data = branchData[currentBranch] ?? branchData["palembang"];
  const avg = (data.reduce((s, d) => s + d.score, 0) / data.length).toFixed(2);

  const statusTone =
    avg >= 4.5 ? { bg: "var(--color-success-100)", text: "var(--text-success)", label: "Sangat Baik" } :
    avg >= 4.0 ? { bg: "var(--color-primary-50)",  text: "var(--text-active)",  label: "Baik" } :
    avg >= 3.5 ? { bg: "var(--color-warning-100)", text: "var(--text-warning)", label: "Cukup" } :
                 { bg: "var(--color-error-100)",   text: "var(--text-error)",   label: "Perlu Perhatian" };

  return (
    <div className="flex h-full flex-col rounded-xl border border-(--border) bg-(--bg) p-6">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--color-primary-50)">
            <BuildingOfficeIcon className="h-5 w-5 text-(--text-active)" />
          </div>
          <div>
            <h4 className="font-bold text-(--text-high-emphasis)">Statistik Performa Cabang Hari ini</h4>
            <p className="b4 text-(--text-low-emphasis)">Score CSAT per kategori penilaian</p>
          </div>
        </div>

        {/* Branch selector dengan search, pakai Dropdown reusable */}
        {/* <Dropdown
          options={branchOptions}
          value={activeBranch}
          onChange={(option) => {
            // Cabang aktif tidak boleh kosong, jadi abaikan clear (option === null)
            if (option) setActiveBranch(option.value);
          }}
          placeholder="Pilih cabang"
          width="200px"
        /> */}
      </div>

      {/* Score summary */}
      {/* <div className="mb-5 flex items-center gap-3">
        <div>
          <p className="text-3xl font-bold leading-none tabular-nums text-(--text-high-emphasis)">{avg}</p>
          <p className="b4 mt-1 text-(--text-low-emphasis)">Rata-rata cabang ini</p>
        </div>
        <div
          className="rounded-lg px-2.5 py-1.5 text-xs font-bold"
          style={{ backgroundColor: statusTone.bg, color: statusTone.text }}
        >
          {statusTone.label}
        </div>
      </div> */}

      {/* Chart */}
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={180}>
          <BarChart data={data} barSize={36} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="kategori"
              tick={{ fontSize: 11, fill: "var(--color-neutral-400)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fontSize: 11, fill: "var(--color-neutral-400)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0, 174, 239, 0.06)", radius: 8 }} />
            <Bar dataKey="score" radius={[8, 8, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={getBarColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {[
          { color: "var(--color-success-500)", label: "Sangat Baik (≥4.5)" },
          { color: "var(--color-primary-500)", label: "Baik (≥4.0)" },
          { color: "var(--color-warning-500)", label: "Cukup (≥3.5)" },
          { color: "var(--color-error-500)", label: "Perlu Perhatian" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-[10px] text-(--text-low-emphasis)">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BranchStatChart;