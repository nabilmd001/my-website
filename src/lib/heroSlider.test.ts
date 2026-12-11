import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSliderInterval,
  createNewBannerSlide,
  DEFAULT_HERO_SLIDER_SETTINGS,
  getActiveHeroBanners,
  getNextSlideIndex,
  normalizeHeroCms,
  normalizeSliderSettings,
  resolveSlideCopy,
} from './heroSlider';
import type { SiteCmsState } from '../types/domain';

const sampleDefaults: SiteCmsState['hero'] = {
  eyebrow: 'Default Eyebrow',
  headline: 'Default Headline',
  subheadline: 'Default Subheadline',
  primaryCtaLabel: 'Explore Hardware',
  primaryCtaPath: '/products',
  secondaryCtaLabel: 'Contact Us',
  secondaryCtaPath: '/contact',
  bannerImageUrl: '/img/banner-1.jpg',
  banners: [
    {
      id: 'banner-1',
      imageUrl: '/img/banner-1.jpg',
      eyebrow: 'Slide 1 Eyebrow',
      headline: 'Slide 1 Headline',
      subheadline: 'Slide 1 Subheadline',
      ctaLabel: 'Shop Slide 1',
      ctaPath: '/products',
      active: true,
    },
    {
      id: 'banner-2',
      imageUrl: '/img/banner-2.jpg',
      eyebrow: 'Slide 2 Eyebrow',
      headline: 'Slide 2 Headline',
      subheadline: 'Slide 2 Subheadline',
      ctaLabel: 'View Solutions',
      ctaPath: '/solutions',
      active: true,
    },
  ],
  slider: DEFAULT_HERO_SLIDER_SETTINGS,
};

test('clampSliderInterval constrains seconds between 3 and 15', () => {
  assert.equal(clampSliderInterval(1), 3);
  assert.equal(clampSliderInterval(6), 6);
  assert.equal(clampSliderInterval(30), 15);
  assert.equal(clampSliderInterval('invalid'), DEFAULT_HERO_SLIDER_SETTINGS.intervalSeconds);
});

test('normalizeSliderSettings preserves valid animation styles and defaults invalid values', () => {
  assert.deepEqual(
    normalizeSliderSettings({ animationStyle: 'editorial-fade', autoplay: false, intervalSeconds: 8, pauseOnHover: false }),
    { animationStyle: 'editorial-fade', autoplay: false, intervalSeconds: 8, pauseOnHover: false },
  );
  assert.equal(
    normalizeSliderSettings({ animationStyle: 'bogus' as never }).animationStyle,
    'classic-slide',
  );
});

test('normalizeHeroCms upgrades legacy single-banner docs while keeping custom uploaded primary banner', () => {
  const normalized = normalizeHeroCms(
    {
      bannerImageUrl: 'https://cdn.example.com/custom-hero.jpg',
      headline: 'Custom Legacy Headline',
    },
    sampleDefaults,
  );
  assert.equal(normalized.banners?.length, 2);
  assert.equal(normalized.banners?.[0].imageUrl, 'https://cdn.example.com/custom-hero.jpg');
  assert.equal(normalized.banners?.[0].headline, 'Custom Legacy Headline');
  assert.equal(normalized.banners?.[1].imageUrl, '/img/banner-2.jpg');
  assert.equal(normalized.bannerImageUrl, 'https://cdn.example.com/custom-hero.jpg');
});

test('getActiveHeroBanners filters out inactive slides and falls back cleanly if none are active', () => {
  const allHidden: SiteCmsState['hero'] = {
    ...sampleDefaults,
    banners: sampleDefaults.banners!.map((b) => ({ ...b, active: false })),
  };
  const fallback = getActiveHeroBanners(allHidden, '/img/fallback.jpg');
  assert.equal(fallback.length, 1);
  assert.equal(fallback[0].imageUrl, '/img/banner-1.jpg');

  const mixed: SiteCmsState['hero'] = {
    ...sampleDefaults,
    banners: [
      { ...sampleDefaults.banners![0], active: false },
      { ...sampleDefaults.banners![1], active: true },
    ],
  };
  const active = getActiveHeroBanners(mixed, '/img/fallback.jpg');
  assert.equal(active.length, 1);
  assert.equal(active[0].id, 'banner-2');
});

test('getNextSlideIndex wraps cleanly in both directions', () => {
  assert.equal(getNextSlideIndex(0, 3, 1), 1);
  assert.equal(getNextSlideIndex(2, 3, 1), 0);
  assert.equal(getNextSlideIndex(0, 3, -1), 2);
  assert.equal(getNextSlideIndex(0, 1, 1), 0);
});

test('resolveSlideCopy falls back per field to main hero defaults', () => {
  const resolved = resolveSlideCopy(
    { id: 'b-custom', imageUrl: '/img/b.jpg', eyebrow: '', headline: 'Custom Slide Title', active: true },
    sampleDefaults,
  );
  assert.equal(resolved.eyebrow, 'Default Eyebrow');
  assert.equal(resolved.headline, 'Custom Slide Title');
  assert.equal(resolved.primaryCtaLabel, 'Explore Hardware');
});

test('createNewBannerSlide creates active slide with default image', () => {
  const slide = createNewBannerSlide(2, '/img/default.jpg');
  assert.equal(slide.active, true);
  assert.equal(slide.imageUrl, '/img/default.jpg');
  assert.ok(slide.id.startsWith('banner-'));
});
