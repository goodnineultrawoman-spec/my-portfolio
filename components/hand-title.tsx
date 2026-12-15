'use client';

import lettering from '@/data/lettering.json';

// Finished wordmarks from the supplied Biró Script sample. Keep the label
// available to screen readers and when the image fails to load.
export function HandTitle({ text }: { text: string }) {
  const [english, chinese] = text.split(/ · (?=[\u3400-\u9fff])/);
  const entry = Object.hasOwn(lettering, english) ? lettering[english as keyof typeof lettering] : null;
  if (!entry) return <>{text}</>;

  const [file, width] = entry;
  return <>
    <span className="hand-title" style={{ width: (Number(width) - 24) / 100 + 'em' }}>
      <span className="hand-caption">{english}</span>
      <img src={`/assets/lettering/${file}.webp`} alt="" loading="lazy" draggable={false}
        ref={image => {
          if (image?.naturalWidth) image.dataset.painted = 'true';
        }}
        onLoad={event => { event.currentTarget.dataset.painted = 'true'; }} />
    </span>
    {chinese && <span className="cn-company"> · <span>{chinese}</span></span>}
  </>;
}
