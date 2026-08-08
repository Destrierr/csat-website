import { TrophyIcon } from "@heroicons/react/24/outline";
import star1 from "../../assets/icons/star1.svg";
import star2 from "../../assets/icons/star2.svg";
import star3 from "../../assets/icons/star3.svg";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";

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

function StateIllustration({ illustration, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <img src={illustration} alt="" className="w-32 h-32 object-contain" />
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}

function BranchRanking({
  title = "Cabang terbaik bulan ini",
  items = [],
  emptyLabel = "Belum ada data.",
  isError = false,
  errorLabel = "Gagal memuat data. Coba muat ulang halaman.",
}) {
  const viewState = isError ? "error" : items.length === 0 ? "empty" : "list";

  return (
    <div className="bg-white">
      <div className="mb-5 flex items-center gap-3.5">
        <div>
          <h4 className="font-bold text-gray-900">{title}</h4>
        </div>
      </div>

      <div className="border-t border-gray-100" />

      {viewState === "error" && (
        <StateIllustration illustration={failedLoadIllustration} label={errorLabel} />
      )}

      {viewState === "empty" && (
        <StateIllustration illustration={noDataIllustration} label={emptyLabel} />
      )}

      {viewState === "list" &&
        items.map((item) => (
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