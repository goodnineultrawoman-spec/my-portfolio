import { SnackStallArtwork } from './snack-stall-artwork';
import { LakeLife, GardenLife } from './walk-life';
import { FerrisWheelArtwork } from './ferris-wheel-artwork';
import { ferrisProjects } from '@/data/ferris-projects';
import { snackInterests } from '@/data/snack-interests';
import { contactHotspots } from '@/data/contact-sections';
import { goToStop } from './walk-navigation';

export const workStops = ferrisProjects.map((project, i) => ({
  id: i ? 'walk-work-' + project.id : 'walk-work', title: project.overviewTitle,
}));
export const interestStops = snackInterests.map((interest, i) => ({
  id: i ? 'walk-interests-' + interest.id : 'walk-interests', title: interest.chineseTitle,
}));

export function WalkScenery({ landscape }: { landscape: string }) {
  return <>
    {['lake', 'picnic', 'evening'].map(theme => <div className={'walk-landscape ' + theme} aria-hidden="true" key={theme}>
      <div className="walk-paint">{theme === 'lake' ? <LakeLife landscape={landscape} /> : <GardenLife evening={theme === 'evening'} />}</div><div className="walk-corner" /><div className="walk-light" />
    </div>)}
    <div className="park-art park-wheel" inert>
      <FerrisWheelArtwork renderCabin={(index, src) => {
        const stop = workStops[index];
        return stop ? <button className="ferris-cabin-hit" type="button" aria-label={stop.title}
          title={stop.title} onClick={() => goToStop(stop.id)}>
          <img src={src} alt="" />
        </button> : <img className="ferris-cabin-decoration" src={src} alt="" />;
      }} />
    </div>
    <div className="park-art park-snack" inert>
      <SnackStallArtwork renderItem={(item, style) => {
        const stop = interestStops[Number(item.number) - 1];
        return <button type="button" className={'snack-hit interests-object interests-object-' + item.id}
          style={style} title={item.chineseTitle} aria-label={item.chineseTitle}
          onClick={() => goToStop(stop.id)}>
          {item.id !== 'balloon' && <img src={item.illustration} alt="" />}
        </button>;
      }} />
    </div>
    <div className="park-art park-contact" inert>
      <img src="/assets/illustrations/contact-pavilion.webp" alt="水彩联系亭" />
      {contactHotspots.map(item => <a key={item.id} href={item.href} aria-label={item.actionLabel}
        className={'pavilion-' + item.id} />)}
    </div>
  </>;
}

// Use measured section starts, so text wrapping and taller mobile chapters
// never change the point where one setting gives way to the next.
export function setupScenery(walk: HTMLElement) {
  const stage = walk.querySelector<HTMLElement>('.walk-stage')!;
  const layers = Array.from(stage.querySelectorAll<HTMLElement>('.walk-landscape'));
  const art = Array.from(stage.querySelectorAll<HTMLElement>('.park-art'));
  const headings = Array.from(stage.querySelectorAll<HTMLElement>('.walk-heading'));
  const stops = [...workStops, ...interestStops, { id: 'walk-contact' }]
    .map(stop => walk.querySelector<HTMLElement>('#' + stop.id)!);
  const coaster = walk.querySelector<HTMLElement>('.coaster-page')!;
  const cabins = stage.querySelectorAll('button.ferris-cabin-hit');
  const snacks = stage.querySelectorAll('.snack-hit');
  const count = workStops.length;
  let height = 1;
  let start = 0;
  let offsets: number[] = [];
  let current = -1;
  let previousY = NaN;
  let previousReduced = false;
  function measure() {
    const top = walk.getBoundingClientRect().top;
    height = stage.offsetHeight;
    previousY = NaN;
    start = coaster.getBoundingClientRect().top - top;
    offsets = stops.map(el => el.getBoundingClientRect().top - top);
  }
  function draw(y: number, reduced: boolean) {
    if (previousY === y && previousReduced === reduced) return;
    previousY = y;
    previousReduced = reduced;
    function approach(top: number) {
      const t = Math.min(1, Math.max(0, 1 + (y - top) / height));
      return reduced ? Number(t >= .5) : t * t * (3 - 2 * t);
    }
    const steps = offsets.map(approach);
    const transitions = [approach(start), steps[0], steps[count], steps[steps.length - 1], 0];
    stage.style.setProperty('--after-ride', String(steps[0]));
    stage.dataset.scene = y < height * .5 ? 'map' : ['garden','valley','lake','picnic','evening'][transitions.filter(t => t >= .5).length];
    headings.forEach((heading, i) => {
      const weight = (i ? transitions[i - 1] : 1) - transitions[i];
      heading.style.opacity = String(Math.max(0, weight * 2 - 1));
      const hidden = String(weight <= .5);
      if (heading.getAttribute('aria-hidden') !== hidden) heading.setAttribute('aria-hidden', hidden);
    });
    layers.forEach((layer, i) => {
      const entering = transitions[i + 1], leaving = transitions[i + 2];
      const weight = entering - leaving;
      layer.style.opacity = String(weight);
      layer.toggleAttribute('data-visible', weight > .01);
      if (art[i].inert !== (weight < .85)) art[i].inert = weight < .85;
      art[i].style.opacity = String(Math.max(0, weight * 1.6 - .6));
      art[i].style.setProperty('--travel', String(1 - entering - leaving));
      art[i].style.setProperty('--zoom', String(.68 + .32 * weight));
    });
    const position = steps.slice(1, count).reduce((sum, part) => sum + part, 0);
    art[0].style.setProperty('--rotation', (-60 * position) + 'deg');
    const active = steps.findLastIndex(step => step >= .5);
    if (active !== current) {
      current = active;
      [...cabins, ...snacks].forEach((node, i) => {
        if (i === active) node.setAttribute('aria-current', 'page');
        else node.removeAttribute('aria-current');
      });
    }
  }
  return { measure, draw, stops };
}
