'use client';

import Link from 'next/link';
import { HandTitle } from './hand-title';
import { useCallback, useEffect, useRef, useState } from 'react';
import { snackInterests } from '@/data/snack-interests';
import { interestAlbums } from './album-photos';
import { PhotoAlbum } from './photo-album';
import { SnackStallArtwork } from '@/components/snack-stall-artwork';

type Direction = 'next' | 'previous';
const pageTransitionMs = 300;

function TravelMap() {
  return <div className="interests-travel-map" onClick={event => event.stopPropagation()}>
    <img src="/assets/interests/handdrawn-world-map-new.png" alt="标有旅行星标的手绘地图" width={1774} height={887} draggable={false}/>
    <div className="interests-travel-places type-meta-text">
      <span>我曾经去过的地方：</span>
      <span>中国（20个省市及地区） · 日本 · 韩国 · 新加坡 · 英国 · 西班牙 · 葡萄牙 · 法国 · 德国 · 捷克 · 奥地利 · 匈牙利 · 意大利 · 荷兰 · 瑞士 · 挪威 · 瑞典 · 冰岛</span>
    </div>
  </div>;
}

function InterestPage({ index, motion }: { index: number; motion: string }) {
  const interest = snackInterests[index];
  const pageEnglishTitle = interest.englishTitle;
  const isLeaving = motion.startsWith('is-leaving');
  return <article
    id={isLeaving ? undefined : 'interest-focused-page'}
    className={`interests-page interests-page-${interest.id} ${motion}`}
    aria-label={`${pageEnglishTitle} · ${interest.chineseTitle}`}
    aria-hidden={isLeaving || undefined}
  >
    <header className="interests-page-heading" onClick={event => event.stopPropagation()}>
      <span className="interests-page-count type-meta-text">{interest.number} / 05</span>
      <h2 className="interests-page-title type-section-title">{pageEnglishTitle}</h2>
      <p className="interests-page-subtitle type-primary-text">{interest.chineseTitle}</p>
    </header>
    {index === 0 ? <div className="interests-travel-content">
      <TravelMap/>
      <PhotoAlbum id="travel" />
    </div> : <PhotoAlbum id={interestAlbums[index]} />}
    {interest.personalText && <p className="interests-page-personal type-body-text" onClick={event => event.stopPropagation()}>{interest.personalText}</p>}
  </article>;
}

export function InterestsDetailScene() {
  const [activeInterestIndex, setActiveInterestIndex] = useState<number | null>(null);
  const [leavingInterestIndex, setLeavingInterestIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<Direction>('next');
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const focusBackdropRef = useRef<HTMLElement>(null);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionLockedRef = useRef(false);

  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    if (activeInterestIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [activeInterestIndex]);
  useEffect(() => () => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
  }, []);

  const closeInterest = useCallback(() => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionLockedRef.current = false;
    setLeavingInterestIndex(null);
    setActiveInterestIndex(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus({ preventScroll: true }));
  }, []);

  const navigate = useCallback((step: -1 | 1) => {
    if (activeInterestIndex === null || transitionLockedRef.current) return;
    const next = activeInterestIndex + step;
    if (next < 0 || next >= snackInterests.length) return;
    transitionLockedRef.current = true;
    setLeavingInterestIndex(activeInterestIndex);
    setDirection(step === 1 ? 'next' : 'previous');
    setActiveInterestIndex(next);
    if (focusBackdropRef.current) focusBackdropRef.current.scrollTop = 0;
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = setTimeout(() => {
      setLeavingInterestIndex(null);
      transitionLockedRef.current = false;
    }, pageTransitionMs);
  }, [activeInterestIndex]);

  useEffect(() => {
    if (activeInterestIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeInterest();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigate(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeInterestIndex, closeInterest, navigate]);

  function openInterest(index: number, trigger: HTMLButtonElement) {
    lastTriggerRef.current = trigger;
    setLeavingInterestIndex(null);
    setDirection('next');
    setActiveInterestIndex(index);
  }

  return <main className="carousel-detail interests-detail">
    <nav className="detail-nav" aria-label="场景导航">
      <Link href="/" className="return-map" onClick={() => sessionStorage.setItem('return-to-snack', '1')}>← 返回地图</Link>
      <span>04 / Interests</span>
    </nav>
    <header className="detail-heading">
      <h1 ref={headingRef} tabIndex={-1} className="detail-heading-english"><HandTitle text="INTERESTS" /></h1>
      <p className="detail-heading-chinese">兴趣爱好</p>
      <p className="detail-heading-guide">点点气球和零食，看看我喜欢什么 →</p>
    </header>
    <section className="detail-stage" aria-label="零食铺与兴趣目录">
      <div className="detail-composition interests-composition">
        <div className="interests-art" aria-label="手绘零食铺和五个可点击的小物件">
          <SnackStallArtwork emphasizeBalloon={previewIndex === 0 || activeInterestIndex === 0} renderItem={(item, style) => {
            const index = snackInterests.indexOf(item);
            return <button
              key={item.id}
              type="button"
              className={`interests-object interests-object-${item.id}${activeInterestIndex === index ? ' is-active' : ''}${previewIndex === index ? ' is-preview' : ''}`}
              style={style}
              aria-label={`进入 ${item.englishTitle} · ${item.chineseTitle}`}
              aria-controls="interest-focused-page"
              aria-expanded={activeInterestIndex === index}
              onMouseEnter={() => setPreviewIndex(index)}
              onMouseLeave={() => setPreviewIndex(null)}
              onFocus={() => setPreviewIndex(index)}
              onBlur={() => setPreviewIndex(null)}
              onClick={event => openInterest(index, event.currentTarget)}
            >{item.id !== 'balloon' && <img src={item.illustration} alt="" aria-hidden="true" draggable={false}/>}</button>;
          }}/>
        </div>
        <aside className="detail-directory interests-directory" aria-label="兴趣爱好目录">
          {snackInterests.map((item, index) => <section key={item.id} className={`directory-entry${activeInterestIndex === index ? ' is-active' : ''}${previewIndex === index ? ' is-preview' : ''}`}>
            <button
              id={`interest-${item.id}`}
              type="button"
              className="directory-trigger"
              aria-controls="interest-focused-page"
              aria-expanded={activeInterestIndex === index}
              onMouseEnter={() => setPreviewIndex(index)}
              onMouseLeave={() => setPreviewIndex(null)}
              onFocus={() => setPreviewIndex(index)}
              onBlur={() => setPreviewIndex(null)}
              onClick={event => openInterest(index, event.currentTarget)}
            >
              <span className="directory-number">{item.number}</span>
              <span className="directory-text">
                <span className="directory-english">{item.englishTitle}</span>
                <span className="directory-chinese">{item.chineseTitle}</span>
              </span>
            </button>
          </section>)}
        </aside>
      </div>
    </section>
    {activeInterestIndex !== null && <section ref={focusBackdropRef} className="interests-focus-backdrop" aria-label="兴趣内容" onClick={closeInterest}>
      <button type="button" className="mobile-only mobile-interest-return" onClick={event => { event.stopPropagation(); closeInterest(); }}>← 返回兴趣爱好</button>
      <div className="interests-focus-stage">
        {leavingInterestIndex !== null && <InterestPage
          index={leavingInterestIndex}
          motion={direction === 'next' ? 'is-leaving-left' : 'is-leaving-right'}
        />}
        <InterestPage
          key={activeInterestIndex}
          index={activeInterestIndex}
          motion={direction === 'next' ? 'is-entering-right' : 'is-entering-left'}
        />
      </div>
      {activeInterestIndex > 0 && <button
        type="button"
        className="interests-page-arrow interests-page-arrow-prev"
        aria-label={`上一个兴趣：${snackInterests[activeInterestIndex - 1].chineseTitle}`}
        onClick={event => { event.stopPropagation(); navigate(-1); }}
      >‹</button>}
      {activeInterestIndex < snackInterests.length - 1 && <button
        type="button"
        className="interests-page-arrow interests-page-arrow-next"
        aria-label={`下一个兴趣：${snackInterests[activeInterestIndex + 1].chineseTitle}`}
        onClick={event => { event.stopPropagation(); navigate(1); }}
      >›</button>}
    </section>}
  </main>;
}
