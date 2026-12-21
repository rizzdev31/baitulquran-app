export function DonationLoading({ title }: { title: string }) {
  return (
    <main role="status" aria-busy="true" className="min-h-[60vh] bg-[#F4F7FB] px-4 py-12 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-medium text-slate-700">{title}</p>
        <div aria-hidden="true" className="mt-4 grid gap-5 motion-safe:animate-pulse lg:grid-cols-[3fr_2fr]">
          <div className="h-64 rounded-2xl bg-slate-200" />
          <div className="h-56 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </main>
  );
}
