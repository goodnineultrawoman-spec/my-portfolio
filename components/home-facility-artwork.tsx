import { useEffect, useRef, useState } from 'react';
import { CarouselArtwork } from '@/components/carousel-artwork';
import { CoasterTrainArtwork } from '@/components/coaster-train-artwork';
import { FerrisWheelArtwork } from '@/components/ferris-wheel-artwork';
import { SnackStallArtwork } from '@/components/snack-stall-artwork';

export function HomeFacilityArtwork({ id, src, living }: { id: string; src: string; living: boolean }) {
  const layers = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!layers.current) return;
    let active = true;
    // One missing cabin or horse should never leave a half-painted ride.
    const images = layers.current.querySelectorAll<HTMLImageElement | SVGImageElement>('img, image');
    const pending = Array.from(images, async element => {
      const svg = element instanceof SVGImageElement;
      const image = svg ? new Image() : element;
      if (svg) image.src = element.href.baseVal;
      try {
        await image.decode();
      } catch {
        // Give a transient CDN error one retry without delaying the printed map.
        await new Promise(resolve => setTimeout(resolve, 1200));
        if (!active) return;
        const retry = new URL(image.src);
        retry.searchParams.set('retry', '1');
        image.src = retry.href;
        await image.decode();
        if (svg && active) element.setAttribute('href', image.src);
      }
    });
    void Promise.all(pending).then(() => {
      if (active) setReady(true);
    }).catch(() => { /* Keep the complete printed illustration. */ });
    return () => { active = false; };
  }, []);

  return <>
    <img className="map-facility-original" src={src} alt="" draggable={false}/>
    {id !== 'contact' && <div ref={layers} data-ready={ready} className={`map-facility-animated home-${id}-art${id === 'snack' ? ' interests-art' : ''}`} aria-hidden="true">
      {id === 'carousel' && <CarouselArtwork/>}
      {id === 'coaster' && <CoasterTrainArtwork className="home-coaster-svg" loop playing={living}/>}
      {id === 'ferris' && <FerrisWheelArtwork/>}
      {id === 'snack' && <SnackStallArtwork/>}
    </div>}
  </>;
}
