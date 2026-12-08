import { useCallback, useEffect, useState } from 'react';
import { CloudCatCursor } from './components/CloudCatCursor';
import { ContactDrawer } from './components/ContactDrawer';
import { Footer } from './components/Footer';
import { Lightbox, type LightboxImage } from './components/Lightbox';
import { LiquidGlassNavButton } from './components/LiquidGlassNavButton';
import { ResumeShowcase } from './components/ResumeShowcase';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { PROFILE } from './data/portfolio';
import { AboutSection } from './pages/AboutSection';
import { Artwork3DSection } from './pages/Artwork3DSection';
import { GraphicsSection } from './pages/GraphicsSection';
import { HeroSection } from './pages/HomePage';
import { VideosSection } from './pages/VideosSection';
import { NAV_SECTIONS, type ContactIntent, type SectionId } from './routes';

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactIntent, setContactIntent] = useState<ContactIntent>('General Inquiry');
  const [lightboxItem, setLightboxItem] = useState<LightboxImage | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      if (y < window.innerHeight * 0.55) {
        setActiveSection(null);
        return;
      }

      const threshold = window.innerHeight * 0.35;
      let current: SectionId | null = null;
      for (const item of NAV_SECTIONS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToSection = useCallback((sectionId: SectionId) => {
    setMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openContact = useCallback((intent: ContactIntent = 'General Inquiry') => {
    setContactIntent(intent);
    setMenuOpen(false);
    setContactOpen(true);
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#fefefe] text-[#0a0a0a]">
      {/* Top Electric Cobalt Reading Progress Bar */}
      <ScrollProgressBar />

      {/* Fixed Navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-10 flex w-full items-center justify-between px-5 py-4 transition-colors duration-300 sm:px-8 sm:py-5 ${
          menuOpen
            ? 'bg-transparent text-white'
            : scrolled
              ? 'border-b border-black/8 bg-[#fefefe]/85 text-[#0a0a0a] backdrop-blur-md'
              : 'bg-transparent text-[#0a0a0a]'
        }`}
      >
        {/* Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
          className="flex items-center gap-3"
        >
          <span
            className="text-[21px] tracking-tight sm:text-[26px]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {PROFILE.brand}&#174;
          </span>
          <span
            className="select-none text-[25px] leading-none sm:text-[30px]"
            style={{ letterSpacing: '-0.02em' }}
            aria-hidden="true"
          >
            &#x2733;&#xFE0E;
          </span>
        </a>

        {/* Desktop Nav Links — Hover-Animated Liquid Glass Buttons */}
        <nav aria-label="Primary" className="hidden items-center gap-2.5 md:flex">
          {NAV_SECTIONS.map((item) => (
            <LiquidGlassNavButton
              key={item.id}
              id={item.id}
              label={item.label}
              isActive={activeSection === item.id}
              onSelect={scrollToSection}
            />
          ))}
        </nav>

        {/* Desktop CTA */}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            openContact('General Inquiry');
          }}
          className="hidden text-[23px] underline underline-offset-2 transition-opacity hover:opacity-60 md:inline-block"
        >
          Get in touch
        </a>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="flex cursor-pointer flex-col items-center justify-center gap-[5px] p-1 md:hidden"
        >
          <span
            className={`block h-[2px] w-6 transition-all duration-300 ${
              menuOpen ? 'translate-y-[7px] rotate-45 bg-white' : 'bg-[#0a0a0a]'
            }`}
          />
          <span
            className={`block h-[2px] w-6 transition-all duration-300 ${
              menuOpen ? 'bg-white opacity-0' : 'bg-[#0a0a0a] opacity-100'
            }`}
          />
          <span
            className={`block h-[2px] w-6 transition-all duration-300 ${
              menuOpen ? '-translate-y-[7px] -rotate-45 bg-white' : 'bg-[#0a0a0a]'
            }`}
          />
        </button>
      </header>

      {/* Mobile Overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[9] flex flex-col items-start justify-center gap-8 bg-black/90 px-8 backdrop-blur-md transition-opacity duration-300 md:hidden ${
          menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {NAV_SECTIONS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(item.id);
            }}
            tabIndex={menuOpen ? 0 : -1}
            className={`text-[32px] font-medium text-white transition-opacity hover:opacity-60 ${
              activeSection === item.id ? 'underline underline-offset-4' : ''
            }`}
          >
            {item.label}
          </a>
        ))}
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            openContact('General Inquiry');
          }}
          tabIndex={menuOpen ? 0 : -1}
          className="text-[32px] font-medium text-white underline underline-offset-4 transition-opacity hover:opacity-60"
        >
          Get in touch
        </a>
      </div>

      {/* Main Single-Page Portfolio */}
      <main id="top">
        {/* Full-Screen Mouse-Scrubbed Hero */}
        <HeroSection onScrollToSection={scrollToSection} />

        {/* Scrollable Portfolio Sections Rising Cleanly Over the Fixed Hero Video */}
        <div className="relative z-[2] bg-[#fefefe]">
          <ResumeShowcase />
          <GraphicsSection onPreviewImage={setLightboxItem} />
          <VideosSection />
          <Artwork3DSection onPreviewImage={setLightboxItem} />
          <AboutSection onOpenContact={openContact} />
          <Footer onScrollToSection={scrollToSection} onScrollTop={scrollToTop} />
        </div>
      </main>

      {/* Lightbox for Full-Size Graphics & 3D Art Inspection */}
      <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />

      {/* Shared Get in touch Drawer */}
      <ContactDrawer
        open={contactOpen}
        initialIntent={contactIntent}
        onClose={() => setContactOpen(false)}
      />

      {/* Always-on Strokeless Cloud Cursor (scales on fast move, morphs to winking owl on click) */}
      <CloudCatCursor />
    </div>
  );
}
