export default function PosLoading() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-slate-200" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="h-44 rounded-2xl bg-white border border-slate-200"
          />
        ))}
      </div>
    </div>
  );
}

