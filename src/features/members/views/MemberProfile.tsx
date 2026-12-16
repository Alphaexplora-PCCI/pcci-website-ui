import { memo, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowUpRight, BadgeCheck, Globe, Link2, Mail, MapPin, Phone, Star } from 'lucide-react';
import { useMemberProfileViewModel, useShareMemberViewModel } from '../viewModels/useMembersViewModel';
import { ShareButton, ShareSheet } from './ShareMember';
import { useInView } from '../../../shared/hooks/useInView';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { Notice } from '../../../shared/components/Notice';
import { EmptyState } from '../../../shared/components/EmptyState';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Loader } from '../../../shared/components/Loader';
import { Seal } from '../../../shared/components/Seal';
import { industryLabel } from '../../../shared/utils/format';
import { CertificateFrame, CertificateGrid, SinceStamp } from '../../../shared/components/MemberCertificates';

/** "https://www.example.ph/" → "example.ph" (shorter, and it wraps well on a phone). */
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/** The small heading of each part of the details box. */
const SectionLabel = ({ id, children, tone = 'blue' }: { id: string; children: ReactNode; tone?: 'blue' | 'gold' }) => (
  <h2 id={id} className={`text-[12px] font-bold tracking-[0.16em] uppercase ${tone === 'gold' ? 'text-[#7a5200]' : 'text-cobalt-deep'}`}>
    {children}
  </h2>
);

/**
 * A member's public profile, styled like their membership certificate in the
 * directory: the certificate itself on top (logo, name, tagline,
 * classification, the "member since" stamp and the chamber's seal), then the
 * perk, the business and its contacts together in one certificate (each
 * part ruled off from the next), and more
 * certificates from the same industry underneath.
 */
export const MemberProfile = memo(() => {
  const { slug = '' } = useParams();
  // Related members load only when the visitor gets near the end of the profile.
  const { ref: endRef, inView: nearEnd } = useInView();
  const vm = useMemberProfileViewModel(slug, nearEnd);
  const share = useShareMemberViewModel(vm.member);

  if (vm.isLoading) return <Loader />;
  if (!vm.member)
    return (
      <div className="bg-paper px-5 pt-36 pb-24">
        <EmptyState title="Member not found" body="This profile may be unpublished or the link is incorrect." action={<CTAButton to="/members">Back to directory</CTAButton>} />
      </div>
    );

  const m = vm.member;
  const contacts = [
    { icon: MapPin, label: 'Address', value: m.address || `Brgy. ${m.barangay}, Marikina City`, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.address || `${m.barangay}, Marikina City`)}` },
    { icon: Phone, label: 'Phone', value: m.phone, href: m.phone ? `tel:${m.phone.replace(/\s/g, '')}` : undefined },
    { icon: Mail, label: 'Email', value: m.email, href: m.email ? `mailto:${m.email}` : undefined },
    { icon: Globe, label: 'Website', value: m.website, href: m.website ?? undefined },
    { icon: Link2, label: 'Facebook', value: m.facebook, href: m.facebook ?? undefined },
  ].filter((c) => c.value);

  return (
    <div className="w-full bg-paper pt-[68px] pb-24">
      <div className="container-page">
        <div className="mt-6 flex items-center justify-between gap-3">
          <Link to="/members" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt-deep hover:text-night">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Members directory
          </Link>
          <ShareButton vm={share} />
        </div>
        <ShareSheet vm={share} name={m.businessName} />

        {/* The certificate */}
        <CertificateFrame as="header" className="mt-5" innerClassName="px-4 pt-16 pb-7 sm:px-12 sm:pt-12" ribbon={m.perk ? '★ Member perk' : undefined} ribbonSize="lg">
          <div className="flex flex-col items-center text-center">
            <p className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.18em] text-cobalt-deep uppercase sm:text-[11px] sm:tracking-[0.2em]">
              <Seal size={26} className="shrink-0" />
              <span>
                PCCI New Marikina<span className="hidden sm:inline"> · </span>
                <span className="block sm:inline">Member business</span>
              </span>
            </p>
            <MemberLogo member={m} size={88} className="mt-6 sm:mt-7" />
            <h1 className="mt-5 max-w-3xl font-display text-[clamp(1.75rem,8vw,2.875rem)] leading-[1.05] font-extrabold tracking-[-0.02em] break-words text-night">{m.businessName}</h1>
            {m.tagline && <p className="mt-3 max-w-2xl text-[17px] text-slate italic sm:text-lg">“{m.tagline}”</p>}
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px] text-ink sm:text-[14px]">
              <li className="border border-cobalt-deep/25 bg-white px-3 py-1 font-bold">{industryLabel(m)}</li>
              <li className="border border-cobalt-deep/25 bg-white px-3 py-1">Brgy. {m.barangay}</li>
              <li className="border border-cobalt-deep/25 bg-white px-3 py-1">{m.businessType}</li>
            </ul>
          </div>

          {/* Signature line and the stamp */}
          <div className="mt-8 flex flex-col items-center gap-5 border-t border-cobalt-deep/20 pt-6 text-center sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pt-5 sm:text-left">
            <p className="flex min-w-0 items-start gap-2.5 text-left text-[12.5px] text-slate sm:items-center sm:text-[13px]">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-cobalt-deep sm:mt-0" aria-hidden />
              <span>
                <span className="block font-semibold text-night">Verified, dues-paying member</span>
                Listed in the Marikina business register by the Secretariat
              </span>
            </p>
            <SinceStamp year={m.memberSince} className="order-first my-2 shrink-0 scale-[1.4] sm:order-none sm:my-0 sm:mr-3 sm:-mb-2 sm:scale-[1.7]" />
          </div>
        </CertificateFrame>

        {m.isPlaceholder && (
          <Notice tone="sample" className="mt-6">
            Sample profile for layout. Members edit their own profiles in the Member Portal.
          </Notice>
        )}

        {/* The details, all in one certificate, each part ruled off from the next */}
        <CertificateFrame className="mt-8" innerClassName="divide-y divide-cobalt-deep/30">
          {m.perk && (
            <section aria-labelledby="perk-title" className="flex gap-4 bg-gold-50/80 px-6 py-5 sm:px-8">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-400 text-night">
                <Star className="h-5 w-5 fill-current" aria-hidden />
              </span>
              <div>
                <SectionLabel id="perk-title" tone="gold">
                  Member-to-member perk
                </SectionLabel>
                <p className="mt-1 font-display text-[20px] leading-snug font-extrabold text-night">{m.perk}</p>
                <p className="mt-1 text-sm text-slate">Show your PCCI New Marikina digital member ID to avail.</p>
              </div>
            </section>
          )}

          <div className="grid divide-y divide-cobalt-deep/30 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="divide-y divide-cobalt-deep/30 lg:col-span-8">
              <section aria-labelledby="about-title" className="px-6 py-6 sm:px-8">
                <SectionLabel id="about-title">About the business</SectionLabel>
                <p className="mt-3 text-[16px] leading-relaxed text-ink/80">{m.description}</p>
              </section>
              {m.products.length > 0 && (
                <section aria-labelledby="products-title" className="px-6 py-6 sm:px-8">
                  <SectionLabel id="products-title">Products &amp; services</SectionLabel>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {m.products.map((p) => (
                      <li key={p} className="border border-cobalt-deep/25 bg-white px-3 py-1.5 text-[14px] font-medium text-ink">
                        {p}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <section aria-labelledby="contact-title" className="px-6 py-6 sm:px-8 lg:col-span-4">
              <SectionLabel id="contact-title">Contact</SectionLabel>
              <ul className="mt-2 divide-y divide-cobalt-deep/15">
                {contacts.map((c) => (
                  <li key={c.label} className="flex gap-3 py-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-mist text-cobalt-deep">
                      <c.icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold tracking-[0.12em] text-slate uppercase">{c.label}</span>
                      <a
                        href={c.href}
                        target={c.href?.startsWith('http') ? '_blank' : undefined}
                        rel="noreferrer"
                        className="text-[15px] font-semibold [overflow-wrap:anywhere] text-night hover:text-cobalt-deep"
                      >
                        {c.label === 'Website' || c.label === 'Facebook' ? displayUrl(c.value!) : c.value}
                        {c.href?.startsWith('http') && <ArrowUpRight className="ml-1 inline h-3.5 w-3.5 align-[-1px] opacity-60" aria-hidden />}
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
              {m.email && (
                <div className="mt-3">
                  <CTAButton tone="navy" fullWidth icon={<Mail className="h-4 w-4" />} onClick={() => (window.location.href = `mailto:${m.email}`)}>
                    Email this business
                  </CTAButton>
                </div>
              )}
            </section>
          </div>
        </CertificateFrame>

        <div ref={endRef} aria-hidden />
        {vm.related.length > 0 && (
          <section className="mt-16" aria-labelledby="related-members">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-2 border-night pb-3">
              <h2 id="related-members" className="font-display text-[28px] font-extrabold text-night">
                More in {industryLabel(m)}
              </h2>
              <Link to="/members" className="inline-flex items-center gap-1.5 text-sm font-bold text-cobalt-deep hover:text-night">
                Whole directory <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <CertificateGrid members={vm.related} />
          </section>
        )}
      </div>
    </div>
  );
});
MemberProfile.displayName = 'MemberProfile';
