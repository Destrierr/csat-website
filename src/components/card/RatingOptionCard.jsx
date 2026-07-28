function RatingStarOption({ icon, label, value, filled, isActive, onSelect }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col items-center gap-3 p-3 rounded-2xl transition-all active:scale-90 ${
        filled ? "" : "hover:bg-gray-50"
      }`}
    >
      <img
        src={icon}
        alt={label}
        className={`w-16 h-16 sm:w-20 sm:h-20 transition-transform duration-300 ease-out group-hover:scale-125 group-hover:-translate-y-1 group-hover:animate-wiggle ${
          filled ? "scale-125 -translate-y-1" : "grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100"
        }`}
      />
      <span
        className={`text-sm text-center leading-tight transition-colors duration-200 ${
          isActive
            ? "text-sky-600 font-semibold"
            : "text-gray-600"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

export default RatingStarOption;