/**
 * A member's profile page with its link preview (Vercel Function).
 *
 * vercel.json sends every request for /members/:slug here. This returns the
 * website's own index.html with the member's Open Graph tags put in, so any
 * app that previews links (Messenger, Viber, WhatsApp, Facebook, X, Telegram…)
 * shows the member's card, and people get the normal page. No user-agent
 * guessing, so in-app browsers (Viber's, Messenger's) work like any other.
 *
 * The card picture is /og/members/:slug.:version.png, which vercel.json passes to the API.
 * If the API is slow (Render waking up) the page is sent without the member's
 * tags rather than keeping the visitor waiting.
 */

/** Raise when the card's design changes (also in src/shared/utils/cardVersion.ts and the API's CARD_VERSION). */
const CARD_DESIGN = 2;
const SITE_NAME = 'PCCI New Marikina';
const SLUG = /^[a-z0-9][a-z0-9-]{0,120}$/;
const MEMBER_WAIT_MS = 3500;

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const API = (env.VITE_API_BASE_URL || 'https://pcci-backend-v1.onrender.com/api/v1').replace(/\/$/, '');

interface Member {
  slug: string;
  businessName: string;
  tagline: string | null;
  logoUrl: string | null;
  perk: string | null;
  industry: string;
  industryOther?: string | null;
  barangay: string;
  businessType: string;
  memberSince: number;
}

/** Same rule as src/shared/utils/cardVersion.ts. */
const hash = (text: string) => {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};
const cardVersion = (m: Member) =>
  `${CARD_DESIGN}-${hash([m.businessName, m.tagline, m.logoUrl, m.perk, m.industry, m.industryOther, m.barangay, m.businessType, m.memberSince].map((v) => v ?? '').join('|'))}`;

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** The built index.html of this deployment, read once per instance. */
let shell: Promise<string> | null = null;
const loadShell = (origin: string) =>
  (shell ??= fetch(new URL('/index.html', origin)).then((r) => {
    if (!r.ok) throw new Error(`index.html ${r.status}`);
    return r.text();
  })).catch((e: unknown) => {
    shell = null;
    throw e;
  });

const loadMember = async (slug: string): Promise<Member | null> => {
  try {
    const res = await fetch(`${API}/members/${slug}`, { signal: AbortSignal.timeout(MEMBER_WAIT_MS), headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: Member };
    const m = body.data;
    return m && typeof m.slug === 'string' && typeof m.businessName === 'string' ? m : null;
  } catch {
    return null;
  }
};

const tagsFor = (m: Member, origin: string) => {
  const url = `${origin}/members/${m.slug}`;
  const image = `${origin}/og/members/${m.slug}.${cardVersion(m)}.png`;
  const title = `${m.businessName} · ${SITE_NAME} member`;
  const description = [m.tagline?.trim().replace(/[.\s]+$/, ''), `Brgy. ${m.barangay}, Marikina`, `Member since ${m.memberSince}`].filter(Boolean).join(' · ');
  const e = escapeHtml;
  return [
    `<title>${e(title)}</title>`,
    `<meta name="description" content="${e(description)}" />`,
    `<link rel="canonical" href="${e(url)}" />`,
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    `<meta property="og:title" content="${e(title)}" />`,
    `<meta property="og:description" content="${e(description)}" />`,
    `<meta property="og:image" content="${e(image)}" />`,
    `<meta property="og:image:secure_url" content="${e(image)}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${e(`${m.businessName}'s ${SITE_NAME} member card`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(title)}" />`,
    `<meta name="twitter:description" content="${e(description)}" />`,
    `<meta name="twitter:image" content="${e(image)}" />`,
  ].join('\n    ');
};

/** Swap the site-wide title, description and preview tags for the member's. */
const withTags = (html: string, tags: string) =>
  html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/?>\s*/i, '')
    .replace(/<meta\s+(?:property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\s*/gi, '')
    .replace(/<meta charset="UTF-8"\s*\/?>/i, (charset) => `${charset}\n    ${tags}`);

const html = (body: string, cacheSeconds: number) =>
  new Response(body, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      // Browsers always ask again; Vercel's CDN keeps the page for a while (per deployment).
      'cache-control': `public, max-age=0, s-maxage=${cacheSeconds}, stale-while-revalidate=86400`,
    },
  });

export async function GET(request: Request): Promise<Response> {
  const { origin, searchParams } = new URL(request.url);
  const slug = (searchParams.get('slug') ?? '').toLowerCase();
  const [page, member] = await Promise.all([loadShell(origin), SLUG.test(slug) ? loadMember(slug) : Promise.resolve(null)]);
  // No member (unknown, hidden, or the API too slow): the plain page, kept only briefly.
  if (!member) return html(page, 60);
  return html(withTags(page, tagsFor(member, origin)), 600);
}
