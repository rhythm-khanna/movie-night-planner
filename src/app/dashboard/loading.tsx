export default function LoadingDashboard() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-9 w-56 rounded bg-surface-2" />
          <div className="h-4 w-64 rounded bg-surface-2" />
        </div>
        <div className="h-10 w-44 rounded-lg bg-surface-2" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-surface-2" />
        ))}
      </div>

      <div className="space-y-3">
        <div className="h-6 w-32 rounded bg-surface-2" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 rounded-xl bg-surface-2" />
          ))}
        </div>
      </div>
    </div>
  );
}
