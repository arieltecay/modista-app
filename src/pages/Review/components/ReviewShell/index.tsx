import type { ReviewShellProps } from './types';

/** Frame of the review pages: they are mounted without the site layout (no trackers), so they bring their own. */
export const ReviewShell = ({ children }: ReviewShellProps) => (
  <div className="min-h-screen bg-atelier-canvas px-4 py-8 sm:py-14">
    <main className="mx-auto max-w-lg">
      <p className="mb-6 text-center font-atelier-serif text-xl font-semibold text-atelier-primary">Modista App</p>
      <div className="rounded-3xl border border-atelier-sage/10 bg-white p-6 shadow-[0_4px_28px_rgba(91,114,99,0.12)] sm:p-8">
        {children}
      </div>
    </main>
  </div>
);
