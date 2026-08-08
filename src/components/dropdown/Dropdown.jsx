import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import Checkbox from "../checkbox/Checkbox";

function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

function Dropdown({
  className = "",
  defaultValue,
  disabled = false,
  disabledHelperText = "",
  focusHelperText = "",
  helperText = "",
  helperTextClassName = "",
  hoverHelperText = "",
  id,
  leftIcon: LeftIcon,
  onChange,
  options = [],
  searchPlaceholder = "Search",
  searchable = false,
  placeholder = "Pilih",
  renderTrigger,
  rightIcon: RightIcon,
  variant = "default",
  width = "100%",
  value,
}) {
  const generatedId = useId();
  const dropdownId = id ?? generatedId;
  const listboxId = `${dropdownId}-listbox`;
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const inputRef = useRef(null);
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [triggerQuery, setTriggerQuery] = useState("");
  // Menandai bahwa triggerQuery saat ini berasal dari ketikan user (untuk
  // search), bukan dari label opsi yang otomatis di-sync saat value berubah.
  // Tanpa flag ini, label opsi terpilih (mis. "Aktif") ikut dipakai sebagai
  // filter dan bisa menyembunyikan opsi lain yang labelnya tidak mengandung
  // substring yang sama (mis. "Mutasi" hilang saat "Aktif" terpilih, karena
  // "Nonaktif" masih match tapi "Mutasi" tidak).
  const [isTypingSearch, setIsTypingSearch] = useState(false);

  const selectedValue = isControlled ? value : internalValue;
  const isPanelVariant = variant === "panel";
  const showMenuSearch = isPanelVariant;
  const selectedOption = useMemo(
    () => options.find((option) => option.value === selectedValue),
    [options, selectedValue],
  );
  const hasSelectedOption = Boolean(selectedOption);

  const activeQuery = isPanelVariant
    ? searchQuery
    : isTypingSearch
      ? triggerQuery
      : "";

  const filteredOptions = useMemo(() => {
    const query = activeQuery.trim().toLowerCase();
    if (!query) return options;

    return options.filter((option) =>
      String(option.label).toLowerCase().includes(query),
    );
  }, [activeQuery, options]);

  const menuMaxHeight = useMemo(() => {
    const visibleItems = Math.min(5, Math.max(filteredOptions.length, 1));
    const itemHeight = 40;
    const menuPadding = 8;
    const searchArea = showMenuSearch ? 56 : 0;

    return `${visibleItems * itemHeight + menuPadding + searchArea}px`;
  }, [filteredOptions.length, showMenuSearch]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen && searchQuery) {
      setSearchQuery("");
    }
    if (!isOpen && isTypingSearch) {
      // Dropdown ditutup tanpa memilih opsi baru (mis. user ketik untuk cari
      // lalu klik keluar) — reset flag supaya triggerQuery kembali disinkronkan
      // murni dari selectedOption, bukan dari sisa ketikan pencarian.
      setIsTypingSearch(false);
    }
  }, [isOpen, searchQuery, isTypingSearch]);

  useEffect(() => {
    if (isPanelVariant) return;
    setTriggerQuery(selectedOption?.label ?? "");
    // Sinkronisasi ini berasal dari value/selectedOption, bukan dari ketikan
    // user, jadi bukan bagian dari pencarian.
    setIsTypingSearch(false);
  }, [isPanelVariant, selectedOption]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((current) => !current);
  };

  const handleSelect = (option, event) => {
    if (option.disabled) return;

    if (isPanelVariant && selectedValue === option.value) {
      if (!isControlled) {
        setInternalValue(undefined);
      }
      onChange?.(null, event);
      return;
    }

    if (!isControlled) {
      setInternalValue(option.value);
    }

    onChange?.(option, event);
    setIsOpen(false);
    setTriggerQuery(option.label);
    setSearchQuery("");
    setIsTypingSearch(false);
    buttonRef.current?.focus();
  };

  const handleClearSelection = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;

    if (!isControlled) {
      setInternalValue(undefined);
    }

    setTriggerQuery("");
    setSearchQuery("");
    setIsTypingSearch(false);
    onChange?.(null, event);
    setIsOpen(false);

    if (!isPanelVariant) {
      inputRef.current?.focus();
    } else {
      buttonRef.current?.focus();
    }
  };

  const resolvedHelperText = disabled
    ? disabledHelperText
    : isOpen || isFocused
      ? focusHelperText || hoverHelperText || helperText
      : isHovered
        ? hoverHelperText || helperText
        : "";

  const isActiveTriggerState = !disabled && (isOpen || isHovered || isFocused);

  const triggerContent = renderTrigger ? (
    renderTrigger({
      disabled,
      isOpen,
      selectedOption,
      toggle: handleToggle,
    })
  ) : (
    <div
      className={cn(
        "inline-flex min-h-10 w-full items-center gap-2 rounded-full px-4",
        "transition-colors duration-200",
        disabled
          ? "cursor-not-allowed border-2 border-neutral-200 dark:border-slate-700 bg-neutral-100 dark:bg-slate-800 text-(--text-disabled)"
          : isActiveTriggerState
            ? "border-2 border-(--color-primary-500) bg-(--bg) text-(--text-high-emphasis)"
            : "border-2 border-(--border) bg-(--bg) text-(--text-medium-emphasis)",
        !disabled
          ? "focus-within:border-(--color-primary-500) focus-within:ring-[3px] focus-within:ring-[#DFF2FE] dark:focus-within:ring-slate-600"
          : "",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {LeftIcon ? (
        <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : null}

      {isPanelVariant ? (
        <>
          <button
            ref={buttonRef}
            id={dropdownId}
            type="button"
            disabled={disabled}
            onClick={handleToggle}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-controls={isOpen ? listboxId : undefined}
            className="flex min-h-9 w-full flex-1 items-center gap-2 bg-transparent text-left"
          >
            <span
              className={cn(
                "flex-1 truncate text-left text-[15px] leading-5 font-normal",
                hasSelectedOption
                  ? "text-(--text-high-emphasis)"
                  : isActiveTriggerState
                    ? "text-(--text-medium-emphasis)"
                    : "text-(--text-low-emphasis)",
              )}
            >
              {selectedOption?.label ?? placeholder}
            </span>

            {RightIcon ? (
              <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
          </button>

          <button
            type="button"
            onClick={hasSelectedOption ? handleClearSelection : handleToggle}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="-mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-none"
            aria-label={hasSelectedOption ? "Hapus pilihan" : "Buka dropdown"}
          >
            {hasSelectedOption ? (
              <XMarkIcon
                className="h-4 w-4 shrink-0 text-(--icon-low-emphasis)"
                aria-hidden="true"
              />
            ) : (
              <ChevronDownIcon
                className={cn(
                  "h-4 w-4 shrink-0 text-(--icon-low-emphasis) transition-transform duration-200",
                  isOpen ? "rotate-180" : "rotate-0",
                )}
                aria-hidden="true"
              />
            )}
          </button>
        </>
      ) : (
        <>
          <input
            ref={inputRef}
            id={dropdownId}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            value={triggerQuery}
            disabled={disabled}
            readOnly={!searchable}
            onFocus={() => {
              setIsFocused(true);
              setIsOpen(true);
            }}
            onBlur={() => setIsFocused(false)}
            onChange={(event) => {
              setTriggerQuery(event.target.value);
              if (searchable) {
                // Hanya tandai sebagai pencarian aktif kalau dropdown ini
                // memang dikonfigurasi searchable — mencegah dropdown
                // non-searchable (mis. Status/Posisi Pegawai) ikut memfilter
                // opsi hanya karena user mengetik di trigger.
                setIsTypingSearch(true);
              }
              if (!isOpen) {
                setIsOpen(true);
              }
            }}
            placeholder={placeholder}
            aria-expanded={isOpen}
            aria-controls={isOpen ? listboxId : undefined}
            className={cn(
              "min-h-9 w-full bg-transparent text-left text-[15px] leading-5 font-normal focus:outline-none",
              !searchable ? "cursor-pointer" : "",
              hasSelectedOption
                ? "text-(--text-high-emphasis) placeholder:text-(--text-medium-emphasis)"
                : isActiveTriggerState
                  ? "text-(--text-high-emphasis) placeholder:text-(--text-medium-emphasis)"
                  : "text-(--text-medium-emphasis) placeholder:text-(--text-low-emphasis)",
            )}
          />

          {RightIcon ? (
            <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}

          <button
            ref={buttonRef}
            type="button"
            disabled={disabled}
            onClick={hasSelectedOption ? handleClearSelection : handleToggle}
            className="-mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-none"
            aria-label={
              hasSelectedOption
                ? "Hapus pilihan"
                : isOpen
                  ? "Tutup dropdown"
                  : "Buka dropdown"
            }
          >
            {hasSelectedOption ? (
              <XMarkIcon
                className="h-4 w-4 shrink-0 text-(--icon-low-emphasis)"
                aria-hidden="true"
              />
            ) : (
              <ChevronDownIcon
                className={cn(
                  "h-4 w-4 shrink-0 text-(--icon-low-emphasis) transition-transform duration-200",
                  isOpen ? "rotate-180" : "rotate-0",
                )}
                aria-hidden="true"
              />
            )}
          </button>
        </>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={cn("relative inline-block w-full", className)}
      style={{ width }}
    >
      {triggerContent}

      {resolvedHelperText && !isOpen ? (
        <p
          className={cn(
            "px-4 pt-1 text-[12px] leading-4 text-(--text-medium-emphasis)",
            helperTextClassName,
          )}
        >
          {resolvedHelperText}
        </p>
      ) : null}

      <AnimatePresence>
        {isOpen ? (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-labelledby={dropdownId}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={cn(
              "absolute z-50 mt-1 w-full overflow-hidden rounded-2xl border",
              isPanelVariant
                ? "border-(--border) bg-(--bg) p-1 shadow-lg"
                : "border-(--border) bg-(--bg) p-1 shadow-lg",
            )}
          >
            <div
              className="dropdown-scroll-subtle max-h-full overflow-y-auto overflow-x-hidden"
              style={{ maxHeight: menuMaxHeight }}
            >
              {showMenuSearch ? (
                <li
                  role="presentation"
                  className={cn(isPanelVariant ? "pb-2" : "pb-2")}
                >
                  <div className="flex items-center gap-2 rounded-xl border border-(--border) bg-(--bg) px-3 py-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(event) => {
                        const nextValue = event.target.value;
                        setSearchQuery(nextValue);
                        if (!isPanelVariant) {
                          setTriggerQuery(nextValue);
                          setIsTypingSearch(true);
                        }
                      }}
                      placeholder={searchPlaceholder}
                      className="w-full bg-transparent text-[15px] leading-5 text-(--text-high-emphasis) placeholder:text-(--text-low-emphasis) focus:outline-none"
                    />
                    <MagnifyingGlassIcon
                      className="h-4 w-4 shrink-0 text-(--icon-low-emphasis)"
                      aria-hidden="true"
                    />
                  </div>
                </li>
              ) : null}

              {filteredOptions.length === 0 ? (
                <li className="b4 px-3 py-2 text-(--text-medium-emphasis)">
                  Tidak ada data
                </li>
              ) : (
                filteredOptions.map((option, index) => {
                  const Icon = option.icon;
                  const isSelected = selectedValue === option.value;

                  return (
                    <li
                      key={String(option.value)}
                      role="option"
                      aria-selected={isSelected}
                      className={cn(index > 0 ? "mt-1" : "")}
                    >
                      <button
                        type="button"
                        onClick={(event) => handleSelect(option, event)}
                        disabled={option.disabled}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors duration-150",
                          option.disabled
                            ? "cursor-not-allowed text-(--text-disabled)"
                            : isSelected
                              ? isPanelVariant
                                ? "text-(--text-high-emphasis)"
                                : "bg-(--color-primary-50) dark:bg-slate-700 text-(--text-high-emphasis)"
                              : isPanelVariant
                                ? "cursor-pointer text-(--text-high-emphasis) hover:bg-(--color-primary-50) dark:hover:bg-slate-700"
                                : "cursor-pointer text-(--text-high-emphasis) hover:bg-(--color-primary-50) dark:hover:bg-slate-700",
                        )}
                      >
                        {Icon ? (
                          <Icon
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}

                        <span className="b4 flex-1 truncate">
                          {option.label}
                        </span>

                        {isPanelVariant ? (
                          <span
                            className="shrink-0"
                            onMouseDown={(event) => event.stopPropagation()}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <Checkbox
                              size="small"
                              checked={isSelected}
                              disabled={option.disabled}
                              onChange={(checkboxEvent) => {
                                checkboxEvent.stopPropagation();
                                handleSelect(option, checkboxEvent);
                              }}
                            />
                          </span>
                        ) : isSelected ? (
                          <CheckIcon
                            className="h-4 w-4 shrink-0 text-(--color-primary-500)"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })
              )}
            </div>
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default Dropdown;