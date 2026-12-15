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
    const pending = Array.from(images, element => {
      if (element instanceof HTMLImageElement) return element.decode();
      const image = new Image();
      image.src = element.href.baseVal;
      return image.decode();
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
