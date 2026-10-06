import { Check, HeartHandshake, Megaphone, TrendingUp, Users } from 'lucide-react';
import type { Pillar } from '../../../shared/models/types';

const ICONS: Record<string, typeof Users> = { connect: Users, grow: TrendingUp, advocate: Megaphone, give: HeartHandshake };

const HOW = [
  { t: 'Submit your details', b: 'Name, contact number and email.' },
  { t: 'Pay annual dues online', b: 'GCash, Maya, card or online banking.' },
  { t: 'Welcome to the chamber', b: 'The secretariat confirms your membership and adds you to the directory.' },
];

/** Left column of the Join page: benefits + how it works. */
export const JoinIntro = ({ pillars }: { pillars: Pillar[] }) => (
  <div className="space-y-10">
    <div>
      <h2 className="text-xl font-bold text-navy-900">Membership benefits</h2>
      <ul className="mt-5 space-y-4">
        {pillars.map((p) => {
          const Icon = ICONS[p.id] ?? Users;
          return (
            <li key={p.id} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-navy-900">{p.title}</span>
                <span className="block text-[15px] text-slate">{p.body}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>

    <div className="rounded-2xl border border-line bg-white p-6">
      <h2 className="text-lg font-bold text-navy-900">How it works</h2>
      <ol className="mt-5 space-y-5">
        {HOW.map((h, i) => (
          <li key={h.t} className="flex gap-4">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-400">{i + 1}</span>
            <span>
              <span className="block font-semibold text-ink">{h.t}</span>
              <span className="block text-sm text-slate">{h.b}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-sm text-slate">
        <Check className="h-4 w-4 text-green-700" /> Your details are used only to process your membership.
      </p>
    </div>
  </div>
);
