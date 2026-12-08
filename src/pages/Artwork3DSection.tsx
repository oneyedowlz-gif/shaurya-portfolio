import type { LightboxImage } from '../components/Lightbox';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { ARTWORK_3D_ITEMS, FEATURED_3D_VIDEO } from '../data/portfolio';

interface Artwork3DSectionProps {
  onPreviewImage: (item: LightboxImage) => void;
}

export function Artwork3DSection({ onPreviewImage }: Artwork3DSectionProps) {
  return (
    <section
      id="3d-art"
      className="scroll-mt-20 border-t border-black/10 bg-[#fefefe] py-20 text-[#0a0a0a] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
        {/* Header */}
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-4 text-[13px] uppercase tracking-[0.14em] text-black/45">
              03 · 3D Artwork · Blender &amp; KeyShot
            </p>
            <h2
              className="tracking-tight text-[#0a0a0a]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(34px, 5.5vw, 60px)',
                lineHeight: 1.05,
              }}
            >
              Product renders, packaging mockups, and 3D environments.
            </h2>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-black/60 sm:text-[20px]">
              From automotive environment animation and stylized characters to commercial bottle,
              gadget, and packaging visualizations.
            </p>
          </div>
        </Reveal>

        {/* Featured 3D Video Showcase */}
        <Reveal delayMs={80}>
          <article className="mt-12 overflow-hidden rounded-3xl border border-black/10 bg-[#0e0e10] text-white shadow-[0_24px_60px_rgba(15,23,42,0.16)]">
            <div className="relative aspect-video w-full bg-black">
              <video
                src={FEATURED_3D_VIDEO.src}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-7">
              <div>
                <span className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-white/55">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" />
                  Featured 3D Film
                </span>
                <h3
                  className="mt-1 text-[22px] tracking-tight sm:text-[26px]"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {FEATURED_3D_VIDEO.title}
                </h3>
                <p className="mt-1 text-[15px] text-white/65">{FEATURED_3D_VIDEO.subtitle}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <span className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[13px] text-white/85">
                  Blender
                </span>
                <span className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[13px] text-white/85">
                  KeyShot
                </span>
              </div>
            </div>
          </article>
        </Reveal>

        {/* 3D Stills Grid with 3D Tilt & Specular Glare */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ARTWORK_3D_ITEMS.map((item, idx) => (
            <Reveal key={item.id} delayMs={(idx % 4) * 55}>
              <TiltCard
                onClick={() =>
                  onPreviewImage({
                    src: item.image,
                    title: item.title,
                    subtitle: item.subtitle,
                  })
                }
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white text-left transition-colors duration-200 hover:border-black/30"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#f4f4f5]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                </div>
                <div className="p-4">
                  <h3
                    className="text-[16px] tracking-tight text-[#0a0a0a]"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-black/55">{item.subtitle}</p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
