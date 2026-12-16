/** Each news section gets its own label colour, as newspapers do. New sections pick one from the palette by name. */
const KNOWN: Record<string, string> = {
  'LGU & Ordinances': 'bg-[#0B4F9C]',
  'Tax & BIR': 'bg-[#0E7F74]',
  'Press Release': 'bg-[#D2501C]',
  'Event Recap': 'bg-[#6D3FC0]',
  Advocacy: 'bg-[#1F7A3A]',
};
const PALETTE = ['bg-[#0B4F9C]', 'bg-[#0E7F74]', 'bg-[#D2501C]', 'bg-[#6D3FC0]', 'bg-[#1F7A3A]', 'bg-[#B4235A]', 'bg-[#8A5A00]'];

export const sectionTone = (category: string) => KNOWN[category] ?? PALETTE[[...category].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length]!;
