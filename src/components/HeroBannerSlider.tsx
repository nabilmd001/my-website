import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  getActiveHeroBanners,
  getNextSlideIndex,
  normalizeSliderSettings,
  resolveSlideCopy,
} from '../lib/heroSlider';
import { HERO_BANNER_IMAGE } from '../data/seedCatalog';
import type { SiteCmsState } from '../types/domain';

interface HeroBannerSliderProps {
  hero: SiteCmsState['hero'];
  trustIndicators: SiteCmsState['trustIndicators'];
}

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({
  hero,
  trustIndicators,
}) => {
  const slides = getActiveHeroBanners(hero, HERO_BANNER_IMAGE);
  const slider = normalizeSliderSettings(hero.slider);
  const totalSlides = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= totalSlides) {
      setActiveIndex(0);
    }
  }, [activeIndex, totalSlides]);

  const goToIndex = useCallback(
    (index: number) => {
      if (totalSlides <= 1) return;
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides],
  );

  const goNext = useCallback(() => {
    setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides, 1));
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides, -1));
  }, [totalSlides]);

  const isAutoplayActive =
    totalSlides > 1 &&
    slider.autoplay &&
    !userPaused &&
    !(slider.pauseOnHover && isHovered);

  useEffect(() => {
    if (!isAutoplayActive) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => getNextSlideIndex(prev, totalSlides, 1));
    }, slider.intervalSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [isAutoplayActive, slider.intervalSeconds, totalSlides]);

  const currentSlide = slides[activeIndex] || slides[0];
  const copy = resolveSlideCopy(currentSlide, hero);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (totalSlides <= 1) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      aria-label="Featured Enterprise Highlights"
      className="bg-white border-b border-slate-200"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Widescreen 1920 × 768 Animated Banner Viewport */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Homepage promotional banners"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        data-active-slide={activeIndex + 1}
        data-total-slides={totalSlides}
        data-animation-style={slider.animationStyle}
        className="max-w-[1920px] mx-auto w-full aspect-[1920/768] relative overflow-hidden bg-[#10233F] focus-visible:outline-2 focus-visible:outline-[#2563EB]"
      >
        {slider.animationStyle === 'classic-slide' ? (
          <div
            className="flex w-full h-full will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                aria-hidden={idx !== activeIndex}
                className="w-full h-full shrink-0 relative overflow-hidden"
              >
                <img
                  src={slide.imageUrl || HERO_BANNER_IMAGE}
                  alt={slide.headline || hero.headline || `Enterprise Banner ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (e.currentTarget.src !== window.location.origin + HERO_BANNER_IMAGE) {
                      e.currentTarget.src = HERO_BANNER_IMAGE;
                    }
                  }}
                  className={`w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    idx === activeIndex ? 'scale-100' : 'scale-[1.03]'
                  }`}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative w-full h-full">
            {slides.map((slide, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-out ${
                    isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    key={
                      slider.animationStyle === 'ken-burns' && isCurrent
                        ? `${slide.id}-kb-${activeIndex}`
                        : slide.id
                    }
                    src={slide.imageUrl || HERO_BANNER_IMAGE}
                    alt={slide.headline || hero.headline || `Enterprise Banner ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + HERO_BANNER_IMAGE) {
                        e.currentTarget.src = HERO_BANNER_IMAGE;
                      }
                    }}
                    className={`w-full h-full object-cover ${
                      slider.animationStyle === 'ken-burns' && isCurrent
                        ? 'animate-hero-ken-burns'
                        : `transition-transform duration-1000 ease-out ${
                            isCurrent ? 'scale-100' : 'scale-[1.02]'
                          }`
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Measured bottom scrim strictly along the lower edge for high-contrast controls */}
        {totalSlides > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-28 bg-gradient-to-t from-[#10233F]/75 via-[#10233F]/25 to-transparent z-20" />
        )}

        {/* Classic Left / Right Navigation Arrows */}
        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous banner slide"
              className="absolute left-2.5 sm:left-6 top-[40%] sm:top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-md bg-[#10233F]/75 hover:bg-[#10233F] text-white border border-white/25 backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next banner slide"
              className="absolute right-2.5 sm:right-6 top-[40%] sm:top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-md bg-[#10233F]/75 hover:bg-[#10233F] text-white border border-white/25 backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Bottom Corporate Slide Bar: Counter, Progress Bars & Play/Pause */}
            <div className="absolute inset-x-0 bottom-2 sm:bottom-5 z-30 px-3 sm:px-8">
              <div className="max-w-[1240px] mx-auto flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="font-mono text-xs font-semibold text-white/95 tabular-nums whitespace-nowrap shrink-0">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
                  </span>

                  <div
                    role="tablist"
                    aria-label="Select banner slide"
                    className="flex items-center gap-2 flex-1 max-w-xs sm:max-w-sm"
                  >
                    {slides.map((slide, idx) => {
                      const isCurrent = idx === activeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`Show banner ${idx + 1}${slide.headline ? `: ${slide.headline}` : ''}`}
                          onClick={() => goToIndex(idx)}
                          className="group relative flex-1 py-2.5 sm:py-3 cursor-pointer focus-visible:outline-none"
                        >
                          <span className="block h-1 w-full rounded-sm bg-white/30 group-hover:bg-white/55 transition-colors overflow-hidden">
                            {isCurrent && (
                              <span
                                key={`${slide.id}-progress-${activeIndex}-${isAutoplayActive ? 'run' : 'hold'}`}
                                className="block h-full w-full bg-white origin-left"
                                style={
                                  isAutoplayActive
                                    ? {
                                        animation: `heroProgressFill ${slider.intervalSeconds}s linear forwards`,
                                      }
                                    : undefined
                                }
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {slider.autoplay && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? 'Resume banner slideshow' : 'Pause banner slideshow'}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-[#10233F]/75 hover:bg-[#10233F] text-white border border-white/25 backdrop-blur-sm flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0 cursor-pointer"
                  >
                    {userPaused ? (
                      <Play className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Synchronized Hero Headline, Subheadline & Actions cleanly below the unobstructed 1920 × 768 banner */}
      <div className="bg-white border-t border-slate-200">
        <div
          key={currentSlide.id}
          className="max-w-[1240px] mx-auto px-4 sm:px-6 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 animate-hero-copy"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#2563EB] tracking-wide mb-1.5">
              {copy.eyebrow}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] leading-[1.15] tracking-tight headline-balance mb-2">
              {copy.headline}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {copy.subheadline}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={copy.primaryCtaPath}
              className="px-5 py-2.5 text-sm font-semibold bg-[#10233F] text-white rounded-md hover:bg-[#2563EB] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{copy.primaryCtaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to={hero.secondaryCtaPath}
              className="px-5 py-2.5 text-sm font-semibold bg-white text-[#10233F] border border-slate-300 rounded-md hover:border-[#10233F] transition-colors whitespace-nowrap shrink-0"
            >
              {hero.secondaryCtaLabel}
            </Link>
          </div>
        </div>
      </div>

      {/* Trust Indicators (Full-width strip below hero bar) */}
      <div className="border-t border-slate-200 bg-[#F7F9FC]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {trustIndicators.map((item) => (
            <div key={item.label} className="border-r last:border-r-0 border-slate-200/80 pr-4">
              <p className="font-display text-2xl font-bold text-[#10233F] tabular-nums">
                {item.value}
              </p>
              <p className="text-xs text-slate-600 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
