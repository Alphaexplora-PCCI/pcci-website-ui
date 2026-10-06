import { Link } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useSiteViewModel } from '../hooks/useSiteViewModel';
import { Seal } from './Seal';
import { RiverLine } from './RiverLine';

/** Site footer: identity, sitemap, contact. */
export const Footer = () => {
  const { navItems, siteConfig, year } = useSiteViewModel();
  const contact = [
    { icon: Mail, label: 'Email', value: siteConfig.email },
    { icon: Phone, label: 'Phone', value: siteConfig.phone },
    { icon: MapPin, label: 'Office', value: siteConfig.address },
  ];

  return (
    <footer className="bg-navy-950 text-white">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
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

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
          <div>
            <p className="eyebrow mb-4 text-white/45">Chamber</p>
            <ul className="space-y-2.5 text-sm">
              {[{ label: 'Home', path: '/' }, ...navItems].map((n) => (
                <li key={n.path}>
                  <Link to={n.path} className="text-white/80 hover:text-white">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-4 text-white/45">Get involved</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/join" className="text-white/80 hover:text-white">Become a member</Link></li>
              <li><Link to="/events" className="text-white/80 hover:text-white">Register for an event</Link></li>
              <li><Link to="/members" className="text-white/80 hover:text-white">Find a member business</Link></li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="eyebrow mb-4 text-white/45">Contact</p>
            <ul className="space-y-3 text-sm">
              {contact.map((c) => (
                <li key={c.label} className="flex gap-3">
                  <c.icon className="mt-0.5 h-4 w-4 shrink-0 text-white/40" />
                  <span>
                    <span className="block text-white/45">{c.label}</span>
                    <span className={c.value ? 'text-white/85' : 'italic text-white/40'}>{c.value ?? 'To be announced'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} {siteConfig.legalName} All rights reserved.</span>
          <span>Marikina City, Philippines</span>
        </div>
      </div>
    </footer>
  );
};
