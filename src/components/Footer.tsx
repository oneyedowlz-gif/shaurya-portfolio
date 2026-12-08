import { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { NAV_SECTIONS, type SectionId } from '../routes';

interface FooterProps {
  onScrollToSection: (section: SectionId) => void;
  onScrollTop: () => void;
}

export function Footer({ onScrollToSection, onScrollTop }: FooterProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = useCallback(() => {
    navigator.clipboard
      .writeText(PROFILE.email)
      .then(() => {
        setCopied(true);
        if (timerRef.current !== undefined) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), 1600);
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="border-t border-black/10 px-5 py-12 sm:px-8 md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-10 md:flex-row md:items-end">
        <div>
          <button
            type="button"
            onClick={onScrollTop}
            className="flex cursor-pointer items-center gap-2.5 text-[#0a0a0a] transition-opacity hover:opacity-60"
          >
            <span
              className="text-[22px] tracking-tight"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {PROFILE.brand}&#174;
            </span>
            <span className="select-none text-[26px] leading-none" aria-hidden="true">
              &#x2733;&#xFE0E;
            </span>
          </button>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-black/55">
            {PROFILE.name} — {PROFILE.role}. Crafting brand identities, motion reels, AI videos,
            and 3D product renders.
          </p>
        </div>

        <div className="flex flex-col gap-5 md:items-end">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-[#0a0a0a]">
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection(item.id);
                }}
                className="transition-opacity hover:opacity-55"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[14px] text-black/55">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 px-3.5 py-1 text-[#0a0a0a] transition-colors hover:bg-[#0a0a0a] hover:text-white"
            >
              <span>{copied ? `Copied ${PROFILE.email}` : PROFILE.email}</span>
            </button>
            <a
              href={PROFILE.phoneHref}
              className="text-[#0a0a0a] underline-offset-2 hover:underline"
            >
              {PROFILE.phone}
            </a>
            <span>{PROFILE.location}</span>
            <span>
              &#169; {new Date().getFullYear()} {PROFILE.brand}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
