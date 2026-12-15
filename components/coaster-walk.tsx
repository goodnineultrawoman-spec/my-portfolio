import { ReadingImage } from './reading-art';
import { HandTitle } from './hand-title';
import { WalkReader } from './walk-reader';
import { WalkPagination } from './walk-navigation';
import { coasterExperiences } from '@/data/coaster-experiences';
import { renderEmphasis } from './experience-content';
import './coaster-walk.css';

// Couplings in the train illustration after aligning its axles with the x-axis.
const couplings = [-4, 57, 123, 193, 262, 336];
const midpoint = (couplings[0] + couplings[couplings.length - 1]) / 2;

export function CoasterStage() {
  return <div className="walk-side ride-side" inert>
    <svg className="ride-track" viewBox="0 0 1448 1086" aria-hidden="true">
      <image onLoad={event => event.currentTarget.ownerSVGElement?.setAttribute('data-painted', 'true')}
        href="/assets/coaster-detail/coaster-track-motion.webp" width="1448" height="1086" />
      <path className="ride-rail" fill="none" stroke="none"
        d="M 91 463 C 206 279 290 143 400 143 C 546 143 726 440 911 440 C 1040 440 1157 300 1263 300 C 1348 300 1380 358 1390 448" />
      {couplings.slice(1).map((end, index) => {
        const start = couplings[index];
        const width = end - start;
        return <g key={end} className="ride-car">
          <svg x={-width / 2} y={-84} width={width} height="100" viewBox={`${start} -84 ${width} 100`} overflow="hidden">
            <image href="/assets/coaster-detail/coaster-train-motion.webp" width="341" height="281"
              transform="rotate(-41) translate(-30 -55)" />
          </svg>
        </g>;
      })}
    </svg>

  </div>;
}

export function CoasterReading() {
  return <div className="ride-reading">
    {coasterExperiences.map((item, company) => item.sections.map((section, index) => {
      const id = `walk-${item.id}`;
      const anchor = index ? `${id}-${section.number}` : id;
      const next = coasterExperiences[company + 1];
      return <section className="ride-page coaster-page" key={anchor} id={anchor} aria-labelledby={`${anchor}-title`}>
        <header className="ride-company">
          <h2><HandTitle text={item.company} /></h2>
          <span>{item.role}　·　{item.period}</span>
        </header>
        <WalkReader label={section.title}>
          <h3 id={`${anchor}-title`}><i>{section.number}</i><span>{section.title}</span></h3>
          {section.paragraphs?.map((text, line) => <p key={line}>
            {renderEmphasis(text, section.emphasis ?? [], `${anchor}-${line}`)}
          </p>)}
          {section.illustrations && <div className="ride-figures">
            {section.illustrations.map(image => <ReadingImage key={image.file} alt={image.alt}
              src={`/assets/reading/${image.file.replace('/', '-')}`} width={1672} height={941} />)}
          </div>}
          {section.links && <>
            <p>{renderEmphasis(item.summary, item.summaryEmphasis, anchor)}</p>
            <div className="ride-links">
              {section.links.map(link => <a href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}
            </div>
          </>}
        </WalkReader>
        <WalkPagination label={item.company + ' 章节'} index={index}
          stops={item.sections.map((part, n) => ({ id: n ? id + '-' + part.number : id, title: part.title }))}
          next={next ? { id: 'walk-' + next.id, title: next.company.split(' · ')[0] } : { id: 'walk-work', title: '我的作品' }} />
      </section>;
    }))}
  </div>;
}

export function setupCoaster(walk: HTMLElement) {
  const stage = walk.querySelector<HTMLElement>('.walk-stage')!;
  const carousel = stage.querySelector<HTMLElement>('.carousel-side')!;
  const ride = stage.querySelector<HTMLElement>('.ride-side')!;
  const stories = Array.from(walk.querySelectorAll<HTMLElement>('.coaster-page'));
  const path = ride.querySelector<SVGPathElement>('.ride-rail')!;
  const length = path.getTotalLength();
  const cars = Array.from(ride.querySelectorAll<SVGGElement>('.ride-car'));
  let offsets: number[] = [];
  let height = 1;
  let previous = -1;
  let frame = 0;
  let lastTick = 0;
  let distance = 0;
  let route = 0;
  const train = ride.querySelector<SVGSVGElement>('.ride-track')!;

  function measure() {
    height = stage.offsetHeight;
    const top = walk.getBoundingClientRect().top;
    offsets = stories.map(story => story.getBoundingClientRect().top - top);
    return offsets[0] - height;
  }

  // Each car follows the local tangent, so the train bends around both crests.
  function positionTrain(fraction: number) {
    if (previous === fraction) return;
    previous = fraction;
    const centre = 179 + fraction * (length - 358);
    cars.forEach((car, i) => {
      const a = path.getPointAtLength(centre + couplings[i] - midpoint);
      const b = path.getPointAtLength(centre + couplings[i + 1] - midpoint);
      const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      car.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${angle}) translate(0 -4)`);
    });
  }

  // Coast between page turns. The slope controls speed and each car keeps
  // its own tangent. Fade only the cars as the train leaves the visible track.
  function cruise(now: number) {
    const dt = Math.min(70, now - lastTick);
    lastTick = now;
    const altitude = path.getPointAtLength(previous * length).y;
    distance = (distance + dt * (.000038 + altitude * .00014 / 440)) % 1;
    const fraction = (route + distance) % 1;
    train.style.setProperty('--cars', String(Math.min(1, fraction * 28, (1 - fraction) * 28)));
    positionTrain(fraction);
    frame = requestAnimationFrame(cruise);
  }

  function dispose() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function draw(y: number, reduced: boolean) {
    const t = Math.max(0, Math.min(1, 1 + (y - offsets[0]) / height));
    const step = reduced ? Number(t >= .5) : t * t * (3 - 2 * t);
    carousel.inert = step >= .18;
    ride.inert = step < .82;
    stage.style.setProperty('--handoff', String(step));
    stage.style.setProperty('--pullback', String(reduced ? 0 : 4 * step * (1 - step)));
    let page = 0;
    for (let i = 1; i < offsets.length; i++) {
      page += Math.max(0, Math.min(1, 1 + (y - offsets[i]) / height));
    }
    route = .19 * step + .7 * page / (offsets.length - 1);
    if (reduced || !step || y >= offsets[offsets.length - 1] + height) {
      dispose();
      distance = 0;
      train.style.removeProperty('--cars');
      positionTrain(reduced ? .36 : route);
    } else if (!frame) {
      positionTrain(route);
      lastTick = performance.now();
      frame = requestAnimationFrame(cruise);
    }
  }

  return { measure, draw, stories, dispose };
}
