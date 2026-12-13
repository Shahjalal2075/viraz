// Simple placeholder shown while a dashboard page loads (used by loading.js files).
export function PageSkeleton() {
  return (
    <div className="grid animate-pulse gap-6" aria-busy="true" aria-label="Loading">
      <div className="grid gap-2">
        <div className="h-7 w-56 rounded-md bg-muted" />
        <div className="h-4 w-40 rounded-md bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-28 rounded-xl bg-muted" />
        <div className="h-28 rounded-xl bg-muted" />
        <div className="h-28 rounded-xl bg-muted" />
      </div>
    </div>
  );
}
