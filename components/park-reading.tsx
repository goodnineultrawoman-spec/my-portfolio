import { ReadingImage, useReadingArt } from './reading-art';
import { HandTitle } from './hand-title';
import { WalkReader } from './walk-reader';
import { useEffect, useRef, useState } from 'react';
import { contactMethods } from '@/data/contact-sections';
import { ferrisProjects } from '@/data/ferris-projects';
import { snackInterests } from '@/data/snack-interests';
import { interestAlbums } from './album-photos';
import { PhotoAlbum, PhotographyCovers } from './photo-album';
import { WalkPagination } from './walk-navigation';
import { workStops, interestStops } from './walk-scenery';

const projectNames = ['Archiv', 'Research', 'Advertising', 'Days in Jeju', 'Photography'];
const projectSubjects = ['AI 看展日记', '中国耽美文学的海外传播研究', '无穷鹌鹑蛋广告', '济州岛旅行影像', '摄影作品'];

function WorkPage({ index }: { index: number }) {
  const project = ferrisProjects[index];
  const video = useRef<HTMLVideoElement>(null);
  const poster = useReadingArt(video, project.video ? '/assets/reading/quail-poster.webp' : undefined);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, []);
  return <section className="ride-page work-page" id={workStops[index].id} aria-label={project.overviewTitle}>
    <header className="ride-company"><h2><HandTitle text={projectNames[index]} /></h2><span>{project.overviewYear}</span></header>
    <WalkReader label={project.title}>
      <h3><i>{project.number}</i><span>{projectSubjects[index]}</span></h3>
      <small className="project-fields">{project.overviewSkills}</small>
      {project.tagline && <p>{project.tagline}</p>}
      <p>{project.body[0]}</p>
      {project.image && <ReadingImage className="work-cover" src={project.image.src.replace('/my-work/', '/reading/').replace(/\.(png|jpg)$/, '.webp')} alt={project.image.alt} />}
      {project.video && <video ref={video} className="work-cover" controls playsInline preload="none"
        src={project.video.src} poster={poster} aria-label={project.title} />}
      {project.body.slice(1).map((paragraph, n) => <p key={n}>{paragraph}</p>)}
      {project.id === 'photography' && <PhotographyCovers />}
      {project.externalLink && <a className="walk-link" href={project.externalLink.href} target="_blank" rel="noreferrer">{project.externalLink.label} ↗</a>}
    </WalkReader>
    <WalkPagination stops={workStops} index={index} label="我的作品" next={{ id: 'walk-interests', title: '兴趣爱好' }} />
  </section>;
}

function InterestPage({ index }: { index: number }) {
  const item = snackInterests[index];
  return <section className="ride-page interest-page" id={interestStops[index].id} aria-label={item.chineseTitle}>
    <header className="ride-company"><h2><HandTitle text={item.englishTitle} /></h2></header>
    <WalkReader label={item.chineseTitle}>
      <h3><i>{item.number}</i><span>{item.chineseTitle}</span></h3>
      <p>{item.personalText}</p>
      <PhotoAlbum id={interestAlbums[index]} />
      {index === 0 && <div className="travel-atlas">
        <h4>我曾经去过的地方</h4>
        <ReadingImage src="/assets/reading/handdrawn-world-map-new.webp" width={1774} height={887} alt="标有旅行星标的手绘地图" />
        <p>中国（20个省市及地区） · 日本 · 韩国 · 新加坡 · 英国 · 西班牙 · 葡萄牙 · 法国 · 德国 · 捷克 · 奥地利 · 匈牙利 · 意大利 · 荷兰 · 瑞士 · 挪威 · 瑞典 · 冰岛</p>
      </div>}
    </WalkReader>
    <WalkPagination stops={interestStops} index={index} label="兴趣爱好" next={{ id: 'walk-contact', title: '联系方式' }} />
  </section>;
}

function ContactPage() {
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(label + ' 已复制');
    } catch {
      setStatus('请选中内容手动复制');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 2000);
  }
  return <section className="ride-page contact-page" id="walk-contact" aria-label="联系方式">
    <header className="ride-company"><h2><HandTitle text="Let’s keep in touch" /></h2></header>
    <WalkReader label="联系信息">
      <dl>{contactMethods.map(method => <div key={method.id} className={'walk-method method-' + method.id}>
        <dt>{method.label}</dt>
        <dd>{method.href ? <a href={method.href}>{method.value}</a> : method.value}</dd>
        <button type="button" aria-label={method.copyLabel} onClick={() => copy(method.value, method.label)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.1">
            <rect x="6.5" y="6.5" width="9.5" height="10" rx=".6"/><path d="M13.5 6.5V3.5H4V13h2.5"/>
          </svg>
        </button>
      </div>)}</dl>
      <span role="status">{status}</span>
    </WalkReader>
    <WalkPagination stops={[{ id: 'walk-contact', title: '联系方式' }]} index={0} label="联系方式" />
  </section>;
}

export function ParkReading() {
  return <div className="ride-reading">
    {workStops.map((stop, i) => <WorkPage key={stop.id} index={i} />)}
    {interestStops.map((stop, i) => <InterestPage key={stop.id} index={i} />)}
    <ContactPage />
  </div>;
}
