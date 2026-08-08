import { StarIcon } from "@heroicons/react/24/solid";
import Badge from "../../components/badge/Badge";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";

const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL ?? "";

function buildPhotoUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${ASSET_BASE_URL}/${path}`;
}

function formatRating(rating) {
  return rating === null || rating === undefined
    ? "-"
    : Number(rating).toLocaleString("id-ID", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
}

function StateIllustration({ illustration, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <img src={illustration} alt="" className="w-32 h-32 object-contain" />
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}

function TodayEmployeeRating({
  title = "Rating Pegawai Hari Ini",
  items = [],
  emptyLabel = "Belum ada penilaian pegawai hari ini.",
  isError = false,
  errorLabel = "Gagal memuat data. Coba muat ulang halaman.",
}) {
  const viewState = isError ? "error" : items.length === 0 ? "empty" : "list";

  return (
    <div className="bg-white">
      <div className="mb-5">
        <h4 className="text-gray-900">{title}</h4>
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
          <div key={item.id} className="flex items-center gap-4 py-5 border-b border-gray-100">
            {item.photoUrl ? (
              <img
                src={item.photoUrl}
                alt={item.name}
                className="h-12 w-12 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                {item.name?.[0]}
              </span>
            )}
            <div className="min-w-0">
              <h4 className="s1 truncate text-gray-900">{item.name}</h4>
              <p className="b4 truncate text-gray-400">{item.position}</p>
            </div>
            <Badge
              tone="brand"
              variant="outline"
              size="medium"
              icon={StarIcon}
              label={formatRating(item.rating)}
              className="ml-auto"
            />
          </div>
        ))}
    </div>
  );
}

export default TodayEmployeeRating;