import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react';

// Keep the scroll region native for keyboard, screen readers and touch. A narrow
// draggable track stays visible even on devices that hide system scrollbars.
export function WalkReader({ label, children, className = 'ride-copy' }: {
  label: string; children: ReactNode; className?: string;
}) {
  const pane = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const grab = useRef(0);
  useLayoutEffect(() => {
    const box = pane.current!;
    const track = rail.current!;
    const thumb = track.firstElementChild as HTMLElement;
    function update() {
      const range = box.scrollHeight - box.clientHeight;
      track.hidden = range <= 6;
      if (track.hidden) return;
      const height = Math.max(26, track.clientHeight * box.clientHeight / box.scrollHeight);
      thumb.style.height = height + 'px';
      thumb.style.transform = 'translateY(' + (track.clientHeight - height) * box.scrollTop / range + 'px)';
    }
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(box.firstElementChild!);
    box.addEventListener('scroll', update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      box.removeEventListener('scroll', update);
    };
  }, []);

  function drag(event: PointerEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    if (!track.hasPointerCapture(event.pointerId)) return;
    const thumb = track.firstElementChild!;
    const travel = track.clientHeight - thumb.clientHeight;
    if (travel <= 0) return;
    const box = pane.current!;
    box.scrollTop = (event.clientY - track.getBoundingClientRect().top - grab.current)
      / travel * (box.scrollHeight - box.clientHeight);
  }
  return <div className="walk-frame">
    <div className="walk-scroll" ref={pane} tabIndex={0} role="region" aria-label={label}>
      <div className={className}>{children}</div>
    </div>
    <div ref={rail} className="walk-rail" aria-hidden="true" hidden
      onPointerDown={event => {
        if (event.button !== 0) return;
        const track = event.currentTarget;
        const rect = track.firstElementChild!.getBoundingClientRect();
        grab.current = event.clientY >= rect.top && event.clientY <= rect.bottom
          ? event.clientY - rect.top : rect.height / 2;
        track.setPointerCapture(event.pointerId);
        drag(event);
      }}
      onPointerMove={drag}><span /></div>
  </div>;
}
