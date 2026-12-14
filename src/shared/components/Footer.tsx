import { Link } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSiteViewModel } from '../hooks/useSiteViewModel';
import { Seal } from './Seal';
import { CurrentLine } from './CurrentLine';

/** Site footer: identity, sitemap, contact. */
export const Footer = () => {
  const { navGroups, siteConfig, year } = useSiteViewModel();
  const explore = navGroups.flatMap((g) => (g.items ? g.items : [{ label: g.label, path: g.path!, hint: '' }]));

  return (
    <footer className="bg-navy-950 text-white">
      {/* Sign-off: where The Current ends */}
      <div className="mx-auto w-full max-w-[1200px] px-5 pt-20 sm:px-8 sm:pt-24">
        <p className="font-display text-[clamp(2.75rem,9vw,7rem)] leading-[0.9] font-extrabold tracking-[-0.045em]">
          Marikina means <span className="text-gold-400">business</span>
          <span className="text-coral">.</span>
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/join" className="rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-night hover:bg-white">
            Become a member
          </Link>
          <Link to="/contact" className="rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white hover:border-white hover:bg-white hover:text-night">
            Talk to the Secretariat
          </Link>
        </div>
      </div>
      <CurrentLine shapes={['chart', 'flat']} className="mt-10 h-12 sm:h-16" color="rgba(255,255,255,0.25)" strokeWidth={2} />
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-white p-1">
              <Seal size={60} />
            </span>
            <div>
              <p className="font-display text-xl font-extrabold leading-tight">PCCI New Marikina</p>
              <p className="text-sm text-white/60">Est. {siteConfig.founded}</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/65">
            {siteConfig.legalName} is the local chapter of the Philippine Chamber of Commerce and Industry serving the
            business community of Marikina City.
          </p>
          <p className="mt-5 text-sm font-semibold text-gold-400">
            {siteConfig.filipinoLine}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          <div>
            <p className="mb-4 text-sm font-bold text-white">Explore</p>
            <ul className="space-y-2.5 text-sm">
              {explore.map((n) => (
                <li key={n.path}>
                  <Link to={n.path} className="text-white/80 hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-4 text-sm font-bold text-white">Members</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/join" className="text-white/80 hover:text-white">Apply for membership</Link></li>
              <li><Link to="/login" className="text-white/80 hover:text-white">Member login</Link></li>
              <li><Link to="/portal/membership" className="text-white/80 hover:text-white">Renew membership</Link></li>
              <li><Link to="/events" className="text-white/80 hover:text-white">Register for an event</Link></li>
              <li><Link to="/resources" className="text-white/80 hover:text-white">Download forms</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="mb-4 text-sm font-bold text-white">Contact</p>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
                <span className="text-white/85">{siteConfig.address}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
                {siteConfig.email ? (
                  <a href={`mailto:${siteConfig.email}`} className="break-all text-white/85 hover:text-white">
                    {siteConfig.email}
                  </a>
                ) : (
                  <span className="italic text-white/40">To be announced</span>
                )}
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
                <span className={siteConfig.phone ? 'text-white/85' : 'italic text-white/40'}>{siteConfig.phone ?? 'Phone to be announced'}</span>
              </li>
            </ul>
            <Link to="/contact" className="mt-5 inline-block text-sm font-semibold text-gold-400 hover:text-gold-100">
              Send an inquiry →
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-5 pt-6 pb-2 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {year} {siteConfig.legalName} All rights reserved.</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <Link to="/privacy" className="hover:text-white hover:underline">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-white hover:underline">
              Terms and Conditions
            </Link>
            <span>Personal data is handled in accordance with the Data Privacy Act of 2012 (RA 10173).</span>
          </span>
        </div>
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-6 text-xs text-white/45 sm:px-8">
          Powered by{' '}
          <a href="https://alphaexplora.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-white/70 underline-offset-2 hover:text-white hover:underline">
            ALPHAEXPLORA INC.
          </a>
        </div>
      </div>
    </footer>
  );
};
