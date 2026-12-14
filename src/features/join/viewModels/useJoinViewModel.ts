import { useCallback, useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useRegistrantForm } from '../../../shared/hooks/useRegistrantForm';
import { useMembershipTiers } from '../../../shared/hooks/useMembershipTiers';
import { fetchPillars, getRequiredDocuments, submitMembershipApplication } from '../../../shared/models/apiService';
import { errorMessage } from '../../../shared/models/http';
import type { MembershipApplication, Pillar, RequiredDocumentId, TierId } from '../../../shared/models/types';
import { validateUpload } from '../../../shared/utils/validation';

export type JoinStep = 'applicant' | 'documents' | 'review' | 'done';
const STEP_ORDER: JoinStep[] = ['applicant', 'documents', 'review', 'done'];

/**
 * ViewModel for the vetting-first membership application:
 * applicant + tier → document uploads → review & RA 10173 consent → PENDING_REVIEW.
 * No payment is taken here; a payment link is sent once approved.
 */
export const useJoinViewModel = () => {
  const { data: pillars } = useAsyncResource<Pillar[]>(fetchPillars, []);
  const { tiers } = useMembershipTiers();
  const requiredDocuments = getRequiredDocuments();

  const form = useRegistrantForm();
  const [businessName, setBusinessNameState] = useState('');
  const [businessError, setBusinessError] = useState<string | null>(null);
  const [tierId, setTierIdState] = useState<TierId | null>(null);
  const [tierError, setTierError] = useState<string | null>(null);
  const [docs, setDocs] = useState<Partial<Record<RequiredDocumentId, File>>>({});
  const [docErrors, setDocErrors] = useState<Partial<Record<RequiredDocumentId, string>>>({});
  const [consent, setConsentState] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [step, setStep] = useState<JoinStep>('applicant');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [application, setApplication] = useState<MembershipApplication | null>(null);

  const selectedTier = useMemo(() => tiers.find((t) => t.id === tierId) ?? null, [tiers, tierId]);

  const setBusinessName = (v: string) => {
    setBusinessNameState(v);
    if (businessError) setBusinessError(null);
  };
  const setTierId = (id: TierId) => {
    setTierIdState(id);
    setTierError(null);
  };
  const setDocument = (id: RequiredDocumentId, file: File | null) => {
    const err = file ? validateUpload(file) : undefined;
    setDocErrors((e) => ({ ...e, [id]: err }));
    setDocs((d) => {
      const next = { ...d };
      if (file && !err) next[id] = file;
      else delete next[id];
      return next;
    });
  };
  const setConsent = (v: boolean) => {
    setConsentState(v);
    if (v) setConsentError(null);
  };

  const submitApplicant = () => {
    const okForm = form.validateAll();
    const okBiz = businessName.trim().length >= 2;
    setBusinessError(okBiz ? null : 'Enter your registered business name (or your name for Associate membership).');
    setTierError(tierId ? null : 'Choose a membership tier.');
    if (okForm && okBiz && tierId) setStep('documents');
  };

  const submitDocuments = () => {
    const errs: Partial<Record<RequiredDocumentId, string>> = {};
    requiredDocuments.forEach((d) => {
      if (!docs[d.id]) errs[d.id] = docErrors[d.id] ?? 'This document is required.';
    });
    setDocErrors(errs);
    if (Object.keys(errs).length === 0) setStep('review');
  };

  const submitApplication = useCallback(async () => {
    if (!consent) {
      setConsentError('You must agree before we can process your application.');
      return;
    }
    if (!tierId) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const documents = requiredDocuments.map((d) => ({ id: d.id, file: docs[d.id]! }));
      const app = await submitMembershipApplication(form.values, businessName.trim(), tierId, documents);
      setApplication(app);
      setStep('done');
    } catch (e) {
      setSubmitError(errorMessage(e, 'We couldn’t submit your application. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  }, [consent, tierId, requiredDocuments, docs, form.values, businessName]);

  const resetForm = form.reset;
  const startOver = useCallback(() => {
    resetForm();
    setBusinessNameState('');
    setTierIdState(null);
    setDocs({});
    setConsentState(false);
    setApplication(null);
    setStep('applicant');
  }, [resetForm]);

  return {
    pillars,
    tiers,
    requiredDocuments,
    form,
    businessName,
    setBusinessName,
    businessError,
    tierId,
    setTierId,
    tierError,
    selectedTier,
    docs,
    docErrors,
    setDocument,
    consent,
    setConsent,
    consentError,
    step,
    stepIndex: STEP_ORDER.indexOf(step),
    setStep,
    isSubmitting,
    submitError,
    application,
    submitApplicant,
    submitDocuments,
    submitApplication,
    startOver,
  };
};

export type JoinViewModel = ReturnType<typeof useJoinViewModel>;
