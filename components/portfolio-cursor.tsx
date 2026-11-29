'use client';

import { useEffect, useRef } from 'react';
import './portfolio-cursor.css';

const spriteUrl = '/assets/cursor/watercolor-walk.webp';
const frameSize = 52;
const walkingFrames = 8;
const settleDuration = 150;
const clickSlop = 7;
const nativeTargets = 'input, textarea, select, [contenteditable], iframe, [data-native-cursor]';
type Point = { x: number; y: number };
type Pose = 'walking' | 'paused' | 'settling' | 'standing';

function pointFrom(event: MouseEvent): Point {
  return { x: event.clientX, y: event.clientY };
}

function keepFigureInView({ x, y }: Point): Point {
  return {
    x: Math.min(window.innerWidth - 21, Math.max(21, x)),
    y: Math.min(window.innerHeight - 3, Math.max(frameSize, y)),
  };
}

export function PortfolioCursor() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLImageElement>(null);
  const hotspotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!overlayRef.current || !positionRef.current || !figureRef.current || !sheetRef.current || !hotspotRef.current || !ringRef.current) return;
    const overlay = overlayRef.current;
    const position = positionRef.current;
    const figure = figureRef.current;
    const sheet = sheetRef.current;
    const hotspot = hotspotRef.current;
    const ring = ringRef.current;

    const root = document.documentElement;
    const supportsCursor = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    let ready = false;
    let disposed = false;
    let current: Point = { x: 0, y: 0 };
    let target = current;
    let pointer = current;
    let clickPoint: Point | null = null;
    let pose: Pose = 'standing';
    let direction = 1;
    let stride = 0;
    let lastMove = 0;
    let lastFrame = 0;
    let settleAt = 0;
    let frameRequest = 0;
    let pulse: Animation | undefined;

    function hide() {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      lastFrame = 0;
      clickPoint = null;
      pulse?.cancel();
      overlay.hidden = true;
      root.removeAttribute('data-portfolio-cursor');
    }

    function syncSupport() {
      if (!supportsCursor.matches) {
        hide();
        return;
      }
      if (!sheet.getAttribute('src')) sheet.src = spriteUrl;
      if (!ready) void sheet.decode().then(() => { if (!disposed) ready = true; }).catch(() => {});
    }

    function show(point: Point, eventTarget: EventTarget | null) {
      if (!ready || !supportsCursor.matches || (eventTarget instanceof Element && eventTarget.closest(nativeTargets))) {
        hide();
        return false;
      }
      pointer = point;
      if (overlay.hidden) {
        current = keepFigureInView(point);
        target = current;
        pose = 'standing';
        stride = 0;
        overlay.hidden = false;
        root.setAttribute('data-portfolio-cursor', '');
      }
      const isInteractive = eventTarget instanceof Element && eventTarget.closest('a[href], button:enabled, [role="button"]') !== null;
      hotspot.classList.toggle('is-interactive', isInteractive);
      hotspot.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
      return true;
    }

    function tick(now: number) {
      frameRequest = 0;
      const dt = lastFrame ? Math.min(48, now - lastFrame) : 16;
      lastFrame = now;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const distance = Math.hypot(dx, dy);
      const timeConstant = pose === 'settling' ? 34 : 53;
      const fraction = distance < .35 ? 1 : 1 - Math.exp(-dt / timeConstant);
      current = { x: current.x + dx * fraction, y: current.y + dy * fraction };

      if (pose === 'walking') {
        // The painted figure faces left. Only turn on intentional horizontal motion.
        if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy) * .52) direction = dx > 0 ? -1 : 1;
        stride = (stride + Math.min(distance * fraction, dt * .38) / 45) % 1;
        if (now - lastMove > 92 && distance < 1.4) pose = 'paused';
      }

      const progress = Math.min(1, (now - settleAt) / settleDuration);
      if (pose === 'settling' && progress === 1) {
        current = target;
        pose = 'standing';
      }

      const frame = pose === 'standing' ? walkingFrames : pose === 'walking' ? Math.floor(stride * walkingFrames) : 0;
      const rise = pose === 'walking' ? .72 * (1 - Math.cos(stride * 4 * Math.PI)) : 0;
      const bend = pose === 'settling' ? Math.sin(Math.PI * progress) : 0;
      position.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      figure.style.transform = `translateY(${-rise}px) scale(${direction * (1 + bend * .026)}, ${1 - bend * .05})`;
      sheet.style.transform = `translate3d(${-frame * frameSize}px, 0, 0)`;
      overlay.dataset.pose = pose;

      if (pose === 'walking' || pose === 'settling' || distance > .35) schedule();
      else lastFrame = 0;
    }

    function schedule() {
      if (!frameRequest) frameRequest = requestAnimationFrame(tick);
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }
      const point = pointFrom(event);
      if (!show(point, event.target)) return;
      if (clickPoint && Math.hypot(point.x - clickPoint.x, point.y - clickPoint.y) < clickSlop) return;
      clickPoint = null;
      target = keepFigureInView(point);
      lastMove = performance.now();
      pose = 'walking';
      schedule();
    }

    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.detail === 0 || (event instanceof PointerEvent && event.pointerType !== 'mouse')) return;
      const point = pointFrom(event);
      if (!show(point, event.target)) return;
      clickPoint = point;
      target = keepFigureInView(point);
      settleAt = performance.now();
      pose = 'settling';
      pulse?.cancel();
      ring.style.left = `${point.x}px`;
      ring.style.top = `${point.y}px`;
      pulse = ring.animate([
        { opacity: .35, transform: 'translate(-50%, -50%) scale(.27)' },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.37)' },
      ], { duration: 470, easing: 'ease-out' });
      schedule();
    }

    function onLeave(event: PointerEvent) {
      if (event.relatedTarget === null) hide();
    }

    function onVisibilityChange() {
      if (document.hidden) hide();
    }

    function onResize() {
      if (overlay.hidden) return;
      target = keepFigureInView(pointer);
      schedule();
    }

    syncSupport();
    supportsCursor.addEventListener('change', syncSupport);
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onLeave);
    document.addEventListener('pointercancel', hide);
    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);
    window.addEventListener('blur', hide);

    return () => {
      disposed = true;
      hide();
      supportsCursor.removeEventListener('change', syncSupport);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onLeave);
      document.removeEventListener('pointercancel', hide);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return (
    <div className="portfolio-cursor" ref={overlayRef} aria-hidden="true" hidden>
      <span className="portfolio-cursor-ring" ref={ringRef} />
      <div className="portfolio-cursor-position" ref={positionRef}>
        <div className="portfolio-cursor-figure" ref={figureRef}>
          <img ref={sheetRef} alt="" draggable={false} decoding="async" />
        </div>
      </div>
      <span className="portfolio-cursor-hotspot" ref={hotspotRef} />
    </div>
  );
}
