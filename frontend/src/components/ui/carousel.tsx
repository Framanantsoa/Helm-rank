import { useEffect, useState } from 'react';
import CarouselNavBtn from './carousel-nav-btn';

export interface HeroSlide {
  id: string;
  imageSrc: string;
  imageAlt: string;
  imageClassName?: string;
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

interface CarouselProps {
  slides: HeroSlide[];
  autoPlayIntervalMs?: number;
  className?: string;
}

export default function Carousel({
  slides,
  autoPlayIntervalMs = 6500,
  className = '',
}: CarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = slides.length;

  const goTo = (index: number) => {
    if (total === 0) return;
    setActiveIndex(((index % total) + total) % total);
  };

  const prev = () => goTo(activeIndex - 1);
  const next = () => goTo(activeIndex + 1);

  useEffect(() => {
    if (total <= 1 || isPaused || autoPlayIntervalMs <= 0) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, autoPlayIntervalMs);

    return () => window.clearInterval(timer);
  }, [total, isPaused, autoPlayIntervalMs]);

  if (total === 0) return null;

  const activeSlide = slides[activeIndex];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured regatta highlights"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
      }}
      tabIndex={0}
      className={`group relative h-full w-full overflow-hidden bg-cyan-950 text-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${className}`}
    >
      <div className="relative h-full w-full">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <img
              key={slide.id}
              src={slide.imageSrc}
              alt={slide.imageAlt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                slide.imageClassName ?? 'object-center'
              } ${
                isCurrent
                  ? 'scale-100 opacity-100'
                  : 'pointer-events-none scale-105 opacity-0'
              }`}
            />
          );
        })}

        {/* Deep sea-teal gradient scrim for crisp contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-cyan-950/90 via-cyan-950/35 to-teal-950/20"
        />

        {/* Slide Copy */}
        <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8 lg:p-10">
          <div className="max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200/30 bg-cyan-950/65 px-3.5 py-1 text-xs font-semibold tracking-wider text-cyan-200 uppercase backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
              {activeSlide.badge}
            </span>

            <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight text-stone-50 sm:text-4xl lg:text-[2.65rem]">
              {activeSlide.title}
            </h1>

            <p className="text-sm leading-relaxed text-cyan-50/90 sm:text-base">
              {activeSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={activeSlide.primaryCtaHref}
                className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-cyan-950 shadow-sm transition hover:bg-cyan-400 focus-visible:ring-2 focus-visible:ring-cyan-200"
              >
                {activeSlide.primaryCtaLabel}
              </a>

              {activeSlide.secondaryCtaLabel && activeSlide.secondaryCtaHref && (
                <a
                  href={activeSlide.secondaryCtaHref}
                  className="inline-flex items-center justify-center rounded-xl border border-cyan-100/30 bg-cyan-950/55 px-5 py-2.5 text-sm font-semibold text-stone-50 backdrop-blur-md transition hover:bg-cyan-900/75 focus-visible:ring-2 focus-visible:ring-cyan-200"
                >
                  {activeSlide.secondaryCtaLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Slide Dots */}
      {total > 1 && (
        <>
            <CarouselNavBtn direction="prev" onClick={prev} />
            <CarouselNavBtn direction="next" onClick={next} />

          <div
            role="tablist"
            aria-label="Select slide"
            className="absolute right-6 bottom-6 z-20 flex items-center gap-2 lg:right-8"
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all ${
                    isCurrent
                      ? 'w-7 bg-cyan-300'
                      : 'w-2 bg-cyan-100/45 hover:bg-cyan-100/80'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}