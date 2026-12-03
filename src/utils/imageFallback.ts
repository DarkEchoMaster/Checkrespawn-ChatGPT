import React from 'react';

const CATEGORY_COVER_FALLBACKS: Record<string, string> = {
  news: '/assets/gta6.jpg',
  reviews: '/assets/fromsoft.jpg',
  'indie games': '/assets/indie.jpg',
  hardware: '/assets/hardware.jpg',
  guides: '/assets/elden_guide.jpg',
  industry: '/assets/halo_dawn.jpg',
  features: '/assets/hero_vista.jpg',
};

export function getFallbackCoverImage(category?: string): string {
  if (!category) return '/assets/hero_vista.jpg';
  return CATEGORY_COVER_FALLBACKS[category.toLowerCase()] || '/assets/hero_vista.jpg';
}

export function handleCoverImageError(
  event: React.SyntheticEvent<HTMLImageElement>,
  category?: string
) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') {
    if (img.src && !img.src.endsWith('/assets/hero_vista.jpg')) {
      img.src = '/assets/hero_vista.jpg';
    }
    return;
  }
  img.dataset.fallbackApplied = 'true';
  img.src = getFallbackCoverImage(category);
}

const AVATAR_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="32" fill="#0F172A"/><circle cx="32" cy="24" r="11" fill="#38BDF8"/><path d="M14 54c3.5-9.5 11-14 18-14s14.5 4.5 18 14" fill="#10B981"/></svg>`
  );

export function getAvatarSrc(avatar?: string): string {
  return avatar && avatar.trim().length > 0 ? avatar : AVATAR_FALLBACK_SVG;
}

export function handleAvatarImageError(event: React.SyntheticEvent<HTMLImageElement>) {
  const img = event.currentTarget;
  if (img.dataset.avatarFallback === 'true') return;
  img.dataset.avatarFallback = 'true';
  img.src = AVATAR_FALLBACK_SVG;
}
