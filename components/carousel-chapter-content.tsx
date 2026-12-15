import { ReadingImage } from './reading-art';
import type { CarouselChapter } from '@/data/carousel-chapters';

export function CarouselChapterContent({ item }: { item: CarouselChapter }) {
  return <>
    {item.education && <div className="education-records">
      {item.education.map(entry => <article className="education-record" key={entry.school}>
        <ReadingImage className="education-logo" src={entry.logo.src} alt={entry.logo.alt} />
        <div className="education-record-copy">
          <h3 className="type-primary-text">{entry.school}</h3>
          <p className="education-degree">{entry.degree}</p>
          <p className="education-period">{entry.period}</p>
          <p className="education-description">{entry.description}</p>
          {entry.highlights && <div className="education-highlights">
            <span>Academic Highlights</span>
            <ul>{entry.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
          </div>}
        </div>
      </article>)}
    </div>}
    {item.languages && <div className="about-languages">
      {item.languages.map(language => <div className="about-language" key={language.name}>
        <h3 className="type-primary-text">{language.name}</h3>
        <p className="type-meta-text">{language.level}</p>
      </div>)}
    </div>}
    {item.international && <div className="about-places">
      {item.international.map(place => <article className="about-place" key={place.place}>
        <h3 className="type-primary-text">{place.place}</h3>
        <p className="about-place-period type-meta-text">{place.period}</p>
        <div className="about-place-layout">
          <div className="about-place-copy">{place.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          <ReadingImage src={place.image.src.replace('/about/', '/reading/').replace('.jpg', '.webp')} alt={place.image.alt} />
        </div>
      </article>)}
    </div>}
    {item.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    {item.facts && <div className="about-facts" aria-label="关于我的一些小事实">
      {item.facts.map(fact => <span className="about-fact" key={fact}>{fact}</span>)}
    </div>}
    {item.image && <img className="directory-image" src={item.image.src} alt={item.image.alt} />}
    {item.externalLink && <a className="directory-link" href={item.externalLink.href} target="_blank" rel="noopener noreferrer">{item.externalLink.label} ↗</a>}
  </>;
}
