import type { CoasterExperience } from '@/data/coaster-experiences';

export function renderEmphasis(text: string, phrases: string[], keyPrefix: string) {
  const parts: (string | React.ReactElement)[] = [];
  let cursor = 0;
  const matches = phrases
    .map((phrase, index) => ({ phrase, index, start: text.indexOf(phrase) }))
    .filter(match => match.start >= 0)
    .sort((a, b) => a.start - b.start);
  matches.forEach(match => {
    if (match.start < cursor) return;
    parts.push(text.slice(cursor, match.start));
    parts.push(<strong className="type-emphasis" key={`${keyPrefix}-${match.index}`}>{match.phrase}</strong>);
    cursor = match.start + match.phrase.length;
  });
  parts.push(text.slice(cursor));
  return parts;
}

export function ExperienceContent({ item }: { item: CoasterExperience }) {
  return <>
    <p className="experience-expanded-number">{item.number} / Experience</p>
    <h2 id={`experience-title-${item.id}`} className="type-section-title">{item.company}</h2>
    <p className="experience-expanded-meta">{item.role}｜{item.period}</p>
    <p className="experience-introduction type-body-text">{item.introduction}</p>
    <div className="experience-detail-sections">
      {item.sections.map(section => {
        const heading = <header className="experience-detail-section-heading">
          <span className="experience-detail-section-number">{section.number}</span>
          <h3 className="type-primary-text">{section.title}</h3>
        </header>;
        const paragraphs = section.paragraphs?.map((paragraph, index) => <p className="type-body-text" key={index}>{renderEmphasis(paragraph, section.emphasis ?? [], `${item.id}-${section.number}-${index}`)}</p>);

        if (section.illustrations) {
          return <article className="experience-detail-section experience-detail-section--illustrated" key={section.number}>
            {section.illustrations.map(({ file, alt }, index, images) => <div className="experience-illustrated-row" key={file}>
              <div className="experience-illustrated-copy">
                {index === 0 && heading}
                {images.length === 1 ? paragraphs : paragraphs?.[index]}
              </div>
              <img className="experience-illustration" src={`/assets/coaster-detail/${file}`} alt={alt} width={1672} height={941} loading="lazy" decoding="async"/>
            </div>)}
          </article>;
        }

        return <article className="experience-detail-section" key={section.number}>
          {heading}
          {paragraphs}
          {section.links && <div className="experience-links">{section.links.map(link => <a href={link.href} target="_blank" rel="noopener noreferrer" key={link.href}>{link.label} ↗</a>)}</div>}
        </article>;
      })}
    </div>
  </>;
}
