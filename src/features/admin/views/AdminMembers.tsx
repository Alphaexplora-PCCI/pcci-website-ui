import { Link } from 'react-router';
import { ArrowUpRight, Download, Star } from 'lucide-react';
import { useAdminMembersViewModel, MEMBER_FILTERS } from '../viewModels/useAdminMembersViewModel';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { daysUntil, formatDate } from '../../../shared/utils/format';
import { AdminPage, Blank, Btn, Loading, RuledList, SearchField, Tabs, Toolbar } from './adminUi';

/** Members: directory listings joined to portal accounts; renewals and featuring. */
export const AdminMembers = () => {
  const vm = useAdminMembersViewModel();
  return (
    <AdminPage title="Members" intro="Directory listings and their portal accounts. Feature members on the home page, send renewal reminders and list newly active members.">
      <Tabs label="Member filter" items={MEMBER_FILTERS.map((f) => ({ ...f, count: vm.counts[f.id] }))} value={vm.filter} onChange={vm.setFilter} />
      <Toolbar>
        <SearchField value={vm.query} onChange={vm.setQuery} placeholder="Search business, industry or email" />
        <Btn tone="ghost" size="sm" onClick={vm.exportCsv} disabled={!vm.visible.length} className="self-start sm:self-auto">
          <Download className="h-4 w-4" /> Export CSV
        </Btn>
      </Toolbar>

      <div className="mt-6">
        {vm.isLoading ? (
          <Loading />
        ) : vm.visible.length === 0 ? (
          <Blank title="No members here" />
        ) : (
          <RuledList>
            {vm.visible.map((r) => {
              const name = vm.nameOf(r);
              const acc = r.account;
              const days = daysUntil(acc?.expiresOn ?? null);
              return (
                <li key={r.key} className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-3 py-4 lg:grid-cols-[3rem_1fr_12rem_17rem] lg:items-center lg:gap-x-5">
                  {r.member ? <MemberLogo member={r.member} size={48} /> : <span className="grid h-12 w-12 place-items-center rounded-full border border-dashed border-line text-xs text-slate">New</span>}
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-display text-lg font-bold text-night">
                      <span className="truncate">{name}</span>
                      {r.member?.featured && <Star className="h-4 w-4 shrink-0 fill-gold-400 text-gold-400" aria-label="Featured" />}
                    </p>
                    <p className="truncate text-sm text-slate">
                      {r.member ? `${r.member.industry} · Brgy. ${r.member.barangay} · since ${r.member.memberSince}` : 'Not in the directory yet'}
                      {acc?.memberId ? ` · ${acc.memberId}` : ''}
                    </p>
                  </div>
                  <div className="col-start-2 text-sm lg:col-start-auto">
                    {acc ? (
                      <>
                        <StatusBadge status={acc.status} />
                        {acc.expiresOn && (
                          <p className={`mt-1 ${vm.isDue(r) || acc.status === 'EXPIRED' ? 'font-semibold text-coral' : 'text-slate'}`}>
                            {acc.status === 'EXPIRED'
                              ? `Expired ${formatDate(acc.expiresOn)}`
                              : days !== null && days <= 30
                                ? `Due ${formatDate(acc.expiresOn, { month: 'short', day: 'numeric' })} · ${days} ${days === 1 ? 'day' : 'days'} left`
                                : `Valid until ${formatDate(acc.expiresOn)}`}
                          </p>
                        )}
                      </>
                    ) : (
                      <span className="text-slate">No portal account</span>
                    )}
                  </div>
                  <div className="col-start-2 flex flex-wrap items-center gap-2 lg:col-start-auto lg:justify-end">
                    {acc && (vm.isDue(r) || acc.status === 'EXPIRED') && (
                      <Btn size="sm" tone="primary" busy={vm.busy === `remind-${r.key}`} onClick={() => void vm.remind(r)}>
                        Send reminder
                      </Btn>
                    )}
                    {!r.member && acc?.status === 'ACTIVE' && (
                      <Btn size="sm" tone="gold" busy={vm.busy === `list-${r.key}`} onClick={() => void vm.list(r)}>
                        Add to directory
                      </Btn>
                    )}
                    {r.member && (
                      <>
                        <Btn size="sm" tone="ghost" busy={vm.busy === `feat-${r.key}`} onClick={() => void vm.toggleFeatured(r)}>
                          {r.member.featured ? 'Unfeature' : 'Feature'}
                        </Btn>
                        <Link to={`/members/${r.member.slug}`} className="grid h-9 w-9 place-items-center rounded-full text-slate hover:bg-surface hover:text-night" aria-label={`Open ${name}’s public profile`}>
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </RuledList>
        )}
      </div>
    </AdminPage>
  );
};
