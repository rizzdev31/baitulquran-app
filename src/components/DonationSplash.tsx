import { BrandLogo } from './BrandLogo';

// Run as soon as the dialog is parsed, while the homepage is still loading.
const openSplash = `(() => {
  if (location.pathname !== '/' || location.hash) return;
  const dialog = document.getElementById('donation-splash');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  try {
    if (sessionStorage.getItem('bq-splash-seen')) return;
  } catch {}

  dialog.showModal();
  try { sessionStorage.setItem('bq-splash-seen', '1'); } catch {}

  setTimeout(() => {
    if (dialog.open) dialog.close();
  }, 4000);
})();`;

export function DonationSplash() {
  return (
    <>
      <dialog suppressHydrationWarning id="donation-splash" aria-label="Memuat beranda" className="donation-splash">
        <div>
          <BrandLogo className="mx-auto w-32 sm:w-36" />
          <span aria-hidden="true" className="mx-auto mt-3 block size-5 rounded-full border-2 border-slate-200 border-t-[#1554A8] motion-safe:animate-spin" />
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: openSplash }} />
    </>
  );
}
