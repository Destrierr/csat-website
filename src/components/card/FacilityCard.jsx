const colorThemes = {
  blue: "bg-sky-100",
  purple: "bg-violet-100",
  sky: "bg-sky-100",
  orange: "bg-amber-100",
  green: "bg-emerald-100",
  violet: "bg-violet-100",
};

function FacilityCard({
  icon,
  iconAlt = "",
  title,
  description,
  color = "blue",
  selected = false,
  onClick,
}) {
  const iconBg = colorThemes[color] ?? colorThemes.blue;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white border rounded-3xl p-6 flex flex-col items-center gap-3 transition-all active:scale-[0.99] ${
        selected
          ? "border-sky-400 ring-2 ring-sky-100"
          : "border-gray-100 hover:border-sky-200 hover:shadow-md"
      }`}
    >
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${iconBg}`}>
        <img src={icon} alt={iconAlt} className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
    </button>
  );
}

export default FacilityCard;