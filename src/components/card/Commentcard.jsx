import { ChatBubbleLeftRightIcon, ClockIcon } from "@heroicons/react/24/outline";
import pinIcon from "../../assets/icons/Pin.svg";
import noDataIllustration from "../../assets/no-data.png";
import failedLoadIllustration from "../../assets/failed-loaddata.png";

function StateIllustration({ illustration, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <img src={illustration} alt="" className="w-32 h-32 object-contain" />
      <p className="text-sm text-gray-400">{label}</p>
    </div>
  );
}

function CommentCard({
  title = "Kritik & Saran Terbaru",
  subtitle = "Masukan terbaru dari nasabah",
  comments = [],
  showBranch = true,
  emptyLabel = "Belum ada kritik atau saran.",
  isError = false,
  errorLabel = "Gagal memuat data. Coba muat ulang halaman.",
}) {
  const formatDateTime = (val) => {
    if (!val) return "-";

    const d = new Date(val);
    if (Number.isNaN(d.getTime())) {
      return val;
    }

    const tanggal = d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const jam = d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${tanggal} - ${jam} WIB`;
  };

  const viewState = isError ? "error" : comments.length === 0 ? "empty" : "list";

  return (
    <div className="bg-white rounded-xl">
      <div className="mb-5 flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
          <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h4 className="font-bold text-gray-900">{title}</h4>
          <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      <div className="border-t border-gray-100 mb-5" />

      {viewState === "error" && (
        <StateIllustration illustration={failedLoadIllustration} label={errorLabel} />
      )}

      {viewState === "empty" && (
        <StateIllustration illustration={noDataIllustration} label={emptyLabel} />
      )}

      {viewState === "list" && (
        <div className="flex flex-col gap-4 max-h-120 overflow-y-auto pr-1">
          {comments.map((c) => (
            <div key={c.id} className="rounded-2xl border border-gray-100 p-5">
              {showBranch ? (
                <div className="flex items-center gap-3.5">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-blue-50">
                    <img src={pinIcon} alt="" className="h-5.5 w-5.5" />
                  </div>
                  <div>
                    <p className="text-base text-gray-900">{c.cabang}</p>
                    <p className="text-sm text-gray-400">{formatDateTime(c.tanggal)}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-400">
                  <ClockIcon className="h-4 w-4 shrink-0" />
                  <p className="text-sm">{formatDateTime(c.tanggal)}</p>
                </div>
              )}

              <div className="border-t border-gray-100 my-3.5" />

              <p className="text-sm font-medium text-gray-800 leading-relaxed">{c.isi}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CommentCard;