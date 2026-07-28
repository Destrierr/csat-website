import { TrophyIcon } from "@heroicons/react/24/outline";
import star1 from "../../assets/icons/star1.svg";
import star2 from "../../assets/icons/star2.svg";
import star3 from "../../assets/icons/star3.svg";

const starAssets = { 1: star1, 2: star2, 3: star3 };

function StarBadge({ rank, rating }) {
  return (
    <div className="relative w-12 h-12 shrink-0">
      <img src={starAssets[rank]} alt="" className="w-full h-full" />
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
        {rating}
      </span>
    </div>
  );
}

function BranchRanking({
  title = "Cabang terbaik bulan ini",
  // subtitle = "Berdasarkan rata-rata CSAT",
  items = [],
}) {
  return (
    <div className="bg-white">
      {/* Header, konsisten dengan CsatScoreChart */}
      <div className="mb-5 flex items-center gap-3.5">
        {/* <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
          <TrophyIcon className="h-5 w-5 text-blue-600" />
        </div> */}
        <div>
          <h4 className="font-bold text-gray-900">{title}</h4>
          {/* <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p> */}
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {items.map((item) => (
        <div
          key={item.rank}
          className="flex items-center gap-4 py-5 border-b border-gray-100"
        >
          <StarBadge rank={item.rank} rating={item.rating} />
          <div>
            <h4 className="text-xl font-bold text-gray-900">{item.name}</h4>
            <p className="text-sm text-gray-400">{item.penilaian} Penilaian</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default BranchRanking;