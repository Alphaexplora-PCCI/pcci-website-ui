import { Link } from 'react-router';
import { Check, ExternalLink, ImagePlus, Loader2, Lock, Plus, X } from 'lucide-react';
import { useProfileEditorViewModel } from '../viewModels/useProfileEditorViewModel';
import { LedgerList } from '../../../shared/components/Ledger';
import { MemberRow } from '../../../shared/components/MemberRow';
import { MemberLogo } from '../../../shared/components/MemberLogo';
import { CTAButton } from '../../../shared/components/CTAButton';
import { Notice } from '../../../shared/components/Notice';
import { PanelSkeleton } from '../../../shared/components/Skeleton';
import { INDUSTRY_GROUPS } from '../../../shared/models/content/industries';
import { BUSINESS_TYPES, MARIKINA_BARANGAYS } from '../../../shared/models/content/barangays';
import type { BusinessType } from '../../../shared/models/types';

const Err = ({ msg }: { msg?: string }) => (msg ? <span className="mt-1 block text-sm font-medium text-maroon-700">{msg}</span> : null);

/** Portal › Business profile: edit the public directory listing. */
export const PortalProfile = () => {
  const vm = useProfileEditorViewModel();

  if (!vm.canEdit)
    return (
      <section className="rounded-2xl border border-line bg-white p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-slate" />
        {vm.terminated ? (
          <>
            <h2 className="mt-3 text-lg font-bold text-navy-900">Your membership has ended</h2>
            <p className="mt-1 text-slate">Your listing is no longer in the Members Directory. If you think this is a mistake, please contact the Secretariat.</p>
          </>
        ) : (
          <>
            <h2 className="mt-3 text-lg font-bold text-navy-900">Your directory profile unlocks when your membership is active</h2>
            <p className="mt-1 text-slate">Once activated, your business is published in the Members Directory and you can edit it here.</p>
          </>
        )}
        <div className="mt-5 flex justify-center"><CTAButton to="/portal/membership" tone="navy">View membership</CTAButton></div>
      </section>
    );

  if (vm.isLoading || !vm.draft || !vm.member) return <PanelSkeleton rows={5} />;
  const d = vm.draft;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void vm.save();
        }}
        className="space-y-6 rounded-2xl border border-line bg-white p-6 sm:p-8 xl:col-span-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Business profile</h2>
            <p className="text-sm text-slate">Shown publicly in the Members Directory.</p>
          </div>
          <Link to={`/members/${vm.member.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600">
            View public profile <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center gap-5">
          <MemberLogo member={{ businessName: vm.member.businessName, logoUrl: d.logoUrl }} size={72} />
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-surface">
              <ImagePlus className="h-4 w-4" /> Upload logo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => vm.setLogo(e.target.files?.[0] ?? null)} />
            </label>
            {d.logoUrl && <button type="button" onClick={() => vm.setLogo(null)} className="ml-3 text-sm font-semibold text-slate hover:text-maroon-700">Remove</button>}
            <p className="mt-1 text-xs text-slate">Square PNG, JPG or WebP · up to 2 MB</p>
            <Err msg={vm.errors.logoUrl} />
          </div>
        </div>

        <div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">
              Industry <span className="text-maroon-700">*</span>
            </span>
            <select
              value={d.industry}
              onChange={(e) => vm.set('industry', e.target.value)}
              className="field-input cursor-pointer"
              aria-invalid={vm.errors.industry ? true : undefined}
            >
              <option value="" disabled>
                Select your industry
              </option>
              {INDUSTRY_GROUPS.map((g) => (
                <optgroup key={g.numeral} label={`${g.numeral}. ${g.name}`}>
                  {g.sections.map((s) => (
                    <option key={s.code} value={s.name}>
                      {s.code}. {s.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <Err msg={vm.errors.industry} />
          {vm.legacyIndustry && !d.industry && (
            <span className="mt-1 block text-xs text-slate">Your listing currently shows “{vm.legacyIndustry}”. Choose the industry that fits best.</span>
          )}
          {vm.otherIndustry && (
            <label className="mt-3 block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">
                Please specify <span className="text-maroon-700">*</span>
              </span>
              <input
                value={d.industryOther}
                onChange={(e) => vm.set('industryOther', e.target.value)}
                maxLength={100}
                placeholder="e.g. Laundry services, event styling"
                className="field-input"
                aria-invalid={vm.errors.industryOther ? true : undefined}
              />
              <Err msg={vm.errors.industryOther} />
              <span className="mt-1 block text-xs text-slate">Shown as your industry in the Members Directory.</span>
            </label>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink">
                Barangay <span className="text-maroon-700">*</span>
              </span>
              <select
                value={d.barangay}
                onChange={(e) => vm.set('barangay', e.target.value)}
                className="field-input cursor-pointer"
                aria-invalid={vm.errors.barangay ? true : undefined}
              >
                <option value="" disabled>
                  Select your barangay
                </option>
                {MARIKINA_BARANGAYS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
            <Err msg={vm.errors.barangay} />
            {vm.legacyBarangay && !d.barangay && (
              <span className="mt-1 block text-xs text-slate">Your listing currently shows “Brgy. {vm.legacyBarangay}”. Choose the barangay where your business is.</span>
            )}
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Who you sell to</span>
            <select value={d.businessType} onChange={(e) => vm.set('businessType', e.target.value as BusinessType)} className="field-input cursor-pointer">
              {BUSINESS_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Tagline</span>
          <input value={d.tagline} onChange={(e) => vm.set('tagline', e.target.value)} maxLength={80} className="field-input" aria-invalid={vm.errors.tagline ? true : undefined} />
          <Err msg={vm.errors.tagline} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Business description</span>
          <textarea rows={5} value={d.description} onChange={(e) => vm.set('description', e.target.value)} className="field-input resize-y" aria-invalid={vm.errors.description ? true : undefined} />
          <Err msg={vm.errors.description} />
        </label>

        <div>
          <span className="mb-1.5 block text-sm font-semibold text-ink">Products & services</span>
          <div className="flex gap-2">
            <input
              value={vm.productInput}
              onChange={(e) => vm.setProductInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  vm.addProduct();
                }
              }}
              placeholder="Add a product or service"
              className="field-input"
            />
            <button type="button" onClick={vm.addProduct} className="grid h-[46px] w-12 shrink-0 place-items-center rounded-lg border border-line text-navy-900 hover:bg-surface" aria-label="Add product">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {d.products.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5 rounded-lg bg-surface py-1.5 pl-3 pr-1.5 text-sm font-medium text-ink">
                {p}
                <button type="button" onClick={() => vm.removeProduct(p)} className="grid h-6 w-6 place-items-center rounded text-slate hover:bg-white" aria-label={`Remove ${p}`}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Business address</span>
            <input value={d.address} onChange={(e) => vm.set('address', e.target.value)} className="field-input" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Phone</span>
            <input value={d.phone ?? ''} onChange={(e) => vm.set('phone', e.target.value || null)} className="field-input" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Public email</span>
            <input type="email" value={d.email ?? ''} onChange={(e) => vm.set('email', e.target.value || null)} className="field-input" aria-invalid={vm.errors.email ? true : undefined} />
            <Err msg={vm.errors.email} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Website</span>
            <input value={d.website ?? ''} onChange={(e) => vm.set('website', e.target.value || null)} placeholder="https://" className="field-input" aria-invalid={vm.errors.website ? true : undefined} />
            <Err msg={vm.errors.website} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-ink">Facebook page</span>
            <input value={d.facebook ?? ''} onChange={(e) => vm.set('facebook', e.target.value || null)} placeholder="https://facebook.com/…" className="field-input" aria-invalid={vm.errors.facebook ? true : undefined} />
            <Err msg={vm.errors.facebook} />
          </label>
        </div>

        <label className="block rounded-xl border border-gold-100 bg-gold-50 p-4">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Member-to-member perk <span className="font-normal text-slate">(optional)</span></span>
          <input value={d.perk ?? ''} onChange={(e) => vm.set('perk', e.target.value || null)} placeholder="e.g. 10% off for PCCI New Marikina members" className="field-input" />
          <span className="mt-1 block text-xs text-slate">Shows a “Member perk” badge on your listing.</span>
        </label>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <CTAButton type="submit" tone="navy" disabled={vm.status === 'saving'} icon={vm.status === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}>
            {vm.status === 'saving' ? 'Saving…' : 'Save changes'}
          </CTAButton>
          {vm.status === 'saved' && <span className="text-sm font-semibold text-green-700" role="status">Saved. Your public profile is updated.</span>}
          {vm.saveError && <span className="text-sm font-semibold text-maroon-700" role="alert">{vm.saveError}</span>}
        </div>
      </form>

      <aside className="xl:col-span-4">
        <div className="sticky top-24 space-y-3">
          <p className="text-sm font-semibold text-slate">Directory preview</p>
          {vm.preview && (
            <LedgerList className="rounded-2xl bg-white px-2">
              <MemberRow member={vm.preview} index={1} />
            </LedgerList>
          )}
          <Notice>Changes appear in the public directory as soon as you save.</Notice>
        </div>
      </aside>
    </div>
  );
};
