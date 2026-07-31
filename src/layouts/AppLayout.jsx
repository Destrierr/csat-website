import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import logoBank from "../assets/bank sumsel babel.svg";
import logoWave from "../assets/sb-bsb.svg";

function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div
        className="relative shrink-0 transition-all duration-300 ease-in-out"
        style={{ width: isCollapsed ? "80px" : "260px" }}
      >
        <Sidebar
          isCollapsed={isCollapsed}
          width="260px"
          collapsedWidth="80px"
          logoSrc={logoBank}
          collapsedLogoSrc={logoWave}
        />

        {/* Collapse toggle */}
        <button
          onClick={() => setIsCollapsed((v) => !v)}
          className="absolute -right-3 top-18 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm text-gray-400 hover:text-[#00AEEF] hover:border-[#00AEEF]/30 transition-all duration-150"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg
            className={`h-3 w-3 transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""}`}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      {/* Main content */}
      <main className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;