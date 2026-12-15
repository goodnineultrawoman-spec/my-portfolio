'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type RefObject } from 'react';
import previews from '@/data/quick-art.json';

const artwork: Record<string, string> = previews;
const backgrounds = {
  garden: '/assets/carousel-detail/garden-edge.webp',
  valley: '/assets/coaster-detail/valley.webp',
  landscape: '/assets/homepage/walk-landscapes.webp',
};

function nameOf(src: string) {
  return src.split('/').pop()!.replace(/\.[^.]+$/, '');
}

// Use a single request for both the CSS painting and its animated SVG cutouts.
// The object URL also works with an empty or disabled HTTP cache.
async function decodeImage(src: string, signal: AbortSignal, priority: 'high' | 'low') {
  for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) {
    let url: string | undefined;
    try {
      const response = await fetch(attempt ? src + '?retry=1' : src, { signal, priority });
      if (!response.ok) throw new Error(String(response.status));
      url = URL.createObjectURL(await response.blob());
      const image = new Image();
      image.src = url;
      await image.decode();
      if (signal.aborted) {
        URL.revokeObjectURL(url);
        return;
      }
      const ready = url;
      signal.addEventListener('abort', () => URL.revokeObjectURL(ready), { once: true });
      return ready;
    } catch {
      if (url) URL.revokeObjectURL(url);
      if (!attempt && !signal.aborted) await new Promise(resolve => setTimeout(resolve, 1400));
    }
  }
}

export function useScenery(enabled: boolean) {
  const [paint, setPaint] = useState({
    garden: artwork['garden-edge'],
    valley: artwork.valley,
    landscape: artwork['walk-landscapes'],
  });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const { signal } = controller;
    for (const [key, src] of Object.entries(backgrounds)) {
      void decodeImage(src, signal, key === 'garden' ? 'high' : 'low').then(url => {
        if (url && !signal.aborted) setPaint(current => ({ ...current, [key]: url }));
      });
    }
    return () => controller.abort();
  }, [enabled]);
  return paint;
}

export function useReadingArt(ref: RefObject<HTMLElement | null>, src?: string) {
  const name = src && nameOf(src);
  const small = name && artwork[name];
  const [loaded, setLoaded] = useState<{ src: string; url: string } | null>(null);
  useEffect(() => {
    if (!src || !small || !ref.current || src.includes('/education/')) return;
    const controller = new AbortController();
    const page = ref.current.closest('.ride-page') || ref.current;
    const load = () => {
      void decodeImage(src, controller.signal, 'high').then(url => {
        if (!controller.signal.aborted && url) setLoaded({ src, url });
      });
    };
    if (!('IntersectionObserver' in window)) {
      load();
      return () => controller.abort();
    }
    // Observe the entire page, not its clipped inner reader. This also covers
    // images below the inner scrollbar and direct jumps from the map.
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '180% 0px' });
    observer.observe(page);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [ref, src, small]);
  return loaded && loaded.src === src ? loaded.url : small || src;
}

export function ReadingImage({ src, alt, ...rest }: ComponentPropsWithoutRef<'img'> & { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const source = useReadingArt(ref, src);
  return <img {...rest} ref={ref} alt={alt} src={source} decoding="async" />;
}
