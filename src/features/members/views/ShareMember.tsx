import { useState, type ReactNode } from 'react';
import { Check, Download, Link2, Loader2, Mail, Phone, Share2 } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import type { ShareTarget, useShareMemberViewModel } from '../viewModels/useMembersViewModel';

type ShareVm = ReturnType<typeof useShareMemberViewModel>;

const MessengerIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
    <path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.5 3.7 7.2V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.1 10-9.3S17.5 2 12 2zm1 12.5-2.6-2.8-5 2.8 5.5-5.9 2.6 2.8 5-2.8-5.5 5.9z" />
  </svg>
);
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
  </svg>
);
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2 1.3 2.3 1.4.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z" />
  </svg>
);
const XIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
    <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
  </svg>
);

const TARGETS: { id: ShareTarget; label: string; icon: ReactNode; tone: string; touchOnly?: boolean; newTab?: boolean }[] = [
  { id: 'messenger', label: 'Messenger', icon: <MessengerIcon />, tone: 'bg-[#0866FF]', touchOnly: true },
  { id: 'facebook', label: 'Facebook', icon: <FacebookIcon />, tone: 'bg-[#1877F2]', newTab: true },
  { id: 'whatsapp', label: 'WhatsApp', icon: <WhatsAppIcon />, tone: 'bg-[#25D366]', newTab: true },
  { id: 'viber', label: 'Viber', icon: <Phone className="h-5 w-5" aria-hidden />, tone: 'bg-[#7360F2]', touchOnly: true },
  { id: 'x', label: 'X', icon: <XIcon />, tone: 'bg-night', newTab: true },
  { id: 'email', label: 'Email', icon: <Mail className="h-5 w-5" aria-hidden />, tone: 'bg-slate' },
];

/** The Share button beside the back link. */
export const ShareButton = ({ vm }: { vm: ShareVm }) => (
  <button
    type="button"
    onClick={() => vm.setOpen(true)}
    className="inline-flex h-10 items-center gap-2 rounded-full border border-cobalt-deep/30 bg-white px-4 text-sm font-semibold text-cobalt-deep shadow-sm transition-colors hover:border-cobalt-deep hover:bg-cobalt-deep hover:text-white"
  >
    <Share2 className="h-4 w-4" aria-hidden /> Share
  </button>
);

/**
 * The share dialog: the card people will see with the link, the link to copy,
 * the apps to send it with, and the card picture to download.
 */
export const ShareSheet = ({ vm, name }: { vm: ShareVm; name: string }) => {
  const [loaded, setLoaded] = useState(false);
  const targets = TARGETS.filter((t) => !t.touchOnly || vm.touch);
  return (
    <Modal open={vm.open} onClose={() => vm.setOpen(false)} title={`Share ${name}`} size="lg">
      <p className="text-sm text-slate">When you send this link, the member’s card shows with it:</p>
      <div className="relative mt-3 aspect-[1200/630] overflow-hidden rounded-xl border border-line bg-paper">
        {!loaded && <div className="absolute inset-0 animate-pulse bg-line/50" aria-hidden />}
        <img src={vm.image} alt={`${name}'s PCCI New Marikina member card`} onLoad={() => setLoaded(true)} className={`h-full w-full object-cover transition-opacity ${loaded ? 'opacity-100' : 'opacity-0'}`} />
      </div>

      {vm.canNativeShare && (
        <button
          type="button"
          onClick={() => void vm.nativeShare()}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-night py-3 text-sm font-semibold text-white hover:bg-cobalt"
        >
          <Share2 className="h-4 w-4" aria-hidden /> Share with an app on this device
        </button>
      )}

      <div className="mt-5">
        <label htmlFor="share-link" className="text-[12px] font-bold tracking-[0.12em] text-slate uppercase">
          Profile link
        </label>
        <div className="mt-1.5 flex gap-2">
          <input id="share-link" readOnly value={vm.url} onFocus={(e) => e.currentTarget.select()} className="field-input min-w-0 flex-1 text-sm" />
          <button
            type="button"
            onClick={() => void vm.copyLink()}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${vm.copied ? 'bg-green-700 text-white' : 'bg-cobalt-deep text-white hover:bg-night'}`}
          >
            {vm.copied ? <Check className="h-4 w-4" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
            {vm.copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
      </div>

      <p className="mt-6 text-[12px] font-bold tracking-[0.12em] text-slate uppercase">Send with</p>
      <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {targets.map((t) => (
          <li key={t.id}>
            <a
              href={vm.links[t.id]}
              target={t.newTab ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-[12px] font-semibold text-ink transition-colors hover:bg-surface"
            >
              <span className={`grid h-11 w-11 place-items-center rounded-full text-white ${t.tone}`}>{t.icon}</span>
              {t.label}
            </a>
          </li>
        ))}
      </ul>
      {!vm.touch && <p className="mt-1 text-[12px] text-slate">On Messenger or Viber? Copy the link and paste it in the chat, the card shows there too.</p>}

      <button
        type="button"
        onClick={() => void vm.downloadCard()}
        disabled={vm.busy}
        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cobalt-deep hover:text-night disabled:opacity-60"
      >
        {vm.busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />} Download the card as a picture
      </button>
    </Modal>
  );
};
