'use client';

import { retryImage, retryParkImage } from './park-image-fallback';
import { useScenery } from './reading-art';
import { HandTitle } from './hand-title';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import layout from '@/data/homepage-layout.json';
import { HomeFacilityArtwork } from '@/components/home-facility-artwork';
import { HomeScrollOpening } from '@/components/home-scroll-opening';
import { CarouselWalk } from '@/components/carousel-walk';
import { usePhoneLayout } from '@/hooks/use-phone-layout';

type Facility = {
  id: string;
  source: string;
  english: string;
  chinese: string;
  number: string;
  noteXY: [number, number];
  lineStart: [number, number];
  targetRatio: [number, number];
};

const composition = { width: 1900, height: 1320 };
const mapOrigin = { x: 150, y: 180 };
// The desktop artwork is printed across three adjacent leaves.
const foldEdges = [0, 1 / 3, 2 / 3, 1];

const facilities: Facility[] = [
  { id: 'carousel', source: '旋转木马', english: 'ABOUT ME', chinese: '关于我', number: '01', noteXY: [34, 945], lineStart: [140, 990], targetRatio: [.52, .9] },
  { id: 'coaster', source: '过山车', english: 'EXPERIENCE', chinese: '实习经历', number: '02', noteXY: [925, 65], lineStart: [982, 165], targetRatio: [.3, .12] },
  { id: 'ferris', source: '摩天轮', english: 'MY WORK', chinese: '我的作品', number: '03', noteXY: [1690, 425], lineStart: [1687, 525], targetRatio: [.82, .55] },
  { id: 'snack', source: '零食铺', english: 'INTERESTS', chinese: '兴趣爱好', number: '04', noteXY: [915, 1210], lineStart: [985, 1195], targetRatio: [.53, .93] },
  { id: 'contact', source: '联系亭', english: 'CONTACT', chinese: '联系方式', number: '05', noteXY: [1690, 1200], lineStart: [1688, 1187], targetRatio: [.53, .7] },
];

const facilityBySource = Object.fromEntries(facilities.map(facility => [facility.source, facility])) as Record<string, Facility>;
const walkEntry: Record<string, string> = {
  carousel: 'walk-education', coaster: 'walk-baidu', ferris: 'walk-work',
  snack: 'walk-interests', contact: 'walk-contact',
};
const facilityHref: Record<string, string> = {
  carousel: '/carousel', coaster: '/experience', ferris: '/ferris-wheel', snack: '/interests', contact: '/contact',
};

// Percentages share the supplied 941 × 1672 environment coordinate system.
const mobileStops: Record<string, { x: number; y: number; width: number; label: [number, number]; line: [number, number, number, number] }> = {
  carousel: { x: 5, y: 21, width: 31, label: [4, 43], line: [19, 43, 22, 40] },
  coaster: { x: 54, y: 23, width: 40, label: [50, 16.5], line: [68, 22, 73, 25] },
  ferris: { x: 66, y: 37.5, width: 28, label: [49, 60], line: [65, 61, 79, 55] },
  snack: { x: 7, y: 60, width: 29, label: [4, 81], line: [17, 81, 22, 78] },
  contact: { x: 66, y: 78, width: 25, label: [45, 96], line: [63, 96, 77, 94] },
};

export function HomeMap() {
  const phone = usePhoneLayout();
  const router = useRouter();
  const [activeFacility, setActiveFacility] = useState<string | null>(null);
  const [approachingFacility, setApproachingFacility] = useState<string | null>(null);
  const [living, setLiving] = useState(false);
  const [introPhase, setIntroPhase] = useState<'waiting' | 'playing' | 'ready'>('waiting');
  const paint = useScenery(introPhase !== 'waiting');
  const mapScrollRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLAnchorElement>(null);
  const coasterRef = useRef<HTMLAnchorElement>(null);
  const ferrisRef = useRef<HTMLAnchorElement>(null);
  const snackRef = useRef<HTMLAnchorElement>(null);
  const contactRef = useRef<HTMLAnchorElement>(null);
  const approachTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const approachingRef = useRef(false);

  useEffect(() => {
    // A failed first-paint request may predate React's error listener.
    mapScrollRef.current?.querySelectorAll<HTMLImageElement>('.map-canvas img').forEach(image => {
      if (image.complete && !image.naturalWidth) retryImage(image);
      if (image.naturalWidth) image.dataset.painted = 'true';
    });
  }, []);

  const startOpening = useCallback(() => setIntroPhase('playing'), []);
  const finishOpening = useCallback(() => {
    setIntroPhase('ready');
    setLiving(true);
    try { sessionStorage.setItem('openingPlayed', 'true'); } catch { /* Keep the map usable without storage. */ }
  }, []);

  useEffect(() => () => {
    if (approachTimerRef.current) clearTimeout(approachTimerRef.current);
  }, []);

  useEffect(() => {
    const updateVisibility = () => document.documentElement.classList.toggle('homepage-hidden', document.hidden);
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility);
      document.documentElement.classList.remove('homepage-hidden');
    };
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem('return-to-carousel') === '1') {
      sessionStorage.removeItem('return-to-carousel');
      requestAnimationFrame(() => carouselRef.current?.focus());
    }
    if (sessionStorage.getItem('return-to-ferris') === '1') {
      sessionStorage.removeItem('return-to-ferris');
      requestAnimationFrame(() => ferrisRef.current?.focus());
    }
    if (sessionStorage.getItem('return-to-coaster') === '1') {
      sessionStorage.removeItem('return-to-coaster');
      requestAnimationFrame(() => coasterRef.current?.focus());
    }
    if (sessionStorage.getItem('return-to-snack') === '1') {
      sessionStorage.removeItem('return-to-snack');
      requestAnimationFrame(() => snackRef.current?.focus());
    }
    if (sessionStorage.getItem('return-to-contact') === '1') {
      sessionStorage.removeItem('return-to-contact');
      requestAnimationFrame(() => contactRef.current?.focus());
    }
  }, []);

  function approach(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (walkEntry[id]) {
      const page = document.getElementById(walkEntry[id]);
      if (page) {
        event.preventDefault();
        page.querySelector('.walk-scroll')?.scrollTo({ top: 0 });
        page.scrollIntoView({ behavior: 'instant' });
        return;
      }
    }
    if (!window.matchMedia('(min-width: 701px)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (approachingRef.current) return;
    approachingRef.current = true;
    setApproachingFacility(id);
    setActiveFacility(id);
    approachTimerRef.current = setTimeout(() => router.push(facilityHref[id]), 460);
  }

  const interaction = (id: string) => ({
    // A normal click stays on the map and scrolls to the selected chapter.
    prefetch: false,
    onMouseEnter: () => setActiveFacility(id),
    onMouseLeave: () => setActiveFacility(current => current === id ? null : current),
    onFocus: () => setActiveFacility(id),
    onBlur: () => setActiveFacility(current => current === id ? null : current),
    onClick: (event: MouseEvent<HTMLAnchorElement>) => approach(event, id),
  });

  return <>
  <main className={`map-home${living ? ' is-living' : ''}${approachingFacility ? ' is-approaching' : ''} is-intro-${introPhase}`}>
    <header className="map-home-header">
      <img className="map-home-portrait" src="/assets/homepage/portrait-small.webp" alt="" aria-hidden="true" draggable={false}/>
      <h1><span className="map-home-name-desktop"><span className="map-home-name-english"><HandTitle text="Violeta Hao" /></span><span className="map-home-name-chinese">郝天娇</span></span><span className="map-home-name-mobile"><HandTitle text="Tianjiao Hao" /></span></h1>
      <div className="map-home-corner">
        <p className="map-home-hint"><span className="map-home-hint-mobile">在地图里，选一处慢慢逛</span></p>
      </div>
    </header>
    <div className="map-composition" inert={introPhase === 'playing'}>
      <div className="map-scroll" ref={mapScrollRef} onErrorCapture={retryParkImage}
        onLoadCapture={event => {
          if (event.target instanceof HTMLImageElement) event.target.dataset.painted = 'true';
        }}>
        <div className="map-canvas" id="park-map" aria-label="手绘游园地图，五个设施分别为独立图层">
          <picture>
            <source media="(max-width: 700px)" srcSet="/assets/homepage/environment-mobile.webp"/>
            <img className="map-environment" fetchPriority="auto" src="/assets/homepage/environment-base.webp" alt="游园地图的水面、小桥、树木和小径" draggable={false}/>
          </picture>
          {layout.layers_bottom_to_top.map(layer => {
            const facility = facilityBySource[layer.name];
            const stop = mobileStops[facility.id];
            const style = {
              left: `${layer.destination_xy[0] / layout.canvas.width * 100}%`,
              top: `${layer.destination_xy[1] / layout.canvas.height * 100}%`,
              width: `${layer.destination_size[0] / layout.canvas.width * 100}%`,
              height: `${layer.destination_size[1] / layout.canvas.height * 100}%`,
              '--mobile-left': `${stop.x}%`, '--mobile-top': `${stop.y}%`, '--mobile-width': `${stop.width}%`,
            } as CSSProperties;
            const src = `/assets/homepage/${facility.id}-home.webp`;
            const image = <>
              <img className="map-facility-original" width={layer.destination_size[0]} height={layer.destination_size[1]} fetchPriority="low" src={src} alt="" draggable={false}/>
              {phone && facility.id !== 'contact' && <span className="mobile-map-art"><HomeFacilityArtwork id={facility.id} src={src} living={living}/></span>}
            </>;
            const className = `map-facility map-facility-${facility.id}${activeFacility === facility.id || approachingFacility === facility.id ? ' is-active' : ''}${approachingFacility === facility.id ? ' is-approaching' : ''}`;
            if (facility.id === 'carousel') return <Link key={facility.id} ref={carouselRef} href="/carousel" className={className} style={style} aria-label="进入旋转木马 · About" {...interaction(facility.id)}>{image}</Link>;
            if (facility.id === 'coaster') return <Link key={facility.id} ref={coasterRef} href="/experience" className={className} style={style} aria-label="进入过山车 · Experience" {...interaction(facility.id)}>{image}</Link>;
            if (facility.id === 'ferris') return <Link key={facility.id} ref={ferrisRef} href="/ferris-wheel" className={className} style={style} aria-label="进入摩天轮 · MY WORK" {...interaction(facility.id)}>{image}</Link>;
            if (facility.id === 'snack') return <Link key={facility.id} ref={snackRef} href="/interests" className={className} style={style} aria-label="进入零食铺 · Interests" {...interaction(facility.id)}>{image}</Link>;
            return <Link key={facility.id} ref={contactRef} href="/contact" className={className} style={style} aria-label="进入联系亭 · Contact" {...interaction(facility.id)}>{image}</Link>;
          })}
        </div>
        {!phone && introPhase !== 'waiting' && <div className="map-fold-intro" aria-hidden="true">
          {foldEdges.slice(0, -1).map((from, index) => {
            const width = foldEdges[index + 1] - from;
            return <div key={index} className={`map-fold-panel map-fold-panel-${index + 1}`} style={{ left: `${from * 100}%`, width: `${width * 100}%` }}>
              <div className="map-fold-printed-face">
                <div className="map-fold-print" style={{ left: `${-from / width * 100}%`, width: `${100 / width}%` }}>
                  <img className="map-fold-environment" src="/assets/homepage/environment-base.webp" alt="" draggable={false}/>
                  {layout.layers_bottom_to_top.filter(layer => {
                    const left = layer.destination_xy[0] / layout.canvas.width;
                    const right = (layer.destination_xy[0] + layer.destination_size[0]) / layout.canvas.width;
                    return left < from + width && right > from;
                  }).map(layer => {
                    const facility = facilityBySource[layer.name];
                    return <span key={facility.id} className={`map-fold-facility map-facility-${facility.id}${activeFacility === facility.id || approachingFacility === facility.id ? ' is-active' : ''}${approachingFacility === facility.id ? ' is-approaching' : ''}`} style={{
                      left: `${layer.destination_xy[0] / layout.canvas.width * 100}%`,
                      top: `${layer.destination_xy[1] / layout.canvas.height * 100}%`,
                      width: `${layer.destination_size[0] / layout.canvas.width * 100}%`,
                      height: `${layer.destination_size[1] / layout.canvas.height * 100}%`,
                    }}><span className="map-fold-facility-art"><HomeFacilityArtwork id={facility.id} src={`/assets/homepage/${facility.id}-home.webp`} living={living}/></span></span>;
                  })}
                </div>
              </div>
              <div className="map-fold-paper-back"/>
            </div>;
          })}
        </div>}
      </div>
      <svg className="map-connectors" viewBox={`0 0 ${composition.width} ${composition.height}`} preserveAspectRatio="none" aria-hidden="true">
        {facilities.map(facility => {
          const layer = layout.layers_bottom_to_top.find(layer => layer.name === facility.source)!;
          const targetX = mapOrigin.x + layer.destination_xy[0] + layer.destination_size[0] * facility.targetRatio[0];
          const targetY = mapOrigin.y + layer.destination_xy[1] + layer.destination_size[1] * facility.targetRatio[1];
          return <g key={facility.id} className={`map-connector${activeFacility === facility.id || approachingFacility === facility.id ? ' is-active' : ''}`}>
            <path d={`M ${facility.lineStart[0]} ${facility.lineStart[1]} L ${targetX} ${targetY}`}/>
            <circle cx={targetX} cy={targetY} r="3.5"/>
          </g>;
        })}
      </svg>
      <svg className="map-mobile-connectors" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {facilities.map(facility => {
          const [x1, y1, x2, y2] = mobileStops[facility.id].line;
          return <path key={facility.id} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1} ${x2} ${y2}`}/>;
        })}
      </svg>
      <nav className="map-notes" aria-label="地图章节">
        {facilities.map(facility => {
          const style = {
            left: `${facility.noteXY[0] / composition.width * 100}%`,
            top: `${facility.noteXY[1] / composition.height * 100}%`,
            '--mobile-label-left': `${mobileStops[facility.id].label[0]}%`,
            '--mobile-label-top': `${mobileStops[facility.id].label[1]}%`,
          } as CSSProperties;
          const className = `map-note map-note-${facility.id}${activeFacility === facility.id || approachingFacility === facility.id ? ' is-active' : ''}`;
          const content = <>
            <span className="map-note-number">{facility.number}</span>
            <span className="map-note-copy">
              <span className="map-note-title"><HandTitle text={facility.english} /></span>
              <span className="map-note-rule" aria-hidden="true"/>
              <span className="map-note-subtitle">{facility.chinese}</span>
            </span>
          </>;
          return <Link key={facility.id} href={facilityHref[facility.id]} className={className} style={style} aria-label={`进入${facility.source} · ${facility.english} · ${facility.chinese}`} {...interaction(facility.id)}>{content}</Link>;
        })}
      </nav>
    </div>
    {introPhase !== 'ready' && <HomeScrollOpening mapRef={mapScrollRef} onStart={startOpening} onFinish={finishOpening}/>}
  </main>
  {introPhase === 'ready' && <CarouselWalk mapRef={mapScrollRef} paint={paint}/>}
  </>;
}
