import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  XMarkIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import Button from "../button/Button";

function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
}) {
  const sizeMap = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
  };

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape" && open) onClose?.(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={closeOnBackdrop ? onClose : undefined}
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              key="modal"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`relative w-full ${sizeMap[size] || sizeMap.md} max-h-[90vh] flex flex-col overflow-hidden rounded-3xl bg-(--bg) shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header — selalu biru, title benar-benar di tengah */}
              <div className="relative flex shrink-0 items-center justify-center gap-4 bg-sky-500 px-16 py-5">
                <div className="text-center">
                  <h4 className="font-bold text-white!">{title}</h4>
                  {description && (
                    <p className="b4 mt-0.5 text-white/80!">{description}</p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="absolute right-6 top-1/2 -translate-y-1/2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sky-500 hover:bg-sky-50 transition-colors"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              {children && (
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {children}
                </div>
              )}

              {/* Footer */}
                {footer && (
                  <div className="grid shrink-0 grid-cols-2 gap-3 px-6 py-5">
                    {footer}
                  </div>
                )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// Default ikon & warna per-variant, dipakai kalau prop `illustration` tidak diisi
const CONFIRM_VARIANT_META = {
  danger: { icon: TrashIcon, color: "text-(--text-error)", bg: "bg-(--color-error-100)" },
  warning: { icon: ExclamationTriangleIcon, color: "text-(--text-warning)", bg: "bg-(--color-warning-100)" },
  primary: { icon: InformationCircleIcon, color: "text-(--color-primary-500)", bg: "bg-(--color-primary-100)" },
};

function ModalConfirm({
  open = false,
  onClose,
  onConfirm,
  title = "Konfirmasi",
  description,
  confirmText = "Ya, Hapus",
  cancelText = "Batal",
  loading = false,
  variant = "danger",
  illustration, // opsional: kasih <img src="..." /> atau elemen custom untuk override icon default
}) {
  const variantMap = {
    danger:  { tone: "error"   },
    warning: { tone: "warning" },
    primary: { tone: "primary" },
  };

  const { tone } = variantMap[variant] || variantMap.danger;
  const meta = CONFIRM_VARIANT_META[variant] || CONFIRM_VARIANT_META.danger;
  const Icon = meta.icon;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="medium" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={tone === "primary" ? "primary" : "primary"}
            size="medium"
            onClick={onConfirm}
            disabled={loading}
            className={tone === "primary" ? "border-(--color-error-300)! text-(--text-error)! hover:bg-(--color-error-100)!" : ""}
          >
            {loading ? "Memproses..." : confirmText}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3 text-center">
        {illustration ? (
          illustration
        ) : (
          <span className={`flex h-14 w-14 items-center justify-center rounded-full ${meta.bg}`}>
            <Icon className={`h-7 w-7 ${meta.color}`} aria-hidden="true" />
          </span>
        )}

        {description && (
          <p className="b4 text-(--text-medium-emphasis)">{description}</p>
        )}
      </div>
    </Modal>
  );
}

export { ModalConfirm };
export default Modal;