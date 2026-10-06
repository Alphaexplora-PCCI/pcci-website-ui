import { Loader2 } from 'lucide-react';

/** Suspense fallback while a page chunk loads. */
export const Loader = () => (
  <div className="grid min-h-[70vh] place-items-center bg-white" role="status" aria-live="polite">
    <span className="flex items-center gap-3 text-sm font-medium text-slate">
      <Loader2 className="h-5 w-5 animate-spin text-royal-600" /> Loading…
    </span>
  </div>
);
