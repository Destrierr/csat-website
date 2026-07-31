import { useState } from "react";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import Badge from "../badge/Badge";
import userDefault from "../../assets/img/user.png"; 

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function EmployeeCard({ photo, name, position, selected = false, onClick }) {
  const [imgError, setImgError] = useState(false);

  const isLoadingPhoto = !photo; // photo masih null → sedang di-fetch
  const showFallback = isLoadingPhoto ? false : imgError;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white border rounded-3xl p-3 flex flex-col gap-4 transition-all active:scale-[0.99] ${
        selected
          ? "border-sky-400 ring-2 ring-sky-100"
          : "border-gray-100 hover:border-sky-200 hover:shadow-md"
      }`}
    >
      <div className="w-full aspect-4/5 rounded-2xl overflow-hidden bg-gray-100 relative">
        {isLoadingPhoto ? (
          // Foto belum selesai di-fetch → tampilkan foto default user.png
          <img
            src={userDefault}
            alt="Memuat foto petugas"
            className="w-full h-full object-cover"
          />
        ) : showFallback ? (
          // Fallback kalau foto gagal dimuat (404/broken url/dst)
          <div className="w-full h-full flex items-center justify-center bg-sky-50">
            <span className="text-2xl font-bold text-sky-400">
              {getInitials(name)}
            </span>
          </div>
        ) : (
          <img
            src={photo}
            alt={name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        )}
      </div>

      <div className="flex flex-col items-center text-center gap-1 pb-2">
        <h3 className="text-lg font-bold text-gray-900">{name}</h3>

        {selected && (
          <Badge
            className="mt-1"
            label="Dipilih"
            icon={CheckCircleIcon}
            tone="default"
            variant="outline"
            size="small"
          />
        )}
      </div>
    </button>
  );
}

export default EmployeeCard;