// Shown instantly while an admin page checks the session and loads its data,
// so moving between admin pages never waits on a blank screen.
export default function AdminLoading() {
  return (
    <div className="max-w-5xl animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="h-3 w-28 rounded-full bg-night/10" />
      <div className="mt-4 h-14 w-2/3 rounded-2xl bg-night/10 md:h-20" />
      <div className="mt-4 h-5 w-1/2 rounded-full bg-night/10" />
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 rounded-[20px] border-2 border-night/10 bg-white/60" />
        ))}
      </div>
    </div>
  );
}
