import { useState } from 'react';
import type { LightboxImage } from '../components/Lightbox';
import { LogosCreativeShowcase } from '../components/LogosCreativeShowcase';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { GRAPHIC_ITEMS, type GraphicItem } from '../data/portfolio';

interface GraphicsSectionProps {
  onPreviewImage: (item: LightboxImage) => void;
}

type GraphicsFilter = 'All' | GraphicItem['category'];

const FILTERS: GraphicsFilter[] = ['All', 'Logos', 'Social Posts', 'Brand Carousels'];

export function GraphicsSection({ onPreviewImage }: GraphicsSectionProps) {
  const [filter, setFilter] = useState<GraphicsFilter>('All');

  const logoItems = GRAPHIC_ITEMS.filter((item) => item.category === 'Logos');
  const otherItems =
    filter === 'All'
      ? GRAPHIC_ITEMS.filter((item) => item.category !== 'Logos')
      : filter === 'Logos'
        ? []
        : GRAPHIC_ITEMS.filter((item) => item.category === filter);

  const showLogosShowcase = filter === 'All' || filter === 'Logos';

  return (
    <section
      id="graphics"
      className="scroll-mt-20 border-t border-black/10 bg-[#fefefe] py-20 text-[#0a0a0a] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
        {/* Header */}
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-4 text-[13px] uppercase tracking-[0.14em] text-black/45">
              01 · Graphics Gallery · Identity &amp; Social
            </p>
            <h2
              className="tracking-tight text-[#0a0a0a]"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(34px, 5.5vw, 60px)',
                lineHeight: 1.05,
              }}
            >
              Logos, brand carousels, and social campaigns built to stop the scroll.
            </h2>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-black/60 sm:text-[20px]">
              Selected identity marks, Instagram creatives, and packaging systems crafted for
              fashion, hospitality, food, and fintech brands.
            </p>
          </div>
        </Reveal>

        {/* Filter Pills */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((tab) => {
              const count =
                tab === 'All'
                  ? GRAPHIC_ITEMS.length
                  : GRAPHIC_ITEMS.filter((i) => i.category === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-[14px] transition-all duration-200 ${
                    filter === tab
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-sm'
                      : 'border-black/15 bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>
          <span className="text-[14px] text-black/45">
            Hover Ophelia for brand bento · Click any piece to inspect
          </span>
        </div>

        {/* Creative Identity & Logos Chapter */}
        {showLogosShowcase && (
          <div className="mt-10">
            <LogosCreativeShowcase logos={logoItems} onPreviewImage={onPreviewImage} />
          </div>
        )}

        {/* Social Posts & Brand Carousels Grid */}
        {otherItems.length > 0 && (
          <div className={showLogosShowcase ? 'mt-14' : 'mt-10'}>
            {showLogosShowcase && (
              <div className="mb-6 flex items-baseline justify-between border-b border-black/8 pb-3">
                <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-black/50">
                  Social Posts &amp; Brand Carousels
                </p>
                <span className="font-mono text-[12px] text-black/40">
                  {otherItems.length} pieces
                </span>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {otherItems.map((item, idx) => (
                <Reveal key={item.id} delayMs={(idx % 4) * 50}>
                  <TiltCard
                    onClick={() =>
                      onPreviewImage({
                        src: item.image,
                        title: item.title,
                        subtitle: `${item.category} · ${item.subtitle}`,
                      })
                    }
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white text-left transition-colors duration-200 hover:border-black/30"
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-[#f4f4f5] ${
                        item.aspect === 'portrait' ? 'aspect-[4/5]' : 'aspect-square'
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] text-[#0a0a0a] backdrop-blur-xs">
                        {item.category}
                      </span>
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
        )}
      </div>
    </section>
  );
}
