import { BellIcon, ChevronRightIcon, HomeIcon } from "@heroicons/react/24/outline";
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
  const profile = data?.data; // { email, name, photoprofile, userid, username }

  return (
    <header className="flex h-18 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-gray-400">
        <HomeIcon className="h-4 w-4 text-gray-400" />
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            <ChevronRightIcon className="h-3.5 w-3.5 text-gray-300" />
            <span className={i === breadcrumbs.length - 1 ? "font-semibold text-gray-700" : "text-gray-400"}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Right: notif + user */}
      {/* <div className="flex items-center gap-3"> */}
        {/* Notification bell */}
        {/* <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-gray-100 text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors">
          <BellIcon className="h-4.5 w-4.5" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-400" />
        </button> */}

        {/* Divider */}
        {/* <div className="h-6 w-px bg-gray-100" /> */}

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
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#00AEEF] to-[#0083BF] text-xs font-bold text-white shadow-sm overflow-hidden">
            {profile?.photoprofile ? (
              <img src={profile.photoprofile} alt={profile.name} className="h-full w-full object-cover" />
            ) : (
              getInitials(profile?.name) || "?"
            )}
          </div>
        </div>
      {/* </div> */}
    </header>
  );
}

export default Topbar;