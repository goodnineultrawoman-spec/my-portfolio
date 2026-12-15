'use client';

import Link from 'next/link';
import { HandTitle } from './hand-title';
import { useCallback, useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react';
import { ferrisProjects, type FerrisProjectId } from '@/data/ferris-projects';
import { PhotographyCovers } from './photo-album';
import { FerrisWheelArtwork } from '@/components/ferris-wheel-artwork';
import { usePhoneLayout } from '@/hooks/use-phone-layout';

export function FerrisDetailScene() {
  const phone = usePhoneLayout();
  const [activeId, setActiveId] = useState<FerrisProjectId | null>(null);
  const [closingId, setClosingId] = useState<FerrisProjectId | null>(null);
  const [previewId, setPreviewId] = useState<FerrisProjectId | null>(null);
  const [switchDirection, setSwitchDirection] = useState<'next' | 'previous' | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusedRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const closeProject = useCallback(() => {
    if (!activeId) return;
    const previousId = activeId;
    setActiveId(null);
    setClosingId(previousId);
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setClosingId(null), 260);
    requestAnimationFrame(() => document.getElementById('ferris-project-' + previousId)?.focus());
  }, [activeId]);

  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    if (activeId) requestAnimationFrame(() => {
      focusedRef.current?.focus({ preventScroll: true });
      if (phone) focusedRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    });
  }, [activeId, phone]);
  useEffect(() => () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
  }, []);

  const activeIndex = ferrisProjects.findIndex(project => project.id === activeId);
  const navigateProject = useCallback((step: -1 | 1) => {
    if (!activeId) return;
    const index = ferrisProjects.findIndex(project => project.id === activeId);
    const next = index + step;
    if (next < 0 || next >= ferrisProjects.length) return;
    setSwitchDirection(step === 1 ? 'next' : 'previous');
    setActiveId(ferrisProjects[next].id);
  }, [activeId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (activeId) {
          event.preventDefault();
          closeProject();
        }
      } else if (activeId && event.key === 'ArrowLeft') {
        event.preventDefault();
        navigateProject(-1);
      } else if (activeId && event.key === 'ArrowRight') {
        event.preventDefault();
        navigateProject(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, closeProject, navigateProject]);

  function openProject(id: FerrisProjectId) {
    if (activeId === id) {
      closeProject();
      return;
    }
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setClosingId(null);
    setSwitchDirection(null);
    setActiveId(id);
  }

  function handleBlankClick(event: MouseEvent<HTMLElement>) {
    if (!activeId) return;
    const target = event.target as Element;
    if (target.closest('.ferris-focused-panel, .ferris-cabin-hit, .directory-trigger, .detail-nav, .detail-page-arrow')) return;
    closeProject();
  }

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    if (!activeId || event.touches.length !== 1 || (event.target as Element).closest('video, button, a')) return;
    touchStartRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !activeId || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.35) navigateProject(dx < 0 ? 1 : -1);
  }

  function returnToMap() {
    sessionStorage.setItem('return-to-ferris', '1');
  }

  const displayedProject = ferrisProjects.find(project => project.id === (activeId ?? closingId));

  return <main className="carousel-detail ferris-detail" onClick={handleBlankClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
    <nav className="detail-nav" aria-label="场景导航">
      <Link href="/" onClick={returnToMap} className="return-map">← 返回地图</Link>
      <span>03 / MY WORK</span>
    </nav>
    <header className="detail-heading">
      <h1 ref={headingRef} tabIndex={-1} className="detail-heading-english"><HandTitle text="MY WORK" /></h1>
      <p className="detail-heading-chinese">我的作品</p>
      <p className="detail-heading-guide">点开轿厢，看看我的作品 →</p>
    </header>
    <section className="detail-stage" aria-label="摩天轮与我的作品目录" onClick={handleBlankClick}>
      <div className="detail-composition" onClick={handleBlankClick}>
        <div className={'ferris-art' + (activeId ? ' is-focused' : '')} onClick={handleBlankClick}>
          <FerrisWheelArtwork renderCabin={(index, src) => {
            const project = ferrisProjects.find(item => item.cabinIndex === index);
            return project ? <button
              type="button"
              className={'ferris-cabin-hit' + (activeId === project.id ? ' is-active' : '') + (previewId === project.id ? ' is-preview' : '')}
              aria-label={'查看 ' + project.overviewTitle}
              aria-controls="ferris-focus-stage"
              aria-expanded={activeId === project.id}
              onMouseEnter={() => setPreviewId(project.id)}
              onMouseLeave={() => setPreviewId(null)}
              onFocus={() => setPreviewId(project.id)}
              onBlur={() => setPreviewId(null)}
              onClick={() => openProject(project.id)}
            >
              <img src={src} alt="" aria-hidden="true" draggable={false}/>
              <span className="ferris-cabin-caption" aria-hidden="true">{project.overviewTitle}</span>
            </button> : <div className="ferris-cabin-soon" aria-label="Coming soon...">
              <img className="ferris-cabin-decoration" src={src} alt="" aria-hidden="true" draggable={false}/>
              <span className="ferris-cabin-caption" aria-hidden="true">Coming soon...</span>
            </div>;
          }}/>
        </div>
        <aside id="ferris-focus-stage" className={'detail-directory ferris-work-stage' + (activeId ? ' is-expanded' : '')} aria-label="我的作品" onClick={handleBlankClick}>
          {!activeId && <div className="ferris-overview">
            {ferrisProjects.map(project => <section key={project.id} className={'directory-entry' + (previewId === project.id ? ' is-preview' : '')}>
              <button
                id={'ferris-project-' + project.id}
                type="button"
                className="directory-trigger"
                aria-controls="ferris-focus-stage"
                aria-expanded={false}
                onMouseEnter={() => setPreviewId(project.id)}
                onMouseLeave={() => setPreviewId(null)}
                onFocus={() => setPreviewId(project.id)}
                onBlur={() => setPreviewId(null)}
                onClick={() => openProject(project.id)}
              >
                <span className="directory-number">{project.number}</span>
                <span className="directory-text">
                  <span className="directory-english">{project.overviewTitle}</span>
                  <span className="directory-meta type-meta-text">{project.overviewSkills}</span>
                  {project.overviewYear && <span className="directory-year type-meta-text">{project.overviewYear}</span>}
                </span>
              </button>
            </section>)}
          </div>}
          {displayedProject && <article
            key={displayedProject.id}
            ref={focusedRef}
            tabIndex={-1}
            className={'ferris-focused-panel' + (!activeId ? ' is-closing' : '') + (activeId && switchDirection ? ' is-switching-' + switchDirection : '') + ' ferris-focused-' + displayedProject.id}
            aria-label={displayedProject.overviewTitle}
            onClick={event => event.stopPropagation()}
          >
            <button type="button" className="mobile-only mobile-content-return" onClick={closeProject}>← 返回我的作品</button>
            <div className="ferris-focused-layout">
              {displayedProject.image && <figure className="ferris-project-media">
                <img src={displayedProject.image.src} alt={displayedProject.image.alt} loading="lazy"/>
              </figure>}
              {displayedProject.video && <div className="ferris-project-media ferris-video-frame">
                <video controls playsInline preload="metadata" poster={displayedProject.video.poster} aria-label="无穷鹌鹑蛋竖屏广告">
                  <source src={displayedProject.video.src} type="video/mp4"/>
                  您的浏览器暂不支持视频播放。
                </video>
              </div>}
              <div className="ferris-project-copy">
                <span className="ferris-project-number">{displayedProject.number}</span>
                <h2>{displayedProject.title}</h2>
                {displayedProject.subtitle && <p className="ferris-project-subtitle">{displayedProject.subtitle}</p>}
                {displayedProject.tagline && <p className="ferris-project-tagline">{displayedProject.tagline}</p>}
                <div className="ferris-project-body">
                  {displayedProject.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
                {displayedProject.externalLink && <a className="ferris-project-external-link" href={displayedProject.externalLink.href} target="_blank" rel="noopener noreferrer">
                  {displayedProject.externalLink.label}<span aria-hidden="true">↗</span>
                </a>}
                {displayedProject.id === 'photography' && <PhotographyCovers />}
              </div>
            </div>
          </article>}
        </aside>
      </div>
    </section>
    {activeIndex > 0 && <button type="button" className="detail-page-arrow detail-page-arrow-prev" aria-label={`上一个项目：${ferrisProjects[activeIndex - 1].overviewTitle}`} onClick={() => navigateProject(-1)}>‹</button>}
    {activeIndex >= 0 && activeIndex < ferrisProjects.length - 1 && <button type="button" className="detail-page-arrow detail-page-arrow-next" aria-label={`下一个项目：${ferrisProjects[activeIndex + 1].overviewTitle}`} onClick={() => navigateProject(1)}>›</button>}
  </main>;
}
