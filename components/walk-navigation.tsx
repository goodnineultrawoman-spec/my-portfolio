import { HandTitle } from './hand-title';
import { destinations } from '@/data/navigation';

export function WalkHeading() {
  return <div className="walk-headings">
    {destinations.map(item => <header className="walk-heading" key={item.id}>
      <h2><HandTitle text={item.title} /></h2>
      <p>{item.chinese}</p>
    </header>)}
  </div>;
}

type Stop = { id: string; title: string };

export function goToStop(id: string) {
  if (!id) {
    document.querySelector('.walk-overview')?.scrollIntoView({ behavior: 'instant' });
    return;
  }
  const page = document.getElementById(id);
  if (!page) return;
  page.querySelector('.walk-scroll')?.scrollTo({ top: 0 });
  const far = Math.abs(page.getBoundingClientRect().top) > window.innerHeight * 1.25;
  page.scrollIntoView({ block: 'start', behavior: far ? 'instant' : 'auto' });
}

export function WalkPagination({ stops, index, next, label }: {
  stops: Stop[]; index: number; next?: Stop; label: string;
}) {
  const target = stops[index + 1] ?? next;
  const number = (n: number) => String(n).padStart(2, '0');
  return <footer className="ride-pagination">
    <i>{number(index + 1)} / {number(stops.length)}</i>
    <nav aria-label={label}>
      {stops.map((stop, n) => <button key={stop.id} type="button"
        aria-label={stop.title} title={stop.title} aria-current={n === index ? 'page' : undefined}
        onClick={() => goToStop(stop.id)} />)}
    </nav>
    <button type="button" className="ride-forward" onClick={() => goToStop(target?.id ?? '')}>
      {stops[index + 1] ? '向下滚动翻页 ↓' : next ? next.title + ' ↓' : '返回地图 ↑'}
    </button>
  </footer>;
}
