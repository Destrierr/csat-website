function FacilityCardSkeleton() {
  return (
    <div className="w-full bg-white border border-gray-100 rounded-3xl p-6 flex flex-col items-center gap-3">
      <div className="w-14 h-14 rounded-full animate-pulse bg-gray-200" />
      <div className="h-5 w-2/3 rounded-full animate-pulse bg-gray-200" />
      <div className="flex flex-col items-center gap-1.5 w-full">
        <div className="h-3 w-5/6 rounded-full animate-pulse bg-gray-200" />
        <div className="h-3 w-3/5 rounded-full animate-pulse bg-gray-200" />
      </div>
    </div>
  );
}

export default FacilityCardSkeleton;