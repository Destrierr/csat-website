import { ClipboardDocumentCheckIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import csIcon from "../../assets/icons/headset.svg";
import tellerIcon from "../../assets/icons/banknotes.svg";
import satpamIcon from "../../assets/icons/shield.svg";
import fasilitasIcon from "../../assets/icons/building-office-2.svg";
import Badge from "../../components/badge/Badge";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";

const categoryConfig = {
  cs: { icon: csIcon, bg: "bg-blue-50" },
  teller: { icon: tellerIcon, bg: "bg-emerald-50" },
  satpam: { icon: satpamIcon, bg: "bg-orange-50" },
  fasilitas: { icon: fasilitasIcon, bg: "bg-orange-50" },
};

function CategoryIcon({ type }) {
  const config = categoryConfig[type];
  if (!config) return null;

  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${config.bg}`}
    >
      <img src={config.icon} alt="" className="h-6 w-6" />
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

function RatingSummary({
  title = "Ringkasan Penilaian Bulan Ini",
  items = [],
  emptyLabel = "Belum ada data penilaian.",
  isError = false,
  errorLabel = "Gagal memuat data. Coba muat ulang halaman.",
}) {
  const viewState = isError ? "error" : items.length === 0 ? "empty" : "list";

  return (
    <div className="bg-white">
      <div className="mb-5 flex items-center gap-3.5">
        <div>
          <h4 className="">{title}</h4>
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
        items.map((item, index) => (
          <div
            key={item.type + index}
            className="flex items-center gap-4 py-5 border-b border-gray-100 last:border-b-0"
          >
            <CategoryIcon type={item.type} />
            <div className="flex-1 min-w-0">
              <h4 className="truncate">{item.name}</h4>
              <p className="b4 text-gray-400">{item.penilaian} Penilaian</p>
            </div>
            <Badge
              tone="brand"
              variant="outline"
              size="medium"
              icon={StarIcon}
              label={item.rating}
              className="ml-auto"
            />
          </div>
        ))}
    </div>
  );
}

export default RatingSummary;