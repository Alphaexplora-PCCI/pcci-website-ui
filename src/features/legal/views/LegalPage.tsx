import { memo } from 'react';
import { Link } from 'react-router';
import { useLegalViewModel, type LegalKind } from '../viewModels/useLegalViewModel';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Notice } from '../../../shared/components/Notice';
import { LegalDocumentBody } from '../../../shared/components/LegalDocumentBody';

/** Privacy Policy or Terms and Conditions: a contents list beside the document. */
const LegalPage = ({ kind }: { kind: LegalKind }) => {
  const vm = useLegalViewModel(kind);
  return (
    <div className="w-full bg-paper">
      <PageHeader crumb={vm.doc.title} title={vm.doc.title} intro={vm.doc.intro} />
      <div className="container-page grid gap-10 pb-24 pt-6 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="text-sm text-slate">Last updated {vm.updatedLabel}</p>
            <nav aria-label="Contents" className="mt-5 hidden lg:block">
              <p className="text-xs font-semibold tracking-wide text-slate uppercase">Contents</p>
              <ol className="mt-3 space-y-2 text-sm">
                {vm.toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="text-ink hover:text-royal-600 hover:underline">
                      {t.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <p className="mt-6 text-sm text-slate">
              See also the{' '}
              <Link to={vm.other.to} className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                {vm.other.label}
              </Link>
              . Questions? Email{' '}
              <a href={`mailto:${vm.email}`} className="font-semibold text-royal-600 underline-offset-4 hover:underline">
                {vm.email}
              </a>
              .
            </p>
          </div>
        </aside>
        <div className="max-w-3xl lg:col-span-8">
          {vm.isDraft && (
            <Notice tone="sample" className="mb-8">
              Draft under review by the chamber. Highlighted parts are still to be confirmed.
            </Notice>
          )}
          <LegalDocumentBody doc={vm.doc} />
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicy = memo(() => <LegalPage kind="privacy" />);
PrivacyPolicy.displayName = 'PrivacyPolicy';

export const Terms = memo(() => <LegalPage kind="terms" />);
Terms.displayName = 'Terms';
