import { useEffect, useMemo, useState } from 'react';
import { useAsyncResource } from '../../../shared/hooks/useAsyncResource';
import { useSession } from '../../../shared/hooks/useSession';
import { fetchMemberBySlug, updateMemberProfile, uploadMemberLogo } from '../../../shared/models/apiService';
import { errorMessage } from '../../../shared/models/http';
import type { Member } from '../../../shared/models/types';
import { isEmail } from '../../../shared/utils/validation';
import { INDUSTRY_NAMES, OTHER_INDUSTRY } from '../../../shared/models/content/industries';
import { isMarikinaBarangay } from '../../../shared/models/content/barangays';

type Editable = Pick<Member, 'industry' | 'businessType' | 'barangay' | 'tagline' | 'description' | 'products' | 'address' | 'phone' | 'email' | 'website' | 'facebook' | 'perk' | 'logoUrl'> & { industryOther: string };

/** ViewModel for Portal › Business profile (the public directory listing). */
export const useProfileEditorViewModel = () => {
  const { account } = useSession();
  const slug = account?.memberSlug ?? '';
  const { data: member, isLoading } = useAsyncResource<Member | null>(() => (slug ? fetchMemberBySlug(slug) : Promise.resolve(null)), null, 'Could not load profile', [slug]);
  const [draft, setDraft] = useState<Editable | null>(null);
  const [productInput, setProductInput] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof Editable, string>>>({});
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  // A new logo is uploaded when the profile is saved; until then it is a local preview.
  const [logoFile, setLogoFile] = useState<File | null>(null);

  // Initialise the draft once the profile loads.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  if (member && loadedFor !== member.slug) {
    setLoadedFor(member.slug);
    const { tagline, description, products, address, phone, email, website, facebook, perk, logoUrl } = member;
    // Older listings may hold an industry outside the list; the member then picks one.
    const industry = INDUSTRY_NAMES.includes(member.industry) ? member.industry : '';
    // New listings start with "Marikina City"; the member picks their barangay.
    const barangay = isMarikinaBarangay(member.barangay) ? member.barangay : '';
    setDraft({ industry, industryOther: member.industryOther ?? '', businessType: member.businessType, barangay, tagline, description, products, address, phone, email, website, facebook, perk, logoUrl });
  }

  // Revoke object URLs we create for logo previews.
  useEffect(() => () => {
    if (draft?.logoUrl?.startsWith('blob:')) URL.revokeObjectURL(draft.logoUrl);
  }, [draft?.logoUrl]);

  const set = <K extends keyof Editable>(k: K, v: Editable[K]) => {
    setDraft((d) => (d ? { ...d, [k]: v } : d));
    setStatus('idle');
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const setLogo = (file: File | null) => {
    if (!file) {
      setLogoFile(null);
      return set('logoUrl', null);
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return setErrors((e) => ({ ...e, logoUrl: 'Use a PNG, JPG or WebP image.' }));
    if (file.size > 2 * 1024 * 1024) return setErrors((e) => ({ ...e, logoUrl: 'Logo must be 2 MB or smaller.' }));
    setLogoFile(file);
    set('logoUrl', URL.createObjectURL(file));
  };

  const addProduct = () => {
    const v = productInput.trim();
    if (!v || !draft || draft.products.includes(v) || draft.products.length >= 12) return;
    set('products', [...draft.products, v]);
    setProductInput('');
  };
  const removeProduct = (p: string) => draft && set('products', draft.products.filter((x) => x !== p));

  const preview = useMemo<Member | null>(
    () => (member && draft ? { ...member, ...draft, industry: draft.industry || member.industry, barangay: draft.barangay || member.barangay } : null),
    [member, draft],
  );
  /** The industry an older listing still shows, when it is not one of the PSIC sections. */
  const legacyIndustry = member && !INDUSTRY_NAMES.includes(member.industry) ? member.industry : null;
  /** What the listing shows now when it is not one of the barangays (e.g. "Marikina City" on a new listing). */
  const legacyBarangay = member && !isMarikinaBarangay(member.barangay) ? member.barangay : null;

  const save = async () => {
    if (!draft || !member) return;
    const e: Partial<Record<keyof Editable, string>> = {};
    if (!INDUSTRY_NAMES.includes(draft.industry)) e.industry = 'Choose your industry.';
    if (draft.industry === OTHER_INDUSTRY && !draft.industryOther.trim()) e.industryOther = 'Please say what your business does.';
    if (!isMarikinaBarangay(draft.barangay)) e.barangay = 'Choose your barangay.';
    if (draft.tagline.trim().length < 3) e.tagline = 'Add a short tagline.';
    if (draft.description.trim().length < 20) e.description = 'Describe your business in at least 20 characters.';
    if (draft.email && !isEmail(draft.email)) e.email = 'Check the email address.';
    if (draft.website && !/^https?:\/\//.test(draft.website)) e.website = 'Start with https://';
    if (draft.facebook && !/^https?:\/\//.test(draft.facebook)) e.facebook = 'Start with https://';
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus('saving');
    setSaveError(null);
    try {
      const logoUrl = logoFile ? await uploadMemberLogo(logoFile) : draft.logoUrl;
      await updateMemberProfile({ ...draft, industryOther: draft.industry === OTHER_INDUSTRY ? draft.industryOther.trim() : null, logoUrl });
      setLogoFile(null);
      setDraft((d) => (d ? { ...d, logoUrl } : d));
      setStatus('saved');
    } catch (err) {
      setSaveError(errorMessage(err, 'Your profile could not be saved. Please try again.'));
      setStatus('idle');
    }
  };

  return {
    account,
    member,
    preview,
    isLoading,
    draft,
    set,
    setLogo,
    productInput,
    setProductInput,
    addProduct,
    removeProduct,
    errors,
    status,
    saveError,
    save,
    legacyIndustry,
    legacyBarangay,
    otherIndustry: draft?.industry === OTHER_INDUSTRY,
    canEdit: account?.status === 'ACTIVE' && Boolean(slug),
    terminated: account?.status === 'TERMINATED',
  };
};
