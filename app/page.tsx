import { HomeMap } from '@/components/home-map';
import './home-opening.css';
import './map-previews.css';
import './interests/interests.css';

// Keep the map covered from the first paint, even while the opening's JavaScript loads.
const openingPaintStyles = `
  @media (prefers-reduced-motion: no-preference) {
    .homepage-intro-play .map-home .map-scroll {
      clip-path: inset(0 var(--opening-right, 49.5%) 0 var(--opening-left, 50.5%));
    }
  }
  @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    .map-home.is-intro-waiting .map-composition {
      animation: home-opening-wait-fallback 9s step-end both;
    }
    @keyframes home-opening-wait-fallback {
      from { visibility: hidden; opacity: 0; }
      to { visibility: visible; opacity: 1; }
    }
  }
`;

export default function Home() {
  return <>
    <style>{openingPaintStyles}</style>
    <script dangerouslySetInnerHTML={{ __html: `
      try {
        if (!window.__homepageIntroCheckedInDocument) {
          window.__homepageIntroCheckedInDocument = true;
          // A new document opened on Home (including refresh) gets a new opening.
          // Client-side returns retain the completed state within this document.
          const entry = performance.getEntriesByType('navigation')[0];
          const initialPath = entry ? new URL(entry.name).pathname : window.location.pathname;
          const enteredThroughHome = initialPath.replace(/\\/$/, '') === window.location.pathname.replace(/\\/$/, '');
          if (enteredThroughHome) sessionStorage.removeItem('openingPlayed');
          else sessionStorage.setItem('openingPlayed', 'true');
          if (sessionStorage.getItem('openingPlayed') !== 'true' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.documentElement.classList.add('homepage-intro-play');
            window.setTimeout(() => document.documentElement.classList.remove('homepage-intro-play'), 9000);
          }
        }
      } catch (_) { /* The map remains immediately usable if navigation timing is unavailable. */ }
    ` }} />
    <HomeMap />
  </>;
}
