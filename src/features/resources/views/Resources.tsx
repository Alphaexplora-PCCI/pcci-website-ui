import { LoadMoreSentinel } from '../../../shared/components/LoadMoreSentinel';
import { memo } from 'react';
import { Link } from 'react-router';
import { CalendarDays, Check, Download, FolderOpen, Globe, Loader2, Lock, MessageSquare, Search, ShieldCheck, X } from 'lucide-react';
import { fileLabel, useResourcesViewModel, type ResourceFilter } from '../viewModels/useResourcesViewModel';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { formatDate } from '../../../shared/utils/format';
import type { Resource } from '../../../shared/models/types';

/** Each file type in the colour people know it by. */
const TYPE_TONE: Record<string, string> = {
  PDF: 'bg-[#D93025]',
  DOC: 'bg-[#2B579A]',
  DOCX: 'bg-[#2B579A]',
  PPT: 'bg-[#C43E1C]',
  PPTX: 'bg-[#C43E1C]',
  XLS: 'bg-[#217346]',
  XLSX: 'bg-[#217346]',
};

/** A paper sheet with a folded corner and the file type on a coloured band. */
const FileSheet = ({ label }: { label: string }) => (
  <span className="relative block h-[72px] w-[58px] shrink-0" aria-hidden>
    <span className="absolute inset-0 rounded-md border border-line bg-white shadow-[0_6px_14px_-8px_rgba(11,22,64,0.35)] [clip-path:polygon(0_0,72%_0,100%_22%,100%_100%,0_100%)]" />
    <span className="absolute top-0 right-0 h-[22%] w-[28%] rounded-bl-md bg-line" />
    <span className="absolute inset-x-2 top-[38%] space-y-1">
      <span className="block h-[3px] rounded bg-line" />
      <span className="block h-[3px] w-3/4 rounded bg-line" />
    </span>
    <span className={`absolute bottom-2 -left-1.5 rounded px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white ${TYPE_TONE[label] ?? 'bg-slate'}`}>{label}</span>
  </span>
);

const FileCard = ({ r, vm }: { r: Resource; vm: ReturnType<typeof useResourcesViewModel> }) => {
  const members = r.access === 'members';
  const locked = members && !vm.isActiveMember;
  const noFile = r.hasFile === false;
  const msg = vm.messages[r.id];
  const label = fileLabel(r);
  return (
    <li className="group flex flex-col rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(11,22,64,0.35)]">
      <div className="flex gap-4">
        <FileSheet label={label} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => vm.setCategory(r.category)}
              className="rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-semibold text-cobalt-deep hover:bg-cobalt hover:text-white"
              title={`Show every file in ${r.category}`}
            >
              {r.category}
            </button>
            {members ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#7a5200]">
                <Lock className="h-3 w-3" aria-hidden /> Members only
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-semibold text-green-700">
                <Globe className="h-3 w-3" aria-hidden /> Free
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-[17px] leading-snug font-bold text-night">{r.title}</h3>
        </div>
      </div>
      {r.description && <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-ink/75">{r.description}</p>}

      <div className="mt-auto pt-4">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-3.5 text-[12.5px] text-slate">
          <span className="font-semibold text-ink">{noFile ? 'No file yet' : [label, r.size].filter(Boolean).join(' · ')}</span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden /> Updated {formatDate(r.updated)}
          </span>
        </p>
        <div className="mt-3.5">
          {noFile ? (
            <span className="inline-flex h-10 w-full items-center justify-center rounded-full border border-dashed border-line text-sm font-semibold text-slate">File coming soon</span>
          ) : locked ? (
            <Link
              to={vm.isSignedIn ? '/portal/membership' : '/login?next=/resources'}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-night/20 text-sm font-semibold text-night transition-colors hover:border-night hover:bg-night hover:text-white"
            >
              <Lock className="h-4 w-4" aria-hidden /> {vm.isSignedIn ? 'Renew to download' : 'Log in to download'}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => void vm.download(r)}
              disabled={vm.busyId === r.id}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-night text-sm font-semibold text-white transition-colors hover:bg-cobalt disabled:opacity-60"
            >
              {vm.busyId === r.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
              Download {label !== 'FILE' ? label : ''}
            </button>
          )}
          {msg && (
            <p className={`mt-2 text-center text-[13px] ${msg.ok ? 'text-green-700' : 'text-slate'}`} role="status">
              {msg.text}
            </p>
          )}
        </div>
      </div>
    </li>
  );
};

/** Who can download what, and what to do about it, beside the files. */
const AccessBox = ({ vm }: { vm: ReturnType<typeof useResourcesViewModel> }) =>
  vm.isActiveMember ? (
    <div className="rounded-2xl border border-green-700/20 bg-green-50 p-5">
      <p className="flex items-center gap-2 font-display text-[16px] font-bold text-green-700">
        <ShieldCheck className="h-5 w-5" aria-hidden /> You have full access
      </p>
      <p className="mt-1.5 text-sm text-ink/75">Your membership is active, so every file here, members-only ones included, is yours to download.</p>
    </div>
  ) : (
    <div className="rounded-2xl bg-night p-5 text-white">
      <p className="flex items-center gap-2 font-display text-[16px] font-bold">
        <Lock className="h-4 w-4 text-gold-400" aria-hidden /> Members-only files
      </p>
      <p className="mt-1.5 text-sm text-white/75">Seminar slides and some guides are for active members.</p>
      <div className="mt-4 flex flex-col gap-2">
        {vm.isSignedIn ? (
          <Link to="/portal/membership" className="inline-flex h-10 items-center justify-center rounded-full bg-gold-400 text-sm font-semibold text-night hover:bg-white">
            Check my membership
          </Link>
        ) : (
          <>
            <Link to="/login?next=/resources" className="inline-flex h-10 items-center justify-center rounded-full bg-gold-400 text-sm font-semibold text-night hover:bg-white">
              Member login
            </Link>
            <Link to="/join" className="inline-flex h-10 items-center justify-center rounded-full border border-white/30 text-sm font-semibold text-white hover:border-white">
              Become a member
            </Link>
          </>
        )}
      </div>
    </div>
  );

const CategoryList = ({ vm }: { vm: ReturnType<typeof useResourcesViewModel> }) => (
  <nav aria-label="File categories">
    <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-slate uppercase">Browse</p>
    <ul className="space-y-0.5">
      {vm.categories.map((c: ResourceFilter) => {
        const on = c === vm.category;
        return (
          <li key={c}>
            <button
              type="button"
              aria-current={on ? 'true' : undefined}
              onClick={() => vm.setCategory(c)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[14.5px] font-semibold transition-colors ${
                on ? 'bg-night text-white' : 'text-ink hover:bg-white'
              }`}
            >
              {c === 'All' ? 'All files' : c}
              {on && <Check className="h-4 w-4 text-gold-400" aria-hidden />}
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);

/**
 * Download Center: a search-first header, the categories down the side
 * (a row of chips on phones), who can download what, and the files as cards
 * with their type, size, date and one clear button.
 */
export const Resources = memo(() => {
  const vm = useResourcesViewModel();
  return (
    <div className="w-full bg-surface pt-[68px]">
      {/* Header: what this is, and the search */}
      <header className="relative overflow-hidden bg-night text-white">
        {/* A loose stack of files on the right (wide screens only). */}
        <div className="pointer-events-none absolute top-1/2 right-[8%] hidden -translate-y-1/2 lg:block" aria-hidden>
          <div className="relative h-[230px] w-[300px]">
            <span className="absolute top-6 left-0 -rotate-12 scale-[2.1] opacity-70">
              <FileSheet label="DOCX" />
            </span>
            <span className="absolute top-0 left-[110px] rotate-3 scale-[2.4]">
              <FileSheet label="PDF" />
            </span>
            <span className="absolute top-10 left-[220px] rotate-[14deg] scale-[2.1] opacity-70">
              <FileSheet label="PPTX" />
            </span>
          </div>
        </div>
        <div className="container-page relative py-12 sm:py-14">
          <p className="text-[12px] font-bold tracking-[0.18em] text-gold-400 uppercase">Download Center</p>
          <h1 className="mt-3 max-w-3xl font-display text-[34px] leading-[1.05] font-extrabold tracking-[-0.02em] sm:text-[48px]">Forms, guides and seminar files, in one place.</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/75">
            Membership forms, sponsorship decks and business permit guides are free. Seminar slides and some guides are for active members.
          </p>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mt-8 max-w-2xl">
            <label htmlFor="file-search" className="sr-only">
              Search files
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-slate" aria-hidden />
            <input
              id="file-search"
              type="search"
              value={vm.query}
              onChange={(e) => vm.setQuery(e.target.value)}
              placeholder="Search for a form, guide or seminar…"
              className="h-14 w-full rounded-full bg-white pr-12 pl-13 text-[16px] text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] placeholder:text-slate focus:ring-4 focus:ring-gold-400/50 focus:outline-none"
            />
            {vm.query && (
              <button type="button" onClick={() => vm.setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-4 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate hover:bg-surface hover:text-night">
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      </header>

      {/* Phones: categories as a row of chips */}
      <div className="no-scrollbar sticky top-[68px] z-20 flex gap-2 overflow-x-auto border-b border-line bg-surface/95 px-5 py-3 backdrop-blur lg:hidden">
        {vm.categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === vm.category}
            onClick={() => vm.setCategory(c)}
            className={`h-9 shrink-0 rounded-full px-4 text-sm font-semibold ${c === vm.category ? 'bg-night text-white' : 'border border-line bg-white text-ink'}`}
          >
            {c === 'All' ? 'All files' : c}
          </button>
        ))}
      </div>

      <div className="container-page grid gap-8 pt-8 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-10">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-6">
            <CategoryList vm={vm} />
            <AccessBox vm={vm} />
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-night pb-3">
            <h2 className="font-display text-[24px] font-extrabold text-night">
              {vm.query.trim() ? `Results for “${vm.query.trim()}”` : vm.category === 'All' ? 'All files' : vm.category}
            </h2>
            {!vm.isLoading && (
              <p className="text-sm text-slate">
                {vm.total} {vm.total === 1 ? 'file' : 'files'}
                {vm.filtered && (
                  <>
                    {' · '}
                    <button type="button" onClick={vm.clearFilters} className="font-semibold text-cobalt-deep hover:underline">
                      Show all
                    </button>
                  </>
                )}
              </p>
            )}
          </div>

          {vm.isPlaceholder && (
            <Notice tone="sample" className="mt-5">
              File list is sample data. The Secretariat will upload the actual documents.
            </Notice>
          )}
          <div className="mt-5 lg:hidden">
            <AccessBox vm={vm} />
          </div>

          {vm.isLoading ? (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy aria-label="Loading files">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="h-64 animate-pulse rounded-2xl bg-white/70" />
              ))}
            </ul>
          ) : vm.resources.length === 0 ? (
            <div className="mt-6">
              <EmptyState title="No files found" body="Try another search or category." />
            </div>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {vm.resources.map((r) => (
                <FileCard key={r.id} r={r} vm={vm} />
              ))}
            </ul>
          )}
          <LoadMoreSentinel list={vm.more} />

          {/* Can't find it? */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist text-cobalt-deep">
                <FolderOpen className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-display text-[17px] font-bold text-night">Can’t find the form you need?</p>
                <p className="mt-1 text-sm text-slate">Ask the Secretariat and we’ll send it to you, or add it here.</p>
              </div>
            </div>
            <Link to="/contact" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-night px-5 text-sm font-semibold text-white hover:bg-cobalt">
              <MessageSquare className="h-4 w-4" aria-hidden /> Ask the Secretariat
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
});
Resources.displayName = 'Resources';
