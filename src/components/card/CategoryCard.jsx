import { useState } from "react";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import Badge from "../badge/Badge"; 
 
const colorThemes = {
  blue: {
    bg: "bg-sky-100",
    text: "text-white",
    iconBg: "bg-white/20",
    desc: "bg-sky-50",
    titleColor: "text-neutral",
    descColor: "text-gray-400",
  },
  green: {
    bg: "bg-emerald-100",
    text: "text-white",
    iconBg: "bg-white/20",
    desc: "bg-emerald-50",
    titleColor: "text-neutral",
    descColor: "text-gray-400",
  },
  yellow: {
    bg: "bg-amber-100",
    text: "text-gray-900",
    iconBg: "bg-black/10",
    desc: "bg-amber-50",
    titleColor: "text-neutral",
    descColor: "text-gray-400",
  },
  purple: {
    bg: "bg-violet-100",
    text: "text-white",
    iconBg: "bg-white/20",
    desc: "bg-violet-50",
    titleColor: "text-neutral",
    descColor: "text-gray-400",
  },
};

function CategoryCard({
  icon,
  iconAlt = "",
  title,
  description,
  color = "blue",
  selected = false,
  onClick,
  notchColor = "bg-white",
  titleColor,
  descColor,
}) {
  const theme = colorThemes[color] ?? colorThemes.blue;
  const resolvedTitleColor = titleColor ?? theme.titleColor;
  const resolvedDescColor = descColor ?? theme.descColor;

  return (
  <button
    type="button"
    onClick={onClick}
    className={`w-full h-full text-left bg-white rounded-[28px] border p-2 relative transition-all active:scale-[0.99] ${
      selected
        ? "border-sky-400"
        : "border-gray-100 hover:border-sky-200 hover:shadow-md"
    }`}
  >
    {/* Main Card */}
    <div
      className={`${theme.bg} ${theme.text} rounded-3xl p-5 sm:p-6 relative transition-all h-full flex flex-col`}
    >
      {/* Notch TOP LEFT ... (tidak berubah) */}
      <div className={`absolute top-0 left-0 w-17 h-17 ${notchColor} rounded-br-2xl z-20`} />
      <div className={`absolute top-0 left-17 w-6 h-4 ${notchColor} overflow-hidden z-20`}>
        <div className={`absolute top-0 left-0 w-10 h-10 ${theme.bg} rounded-[1.25rem]`} />
      </div>
      <div className={`absolute top-17 left-0 w-6 h-4 ${notchColor} overflow-hidden z-20`}>
        <div className={`absolute top-0 left-0 w-10 h-10 ${theme.bg} rounded-[1.25rem]`} />
      </div>

      {/* Icon dalam Notch (tidak berubah) */}
      <div className={`${theme.desc} absolute top-1 left-1 w-14 h-14 rounded-xl flex items-center justify-center z-30 overflow-hidden`}>
        <img src={icon} alt={iconAlt} className="w-6 h-6 sm:w-8 sm:h-8 object-contain" />
      </div>

      {/* Badge "Dipilih" (tidak berubah) */}
      {selected && (
        <div className="absolute top-1 right-1 z-40 flex items-center gap-2">
          <Badge
            className="mt-1"
            label="Dipilih"
            icon={CheckCircleIcon}
            tone="default"
            variant="outline"
            size="small"
          />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 pl-14 pt-1 flex-1 flex flex-col justify-center">
        <h4 className={`text-lg sm:text-xl text-center font-extrabold leading-snug mb-2 ${resolvedTitleColor}`}>
          {title}
        </h4>
        <p className={`text-xs sm:text-sm text-center leading-relaxed line-clamp-2 ${resolvedDescColor}`}>
          {description}
        </p>
      </div>
    </div>
  </button>
);
}

export default CategoryCard;