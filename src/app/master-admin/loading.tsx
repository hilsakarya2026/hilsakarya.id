export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-xl bg-slate-200" />
        <div className="h-4 w-80 rounded-lg bg-slate-200/70" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-white border border-slate-200 p-5"
          >
            <div className="h-3 w-24 rounded bg-slate-200 mb-3" />
            <div className="h-7 w-28 rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white border border-slate-200" />
    </div>
  );
}

