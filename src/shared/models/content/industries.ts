/**
 * Industries a member can choose for their directory listing: the sections
 * of the Philippine Standard Industrial Classification (PSIC), grouped into
 * Agriculture, Industry and Services. Listings store the section name.
 * Keep in step with the API's copy (pcci-backend-v1/src/members/industries.ts).
 */
export const INDUSTRY_GROUPS = [
  {
    numeral: 'I',
    name: 'Agriculture',
    sections: [{ code: 'A', name: 'Agriculture, forestry and fishing' }],
  },
  {
    numeral: 'II',
    name: 'Industry',
    sections: [
      { code: 'B', name: 'Mining and quarrying' },
      { code: 'C', name: 'Manufacturing' },
      { code: 'D', name: 'Electricity, gas, steam and air conditioning supply' },
      { code: 'E', name: 'Water supply, sewerage, waste management and remediation activities' },
      { code: 'F', name: 'Construction' },
    ],
  },
  {
    numeral: 'III',
    name: 'Services',
    sections: [
      { code: 'G', name: 'Wholesale and retail trade; repair of motor vehicles and motorcycles' },
      { code: 'H', name: 'Transportation and storage' },
      { code: 'I', name: 'Accommodation and food service activities' },
      { code: 'J', name: 'Information and communication' },
      { code: 'K', name: 'Financial and insurance activities' },
      { code: 'L', name: 'Real estate activities' },
      { code: 'M', name: 'Professional, scientific and technical activities' },
      { code: 'N', name: 'Administrative and support service activities' },
      { code: 'P', name: 'Education' },
      { code: 'Q', name: 'Human health and social work activities' },
      { code: 'R', name: 'Arts, entertainment and recreation' },
      { code: 'S', name: 'Other service activities' },
    ],
  },
] as const;

export const INDUSTRY_NAMES: readonly string[] = INDUSTRY_GROUPS.flatMap((g) => g.sections.map((s) => s.name));

/** The section that asks the member to say what they do ("please specify"). */
export const OTHER_INDUSTRY = 'Other service activities';

/** Short names for chips and card tags (the full PSIC name is long). */
const SHORT: Record<string, string> = {
  'Agriculture, forestry and fishing': 'Agriculture & fishing',
  'Mining and quarrying': 'Mining & quarrying',
  'Electricity, gas, steam and air conditioning supply': 'Electricity & gas',
  'Water supply, sewerage, waste management and remediation activities': 'Water & waste',
  'Wholesale and retail trade; repair of motor vehicles and motorcycles': 'Wholesale & retail',
  'Transportation and storage': 'Transport & storage',
  'Accommodation and food service activities': 'Accommodation & food',
  'Information and communication': 'Information & communication',
  'Financial and insurance activities': 'Finance & insurance',
  'Real estate activities': 'Real estate',
  'Professional, scientific and technical activities': 'Professional & technical',
  'Administrative and support service activities': 'Admin & support',
  'Human health and social work activities': 'Health & social work',
  'Arts, entertainment and recreation': 'Arts & recreation',
  'Other service activities': 'Other services',
};

/** An industry's short name; older free-text industries stay as they are. */
export const industryShort = (name: string): string => SHORT[name] ?? name;

export type Sector = 'Agriculture' | 'Industry' | 'Services';
export const SECTORS: Sector[] = ['Agriculture', 'Industry', 'Services'];

/** Older free-text industries (before the PSIC list), placed in the nearest sector. */
const LEGACY_SECTOR: Record<string, Sector> = {
  Agriculture: 'Agriculture',
  Manufacturing: 'Industry',
  'Footwear & Leathergoods': 'Industry',
  Construction: 'Industry',
  'Food & Beverage': 'Services',
  Retail: 'Services',
  Services: 'Services',
  Technology: 'Services',
  Finance: 'Services',
  Education: 'Services',
};

/** The sector an industry belongs to (PSIC group, or the nearest one for older values; Services when unknown). */
export const sectorOf = (industry: string): Sector => {
  const group = INDUSTRY_GROUPS.find((g) => g.sections.some((s) => s.name === industry));
  return (group?.name as Sector | undefined) ?? LEGACY_SECTOR[industry] ?? 'Services';
};
