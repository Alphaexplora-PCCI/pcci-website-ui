import { getNavGroups, getSiteConfig } from '../models/apiService';

/** Shell-level ViewModel for the Navbar and Footer (shared by every feature). */
export const useSiteViewModel = () => {
  const navGroups = getNavGroups();
  const siteConfig = getSiteConfig();
  const year = new Date().getFullYear();
  const flatLinks = navGroups.flatMap((g) => (g.path ? [{ label: g.label, path: g.path, hint: '' }] : (g.items ?? [])));
  return { navGroups, flatLinks, siteConfig, year };
};
