import { memo } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, BadgePercent, Calendar, Globe, Link2, Mail, MapPin, Phone } from 'lucide-react';
import { useMemberProfileViewModel } from '../viewModels/useMembersViewModel';
import { useInView } from '../../../shared/hooks/useInView';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { LedgerList } from '../../../shared/components/Ledger';
import { MemberRow } from '../../../shared/components/MemberRow';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Loader } from '../../../shared/components/Loader';
import { Gear } from '../../../shared/components/Gear';
import { industryLabel } from '../../../shared/utils/format';

/** Public member profile page. */
export const MemberProfile = memo(() => {
  const { slug = '' } = useParams();
  // Related members load only when the visitor gets near the end of the profile.
  const { ref: endRef, inView: nearEnd } = useInView();
  const vm = useMemberProfileViewModel(slug, nearEnd);

  if (vm.isLoading) return <Loader />;
  if (!vm.member)
    return (
      <div className="bg-surface px-5 pb-24 pt-36">
        <EmptyState title="Member not found" body="This profile may be unpublished or the link is incorrect." action={<CTAButton to="/members">Back to directory</CTAButton>} />
      </div>
    );

  const m = vm.member;
  const contacts = [
    { icon: MapPin, label: 'Address', value: m.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.address)}` },
    { icon: Phone, label: 'Phone', value: m.phone, href: m.phone ? `tel:${m.phone.replace(/\s/g, '')}` : undefined },
    { icon: Mail, label: 'Email', value: m.email, href: m.email ? `mailto:${m.email}` : undefined },
    { icon: Globe, label: 'Website', value: m.website, href: m.website ?? undefined },
    { icon: Link2, label: 'Facebook', value: m.facebook, href: m.facebook ?? undefined },
  ].filter((c) => c.value);

  return (
    <div className="w-full bg-surface pb-24">
      {/* Banner */}
      <div className="relative h-56 overflow-hidden bg-navy-900 sm:h-64">
        <Gear size={520} className="pointer-events-none absolute -right-32 -top-40 text-white/[0.05]" turns={60} />
      </div>
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="relative -mt-16 rounded-2xl border border-line bg-white p-6 sm:p-8">
          <Link to="/members" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> Members directory
          </Link>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <MemberLogo member={m} size={88} className="ring-4 ring-white" />
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">{m.businessName}</h1>
              <p className="mt-1 text-lg text-slate">{m.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-royal-50 px-3 py-1 font-semibold text-royal-600">{industryLabel(m)}</span>
                <span className="rounded-full bg-surface px-3 py-1 font-semibold text-slate">{m.businessType}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1 font-semibold text-slate"><MapPin className="h-3.5 w-3.5" />{m.barangay}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1 font-semibold text-slate"><Calendar className="h-3.5 w-3.5" />Member since {m.memberSince}</span>
              </div>
            </div>
          </div>
          {m.isPlaceholder && <Notice tone="sample" className="mt-6">Sample profile for layout. Members edit their own profiles in the Member Portal.</Notice>}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {m.perk && (
              <div className="flex gap-4 rounded-2xl border border-gold-100 bg-gold-50 p-6">
                <BadgePercent className="h-7 w-7 shrink-0 text-gold-500" />
                <div>
                  <p className="font-display font-bold text-night">Member-to-member perk</p>
                  <p className="mt-1 text-lg font-bold text-navy-900">{m.perk}</p>
                  <p className="mt-1 text-sm text-slate">Show your PCCI New Marikina digital member ID to avail.</p>
                </div>
              </div>
            )}
            <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold text-night">About the business</h2>
              <p className="mt-3 leading-relaxed text-slate">{m.description}</p>
              <h3 className="mt-8 font-display text-lg font-bold text-night">Products & services</h3>
              <ul className="mt-3 border-b border-line">
                {m.products.map((p) => (
                  <li key={p} className="border-t border-line py-3 text-[15px] font-medium text-ink">
                    {p}
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-navy-900">Contact</h2>
              <ul className="mt-4 space-y-4">
                {contacts.map((c) => (
                  <li key={c.label} className="flex gap-3">
                    <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate" />
                    <span className="min-w-0">
                      <span className="block text-xs text-slate">{c.label}</span>
                      <a href={c.href} target={c.href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block break-words text-[15px] font-semibold text-navy-900 hover:text-royal-600">
                        {c.value}
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
              {m.email && (
                <div className="mt-6">
                  <CTAButton tone="navy" fullWidth icon={<Mail className="h-4 w-4" />} onClick={() => (window.location.href = `mailto:${m.email}`)}>
                    Email this business
                  </CTAButton>
                </div>
              )}
            </div>
          </aside>
        </div>

        <div ref={endRef} aria-hidden />
        {vm.related.length > 0 && (
          <section className="mt-14" aria-labelledby="related-members">
            <h2 id="related-members" className="font-display text-3xl font-extrabold text-night">More in {m.industry}</h2>
            <LedgerList className="mt-5">
              {vm.related.map((r, i) => <MemberRow key={r.id} member={r} index={i + 1} />)}
            </LedgerList>
          </section>
        )}
      </div>
    </div>
  );
});
MemberProfile.displayName = 'MemberProfile';
