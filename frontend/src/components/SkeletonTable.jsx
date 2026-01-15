export default function SkeletonTable() {
  return (
    <div className="rounded-2xl bg-[#0F172A] p-6 animate-pulse">
      <div className="h-6 w-1/3 bg-gray-700 rounded mb-4"></div>

      {[1,2,3,4,5].map((i) => (
        <div key={i} className="flex justify-between border-b border-gray-700 py-4">
          <div className="w-1/4 h-4 bg-gray-700 rounded"></div>
          <div className="w-1/4 h-4 bg-gray-700 rounded"></div>
          <div className="w-1/5 h-4 bg-gray-700 rounded"></div>
        </div>
      ))}
    </div>
  );
}
