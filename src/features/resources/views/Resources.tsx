import { memo } from 'react';
import { Link } from 'react-router';
import { Download, FileText, Loader2, Lock, Search } from 'lucide-react';
import { useResourcesViewModel } from '../viewModels/useResourcesViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { formatDate } from '../../../shared/utils/format';

/** Resource & Download Center: public and member-only files. */
export const Resources = memo(() => {
  const vm = useResourcesViewModel();
  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="Resources"
        eyebrow="Resource & download center"
        title="Forms, guides and seminar materials"
        intro="Membership forms, sponsorship decks and business permit guides are free to download. Seminar slides and some guides are for active members."
        nextBg="var(--color-surface)"
      />
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-24 pt-4 sm:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:p-5 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search files</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
            <input type="search" value={vm.query} onChange={(e) => vm.setQuery(e.target.value)} placeholder="Search files" className="field-input pl-10" />
          </label>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1" role="tablist" aria-label="Filter by category">
            {vm.categories.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={c === vm.category}
                onClick={() => vm.setCategory(c)}
                className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold ${c === vm.category ? 'bg-navy-900 text-white' : 'border border-line text-ink hover:border-slate/40'}`}
              >
                {c === 'All' ? 'All files' : c}
              </button>
            ))}
          </div>
        </div>

        {!vm.isActiveMember && (
          <Notice className="mt-5">
            <span className="font-semibold">Members-only files</span> require an active membership.{' '}
            {vm.isSignedIn ? (
              <Link to="/portal/membership" className="font-semibold text-royal-600 underline">Check your membership</Link>
            ) : (
              <Link to="/login?next=/resources" className="font-semibold text-royal-600 underline">Log in</Link>
            )}{' '}
            to download them.
          </Notice>
        )}
        {vm.isPlaceholder && <Notice tone="sample" className="mt-3">File list is sample data — the Secretariat will upload the actual documents.</Notice>}

        {vm.isLoading ? (
          <div className="mt-6 space-y-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />)}</div>
        ) : vm.resources.length === 0 ? (
          <div className="mt-6"><EmptyState title="No files found" body="Try another search or category." /></div>
        ) : (
          <ul className="mt-6 space-y-3">
            {vm.resources.map((r) => {
              const locked = r.access === 'members' && !vm.isActiveMember;
              const msg = vm.messages[r.id];
              return (
                <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600">
                      <FileText className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-bold text-navy-900">{r.title}</h2>
                        {r.access === 'members' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2 py-0.5 text-xs font-semibold text-gold-500 ring-1 ring-gold-100">
                            <Lock className="h-3 w-3" /> Members only
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">Public</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-slate">{r.description}</p>
                      <p className="mt-1 text-xs text-slate">
                        {r.category} · {r.fileType} · {r.size} · Updated {formatDate(r.updated)}
                      </p>
                    </div>
                    {locked ? (
                      <Link to={vm.isSignedIn ? '/portal/membership' : '/login?next=/resources'} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-navy-900 hover:bg-surface">
                        <Lock className="h-4 w-4" /> {vm.isSignedIn ? 'Members only' : 'Log in to download'}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void vm.download(r)}
                        disabled={vm.busyId === r.id}
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60"
                      >
                        {vm.busyId === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download
                      </button>
                    )}
                  </div>
                  {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-green-700' : 'text-slate'}`} role="status">{msg.text}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
});
Resources.displayName = 'Resources';
