import { FileText, HeartHandshake, Megaphone, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import type { Pillar, RequiredDocument } from '../../../shared/models/types';

const ICONS: Record<string, typeof Users> = { connect: Users, grow: TrendingUp, advocate: Megaphone, give: HeartHandshake };

const HOW = [
  { t: 'Apply online', b: 'Choose a tier and upload your documents.' },
  { t: 'Committee review', b: 'The Membership Committee verifies your business.' },
  { t: 'Pay your dues', b: 'Approved applicants receive a secure payment link.' },
  { t: 'Membership activated', b: 'Your directory profile and digital member ID go live.' },
];

/** Left column of the Join page: requirements, process and benefits. */
export const JoinIntro = ({ pillars, documents }: { pillars: Pillar[]; documents: RequiredDocument[] }) => (
  <div className="space-y-6">
    <div className="rounded-2xl border border-line bg-white p-6">
      <h2 className="text-lg font-bold text-navy-900">What you’ll need</h2>
      <ul className="mt-4 space-y-3">
        {documents.map((d) => (
          <li key={d.id} className="flex gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" />
            <span>
              <span className="block font-semibold text-ink">{d.label}</span>
              <span className="block text-sm text-slate">{d.hint}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-slate">PDF, JPG or PNG, up to 5 MB each.</p>
    </div>

    <div className="rounded-2xl border border-line bg-white p-6">
      <h2 className="text-lg font-bold text-navy-900">How it works</h2>
      <ol className="mt-4 space-y-4">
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
      <p className="mt-5 flex items-start gap-2 border-t border-line pt-4 text-sm text-slate">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-700" /> Your documents are used only to evaluate your application, per RA 10173.
      </p>
    </div>

    <div className="px-1">
      <h2 className="text-lg font-bold text-navy-900">Membership benefits</h2>
      <ul className="mt-4 space-y-4">
        {pillars.map((p) => {
          const Icon = ICONS[p.id] ?? Users;
          return (
            <li key={p.id} className="flex gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-royal-50 text-royal-600"><Icon className="h-5 w-5" /></span>
              <span>
                <span className="block font-semibold text-navy-900">{p.title}</span>
                <span className="block text-sm text-slate">{p.body}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  </div>
);
