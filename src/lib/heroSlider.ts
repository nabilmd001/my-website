import type {
  HeroAnimationStyle,
  HeroBannerSlide,
  HeroSliderSettings,
  SiteCmsState,
} from '../types/domain';

export const MAX_HERO_BANNERS = 8;

export const DEFAULT_HERO_SLIDER_SETTINGS: HeroSliderSettings = {
  animationStyle: 'classic-slide',
  autoplay: true,
  intervalSeconds: 5,
  pauseOnHover: true,
};

export const HERO_ANIMATION_OPTIONS: {
  value: HeroAnimationStyle;
  label: string;
  description: string;
}[] = [
  {
    value: 'classic-slide',
    label: 'Classic Horizontal Slide',
    description: 'Smooth executive widescreen slide with gentle depth settle.',
  },
  {
    value: 'editorial-fade',
    label: 'Classic Editorial Crossfade',
    description: 'Refined cinema-grade cross-dissolve between widescreen banners.',
  },
  {
    value: 'ken-burns',
    label: 'Classic Cinema Pan & Fade',
    description: 'Subtle slow zoom motion with clean crossfade transitions.',
  },
];

export function clampSliderInterval(seconds: unknown): number {
  const numeric = Number(seconds);
  if (!Number.isFinite(numeric)) return DEFAULT_HERO_SLIDER_SETTINGS.intervalSeconds;
  return Math.min(15, Math.max(3, Math.round(numeric)));
}

export function isHeroAnimationStyle(val: unknown): val is HeroAnimationStyle {
  return val === 'classic-slide' || val === 'editorial-fade' || val === 'ken-burns';
}

export function normalizeSliderSettings(
  incoming?: Partial<HeroSliderSettings>,
): HeroSliderSettings {
  return {
    animationStyle: isHeroAnimationStyle(incoming?.animationStyle)
      ? incoming.animationStyle
      : DEFAULT_HERO_SLIDER_SETTINGS.animationStyle,
    autoplay:
      typeof incoming?.autoplay === 'boolean'
        ? incoming.autoplay
        : DEFAULT_HERO_SLIDER_SETTINGS.autoplay,
    intervalSeconds: clampSliderInterval(incoming?.intervalSeconds),
    pauseOnHover:
      typeof incoming?.pauseOnHover === 'boolean'
        ? incoming.pauseOnHover
        : DEFAULT_HERO_SLIDER_SETTINGS.pauseOnHover,
  };
}

export function sanitizeBannerSlide(
  slide: Partial<HeroBannerSlide>,
  index: number,
  fallbackImageUrl: string,
): HeroBannerSlide {
  return {
    id: (slide.id || `banner-${index + 1}`).trim() || `banner-${index + 1}`,
    imageUrl: (slide.imageUrl || '').trim() || fallbackImageUrl,
    eyebrow: (slide.eyebrow || '').trim(),
    headline: (slide.headline || '').trim(),
    subheadline: (slide.subheadline || '').trim(),
    ctaLabel: (slide.ctaLabel || '').trim(),
    ctaPath: (slide.ctaPath || '').trim(),
    active: slide.active !== false,
  };
}

export function normalizeHeroCms(
  incoming: Partial<SiteCmsState['hero']> | undefined,
  defaults: SiteCmsState['hero'],
): SiteCmsState['hero'] {
  const defaultBanners = defaults.banners && defaults.banners.length > 0
    ? defaults.banners
    : [
        {
          id: 'banner-1',
          imageUrl: defaults.bannerImageUrl,
          eyebrow: defaults.eyebrow,
          headline: defaults.headline,
          subheadline: defaults.subheadline,
          ctaLabel: defaults.primaryCtaLabel,
          ctaPath: defaults.primaryCtaPath,
          active: true,
        },
      ];

  let banners: HeroBannerSlide[];
  if (Array.isArray(incoming?.banners) && incoming.banners.length > 0) {
    banners = incoming.banners
      .slice(0, MAX_HERO_BANNERS)
      .map((slide, idx) =>
        sanitizeBannerSlide(slide, idx, defaults.bannerImageUrl),
      );
  } else if (incoming?.bannerImageUrl) {
    // Upgrade legacy single-banner CMS payloads while preserving the admin's uploaded primary banner
    const firstDefault = defaultBanners[0];
    banners = [
      sanitizeBannerSlide(
        {
          id: firstDefault?.id || 'banner-1',
          imageUrl: incoming.bannerImageUrl,
          eyebrow: incoming.eyebrow || firstDefault?.eyebrow,
          headline: incoming.headline || firstDefault?.headline,
          subheadline: incoming.subheadline || firstDefault?.subheadline,
          ctaLabel: incoming.primaryCtaLabel || firstDefault?.ctaLabel,
          ctaPath: incoming.primaryCtaPath || firstDefault?.ctaPath,
          active: true,
        },
        0,
        defaults.bannerImageUrl,
      ),
      ...defaultBanners.slice(1).map((slide, idx) =>
        sanitizeBannerSlide(slide, idx + 1, defaults.bannerImageUrl),
      ),
    ];
  } else {
    banners = defaultBanners.map((slide, idx) =>
      sanitizeBannerSlide(slide, idx, defaults.bannerImageUrl),
    );
  }

  const primaryActive = banners.find((b) => b.active && b.imageUrl) || banners[0];

  return {
    eyebrow: (incoming?.eyebrow || defaults.eyebrow).trim(),
    headline: (incoming?.headline || defaults.headline).trim(),
    subheadline: (incoming?.subheadline || defaults.subheadline).trim(),
    primaryCtaLabel: (incoming?.primaryCtaLabel || defaults.primaryCtaLabel).trim(),
    primaryCtaPath: (incoming?.primaryCtaPath || defaults.primaryCtaPath).trim(),
    secondaryCtaLabel: (incoming?.secondaryCtaLabel || defaults.secondaryCtaLabel).trim(),
    secondaryCtaPath: (incoming?.secondaryCtaPath || defaults.secondaryCtaPath).trim(),
    bannerImageUrl:
      (primaryActive?.imageUrl || incoming?.bannerImageUrl || defaults.bannerImageUrl).trim(),
    banners,
    slider: normalizeSliderSettings(incoming?.slider),
  };
}

export function getActiveHeroBanners(
  hero: SiteCmsState['hero'],
  fallbackImageUrl: string,
): HeroBannerSlide[] {
  const list = Array.isArray(hero.banners) ? hero.banners : [];
  const active = list.filter((b) => b.active !== false && Boolean(b.imageUrl?.trim()));
  if (active.length > 0) return active;

  return [
    {
      id: 'banner-fallback',
      imageUrl: hero.bannerImageUrl || fallbackImageUrl,
      eyebrow: hero.eyebrow,
      headline: hero.headline,
      subheadline: hero.subheadline,
      ctaLabel: hero.primaryCtaLabel,
      ctaPath: hero.primaryCtaPath,
      active: true,
    },
  ];
}

export function getNextSlideIndex(currentIndex: number, total: number, delta: number): number {
  if (total <= 1) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function resolveSlideCopy(
  slide: HeroBannerSlide | undefined,
  heroDefaults: SiteCmsState['hero'],
): {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaPath: string;
} {
  return {
    eyebrow: slide?.eyebrow?.trim() || heroDefaults.eyebrow,
    headline: slide?.headline?.trim() || heroDefaults.headline,
    subheadline: slide?.subheadline?.trim() || heroDefaults.subheadline,
    primaryCtaLabel: slide?.ctaLabel?.trim() || heroDefaults.primaryCtaLabel,
    primaryCtaPath: slide?.ctaPath?.trim() || heroDefaults.primaryCtaPath,
  };
}

export function createNewBannerSlide(
  existingCount: number,
  defaultImageUrl: string,
): HeroBannerSlide {
  return {
    id: `banner-${Date.now()}-${existingCount + 1}`,
    imageUrl: defaultImageUrl,
    eyebrow: '',
    headline: '',
    subheadline: '',
    ctaLabel: '',
    ctaPath: '/products',
    active: true,
  };
}
