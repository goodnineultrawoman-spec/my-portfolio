'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { covers } from './album-covers';
import { albums, albumName, type AlbumId, type Photo } from './album-photos';
import './photo-album.css';

function palette(id: AlbumId) {
  const { paper, ink, line } = covers[id];
  return { '--paper': paper, '--ink': ink, '--line': line } as CSSProperties;
}

function Cover({ id }: { id: AlbumId }) {
  return <span className="cover-art" aria-hidden="true">
    {covers[id].sketch}<span>{covers[id].title}</span>
  </span>;
}

export function PhotoAlbum({ id }: { id: AlbumId }) {
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  return <>
    <button type="button" className="album-cover" style={palette(id)} aria-haspopup="dialog"
      aria-expanded={!!trigger} aria-label={`打开${albumName(id)}相册，${albums[id].length} 张`}
      onClick={event => { event.stopPropagation(); setTrigger(event.currentTarget); }}>
      <Cover id={id} />
    </button>
    {trigger && createPortal(
      <AlbumViewer id={id} trigger={trigger} dismiss={() => setTrigger(null)} />, document.body
    )}
  </>;
}

export function PhotographyCovers() {
  return <div className="photography-covers">
    <PhotoAlbum id="portraits" /><PhotoAlbum id="landscapes" />
  </div>;
}

function Print({ photo }: { photo: Photo }) {
  const ratio = photo.width / photo.height;
  const [loaded, setLoaded] = useState('');
  useEffect(() => {
    let active = true;
    const full = new Image();
    full.src = photo.src;
    void full.decode().then(() => {
      if (active) setLoaded(photo.src);
    }).catch(() => { /* The lighter print remains visible. */ });
    return () => { active = false; };
  }, [photo.src]);
  return <div className="shot">
    <div className="print" style={{ width: `min(100cqw, ${100 * ratio}cqh)`, aspectRatio: ratio }}>
      <img src={loaded === photo.src ? photo.src : photo.previewSrc}
        onError={event => {
          if (event.currentTarget.src !== new URL(photo.src, document.baseURI).href) event.currentTarget.src = photo.src;
        }} width={photo.width} height={photo.height} draggable={false} alt={photo.alt} />
      <i className="corner" /><i className="corner" /><i className="corner" /><i className="corner" />
    </div>
  </div>;
}

const padded = (n: number) => String(n).padStart(2, '0');
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const settled = (element: HTMLElement) => Promise.allSettled(element.getAnimations().map(a => a.finished));

function Arrow() {
  return <svg viewBox="0 0 44 19" aria-hidden="true"><path d="M1 9.5h41M33 2l9 7.5-9 7.5" /></svg>;
}

type ViewerProps = { id: AlbumId; trigger: HTMLButtonElement; dismiss: () => void };

function AlbumViewer({ id, trigger, dismiss }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const ready = useRef(false);
  const wheel = useRef({ time: 0, sum: 0 });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const photos = albums[id];
  const base = photos[index + Math.max(0, step)];
  const turning = photos[index + Math.min(0, step)];

  // Measure against the stationary stage so closing still lands on the cover after a resize.
  function fromCover(volume: HTMLElement) {
    const source = trigger.getBoundingClientRect();
    const stage = volume.parentElement!.getBoundingClientRect();
    const x = source.left - stage.left;
    const y = source.top - stage.top + (source.height - stage.height) / 2;
    return `translate(${x}px,${y}px) scale(${source.width / stage.width},${source.height / stage.height})`;
  }

  useLayoutEffect(() => {
    const view = dialog.current!;
    const volume = book.current!;
    let disposed = false;
    view.showModal();
    volume.style.transition = 'none';
    volume.style.transform = fromCover(volume);
    volume.getBoundingClientRect();
    view.classList.add('show');
    volume.style.transition = '';
    volume.style.transform = 'translateX(-9.6%)';
    void settled(volume).then(async () => {
      if (disposed || closing.current) return;
      view.classList.add('flat');
      volume.style.transition = 'transform var(--speed) var(--ease)';
      volume.style.transform = 'translateX(0)';
      await settled(volume);
      if (!disposed && !closing.current) ready.current = true;
    });
    return () => {
      disposed = true;
      view.close();
      trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  // Only load the neighbours of the current print, never the entire collection.
  useEffect(() => {
    for (const photo of [photos[index - 1], photos[index + 1]]) {
      if (photo) {
        const neighbour = new Image();
        neighbour.fetchPriority = 'low';
        neighbour.src = photo.previewSrc;
      }
    }
  }, [index, photos]);

  async function close() {
    const view = dialog.current;
    const volume = book.current;
    if (!view || !volume || closing.current) return;
    closing.current = true;
    ready.current = false;
    if (step) setStep(0);
    if (view.classList.contains('flat')) {
      view.classList.remove('flat');
      volume.style.transform = 'translateX(-9.6%)';
      await settled(volume);
    }
    volume.style.transition = '';
    volume.style.transform = fromCover(volume);
    view.classList.remove('show');
    await settled(volume);
    dismiss();
  }

  function move(direction: number) {
    if (!ready.current || step || !photos[index + direction]) return;
    if (reduced()) setIndex(index + direction);
    else setStep(direction);
  }

  return <dialog className="album-view" style={palette(id)} ref={dialog} aria-label={albumName(id) + '相册'}
    onCancel={event => { event.preventDefault(); void close(); }}
    onClick={event => event.stopPropagation()}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const next = ['ArrowRight', 'ArrowDown', 'PageDown'].includes(event.key);
      if (!next && !['ArrowLeft', 'ArrowUp', 'PageUp'].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) move(next ? 1 : -1);
    }}
    onWheel={event => {
      event.stopPropagation();
      if (event.ctrlKey || event.metaKey) return;
      const now = performance.now();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const gesture = wheel.current;
      if (now - gesture.time > 130 || gesture.sum * delta < 0) gesture.sum = 0;
      gesture.time = now;
      if (Math.abs(gesture.sum) >= 14) return;
      gesture.sum += delta * (event.deltaMode ? 20 : 1);
      if (Math.abs(gesture.sum) >= 14) move(Math.sign(gesture.sum));
    }}
    onTouchStart={event => {
      event.stopPropagation();
      const point = event.touches[0];
      touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
    }}
    onTouchEnd={event => {
      event.stopPropagation();
      const start = touch.current;
      touch.current = null;
      if (!start) return;
      const dx = start.x - event.changedTouches[0].clientX;
      const dy = start.y - event.changedTouches[0].clientY;
      const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(delta) > 40) move(Math.sign(delta));
    }}>
    <div className="desk" onClick={close}><div className="shade-tree" /><div className="shade-tree end" /></div>
    <div className="ui">
      <div className="title">{covers[id].title}</div>
      <button type="button" className="close" aria-label="合上相册" onClick={close} />
      <nav aria-label="相册翻页">
        <button type="button" className="prev" aria-label="上一张" disabled={!index} onClick={() => move(-1)}><Arrow /></button>
        <output aria-live="polite"><span>{padded(index + 1)}</span><i>/</i><span className="total">{padded(photos.length)}</span></output>
        <button type="button" className="next" aria-label="下一张" disabled={index === photos.length - 1} onClick={() => move(1)}><Arrow /></button>
      </nav>
    </div>
    <div className="stage">
      <div className="book" ref={book}>
        <div className="board" />
        <div className="page base" onClick={() => move(1)}>
          <div className={step ? 'reveal' : ''} style={{ animationDirection: step < 0 ? 'reverse' : 'normal' }}>
            <Print photo={base} />
          </div>
        </div>
        <div className="cast" />
        <div className="lid">
          <div className="face left"><div className="page" /></div>
          <div className="album-cover face front"><Cover id={id} /></div>
        </div>
      </div>
      {!!step && <div className="turn" aria-hidden="true" style={{ animationDirection: step < 0 ? 'reverse' : 'normal' }}
        onAnimationEnd={event => {
          if (event.target !== event.currentTarget) return;
          setIndex(index + step);
          setStep(0);
        }}>
        <div className="side recto"><div className="page"><Print photo={turning} /></div></div>
        <div className="side verso"><div className="page" /></div>
      </div>}
    </div>
  </dialog>;
}
