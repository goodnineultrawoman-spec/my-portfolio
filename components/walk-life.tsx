// Match the coordinate space of each watercolor so the moving details stay
// anchored to the drawing at every aspect ratio.

function Flock() {
  return <g className="sky-flock" fill="#535951">
    {[[0, 0, 1], [44, 27, .69], [7, 63, .56]].map(([x, y, size], i) =>
      <g key={i} transform={`translate(${x} ${y}) scale(${size})`}>
        <g className="flying-bird" style={{ animationDelay: -i * 1.7 + 's' }}>
          <path d="M-8 3L-15 -2Q-6 1 0 0Q5 -3 7 -1L11 0Q5 0 2 2L-7 3L-15 6Z"/>
          <path className="far-wing" d="M3 1Q-6 -6 -13 -4L-22 -2Q-13 -8 -8 -7Q0 -4 4 0Z"/>
          <path className="near-wing" d="M3 0Q2 -8 -10 -16Q-3 -12 3 -10Q7 -7 4 1Z"/>
        </g>
      </g>)}
  </g>;
}

export function ValleyLife({ valley }: { valley: string }) {
  return <svg className="valley-life" viewBox="0 0 1586 992" preserveAspectRatio="none">
    <defs>
      <clipPath id="wind-cloth">
        <path d="M127 269Q128 251 146 257C179 258 193 282 241 295L241 307L222 298Q178 283 139 284Q126 285 127 269Z"/>
      </clipPath>
      <radialGradient id="sky-paper">
        <stop offset="65%" stopColor="#faf6f0"/><stop offset="100%" stopColor="#faf6f0" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="306" cy="239" rx="69" ry="85" fill="url(#sky-paper)"/>
    <path d="M126 254Q154 243 201 276L244 295V310L210 299Q180 285 126 288Z" fill="#faf6f0"/>
    <g className="windsock">
      <image href={valley} width="1586" height="992" clipPath="url(#wind-cloth)" />
    </g>
    <g transform="translate(265 212)"><Flock /></g>
  </svg>;
}

function Swan({ rear, landscape }: { rear?: boolean; landscape: string }) {
  const id = rear ? 'far-swan' : 'near-swan';
  return <g className={id}>
    <g className="swan-drift">
      <g className="swan-turn">
        <ellipse cx="0" cy="1" rx="27" ry="3" fill="none" stroke="#fdfcf3"/>
        <path d="M-18 -8Q-16 -23 0 -16Q18 -22 18 -9Q15 1 0 0Q-15 1 -18 -8Z" fill="url(#feathers)"/>
        <path d="M-1 -6C4 -14 -5 -25 -1 -31Q1 -35 3 -30" fill="none" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round"/>
        <path d="M1 -31L5 -31L4 -26Z" fill="#bb7541"/>
        <circle cx="1.5" cy="-33" r=".9" fill="#584e43"/>
      </g>
      <g className="swan-facing">
        <ellipse className="swan-ring" cx="-4" cy="1" rx="41" ry="4.8" />
        <ellipse className="swan-ring echo" cx="-6" cy="1" rx="42" ry="4.5" />
        <path d="M-66 6Q-45 -1 -17 0M-41 5Q-3 9 23 2M-54 -3L-26 -1" stroke="#fafaf2" opacity=".68" fill="none"/>
        <g className="swan-bob">
          <image href={landscape} x={rear ? -190 : -276} y={rear ? -419 : -436}
            width="1024" height="1536" clipPath={`url(#${id}-mask)`} />
        </g>
      </g>
    </g>
  </g>;
}

export function LakeLife({ landscape }: { landscape: string }) {
  return <svg className="lake-life" viewBox="0 0 1024 502" preserveAspectRatio="none">
    <defs>
      <linearGradient id="feathers" x2="0" y2="1">
        <stop stopColor="#fffaf0"/><stop offset="1" stopColor="#ded6cc"/>
      </linearGradient>
      <clipPath id="far-swan-mask">
        <path d="M-31 -12L-19 -9Q-15 -26 15 -14C4 -33 19 -45 26 -32L29 -25L20 -29Q12 -30 24 -17Q34 -1 20 0Q-14 3 -31 -12Z"/>
      </clipPath>
      <clipPath id="near-swan-mask">
        <path d="M-32 -14L-20 -10Q-15 -28 19 -14C6 -38 22 -46 29 -34L33 -26L24 -31Q16 -32 26 -17Q37 0 20 1Q-18 2 -32 -14Z"/>
      </clipPath>
      <radialGradient id="pool-fade"><stop offset="66%" stopColor="white"/><stop offset="100%" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id="pool-patch"><ellipse cx="237" cy="413" rx="115" ry="54" fill="url(#pool-fade)"/></mask>
    </defs>
    {/* Submerge the printed silhouettes in a soft reflection of nearby open water. */}
    <g mask="url(#pool-patch)">
      <rect x="114" y="351" width="247" height="127" fill="#b4c8d4"/>
      <image href={landscape} width="1024" height="1536" transform="translate(0 -394) scale(1 2.25)" opacity=".86"/>
      <path d="M137 413l55 3 -23 2m39 11l33 -2m-16 15l48 2m-18 -43l54 2m-148 -14l60 2m4 20l26 2m27 13l60 3" fill="none" stroke="#fffdfa" strokeWidth="1.5" opacity=".56"/>
    </g>
    <g transform="translate(190 419)"><Swan rear landscape={landscape} /></g>
    <g transform="translate(289 436)"><Swan landscape={landscape} /></g>
  </svg>;
}

export function FallingLeaves({ petals = false }: { petals?: boolean }) {
  return <div className={'air-traces' + (petals ? ' petals' : '')} aria-hidden="true">
    {[0,1,2,3,4,5,6].map(i => <i key={i} style={{
      left: (2 + (i * 13) % 28) + '%',
      animationDelay: -i * 3.7 + 's',
      animationDuration: (10 + i % 4 * 2.3) + 's',
    }} />)}
  </div>;
}

export function GardenLife({ evening }: { evening: boolean }) {
  return evening ? <>
    <span className="lantern-gleam" />
    <FallingLeaves petals />
  </> : <FallingLeaves />;
}
