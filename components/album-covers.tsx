// The same artwork is used on the shelf and on the moving front cover.
export const covers = {
  portraits: {
    title: 'Portraits', paper: '#f2e3e0', ink: '#81554f', line: '#9b6055',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <g transform="translate(6 0) rotate(-5 60 50)">
      <path className="wash" d="M35 43C28 31 39 17 56 17Q76 17 79 33Q82 51 64 57L62 44Q60 39 55 43Q46 39 45 31Q41 41 35 43Z"/>
      <path d="M36 42Q36 46 34 48L30 53Q29 55 34 55L34 59L36 60L35 63Q35 64 37 64Q36 71 41 70L51 68Q54 77 43 83M48 69L54 67M64 55Q62 70 72 75L79 78"/>
      <path className="thin" d="M36 45Q40 42 43 44M36 48Q39 50 41 47M37 49L35 48M34 60l4-1M52 42Q56 35 59 43Q61 49 54 51M55 46q2-6 3-2M47 26Q57 18 68 25M52 29Q61 39 74 37M62 49Q72 47 76 42M40 34L35 39M59 53Q58 66 65 73"/>
      <path className="wash" d="M70 22Q67 11 78 8C93 3 103 26 85 31Q80 32 77 30Z"/>
      <path d="M75 14Q86 8 88 18M82 16Q92 22 82 26M70 24Q76 14 88 13"/>
      <g transform="translate(73 22) rotate(-37)">
      <path className="light" d="M0 0C-17-16-25-3-12 1Q-6 3 0 0Q13 9 16 5Q21-6 4-2Z"/>
      <path d="M0 0C-8 10 3 21-8 29M2 0Q15 8 10 27M-4-1L-11-3M5 1L11 2"/>
      </g>
      <circle className="light" cx="55" cy="53" r="2.1"/>
      </g></svg>,
  },
  landscapes: {
    title: 'Landscapes', paper: '#e0e9e8', ink: '#45616a', line: '#476f7b',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <path className="thin" d="M6 62L30 62M76 62Q85 60 110 61M96 65L115 65M15 68H40M78 69H90M52 75H102M11 77Q22 76 34 77M31 82H70"/>
      <path className="wash" d="M22 62Q29 59 35 55L39 50L45 51L51 46L65 44L72 47L75 53L84 56L93 66L25 66"/>
      <path d="M32 62L42 57L46 56L51 49M38 66L52 58L59 56M53 64L66 48L69 50L66 56L75 64M73 52L86 66"/>
      <path className="light" d="M51 45L54 24H63L66 45Z"/>
      <path className="shade" d="M53 31L64 28L64 32L52 35ZM52 40L65 36L65 40L51 44Z"/>
      <path d="M51 24H66M53 23V16H64V24M56 17V23M61 17V23M51 16L58 10L66 16ZM58 10V6"/>
      <path d="M75 27Q81 24 85 28Q88 21 96 21M87 39Q92 36 95 39Q98 34 103 34M15 39Q20 38 24 43Q27 39 31 40"/>
      <path className="thin" d="M8 72L24 72M45 71H61M59 72L73 72M78 81H89M99 70H108"/>
      </svg>,
  },
  travel: {
    title: 'Travel', paper: '#f4ebd6', ink: '#835e3b', line: '#a06d3e',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <path strokeDasharray="3 4.5" d="M7 57C17 65 52 84 52 64C52 49 29 62 43 76C60 91 74 65 76 53"/>
      <g transform="rotate(-9 77 37)">
      <path className="light" d="M35 32L110 14L82 66L65 46L52 55L57 41Z"/>
      <path className="wash" d="M57 41L110 14L65 46L52 55Z"/>
      <path className="shade" d="M52 55L63 41L65 46Z"/>
      <path d="M82 66L63 41L109 15"/>
      </g></svg>,
  },
  exhibitions: {
    title: 'Exhibitions', paper: '#e4e9de', ink: '#48614f', line: '#587456',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <g transform="rotate(5 60 48)">
      <path d="M46 62L35 89L39 89L51 62M76 62L86 88L82 88L71 62M58 18V6H63V18M60 63V78M63 63V78M43 73H78"/>
      <rect x="31" y="17" width="59" height="42" className="light" rx=".6"/>
      <path className="wash" d="M36 54V44Q45 40 55 44Q70 49 85 36V54Z"/>
      <path className="thin" d="M35 21H86V55H35ZM37 50Q49 44 65 49L83 44M51 49L46 52M59 50L56 53M70 49L65 53M34 62L83 62"/>
      <path className="wash" d="M49 45Q44 23 49 25Q54 27 51 46M55 45Q53 34 56 32Q59 35 57 45"/>
      <circle cx="71" cy="32" r="4" className="wash"/>
      <rect x="26" y="59" width="69" height="4" className="light" rx="1"/>
      <path d="M78 58L93 40M92 42Q92 38 97 36L95 41Z"/>
      </g></svg>,
  },
  concerts: {
    title: 'Concerts', paper: '#e7e4ee', ink: '#615672', line: '#75668b',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <g transform="rotate(-14 55 54)">
      <circle cx="54" cy="55" r="31" className="wash"/>
      <circle cx="54" cy="55" r="12" className="light"/>
      <circle cx="54" cy="55" r="2" />
      <g className="thin">
      <path d="M31 41A27 27 0 0 1 62 29M32 46A24 24 0 0 1 59 32M34 50A21 21 0 0 1 43 37M71 76A27 27 0 0 1 37 76M64 77A24 24 0 0 1 34 68M56 76A21 21 0 0 1 34 60M72 65A21 21 0 0 1 74 48M73 72A26 26 0 0 0 77 44"/>
      </g></g>
      <g transform="rotate(9 91 21)">
      <path className="light" d="M78 33V12L99 4V24L97 24V10L80 17V32Z"/>
      <path className="ink" d="M78 29C65 26 64 42 76 36Q80 34 80 30ZM97 21C85 19 84 35 96 29Q100 26 99 21Z"/>
      </g></svg>,
  },
  theater: {
    title: 'Theater', paper: '#eededc', ink: '#7b4b50', line: '#94565b',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <path d="M18 15Q60 13 102 15M21 83H99M27 87H93"/>
      <path className="wash" d="M23 16Q27 49 24 80Q33 76 45 80Q34 63 34 54Q57 40 60 16ZM97 16Q94 50 97 80Q84 77 75 80Q85 61 86 54Q64 39 60 16Z"/>
      <path className="light" d="M24 16Q38 44 60 20Q80 45 97 16Z"/>
      <path className="thin" d="M28 20Q40 33 56 20M64 20Q80 34 92 20M32 29Q31 40 29 50M39 32Q40 38 31 52M49 32Q44 42 34 50M30 57L30 76M32 57L38 75M89 32Q91 45 92 52M81 32Q83 40 88 51M72 31Q76 43 86 51M89 56L83 76M91 56L92 74"/>
      <path d="M24 55Q31 55 36 52L37 55L24 58ZM97 55L85 52L84 55L97 58Z"/>
      <path className="ink" d="M60 39Q61 51 69 51Q61 52 60 62Q59 52 51 51Q59 50 60 39"/>
      </svg>,
  },
  newThings: {
    title: 'Try something new', paper: '#dfe9ee', ink: '#455e73', line: '#4c7189',
    sketch: <svg viewBox="0 0 120 96" aria-hidden="true">
      <g transform="rotate(10 60 43)">
      <path className="wash" d="M52 68Q57 42 39 42Q26 41 19 17Q26 21 39 20Q55 17 61 32Q67 17 82 19Q95 20 103 12Q101 36 85 41Q66 43 70 65Z"/>
      <path className="thin" d="M25 24Q30 34 44 36Q60 38 59 59M96 20Q88 29 78 30Q65 31 64 45M94 26Q85 35 78 35Q67 35 66 53M33 24Q45 28 51 32M61 33L61 39"/>
      </g>
      <path className="light" d="M39 63Q51 56 59 61T80 60L77 71L41 70Z" stroke="none"/>
      <path d="M9 63Q17 58 25 63T41 63T57 63T73 63T89 63T106 63M22 71Q29 67 36 71T51 71M65 71Q72 67 79 71T94 71M43 79Q50 75 57 79T73 79"/>
      <path className="thin" d="M34 56Q31 51 25 50M38 54L35 49M79 55L85 50M84 57Q89 53 94 54"/>
      </svg>,
  },
};
