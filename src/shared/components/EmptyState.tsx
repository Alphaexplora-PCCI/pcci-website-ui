import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

export const EmptyState = ({ title, body, action, icon }: { title: string; body?: string; action?: ReactNode; icon?: ReactNode }) => (
  <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
    <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-surface text-slate">{icon ?? <SearchX className="h-6 w-6" />}</span>
    <p className="mt-4 text-lg font-bold text-navy-900">{title}</p>
    {body && <p className="mx-auto mt-1 max-w-md text-slate">{body}</p>}
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);
