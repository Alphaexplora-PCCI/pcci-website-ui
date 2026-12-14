import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { memo } from 'react';
import { Link } from 'react-router';
import { Download, Loader2, Lock, Search } from 'lucide-react';
import { useResourcesViewModel } from '../viewModels/useResourcesViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { formatDate } from '../../../shared/utils/format';
import { LedgerItem, LedgerList } from '../../../shared/components/Ledger';
import { LedgerSkeleton } from '../../../shared/components/Skeleton';

/** Resource & Download Center: public and member-only files. */
export const Resources = memo(() => {
  const vm = useResourcesViewModel();
  return (
    <div className="w-full bg-surface">
      <PageHeader
        crumb="Resources"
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
        {vm.isPlaceholder && <Notice tone="sample" className="mt-3">File list is sample data. The Secretariat will upload the actual documents.</Notice>}

        {vm.isLoading ? (
          <LedgerSkeleton count={4} aside label="Loading files" className="mt-6" />
        ) : vm.resources.length === 0 ? (
          <div className="mt-6"><EmptyState title="No files found" body="Try another search or category." /></div>
        ) : (
          <LedgerList className="mt-8">
            {vm.resources.map((r, i) => {
              const locked = r.access === 'members' && !vm.isActiveMember;
              const msg = vm.messages[r.id];
              const action = locked ? (
                <Link
                  to={vm.isSignedIn ? '/portal/membership' : '/login?next=/resources'}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-night/20 px-5 text-sm font-semibold text-night hover:border-night"
                >
                  <Lock className="h-4 w-4" /> {vm.isSignedIn ? 'Members only' : 'Log in'}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => void vm.download(r)}
                  disabled={vm.busyId === r.id}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-night px-5 text-sm font-semibold text-white hover:bg-cobalt disabled:opacity-60"
                >
                  {vm.busyId === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download
                </button>
              );
              return (
                <LedgerItem key={r.id} index={i + 1} delay={Math.min(i, 4) * 0.04} title={r.title} aside={<span className="hidden sm:block">{action}</span>}>
                  <p>{r.description}</p>
                  <p className="mt-1.5 text-sm text-ink">
                    {r.category} · {r.fileType} · {r.size} · Updated {formatDate(r.updated)} ·{' '}
                    {r.access === 'members' ? (
                      <span className="font-semibold text-gold-500">Members only</span>
                    ) : (
                      <span className="font-semibold text-green-700">Free download</span>
                    )}
                  </p>
                  <div className="mt-4 sm:hidden">{action}</div>
                  {msg && (
                    <p className={`mt-3 text-sm ${msg.ok ? 'text-green-700' : 'text-slate'}`} role="status">
                      {msg.text}
                    </p>
                  )}
                </LedgerItem>
              );
            })}
          </LedgerList>
        )}
        <LoadMoreSentinel list={vm.more} />
      </div>
    </div>
  );
});
Resources.displayName = 'Resources';
