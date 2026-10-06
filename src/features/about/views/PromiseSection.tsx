import { DoorOpen, Handshake, ShieldCheck } from 'lucide-react';
import { SectionHeading } from '../../../shared/components/SectionHeading';
import { Reveal } from '../../../shared/components/Reveal';

// TODO(chamber): confirm wording with the board.
const COMMITMENTS = [
  { icon: DoorOpen, title: 'Open to every business', body: 'From micro-enterprises to manufacturers, every business in Marikina is welcome at the table.' },
  { icon: Handshake, title: 'Practical support', body: 'Seminars, referrals and a direct line to the agencies that shape how business is done.' },
  { icon: ShieldCheck, title: 'Integrity and service', body: 'We represent our members responsibly and hold ourselves to the standard Marikina is known for.' },
];

/** Our commitments to members. */
export const PromiseSection = () => (
  <section className="bg-white py-20 sm:py-24" aria-labelledby="commitments-title">
    <div className="container-page">
      <SectionHeading id="commitments-title" eyebrow="Our commitments" title="What members can count on" />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {COMMITMENTS.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.06}>
            <article className="h-full rounded-2xl border border-line border-t-4 border-t-gold-400 bg-white p-7">
              <c.icon className="h-7 w-7 text-royal-600" strokeWidth={1.75} />
              <h3 className="mt-5 text-lg font-bold text-navy-900">{c.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate">{c.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
