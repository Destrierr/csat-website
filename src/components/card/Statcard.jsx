const colorMap = {
  blue:  { bg: "bg-sky-50",   text: "text-[#00AEEF]"  },
  green: { bg: "bg-green-50", text: "text-green-600"   },
  amber: { bg: "bg-amber-50", text: "text-amber-500"   },
  red:   { bg: "bg-red-50",   text: "text-red-400"     },
};

function StatCard({ label, value, icon, color = "blue", trend, onDetail }) {
  const { bg, text } = colorMap[color] || colorMap.blue;

  return (
    <div className="flex flex-col rounded-2xl bg-white border border-gray-100 px-6 pt-6 hover:shadow-md transition-shadow duration-200 overflow-hidden">

      {/* Top: value + icon */}
      <div className="flex items-start justify-between mb-2">
        <h2 className="font-bold text-gray-900 leading-none tabular-nums tracking-tight">
          {value}
        </h2>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${bg} ${text}`}>
          {icon}
        </div>
      </div>

      {/* Label */}
      <s2 className="text-sm text-gray-400 mb-4 truncate">{label}</s2>

      {/* Divider + Lihat Detail */}
      {/* <div className="border-t border-gray-100">
        <button
          onClick={onDetail}
          className="flex items-center gap-1.5 py-3 text-xs font-medium text-[#00AEEF] hover:text-[#0083BF] transition-colors"
        >
          Lihat Detail
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div> */}
    </div>
  );
}

export default StatCard;