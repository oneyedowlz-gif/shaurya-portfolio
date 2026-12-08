import { useEffect } from 'react';

export interface LightboxImage {
  src: string;
  title: string;
  subtitle?: string;
}

interface LightboxProps {
  item: LightboxImage | null;
  onClose: () => void;
}

export function Lightbox({ item, onClose }: LightboxProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-5 backdrop-blur-md sm:p-10"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#111] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/65 text-[20px] text-white backdrop-blur-xs transition-colors hover:bg-white hover:text-black"
        >
          &#215;
        </button>
        <img
          src={item.src}
          alt={item.title}
          className="max-h-[78vh] w-auto object-contain bg-[#18181b]"
        />
        <div className="flex items-baseline justify-between gap-4 border-t border-white/10 px-6 py-4 text-white">
          <p className="text-[17px]" style={{ fontFamily: 'var(--font-heading)' }}>
            {item.title}
          </p>
          {item.subtitle && <p className="text-[14px] text-white/60">{item.subtitle}</p>}
        </div>
      </div>
    </div>
  );
}
