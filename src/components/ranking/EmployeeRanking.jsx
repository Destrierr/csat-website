import { UserGroupIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import star1 from "../../assets/icons/star1.svg";
import star2 from "../../assets/icons/star2.svg";
import star3 from "../../assets/icons/star3.svg";

const starAssets = { 1: star1, 2: star2, 3: star3 };

function StarBadge({ rank, rating }) {
  const display = rating === null || rating === undefined ? "-" : Number(rating).toFixed(1);
  return (
    <div className="relative w-12 h-12 shrink-0">
      <img src={starAssets[rank] ?? star3} alt="" className="w-full h-full" />
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
        {display}
      </span>
    </div>
  );
}

// Badge rating + jumlah penilaian, ditaruh di ujung kanan tiap baris
function RatingBadge({ rating, penilaian }) {
  const display = rating === null || rating === undefined ? "-" : Number(rating).toFixed(1);
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-500 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-500">
        <StarIcon className="h-3.5 w-3.5" />
        {display}
      </span>
      <span className="b4 text-gray-400">{penilaian} Penilaian</span>
    </div>
  );
}

function EmployeeRanking({
  title = "Pegawai terbaik bulan ini",
  items = [],
  emptyLabel = "Belum ada data.",
}) {
  return (
    <div className="bg-white">
      {/* Header, konsisten dengan BranchRanking / CsatScoreChart */}
      <div className="mb-5 flex items-center gap-3.5">
        <div>
          <h4 className="text-gray-900">{title}</h4>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {items.length > 0 ? (
        items.map((item) => (
          <div
            key={item.rank}
            className="flex items-center gap-4 py-5 border-b border-gray-100"
          >
            <StarBadge rank={item.rank} rating={item.rating} />
            <div className="min-w-0">
              <h4 className="s1 truncate text-gray-900">{item.name}</h4>
              <p className="b4 truncate text-gray-400">{item.position}</p>
            </div>
            <RatingBadge rating={item.rating} penilaian={item.penilaian} />
          </div>
        ))
      ) : (
        <p className="py-6 text-center text-sm text-gray-400">{emptyLabel}</p>
      )}
    </div>
  );
}

export default EmployeeRanking;