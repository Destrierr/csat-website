import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const DEFAULT_COLORS = ["#14B8A6", "#A3E635", "#FACC15", "#F97316", "#FB7185"];

function DistribusiRatingChart({ data = [], total }) {
  const chartData = data.map((d, i) => ({ ...d, color: d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }));

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
      {/* Donut + angka total di tengah */}
      <div className="relative h-64 w-64 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={1}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={entry.label ?? index} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h1 font-bold text-(--text-high-emphasis)">{total ?? "—"}</span>
        </div>
      </div>
      <div className="flex min-w-0 w-full flex-col gap-4">
        {chartData.map((item) => (
          <div key={item.label} className="flex min-w-0 items-center gap-3">
            <span
              className="h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="b3 w-36 shrink-0 truncate font-medium text-(--text-high-emphasis)">
              {item.label}
            </span>
            <span className="b3 w-12 shrink-0 font-semibold text-(--text-high-emphasis)">
              {item.percentage}%
            </span>
            <span className="b4 min-w-0 truncate text-(--text-low-emphasis)">
              ({item.value} Orang)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DistribusiRatingChart;