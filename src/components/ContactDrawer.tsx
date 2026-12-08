import { useEffect, useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolio';
import type { ContactIntent } from '../routes';

interface ContactDrawerProps {
  open: boolean;
  initialIntent: ContactIntent;
  onClose: () => void;
}

const INTENTS: ContactIntent[] = [
  'Graphic Design',
  'Video Editing',
  '3D Modeling',
  'General Inquiry',
];

export function ContactDrawer({ open, initialIntent, onClose }: ContactDrawerProps) {
  const [intent, setIntent] = useState<ContactIntent>(initialIntent);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setIntent(initialIntent);
    if (open) {
      setSubmitted(false);
    }
  }, [initialIntent, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-30 flex justify-end transition-opacity duration-300 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/35 backdrop-blur-xs" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Get in touch with ${PROFILE.name}`}
        className={`relative z-10 flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto bg-[#fefefe] p-6 text-[#0a0a0a] shadow-2xl transition-transform duration-300 sm:p-10 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-black/10 pb-5">
            <span
              className="text-[22px] tracking-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Get in touch
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contact drawer"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/15 text-[18px] transition-colors hover:bg-[#0a0a0a] hover:text-white"
            >
              &#215;
            </button>
          </div>

          {submitted ? (
            <div className="mt-12 space-y-4">
              <p className="inline-block rounded-full border border-black/15 px-3.5 py-1 text-[13px] text-black/70">
                Received · {intent}
              </p>
              <h3 className="text-[28px] leading-tight">
                Thanks, {name}. Your brief is ready for {PROFILE.name}.
              </h3>
              <p className="text-[16px] leading-relaxed text-black/60">
                You can also send files directly to{' '}
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`${intent} — ${name}`)}&body=${encodeURIComponent(message)}`}
                  className="text-[#0a0a0a] underline underline-offset-2"
                >
                  {PROFILE.email}
                </a>{' '}
                or call{' '}
                <a href={PROFILE.phoneHref} className="text-[#0a0a0a] underline underline-offset-2">
                  {PROFILE.phone}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setMessage('');
                  setSubmitted(false);
                  onClose();
                }}
                className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#0a0a0a] px-6 py-2.5 text-[15px] text-white transition-opacity hover:opacity-80"
              >
                Back to portfolio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-6">
              <div>
                <p className="mb-3 text-[13px] uppercase tracking-wider text-black/45">
                  Service / Topic
                </p>
                <div className="flex flex-wrap gap-2">
                  {INTENTS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIntent(item)}
                      className={`cursor-pointer rounded-full border px-4 py-1.5 text-[14px] transition-colors ${
                        intent === item
                          ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white'
                          : 'border-black/15 bg-white text-[#0a0a0a] hover:border-black'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-[14px] text-black/65">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[16px] text-[#0a0a0a] outline-none transition-colors focus:border-[#0a0a0a]"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-[14px] text-black/65">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[16px] text-[#0a0a0a] outline-none transition-colors focus:border-[#0a0a0a]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-[14px] text-black/65"
                  >
                    Project details
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your brand, video edit, or 3D visual..."
                    className="w-full resize-none rounded-xl border border-black/15 bg-white px-4 py-3 text-[16px] text-[#0a0a0a] outline-none transition-colors focus:border-[#0a0a0a]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#0a0a0a] px-6 py-3 text-[15px] text-white transition-opacity hover:opacity-85"
              >
                Send message
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 space-y-1 border-t border-black/10 pt-5 text-[14px] text-black/55">
          <p>
            Email:{' '}
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-[#0a0a0a] underline underline-offset-2"
            >
              {PROFILE.email}
            </a>
          </p>
          <p>
            Phone:{' '}
            <a href={PROFILE.phoneHref} className="text-[#0a0a0a] underline underline-offset-2">
              {PROFILE.phone}
            </a>{' '}
            · {PROFILE.location}
          </p>
        </div>
      </aside>
    </div>
  );
}
