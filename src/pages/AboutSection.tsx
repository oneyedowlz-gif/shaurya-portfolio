import { PaintedFlowerSlide } from '../components/PaintedFlowerSlide';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { SERVICES } from '../data/portfolio';
import type { ContactIntent } from '../routes';

interface AboutSectionProps {
  onOpenContact: (intent: ContactIntent) => void;
}

export function AboutSection({ onOpenContact }: AboutSectionProps) {
  return (
    <section className="border-t border-black/10 bg-[#fefefe] pt-20 pb-0 text-[#0a0a0a] sm:pt-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
        {/* Services Offered */}
        <div>
          <Reveal>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
              <h3
                className="text-[22px] tracking-tight sm:text-[26px]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                Services I Offer
              </h3>
              <span className="text-[14px] text-black/45">
                Concept to final delivery · On-time turnaround
              </span>
            </div>
          </Reveal>

          <div className="grid gap-6 md:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <Reveal key={service.title} delayMs={idx * 75}>
                <TiltCard
                  maxTilt={5}
                  className="flex h-full flex-col justify-between rounded-2xl border border-black/10 bg-[#f7f7f7] p-6 transition-colors hover:border-black/25 sm:p-7"
                >
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.12em] text-black/45">
                      {service.tagline}
                    </p>
                    <h4
                      className="mt-2 text-[22px] tracking-tight text-[#0a0a0a]"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      {service.title}
                    </h4>
                    <p className="mt-3 text-[15px] leading-relaxed text-black/65">
                      {service.description}
                    </p>
                    <ul className="mt-5 space-y-1.5 text-[14px] text-black/75">
                      {service.items.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="inline-block h-1 w-1 rounded-full bg-black/50" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenContact(service.intent)}
                    className="mt-7 w-full cursor-pointer rounded-full border border-[#0a0a0a] bg-white px-4 py-2 text-[14px] text-[#0a0a0a] transition-all duration-200 hover:bg-[#0a0a0a] hover:text-white"
                  >
                    Book / Inquire &#8594;
                  </button>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Width Interactive White Watercolor Wildflower Closing Slide */}
      <PaintedFlowerSlide onOpenContact={onOpenContact} />
    </section>
  );
}
