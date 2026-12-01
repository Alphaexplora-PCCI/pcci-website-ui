import { Link } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSiteViewModel } from '../hooks/useSiteViewModel';
import { Seal } from './Seal';
import { RiverLine } from './RiverLine';

/** Site footer: identity, sitemap, contact. */
export const Footer = () => {
  const { navGroups, siteConfig, year } = useSiteViewModel();
  const explore = navGroups.flatMap((g) => (g.items ? g.items : [{ label: g.label, path: g.path!, hint: '' }]));

  return (
    <footer className="bg-navy-950 text-white">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-white p-1">
              <Seal size={60} />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">PCCI New Marikina</p>
              <p className="text-sm text-white/60">Est. {siteConfig.founded}</p>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/65">
            {siteConfig.legalName} — the local chapter of the Philippine Chamber of Commerce and Industry serving the
            business community of Marikina City.
          </p>
          <p className="mt-5 flex items-center gap-3 text-sm font-semibold text-gold-400">
            <RiverLine className="w-8" />
            {siteConfig.filipinoLine}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
          <div>
            <p className="eyebrow mb-4 text-white/45">Explore</p>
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
            <p className="eyebrow mb-4 text-white/45">Members</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/join" className="text-white/80 hover:text-white">Apply for membership</Link></li>
              <li><Link to="/login" className="text-white/80 hover:text-white">Member login</Link></li>
              <li><Link to="/portal/membership" className="text-white/80 hover:text-white">Renew membership</Link></li>
              <li><Link to="/events" className="text-white/80 hover:text-white">Register for an event</Link></li>
              <li><Link to="/resources" className="text-white/80 hover:text-white">Download forms</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-4 text-white/45">Contact</p>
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
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-5 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {year} {siteConfig.legalName} All rights reserved.</span>
          <span>Personal data is handled in accordance with the Data Privacy Act of 2012 (RA 10173).</span>
        </div>
      </div>
    </footer>
  );
};
