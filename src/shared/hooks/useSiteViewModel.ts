import { getNavItems, getSiteConfig } from '../models/apiService';

/**
 * Shell-level ViewModel used by the Navbar and Footer (shared across
 * every feature, so it lives in shared/ rather than in a feature folder).
 */
export const useSiteViewModel = () => {
  const navItems = getNavItems();
  const siteConfig = getSiteConfig();
  const year = new Date().getFullYear();
  const yearsActive = year - siteConfig.founded;
  return { navItems, siteConfig, year, yearsActive };
};
