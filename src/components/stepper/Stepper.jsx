import { CheckIcon } from "@heroicons/react/24/solid";

function Stepper({ steps, currentStep }) {
  return (
    <div className="w-full">
      {/* Versi desktop/tablet: circle + connecting line + label */}
      <div className="hidden sm:flex items-start w-full">
        {steps.map((label, idx) => {
          const stepNumber = idx + 1;
          const isActive = stepNumber === currentStep;
          const isDone = stepNumber < currentStep;
          const isLast = stepNumber === steps.length;

          return (
            <div
              key={stepNumber}
              className={`flex items-center ${isLast ? "" : "flex-1"}`}
            >
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                    isActive
                      ? "bg-sky-500 border-sky-500 text-white ring-4 ring-sky-100 scale-110"
                      : isDone
                      ? "bg-sky-500 border-sky-500 text-white"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {isDone ? <CheckIcon className="w-4 h-4" /> : stepNumber}
                </div>
                <span
                  className={`text-xs text-center leading-tight max-w-22.5 transition-colors ${
                    isActive
                      ? "text-sky-600 font-semibold"
                      : isDone
                      ? "text-sky-500"
                      : "text-gray-400"
                  }`}
                >
                  {label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`flex-1 h-0.5 mx-2 mb-6 rounded-full transition-colors duration-300 ${
                    isDone ? "bg-sky-400" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Versi mobile: ringkas, cuma nomor + label langkah aktif */}
      <div className="flex sm:hidden items-center gap-3">
        <div className="flex items-center gap-1.5">
          {steps.map((_, idx) => {
            const stepNumber = idx + 1;
            const isActive = stepNumber === currentStep;
            const isDone = stepNumber < currentStep;
            return (
              <span
                key={stepNumber}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-6 bg-sky-500"
                    : isDone
                    ? "w-1.5 bg-sky-400"
                    : "w-1.5 bg-gray-200"
                }`}
              />
            );
          })}
        </div>
        <span className="text-xs font-semibold text-sky-600 whitespace-nowrap">
          Langkah {currentStep}/{steps.length} · {steps[currentStep - 1]}
        </span>
      </div>
    </div>
  );
}

export default Stepper;