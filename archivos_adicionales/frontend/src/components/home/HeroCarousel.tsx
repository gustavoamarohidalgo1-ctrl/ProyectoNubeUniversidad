import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Ticket } from 'lucide-react';
import { HERO_SLIDES } from '../../data/heroSlides';

export function HeroCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  const slide = HERO_SLIDES[activeIdx];

  return (
    <section
      className="relative h-[560px] sm:h-[610px] lg:h-[650px] w-full overflow-hidden bg-[#060E1D]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Destacados Cineplanet Perú"
    >
      {/* Background slides crossfade */}
      {HERO_SLIDES.map((s, idx) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-700 ${
            idx === activeIdx ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={s.imageUrl}
            alt={`${s.title} — ${s.highlight}`}
            className={`h-full w-full object-cover ${
              s.theme === 'noir' ? 'object-[center_22%]' : 'object-center'
            }`}
          />
          {/* Left editorial dark scrim for razor-sharp white text */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050C1A]/95 via-[#071429]/72 to-[#050C1A]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050C1A]/85 via-transparent to-[#050C1A]/40" />
        </div>
      ))}

      {/* Subtle gold geometric accent line for Salas Prime slide */}
      {slide.theme === 'prime' && (
        <div className="pointer-events-none absolute inset-x-0 top-24 z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="h-[1px] w-36 bg-gradient-to-r from-[#D4AF37] to-transparent opacity-70" />
        </div>
      )}

      {/* Slide Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1280px] items-center px-4 pb-12 pt-20 sm:px-6 lg:px-14">
        <div className="max-w-xl">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-widest ${
              slide.theme === 'prime'
                ? 'border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F6DC84]'
                : 'bg-[#E50246] text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {slide.eyebrow}
          </span>

          <h1 className="mt-4 font-display text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
            {slide.title}
            <span
              className={`mt-1 block text-2xl font-extrabold sm:text-3xl lg:text-4xl ${
                slide.theme === 'prime' ? 'text-[#F0CB63]' : 'text-[#FF4D7E]'
              }`}
            >
              {slide.highlight}
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:text-[17px]">
            {slide.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              to={slide.ctaTo}
              className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-white shadow-xl transition-transform hover:scale-105"
            >
              <Ticket className="h-4 w-4" />
              {slide.ctaLabel}
            </Link>

            {slide.secondaryLabel && slide.secondaryTo && (
              <Link
                to={slide.secondaryTo}
                className="inline-flex items-center gap-2 rounded-full border-2 border-white/75 px-6 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#0D1F3F]"
              >
                {slide.secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Left / Right Circular Carousel Arrows (exact cineplanet.com.pe style) */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Slide anterior"
        className="absolute left-3 sm:left-5 top-1/2 z-20 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#0D1F3F]/55 text-white backdrop-blur-xs transition-all hover:bg-[#E50246] hover:border-[#E50246]"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <button
        type="button"
        onClick={goNext}
        aria-label="Siguiente slide"
        className="absolute right-3 sm:right-5 top-1/2 z-20 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#0D1F3F]/55 text-white backdrop-blur-xs transition-all hover:bg-[#E50246] hover:border-[#E50246]"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Bottom Flat White Horizontal Indicator Bars */}
      <div className="absolute bottom-20 inset-x-0 z-20 flex items-center justify-center gap-2.5">
        {HERO_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={`Ir al destacado ${idx + 1}`}
            className={`h-1 rounded-full transition-all duration-300 ${
              idx === activeIdx ? 'w-12 bg-white' : 'w-6 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
