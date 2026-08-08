import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDownIcon, 
          ChevronRightIcon, 
          Squares2X2Icon,
          ComputerDesktopIcon,
          ChartBarSquareIcon,
          BuildingOfficeIcon,
          UsersIcon,
          UserIcon,
          UserGroupIcon,
          QuestionMarkCircleIcon,
          QrCodeIcon,
          ClockIcon,
          ChatBubbleBottomCenterTextIcon,
          Cog6ToothIcon,
         } from "@heroicons/react/24/outline";
import { logoutService } from "../../services/auth/auth";
import useAppStore from "../../data/store/useAppStore";
import { ModalConfirm } from "../modal/Modal";
import deleteIllustration from "../../assets/warning.png";

// ── Icons ──────────────────────────────────────────────────────────────────
const IconDashboard = (props) => (
  <Squares2X2Icon className="h-5 w-5" />
);
const IconMonitoring = (props) => (
  <ChartBarSquareIcon className="h-5 w-5" />
);
const IconMonitoringPegawai = (props) => (
  <ComputerDesktopIcon className="h-5 w-5" />
);
const IconCabang = (props) => (
  <BuildingOfficeIcon className="h-5 w-5" />
);
const IconAdmin = (props) => (
  <UsersIcon className="h-5 w-5" />
);
const IconPegawai = (props) => (
  <UserIcon className="h-5 w-5" />
);
const IconPosisi = (props) => (
  <UserGroupIcon className="h-5 w-5" />
);
const IconPertanyaan = (props) => (
  <QuestionMarkCircleIcon className="h-5 w-5" />
);
const IconPengaturan = (props) => (
  <Cog6ToothIcon className="h-5 w-5" />
);
const IconQr = (props) => (
  <QrCodeIcon className="h-5 w-5" />
);
const IconRiwayat = (props) => (
  <ClockIcon className="h-5 w-5" />
);
const IconComment = (props) => (
  <ChatBubbleBottomCenterTextIcon className="h-5 w-5" />
);

// ── Nav Items ──────────────────────────────────────────────────────────────
export const navItems = [
  { key: "dashboard",  label: "Dashboard",             icon: IconDashboard,  path: "/dashboard",             roles: ["superadmin"] },
  { key: "monitoring", label: "Monitoring Cabang",     icon: IconMonitoring, path: "/monitoring",            roles: ["superadmin"] },
  { key: "pegawai",    label: "Monitoring Pegawai",    icon: IconMonitoringPegawai,    path: "/monitoring-pegawai",    roles: ["superadmin"] },
  { key: "kritik-saran",    label: "Monitoring Kritik & Saran",    icon: IconComment,    path: "/monitoring-kritiksaran",    roles: ["superadmin"] },
  { key: "cabang",     label: "Manajemen Cabang",      icon: IconCabang,     path: "/manajemen-cabang",      roles: ["superadmin"] },
  { key: "admin",      label: "Manajemen User Cabang", icon: IconPegawai,      path: "/manajemen-usercabang",  roles: ["superadmin"] },
  { key: "role",       label: "Manajemen Role",        icon: IconAdmin,      path: "/manajemen-role",        roles: ["superadmin"] },
  { key: "posisi",     label: "Manajemen Posisi",      icon: IconPosisi,     path: "/manajemen-posisi",      roles: ["superadmin"] },
  { key: "dashboard-admin", label: "Dashboard",        icon: IconDashboard,  path: "/dashboard-admin",       roles: ["admin"] },
  { key: "monitoring-penilaian", label: "Monitoring Penilaian",   icon: IconMonitoring,  path: "/monitoring-penilaian",  roles: ["admin"] },
  { key: "riwayat-penilaian", label: "Riwayat Penilaian",   icon: IconRiwayat,  path: "/riwayat-penilaian",  roles: ["admin"] },
  { key: "manajemen-pegawai", label: "Manajemen Pegawai",   icon: IconPegawai,  path: "/manajemen-pegawai",  roles: ["admin"] },
  { key: "manajemen-qr", label: "Manajemen QR Sapa",   icon: IconQr,         path: "/manajemen-qr",          roles: ["admin"] },
  { key: "pengaturan-sandi", label: "Pengaturan", icon: IconPengaturan, path: "/pengaturan-sandi", roles: ["admin"] },
  {
    key: "pertanyaan",
    label: "Manajemen Pertanyaan",
    icon: IconPertanyaan,
    path: "/pertanyaan",
    roles: ["superadmin"],
  },
  { key: "pengaturan", label: "Pengaturan", icon: IconPengaturan, path: "/pengaturan", roles: ["superadmin"] },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

function toSet(value) {
  if (!value) return new Set();
  if (value instanceof Set) return new Set(value);
  if (Array.isArray(value)) return new Set(value);
  return new Set([value]);
}

function findActiveKey(items, pathname) {
  for (const item of items) {
    if (item.path === pathname) {
      return item.key;
    }

    if (item.children?.length) {
      const childKey = findActiveKey(item.children, pathname);

      if (childKey) {
        return childKey;
      }
    }
  }

  return null;
}

function findParentKey(items, childKey) {
  for (const item of items) {
    if (item.children?.some(child => child.key === childKey)) {
      return item.key;
    }

    const parent = findParentKey(item.children || [], childKey);

    if (parent) {
      return parent;
    }
  }

  return null;
}

// ── Component ──────────────────────────────────────────────────────────────
function Sidebar({
    className = "",
    items,
    isCollapsed,
    logo,
    collapsedLogo,
    logoSrc,
    collapsedLogoSrc,
    logoAlt = "Bank Sumsel Babel",
    onActiveChange,
    expandedKeys,
    defaultExpandedKeys = [],
    onExpandedChange,
    width = "100%",
    collapsedWidth = "80px",
    ariaLabel = "Sidebar navigation",
}) {

  const isExpandedControlled = expandedKeys !== undefined;
  const popupRef   = useRef(null);
  const triggerRef = useRef(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const role = useAppStore((state) => state.role);
  const clearAll = useAppStore((state) => state.clearAll);

  const filteredItems = useMemo(() => {
    const sourceItems = items ?? navItems;
    return sourceItems.filter((item) => !item.roles || item.roles.includes(role));
  }, [items, role]);

  const [openPopoverKey, setOpenPopoverKey] = useState(null);
  const [popoverPos,     setPopoverPos]     = useState(null);
  const [internalExpandedKeys, setInternalExpandedKeys] = useState(toSet(defaultExpandedKeys));

  const resolvedActiveKey = useMemo(
  () => findActiveKey(filteredItems, location.pathname),
  [filteredItems, location.pathname]
);

  const resolvedExpandedKeys = useMemo(
    () => (isExpandedControlled ? toSet(expandedKeys) : internalExpandedKeys),
    [expandedKeys, internalExpandedKeys, isExpandedControlled],
  );

  const resolvedLogoNode = isCollapsed ? collapsedLogo ?? logo : logo ?? collapsedLogo;
  const resolvedLogoSrc  = isCollapsed ? collapsedLogoSrc ?? logoSrc : logoSrc ?? collapsedLogoSrc;

  const setExpanded = (nextSet, item) => {
    if (!isExpandedControlled) setInternalExpandedKeys(nextSet);
    onExpandedChange?.(Array.from(nextSet), item);
  };

  const toggleExpanded = (key, item) => {
    const nextSet = new Set(resolvedExpandedKeys);
    nextSet.has(key) ? nextSet.delete(key) : nextSet.add(key);
    setExpanded(nextSet, item);
  };

  const openCollapsedPopover = (event, item) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPopoverPos({ top: rect.top + rect.height / 2, left: rect.right + 10 });
    triggerRef.current = event.currentTarget;
    setOpenPopoverKey((current) => (current === item.key ? null : item.key));
  };

  const handleItemClick = (event, item) => {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    if (hasChildren) {
      isCollapsed ? openCollapsedPopover(event, item) : toggleExpanded(item.key, item);
      onActiveChange?.(item.key, item);
        if (item.path)
            navigate(item.path);
      return;
    }
    onActiveChange?.(item.key, item);

    setOpenPopoverKey(null);
    setPopoverPos(null);

    if (item.path) {
        navigate(item.path);
    }
  };

  const handleChildClick = (parentItem, childItem) => {
    onActiveChange?.(childItem.key, childItem);
    if (isCollapsed) { setOpenPopoverKey(null); setPopoverPos(null); }
    if (!isCollapsed && !resolvedExpandedKeys.has(parentItem.key)) toggleExpanded(parentItem.key, parentItem);
    if (childItem.path)
    navigate(childItem.path);
  };

  // Tombol "Keluar" di footer cuma membuka modal konfirmasi
  const requestLogout = () => {
    if (loggingOut) return;
    setLogoutConfirmOpen(true);
  };

  const cancelLogout = () => {
    if (loggingOut) return;
    setLogoutConfirmOpen(false);
  };

  // Logout beneran cuma jalan setelah user konfirmasi di modal
  const confirmLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutService();
    } catch (err) {
      console.error("Logout gagal di server, tetap lanjut hapus sesi lokal:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      clearAll(); // ← reset role & user di store
      setLoggingOut(false);
      setLogoutConfirmOpen(false);
      navigate("/");
    }
  };

  useEffect(() => {
    if (!isCollapsed || !openPopoverKey) return;
    const handleOutside = (event) => {
      if (popupRef.current?.contains(event.target)) return;
      if (triggerRef.current?.contains(event.target)) return;
      setOpenPopoverKey(null); setPopoverPos(null);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [isCollapsed, openPopoverKey]);

  useEffect(() => {
    if (isCollapsed) { setOpenPopoverKey(null); setPopoverPos(null); }
  }, [isCollapsed]);

  useEffect(() => {
    if (!resolvedActiveKey) return;
    if (isCollapsed) return;
    if (isExpandedControlled) return;

    const parentKey = findParentKey(filteredItems, resolvedActiveKey);

    if (!parentKey) return;

    if (!internalExpandedKeys.has(parentKey)) {
        const next = new Set(internalExpandedKeys);
        next.add(parentKey);
        setInternalExpandedKeys(next);
    }
}, [
    resolvedActiveKey,
    filteredItems,
    isCollapsed,
    isExpandedControlled,
    internalExpandedKeys
]);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex min-h-screen max-h-screen w-full flex-col overflow-x-visible overflow-y-auto",
        "border border-neutral-200/70 bg-white",
        "shadow-[0_8px_22px_rgba(16,24,40,0.08)]",
        className,
      )}
      style={{ width: isCollapsed ? collapsedWidth : width }}
    >
      {/* Logo */}
      {(resolvedLogoNode || resolvedLogoSrc) && (
        <div className={cn(
          "flex h-18 w-full shrink-0 items-center border-b border-neutral-200/80 bg-white rounded-tr-4xl",
          isCollapsed ? "justify-center px-2" : "justify-start px-5",
        )}>
          {resolvedLogoNode ? resolvedLogoNode : (
            <img
              src={resolvedLogoSrc}
              alt={logoAlt}
             className={cn("block object-contain", isCollapsed ? "h-8 w-8" : "h-9 w-auto max-w-40")}
            />
          )}
        </div>
      )}

      {/* Nav items */}
      <div className="flex flex-col gap-1 p-3 pt-4 flex-1">
        {filteredItems.map((item) => {
          const hasChildren    = Array.isArray(item.children) && item.children.length > 0;
          const isExpanded     = resolvedExpandedKeys.has(item.key);
          const isActive       = resolvedActiveKey === item.key;
          const hasActiveChild = hasChildren ? item.children.some((c) => c.key === resolvedActiveKey) : false;
          const showFilledActive = isActive || hasActiveChild;
          const Icon = item.icon;
          const rowTone = item.disabled
            ? "text-gray-300"
            : showFilledActive
              ? "text-[#00AEEF]"
              : "text-gray-500";

          return (
            <div key={item.key} className="w-full">
              <motion.button
                type="button"
                disabled={item.disabled}
                onClick={(event) => handleItemClick(event, item)}
                className={cn(
                  "group relative flex min-h-11 w-full items-center rounded-xl text-left transition-colors duration-200",
                  isCollapsed ? "justify-center px-3" : "gap-3 px-3.5",
                  showFilledActive ? "bg-[#00AEEF]/10" : "bg-transparent hover:bg-white/80",
                  item.disabled ? "cursor-not-allowed" : "cursor-pointer",
                  rowTone,
                )}
                whileHover={item.disabled ? undefined : { x: 2 }}
                whileTap={item.disabled ? undefined : { scale: 0.99 }}
                transition={{ type: "spring", stiffness: 440, damping: 34 }}
              >
                {/* Active indicator pill (collapsed) */}
                {showFilledActive && isCollapsed && (
                  <span className="absolute -left-3 h-7 w-1 rounded-r-full bg-[#00AEEF]" />
                )}

                {Icon && (
                  <Icon
                    className={cn("h-4.5 w-4.5 shrink-0", showFilledActive ? "text-[#00AEEF]" : "text-current")}
                    aria-hidden="true"
                  />
                )}

                {!isCollapsed && (
                  <span className={cn(
                    "flex-1 text-[13.5px] leading-5",
                    showFilledActive ? "font-semibold text-[#00AEEF]" : "font-medium",
                  )}>
                    {item.label}
                  </span>
                )}

                {hasChildren && !isCollapsed && (
                  <span className="ml-2 shrink-0 text-current">
                    {isExpanded
                      ? <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                      : <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
                    }
                  </span>
                )}
              </motion.button>

              {/* Children expanded */}
              {hasChildren && !isCollapsed && (
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="ml-4 mt-1 border-l-2 border-neutral-200 pl-3">
                        {item.children.map((child) => {
                          const isChildActive = resolvedActiveKey === child.key;
                          return (
                            <motion.button
                              key={child.key}
                              type="button"
                              disabled={child.disabled}
                              onClick={() => handleChildClick(item, child)}
                              className={cn(
                                "flex min-h-10 w-full items-center rounded-lg px-3 text-left text-[13px] font-medium leading-5 transition-colors duration-150",
                                child.disabled
                                  ? "cursor-not-allowed text-gray-300"
                                  : isChildActive
                                    ? "text-[#00AEEF]"
                                    : "text-gray-500 hover:bg-white/80 hover:text-gray-700",
                              )}
                              whileHover={child.disabled ? undefined : { x: 2 }}
                              transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            >
                              <span className="truncate">{child.label}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}

              {/* Collapsed popover */}
              {isCollapsed && hasChildren && openPopoverKey === item.key && popoverPos &&
                createPortal(
                  <div
                    ref={popupRef}
                    style={{ left: popoverPos.left, top: popoverPos.top, transform: "translateY(-42%)", zIndex: 9999 }}
                    className="fixed min-w-55 rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_10px_30px_rgba(16,24,40,0.12)]"
                  >
                    <ul className="space-y-0.5">
                      {item.children.map((child) => {
                        const isChildActive = resolvedActiveKey === child.key;
                        return (
                          <li key={child.key}>
                            <motion.button
                              type="button"
                              disabled={child.disabled}
                              onClick={() => handleChildClick(item, child)}
                              className={cn(
                                "flex min-h-10 w-full items-center rounded-xl px-3 text-left text-[13px] transition-colors duration-150",
                                child.disabled
                                  ? "cursor-not-allowed text-gray-300"
                                  : isChildActive
                                    ? "bg-[#00AEEF]/10 font-semibold text-[#00AEEF]"
                                    : "font-medium text-gray-600 hover:bg-gray-50",
                              )}
                              whileHover={child.disabled ? undefined : { x: 2 }}
                              transition={{ type: "spring", stiffness: 440, damping: 34 }}
                            >
                              <span className="truncate">{child.label}</span>
                              <ChevronRightIcon className="ml-auto h-4 w-4 text-gray-400" />
                            </motion.button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>,
                  typeof document !== "undefined" ? document.body : null,
                )
              }
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className={cn(
        "shrink-0 border-t border-neutral-200/60",
        isCollapsed ? "p-3 flex justify-center" : "p-3",
      )}>
        <motion.button
          type="button"
          onClick={requestLogout}
          disabled={loggingOut}
          className={cn(
            "flex items-center gap-3 rounded-xl text-sm font-medium text-gray-500 transition-colors duration-150",
            "hover:bg-red-50 hover:text-red-500",
            isCollapsed ? "h-11 w-11 justify-center" : "w-full px-3.5 py-2.5",
          )}
          whileHover={{ x: isCollapsed ? 0 : 2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 440, damping: 34 }}
          title="Logout"
        >
          <svg
            className="h-4.5 w-4.5 shrink-0"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          {!isCollapsed && <span>{loggingOut ? "Keluar..." : "Keluar"}</span>}
        </motion.button>
      </div>

      {/* Modal konfirmasi logout */}
      <ModalConfirm
        open={logoutConfirmOpen}
        onClose={cancelLogout}
        onConfirm={confirmLogout}
        title="Konfirmasi Keluar"
        description="Apakah Anda yakin ingin keluar dari akun ini? Anda perlu login kembali untuk melanjutkan."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        loading={loggingOut}
        variant="danger"
        illustration={
            <img
            src={deleteIllustration}
            alt=""
            className="h-28 w-28 object-contain"
          />
        }
      />
    </nav>
  );
}

export default Sidebar;