import { useLayoutEffect, useRef, type RefObject } from 'react';

const untieSeconds = .70;
const rollSeconds = 3.34;
const openingSeconds = 4.55;
const closedRollEdge = .505;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const ease = (t: number) => { const p = clamp(t); return p * p * (3 - 2 * p); };

type Point = [number, number];
type Curve = [number, number, number, number, number, number];
type CordShape = [Point, ...Curve[]];

const cordShape = {
  tied: [
    [-14,23],
    [-10,17,-8,9,0,1],
    [-8,-2,-22,-14,-23,-5],
    [-24,4,-11,5,0,1],
    [9,0,18,-1,25,-4],
    [6,3,-11,3,-25,-4],
    [-16,-3,-7,1,0,1],
    [10,-3,26,-14,25,-5],
    [24,4,10,6,1,2],
    [7,9,14,17,12,24],
  ],
  tugged: [
    [-19,19],
    [-15,14,-9,8,-1,1],
    [-13,-1,-25,-7,-20,-2],
    [-17,1,-10,2,-1,1],
    [7,2,19,1,25,-4],
    [8,3,-12,4,-25,-3],
    [-16,-2,-6,1,2,2],
    [16,2,30,-4,44,-6],
    [58,-8,67,-4,71,-1],
    [76,4,83,8,91,10],
  ],
  free: [
    [-55,21],
    [-57,15,-48,8,-44,2],
    [-39,-3,-34,-3,-32,1],
    [-28,5,-26,10,-21,13],
    [-13,19,-6,18,1,14],
    [8,11,6,0,15,-1],
    [22,-2,24,5,33,5],
    [47,5,58,-5,65,-6],
    [76,-8,74,-1,83,4],
    [89,8,90,12,99,12],
  ],
  falling: [
    [-65,10],
    [-62,4,-56,-1,-50,-1],
    [-43,-3,-41,1,-39,7],
    [-34,14,-26,14,-19,11],
    [-10,8,-4,0,4,-2],
    [14,-5,20,-1,27,4],
    [33,9,39,11,46,10],
    [57,8,64,-2,72,-3],
    [80,-4,88,2,94,4],
    [99,6,104,3,111,6],
  ],
} satisfies Record<string, CordShape>;

function blendCord(from: CordShape, to: CordShape, progress: number): CordShape {
  return from.map((segment, i) => segment.map((value, j) => lerp(value, to[i][j], progress))) as CordShape;
}

function cubicPoint(a: Point, b: Curve, t: number): Point {
  const q=1-t, qa=q*q*q, qb=3*q*q*t, qc=3*q*t*t, qd=t*t*t;
  return [a[0]*qa+b[0]*qb+b[2]*qc+b[4]*qd, a[1]*qa+b[1]*qb+b[3]*qc+b[5]*qd];
}
function cordPoints(shape: CordShape): Point[] {
  const raw=[{x:shape[0][0],y:shape[0][1],d:0}];
  for(let i=1;i<shape.length;i++){
    const previous = shape[i - 1];
    const source: Point = [previous[previous.length - 2], previous[previous.length - 1]];
    for(let j=1;j<=12;j++){
      const [x,y]=cubicPoint(source, shape[i] as Curve, j / 12);
      const p = raw[raw.length - 1];
      raw.push({x,y,d:p.d+Math.hypot(x-p.x,y-p.y)});
    }
  }
  const pointCount = 128, total = raw[raw.length - 1].d;
  const sampled: Point[] = [];
  let j=1;
  for(let i=0;i<=pointCount;i++){
    const d=i*total/pointCount;
    while(j<raw.length-1&&raw[j].d<d) j++;
    const a=raw[j-1], b=raw[j];
    const p=clamp((d-a.d)/Math.max(.0001,b.d-a.d));
    sampled.push([lerp(a.x,b.x,p),lerp(a.y,b.y,p)]);
  }
  return sampled;
}
function drawCord(c: CanvasRenderingContext2D, time: number, anchorX: number, anchorY: number, height: number, scale: number) {
  const release = .69;
  const exit = 1.47;
  if (time >= exit) return;

  const pull = ease((time - .12) / .34);
  const slip = ease((time - .40) / (release - .40));
  const flight = clamp((time - release) / (exit - release));
  const fall = Math.pow(flight, 1.68);
  const x = anchorX - 82 * scale * flight;
  const y = lerp(anchorY, height + 73, fall);
  let shape = blendCord(cordShape.tied, cordShape.tugged, pull);
  shape = blendCord(shape, cordShape.free, slip);
  shape = blendCord(shape, cordShape.falling, ease((flight - .11) / .7));
  const sampled = cordPoints(shape);

  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(-.22*flight+.05*Math.sin(flight*7));
  c.lineCap='round'; c.lineJoin='round';
  c.beginPath(); c.moveTo(...sampled[0]);
  for(const point of sampled.slice(1)) c.lineTo(...point);
  c.shadowBlur=2.8;
  c.shadowOffsetY=1.8;
  c.shadowColor='rgba(99,68,40,.28)';
  c.strokeStyle='#745435'; c.lineWidth=4.5; c.stroke();
  c.shadowColor='transparent';
  c.strokeStyle='#ac8354'; c.lineWidth=3.45; c.stroke();

  for(let i=1;i<sampled.length-1;i++){
    const [px,py]=sampled[i], a=sampled[i-1], b=sampled[i+1];
    const dx=b[0]-a[0],dy=b[1]-a[1], length=Math.max(.001,Math.hypot(dx,dy));
    const tx=dx/length,ty=dy/length,nx=-ty,ny=tx;
    if(i%2===0){
      c.beginPath(); c.moveTo(px+nx*1.75-tx*1.18,py+ny*1.75-ty*1.18);
      c.quadraticCurveTo(px+tx*.45,py+ty*.45,px-nx*1.66+tx*1.33,py-ny*1.66+ty*1.33);
      c.strokeStyle=i%6===0?'#755436':'#cfaf7d'; c.lineWidth=i%6===0?.78:1; c.stroke();
    }
    if(i%3===0||i%13===0){
      const side=i%4===0?-1:1, reach=2.3+((i*19)%17)*.23, lean=1.0+((i*13)%11)*.31;
      c.beginPath(); c.moveTo(px+nx*side*1.45,py+ny*side*1.45);
      c.quadraticCurveTo(px+nx*side*reach*.77-tx*lean*.44,py+ny*side*reach*.77-ty*lean*.44,
        px+nx*side*reach-tx*lean,py+ny*side*reach-ty*lean);
      c.strokeStyle=i%2?'#997345':'#c3a36b'; c.lineWidth=i%9===0?.88:.56; c.stroke();
    }
  }
  for(const [index,sign] of [[0,-1],[sampled.length-1,1]]){
    const [px,py]=sampled[index], a=sampled[index-sign];
    const dx=px-a[0],dy=py-a[1], length=Math.max(.001,Math.hypot(dx,dy));
    const tx=dx/length,ty=dy/length,nx=-ty,ny=tx;
    for(let j=-2;j<=2;j++){
      c.beginPath(); c.moveTo(px+nx*j*.50,py+ny*j*.50);
      const reach=3.0+(j*j)*.45;
      c.quadraticCurveTo(px+tx*2+nx*j*.85,py+ty*2+ny*j*.85,px+tx*reach+nx*j*1.45,py+ty*reach+ny*j*1.45);
      c.strokeStyle=j%2?'#89653b':'#c2a06d'; c.lineWidth=.75; c.stroke();
    }
  }
  c.restore();
}


function drawRoll(
  context: CanvasRenderingContext2D,
  x: number,
  top: number,
  bottom: number,
  radius: number,
  alpha: number,
) {
  if (radius < .75 || alpha < .01) return;
  const left = x - radius;
  const right = x + radius;
  const cap = Math.max(2, radius * .19);
  context.save();
  context.globalAlpha = alpha;
  context.shadowColor = 'rgba(108, 96, 82, .22)';
  context.shadowOffsetX = -3;
  context.shadowOffsetY = 3;
  context.shadowBlur = radius * .52;
  context.beginPath();
  context.moveTo(left, top + cap);
  context.bezierCurveTo(left, top - cap, right, top - cap, right, top + cap);
  context.lineTo(right - .5, bottom);
  context.bezierCurveTo(right - .5, bottom + cap * 1.4, left, bottom + cap * 1.15, left, bottom);
  context.closePath();
  const shading = context.createLinearGradient(left, 0, right, 0);
  shading.addColorStop(0, '#ded6ca');
  shading.addColorStop(.15, '#eae4db');
  shading.addColorStop(.38, '#f6f2ec');
  shading.addColorStop(.60, '#faf7f3');
  shading.addColorStop(.78, '#f1ece4');
  shading.addColorStop(1, '#e1d9ce');
  context.fillStyle = shading;
  context.fill();
  context.shadowColor = 'transparent';
  context.lineWidth = .72;
  context.strokeStyle = '#afa398';
  context.stroke();
  for (const y of [top + cap, bottom]) {
    context.beginPath();
    context.ellipse(x, y, radius - .4, cap, 0, 0, Math.PI * 2);
    context.fillStyle = shading;
    context.fill();
    context.stroke();
    for (let ring = 1; ring <= 3; ring++) {
      context.beginPath();
      context.ellipse(x, y, radius * (1 - ring * .18), cap * (1 - ring * .23), 0, .6 + ring * .45, 6 + ring * .5);
      context.strokeStyle = 'rgba(127, 116, 104, .36)';
      context.stroke();
    }
  }
  context.restore();
}

type OpeningProps = {
  mapRef: RefObject<HTMLDivElement | null>;
  onStart: () => void;
  onFinish: () => void;
};

export function HomeScrollOpening({ mapRef, onStart, onFinish }: OpeningProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enteredThroughOpening = useRef<boolean | undefined>(undefined);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const map = mapRef.current;
    const home = map?.closest<HTMLElement>('.map-home');
    const canvas = canvasRef.current;
    enteredThroughOpening.current ??= root.classList.contains('homepage-intro-play');
    if (!enteredThroughOpening.current || reducedMotion.matches || !map || !home || !canvas) {
      root.classList.remove('homepage-intro-play');
      onFinish();
      return;
    }
    root.classList.add('homepage-intro-play');

    const context = canvas.getContext('2d');
    let frame = 0;
    let start: number | undefined;
    let cancelled = false;
    let started = false;
    let musicVisible = false;

    function paint(time: number) {
      if (!home || !map || !canvas) return;
      const rect = map.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const zoom = Math.min(window.devicePixelRatio || 1, 1.5);
      const phase = clamp((time - untieSeconds) / rollSeconds);
      const open = ease(phase);
      const left = closedRollEdge * Math.pow(1 - clamp(phase * 1.6), 3);
      const right = lerp(closedRollEdge, 1, open);
      const flatten = ease((time - 3.86) / .61);
      home.style.setProperty('--opening-left', (left * 100) + '%');
      home.style.setProperty('--opening-right', ((1 - right) * 100) + '%');
      home.style.setProperty('--opening-time', String(time));
      root.style.setProperty('--opening-music', String(flatten));
      if (!musicVisible && flatten > 0) {
        musicVisible = true;
        root.style.setProperty('--opening-music-visibility', 'visible');
      }

      if (!context) return;
      const pixelsWide = Math.round(width * zoom);
      const pixelsHigh = Math.round(height * zoom);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      context.setTransform(zoom, 0, 0, zoom, 0, 0);
      context.clearRect(0, 0, width, height);
      const radius = Math.min(26, Math.max(12, rect.width * .025));
      const paperTop = rect.top + 2;
      const paperBottom = rect.bottom - 2;
      drawRoll(context, rect.left + rect.width * right, paperTop, paperBottom,
        lerp(radius, 5, open) * (1 - flatten), 1 - flatten);
      const cordY = Math.max(paperTop + 20, Math.min(rect.top + rect.height / 2, height * .61));
      drawCord(context, time, rect.left + rect.width * closedRollEdge, cordY, height, Math.min(1, radius / 23 + .10));
    }

    function finish() {
      if (cancelled) return;
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(preloading);
      root.classList.remove('homepage-intro-play');
      onFinish();
    }

    function tick(now: number) {
      start ??= now;
      const time = (now - start) / 1000;
      paint(Math.min(openingSeconds, time));
      if (time < openingSeconds) frame = requestAnimationFrame(tick);
      else finish();
    }

    function play() {
      if (cancelled || started) return;
      started = true;
      clearTimeout(preloading);
      frame = requestAnimationFrame(tick);
    }

    const reduce = () => { if (reducedMotion.matches) finish(); };
    reducedMotion.addEventListener('change', reduce);
    const preloading = setTimeout(play, 1300);
    onStart();
    paint(0);
    const mobile = window.matchMedia('(max-width: 700px)').matches;
    const selector = mobile ? '.map-canvas img' : '.map-fold-intro img, .map-fold-intro image[href]';
    const artwork = Array.from(map.querySelectorAll(selector), element =>
      element instanceof HTMLImageElement ? element.currentSrc || element.src : element.getAttribute('href'));
    const sources = new Set(artwork);
    void Promise.allSettled(Array.from(sources, source => {
      if (!source) return;
      const image = new Image();
      image.src = source;
      return image.decode();
    })).then(play);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      clearTimeout(preloading);
      reducedMotion.removeEventListener('change', reduce);
      root.classList.remove('homepage-intro-play');
      root.style.removeProperty('--opening-music');
      root.style.removeProperty('--opening-music-visibility');
      for (const property of ['--opening-left', '--opening-right', '--opening-time']) {
        home.style.removeProperty(property);
      }
    };
  }, [mapRef, onStart, onFinish]);

  return <canvas className="map-opening-effects" ref={canvasRef} aria-hidden="true"/>;
}
