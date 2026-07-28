function RatingOptionsSkeleton() {
  return (
    <div className="flex justify-center flex-wrap gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-3 p-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full animate-pulse bg-gray-200" />
          <div className="h-3 w-12 rounded-full animate-pulse bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

export default RatingOptionsSkeleton;