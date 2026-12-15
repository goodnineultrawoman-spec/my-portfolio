import type { SyntheticEvent } from 'react';

// The original PNGs are retained as a one-shot fallback for failed map layers.
export function retryParkImage(event: SyntheticEvent<HTMLElement>) {
  retryImage(event.target);
}

export function retryImage(image: EventTarget) {
  // Animated map layers manage their own retry before switching from static art.
  if (!(image instanceof HTMLImageElement) || image.closest('.map-facility-animated')) return;
  const src = image.currentSrc || image.src;
  if (image.closest('.hand-title') || !src.endsWith('.webp') || image.dataset.retried) return;
  const backup = src.replace(/\/snack-detail\/(?=popcorn|soda|ice-cream|hot-dog)/, '/illustrations/').replace(/\.webp$/, '.png');
  image.dataset.retried = 'true';
  const mobile = image.closest('picture')?.querySelector('source');
  if (mobile && src.endsWith('environment-mobile.webp')) mobile.srcset = backup;
  else image.src = backup;
}
