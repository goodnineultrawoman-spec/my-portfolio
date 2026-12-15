'use client';

import { retryParkImage } from './park-image-fallback';
import { HandTitle } from './hand-title';
import { WalkReader } from './walk-reader';
import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from 'react';
import { CoasterReading, CoasterStage, setupCoaster } from './coaster-walk';
import { setupWalkPaging } from './walk-paging';
import { CarouselArtwork } from '@/components/carousel-artwork';
import { CarouselChapterContent } from '@/components/carousel-chapter-content';
import { carouselChapters } from '@/data/carousel-chapters';
import { goToStop, WalkHeading, WalkPagination } from './walk-navigation';
import { WalkScenery, setupScenery } from './walk-scenery';
import { ParkReading } from './park-reading';
import './carousel-walk.css';
import { ValleyLife, FallingLeaves } from './walk-life';
import './park-walk.css';
import './walk-life.css';

function ease(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  return t * t * (3 - 2 * t);
}

export function CarouselWalk({ mapRef, paint }: {
  mapRef: RefObject<HTMLDivElement | null>;
  paint: { garden: string; valley: string; landscape: string };
}) {
  const walkRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const walk = walkRef.current!;
    const map = mapRef.current!;
    const home = map.closest<HTMLElement>('.map-home')!;
    const canvas = home.querySelector<HTMLElement>('.map-composition')!;
    const stage = walk.querySelector<HTMLElement>('.walk-stage')!;
    const hint = walk.querySelector<HTMLElement>('.walk-hint')!;
    const notes = [...canvas.querySelectorAll<HTMLElement>('.map-note')];
    const art = walk.querySelector<HTMLElement>('.walk-art')!;
    const entries = Array.from(walk.querySelectorAll<HTMLElement>('.walk-chapter'));
    const horses = Array.from(art.querySelectorAll<HTMLElement>('.horse-track'));
    const labels = Array.from(art.querySelectorAll<HTMLElement>('.about-horse-annotation'));
    // Keep a complete sketch under each attraction while its layers arrive.
    const pending = new AbortController();
    // Reuse the decoded map artwork while the larger animation layers load.
    for (const print of map.querySelectorAll<HTMLImageElement>('.map-canvas .map-facility-original')) {
      const reuse = () => {
        const name = print.currentSrc.split('/').pop()?.split('.')[0];
        if (name && print.naturalWidth) stage.style.setProperty('--sketch-' + name, 'url("' + print.currentSrc + '")');
      };
      print.addEventListener('load', reuse, { signal: pending.signal });
      reuse();
    }
    for (const group of stage.querySelectorAll<HTMLElement>('.walk-art, .park-art')) {
      const layers = [...group.querySelectorAll<HTMLImageElement>('img:not(.hand-title img)')];
      const update = () => {
        if (layers.every(image => image.complete && image.naturalWidth)) {
          group.dataset.painted = 'true';
        }
      };
      group.addEventListener('load', update, { capture: true, signal: pending.signal });
      update();
    }
    const back = walk.querySelector<HTMLButtonElement>('.return-map')!;
    const coaster = setupCoaster(walk);
    const paging = setupWalkPaging(walk);
    const scenery = setupScenery(walk);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let start = 0, distance = 1, dx = 0, dy = 0, scale = 1, travel = 1;
    let overviewScale = 1, overviewShift = 0;
    let boundaries: number[] = [];
    let active = -1;
    let frame = 0;

    function frameMap(t: number) {
      canvas.style.transform = t ? `translateY(${overviewShift * t}px) scale(${1 + (overviewScale - 1) * t})` : '';
      home.style.setProperty('--cover', String(1 - ease(t * 2)));
    }

    function draw() {
      frame = 0;
      // Scroll offsets can be rounded to the nearest device pixel at a snap point.
      const y = window.scrollY > start + 1 ? window.scrollY - start : 0;
      const overview = window.scrollY >= start - 1;
      frameMap(overview ? 1 : ease(window.scrollY / start));
      const instruction = overview ? '往下滚动，走进旋转木马 ↓' : '往下滚动，查看完整地图 ↓';
      if (hint.textContent !== instruction) hint.textContent = instruction;
      coaster.draw(y, reduced.matches);
      scenery.draw(y, reduced.matches);
      const progress = Math.max(0, Math.min(1, y / distance));
      const moving = progress > 0;
      const arrival = ease(progress);
      const chapter = boundaries.filter(boundary => y >= boundary).length;
      if (chapter !== active) {
        active = chapter;
        walk.dataset.chapter = carouselChapters[chapter].number;
        horses.forEach((horse, index) => {
          horse.classList.toggle('is-active', index === chapter);
          labels[index].classList.toggle('is-visible', index === chapter);
          const control = horse.querySelector('button')!;
          if (index === chapter) control.setAttribute('aria-current', 'step');
          else control.removeAttribute('aria-current');
        });
      }
      const remaining = reduced.matches ? 0 : 1 - arrival;
      // The mobile map updates its className as soon as its artwork loads.
      home.toggleAttribute('data-walk-departing', moving);
      canvas.inert = moving;
      art.inert = progress < .75;
      back.inert = progress < .5;
      home.style.setProperty('--walk-land', String(1 - ease(progress / .87)));
      home.style.setProperty('--walk-labels', String(1 - ease(progress / .36)));
      map.style.transform = moving && !reduced.matches ? `scale(${1 + .65 * arrival})` : '';
      art.style.transform = `translate3d(${dx * remaining}px, ${dy * remaining}px, 0) scale(${1 + (scale - 1) * remaining})`;
      walk.style.setProperty('--arrival', String(ease((progress - .33) / .55)));
      walk.style.setProperty('--garden', String(ease((progress - .38) / .62)));
      const drift = Math.min(1, Math.max(0, (y - distance) / travel));
      stage.style.setProperty('--drift', String(reduced.matches ? 0 : drift));
    }

    function measure() {
      // The desktop map is painted in three leaves. Its links are transparent hit areas.
      // Match the actual painted square, including the phone's independent scale.
      map.style.transform = '';
      art.style.transform = '';
      const base = home.getBoundingClientRect();
      const pin = stage.getBoundingClientRect();
      const bounds = walk.getBoundingClientRect();
      start = bounds.top + window.scrollY;
      // Fit the artwork and its outlying labels together, leaving the hint clear.
      frameMap(0);
      const box = canvas.getBoundingClientRect();
      const parts = [map, ...notes].map(el => el.getBoundingClientRect());
      const top = Math.min(...parts.map(rect => rect.top));
      const bottom = Math.max(...parts.map(rect => rect.bottom));
      const gap = Math.max(12, pin.height * .04);
      const available = Math.max(1, pin.height - 2 * gap - hint.offsetHeight);
      overviewScale = Math.min(.96, available / (bottom - top));
      overviewShift = gap + (available - (bottom - top) * overviewScale) / 2
        - (box.top - base.top) - (top - box.top) * overviewScale;
      // Use the fitted carousel as the origin of the next zoom.
      frameMap(1);
      const painted = map.querySelector<HTMLElement>(matchMedia('(max-width: 700px)').matches
        ? '.mobile-map-art .home-carousel-art' : '.map-fold-print .home-carousel-art');
      const source = (painted || map.querySelector('.map-canvas .map-facility-carousel')!).getBoundingClientRect();
      const sheet = map.getBoundingClientRect();
      const target = art.getBoundingClientRect();
      const cx = source.left + source.width / 2;
      const cy = source.top + source.height / 2;
      map.style.transformOrigin = `${(cx - sheet.left) / overviewScale}px ${(cy - sheet.top) / overviewScale}px`;
      dx = cx - (target.left + target.width / 2);
      dy = cy - base.top - (target.top - pin.top + target.height / 2);
      scale = Math.min(source.width, source.height) / target.width;
      const phone = window.innerWidth <= 700;
      distance = pin.height * (phone ? .56 : .83);
      travel = Math.max(1, coaster.measure() - distance);
      scenery.measure();
      paging.measure(start);
      // Switch halfway between adjacent chapters as they reach the reading area.
      const focus = pin.height * (phone ? .70 : .52);
      const boxes = entries.map(entry => entry.getBoundingClientRect());
      boundaries = boxes.slice(1).map((box, i) =>
        (boxes[i].bottom + box.top) / 2 - bounds.top - focus);
      draw();
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const observer = new ResizeObserver(measure);
    for (const element of [home, map, walk, stage, art, ...entries, ...coaster.stories, ...scenery.stops]) observer.observe(element);
    measure();
    const firstPage = document.getElementById(location.hash.slice(1));
    if (firstPage && walk.contains(firstPage)) firstPage.scrollIntoView({ behavior: 'instant' });
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', measure);
    return () => {
      pending.abort();
      paging.dispose();
      coaster.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      reduced.removeEventListener('change', measure);
      canvas.inert = false;
      home.removeAttribute('data-walk-departing');
      canvas.style.removeProperty('transform');
      for (const key of ['--cover', '--walk-land', '--walk-labels']) home.style.removeProperty(key);
      map.style.removeProperty('transform');
      map.style.removeProperty('transform-origin');
    };
  }, [mapRef]);

  return <section className="carousel-walk about-detail" ref={walkRef} aria-label="游园作品集">
    <div className="walk-overview" aria-hidden="true" />
    <div className="walk-hint">往下滚动，查看完整地图 ↓</div>
    <div className="walk-stage" onErrorCapture={retryParkImage} style={{
      '--garden-paint': `url("${paint.garden}")`,
      '--valley-paint': `url("${paint.valley}")`,
      '--landscape-paint': `url("${paint.landscape}")`,
    } as CSSProperties}>
      <div className="walk-garden" aria-hidden="true">
        <div className="garden-left" />
        <div className="garden-lamp" />
        <div className="garden-branch" />
        <FallingLeaves />
      </div>
      <div className="walk-valley" aria-hidden="true"><ValleyLife valley={paint.valley} /></div>
      <button type="button" className="return-map" onClick={() => goToStop('')}>← 返回地图</button>
      <div className="walk-side carousel-side">
        <div className="walk-art">
          <CarouselArtwork renderHorseControl={number => {
            const index = carouselChapters.findIndex(item => item.number === number);
            const item = carouselChapters[index];
            return <button type="button" className="horse-hit"
              aria-label={`前往${item.chineseTitle} · ${item.englishTitle}`}
              aria-controls={`walk-${item.id}`}
              onClick={() => goToStop('walk-' + item.id)}
            />;
          }} />
          <div className="about-horse-annotations" aria-hidden="true">
            {carouselChapters.map(item => <span key={item.id}
              className={`about-horse-annotation about-horse-annotation-${item.number}`}>
              <HandTitle text={item.englishTitle} /> <span>→</span>
            </span>)}
          </div>
        </div>
      </div>
      <CoasterStage />
      <WalkScenery landscape={paint.landscape} />
      <WalkHeading />
    </div>
    <div className="walk-reading">
      <div className="ride-reading about-reading">
      {carouselChapters.map((item, index) => <div key={item.id} id={`walk-${item.id}`} className={`ride-page walk-chapter walk-${item.id}`}>
        <header className="ride-company"><h2><HandTitle text={item.englishTitle} /></h2></header>
        <WalkReader className="about-copy" label={item.chineseTitle}>
        <div className="ride-copy">
          <h3><i>{item.number}</i><span>{item.chineseTitle}</span></h3>
        </div>
        <div className={`directory-entry directory-entry-${item.id} is-active`}>
          <div className="directory-detail">
            <CarouselChapterContent item={item} />
          </div>
        </div>
        </WalkReader>
        <WalkPagination label="关于我" index={index}
          stops={carouselChapters.map(ch => ({ id: 'walk-' + ch.id, title: ch.chineseTitle }))}
          next={{ id: 'walk-baidu', title: '实习经历' }} />
      </div>)}
      </div>
      <CoasterReading />
      <ParkReading />
    </div>
  </section>;
}
