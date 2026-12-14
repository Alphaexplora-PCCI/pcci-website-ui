import { Link } from 'react-router';
import { memo } from 'react';
import { Loader2, Send } from 'lucide-react';
import { useContactViewModel, SUBJECTS } from '../viewModels/useContactViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';

const Err = ({ msg }: { msg?: string }) => (msg ? <span className="mt-1 block text-sm font-medium text-maroon-700">{msg}</span> : null);

/** Contact page: office details, map and inquiry form. */
export const Contact = memo(() => {
  const vm = useContactViewModel();
  const site = vm.siteConfig;
  const items = [
    { label: 'Office', value: site.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}` },
    { label: 'Email', value: site.email, href: site.email ? `mailto:${site.email}` : undefined },
    { label: 'Phone', value: site.phone, href: site.phone ? `tel:${site.phone}` : undefined },
    { label: 'Office hours', value: site.officeHours },
  ];

  return (
    <div className="w-full bg-surface">
      <PageHeader crumb="Contact" title="Get in touch with the chamber" intro="Questions about membership, events, sponsorships or advocacy concerns? Send us a message and the Secretariat will respond." nextBg="var(--color-surface)" />
      <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 pb-24 pt-4 sm:px-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          {/* Contact details as a ruled ledger, no icon tiles */}
          <dl className="border-b border-night/15">
            {items.map((it) => (
              <div key={it.label} className="grid grid-cols-[5rem_1fr] sm:grid-cols-[6.5rem_1fr] gap-4 border-t border-night/15 py-4">
                <dt className="pt-0.5 text-sm font-semibold text-slate">{it.label}</dt>
                <dd className="min-w-0">
                  {it.value ? (
                    it.href ? (
                      <a href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="block font-display text-base leading-snug font-bold break-words text-night hover:text-cobalt sm:text-lg">
                        {it.value}
                      </a>
                    ) : (
                      <span className="block font-display text-base leading-snug font-bold text-night sm:text-lg">{it.value}</span>
                    )
                  ) : (
                    <span className="block text-slate italic">To be announced</span>
                  )}
                </dd>
              </div>
            ))}
            <div className="grid grid-cols-[5rem_1fr] sm:grid-cols-[6.5rem_1fr] gap-4 border-t border-night/15 py-4">
              <dt className="pt-0.5 text-sm font-semibold text-slate">Social</dt>
              <dd className="text-[15px] text-ink">
                {site.socials.map((soc, i) => (
                  <span key={soc.label}>
                    {i > 0 && <span className="text-slate"> · </span>}
                    {soc.url ? (
                      <a href={soc.url} target="_blank" rel="noreferrer" className="font-semibold text-cobalt hover:text-night">
                        {soc.label}
                      </a>
                    ) : (
                      <span>
                        {soc.label} <span className="text-slate italic">(link to follow)</span>
                      </span>
                    )}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <div className="overflow-hidden rounded-[22px] bg-white">
            <iframe title="Map: Marikina City Hall" src={vm.mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-72 w-full border-0" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            {vm.status === 'sent' ? (
              <div>
                <Notice tone="success">
                  <p className="font-semibold">Thank you. Your inquiry has been sent.</p>
                  <p className="mt-1 text-slate">Reference no. <span className="font-semibold text-ink">{vm.reference}</span>. The Secretariat will reply to {vm.values.email}.</p>
                </Notice>
                <div className="mt-5"><CTAButton tone="outline" onClick={vm.reset} icon={false}>Send another message</CTAButton></div>
              </div>
            ) : (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  void vm.submit();
                }}
              >
                <h2 className="text-2xl font-bold text-navy-900">Send an inquiry</h2>
                <p className="mb-6 mt-1 text-[15px] text-slate">The Secretariat will reply to you by email.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="mb-1.5 block text-sm font-semibold text-ink">Full name <span className="text-maroon-700">*</span></span>
                    <input value={vm.values.name} onChange={(e) => vm.setField('name', e.target.value)} autoComplete="name" aria-invalid={vm.errors.name ? true : undefined} className="field-input" />
                    <Err msg={vm.errors.name} />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-semibold text-ink">Email <span className="text-maroon-700">*</span></span>
                    <input type="email" value={vm.values.email} onChange={(e) => vm.setField('email', e.target.value)} autoComplete="email" aria-invalid={vm.errors.email ? true : undefined} className="field-input" />
                    <Err msg={vm.errors.email} />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-semibold text-ink">Phone <span className="font-normal text-slate">(optional)</span></span>
                    <input type="tel" value={vm.values.phone} onChange={(e) => vm.setField('phone', e.target.value)} autoComplete="tel" aria-invalid={vm.errors.phone ? true : undefined} className="field-input" />
                    <Err msg={vm.errors.phone} />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-semibold text-ink">Subject</span>
                    <select value={vm.values.subject} onChange={(e) => vm.setField('subject', e.target.value)} className="field-input cursor-pointer">
                      {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-semibold text-ink">Message <span className="text-maroon-700">*</span></span>
                    <textarea rows={6} value={vm.values.message} onChange={(e) => vm.setField('message', e.target.value)} aria-invalid={vm.errors.message ? true : undefined} className="field-input resize-y" />
                    <Err msg={vm.errors.message} />
                  </label>
                </div>
                <label className="mt-5 flex items-start gap-3 text-sm text-slate">
                  <input type="checkbox" checked={vm.consent} onChange={(e) => vm.setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-royal-600" />
                  <span>I consent to PCCI New Marikina processing my personal information to respond to this inquiry, in accordance with the Data Privacy Act of 2012 (RA 10173) and the{' '}
                    <Link to="/privacy" target="_blank" className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                <Err msg={vm.errors.consent} />
                <div className="mt-6">
                  <CTAButton type="submit" tone="navy" size="lg" disabled={vm.status === 'sending'} icon={vm.status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}>
                    {vm.status === 'sending' ? 'Sending…' : 'Send inquiry'}
                  </CTAButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
Contact.displayName = 'Contact';
