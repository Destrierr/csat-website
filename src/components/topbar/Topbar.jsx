import { useEffect, useState } from "react";
import {
  ChevronRightIcon,
  HomeIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";
import { useProfile } from "../../data/hooks/useProfile";

function getInitials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function Topbar({ breadcrumbs = [] }) {
  const { data, isLoading } = useProfile();
  const profile = data?.data;

  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formattedDate = currentDate.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="flex h-18 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-gray-400">
        <HomeIcon className="h-4 w-4 text-gray-400" />

        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <ChevronRightIcon className="h-3.5 w-3.5 text-gray-300" />
            <span
              className={
                i === breadcrumbs.length - 1
                  ? "font-semibold text-gray-700"
                  : "text-gray-400"
              }
            >
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">
        {/* Tanggal */}
        <div className="flex items-center gap-2 rounded-full border border-blue-100 px-4 py-1">
          <div className="flex h-7 w-7 items-center justify-center text-[#00AEEF] ">
            <CalendarDaysIcon className="h-4 w-4" />
          </div>

          <p className="text-xs font-semibold text-gray-700 capitalize">
            {formattedDate}
          </p>
        </div>

        {/* Divider */} 
        <div className="h-6 w-px bg-gray-100" />

        {/* User */}
        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-800 leading-none">
              {isLoading ? "Memuat..." : profile?.name || "—"}
            </p>
            <p className="mt-0.5 text-xs text-gray-400 leading-none">
              {isLoading ? "" : profile?.username || ""}
            </p>
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#00AEEF] to-[#0083BF] text-xs font-bold text-white shadow-sm">
            {profile?.photoprofile ? (
              <img
                src={profile.photoprofile}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(profile?.name) || "?"
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Topbar;