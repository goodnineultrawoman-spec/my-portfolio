// Let the current article consume wheel input before handing off to page navigation.
export function setupWalkPaging(walk: HTMLElement) {
  const pages = Array.from(walk.querySelectorAll<HTMLElement>('.walk-chapter, .ride-page'));
  // The cover and the full map have no inner reader.
  const readers = [null, null, ...pages.map(page => page.querySelector<HTMLElement>('.walk-scroll'))];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let reading: HTMLElement | null = null;
  let goal = 0;
  let readingDirection = 0;
  let positions: number[] = [];
  let lastWheel = -Infinity;
  let lastTurn = -Infinity;
  let lastRead = -Infinity;
  let direction = 0;
  let accumulated = 0;
  let peak = 0;
  let peakTime = -Infinity;
  let previousDelta = 0;
  let destination: number | null = null;
  let moving = 0;
  let queued = 0;
  let fallback = 0;

  function measure(overview: number) {
    const y = window.scrollY;
    positions = [0, overview, ...pages.map(page => page.getBoundingClientRect().top + y)];
  }

  function resetTurn() {
    window.clearTimeout(fallback);
    destination = null;
    moving = queued = 0;
  }

  function finishTurn() {
    if (destination === null || Math.abs(window.scrollY - destination) > 2) return;
    const next = queued;
    resetTurn();
    if (next) turn(next);
  }

  function activeReader() {
    const index = positions.findIndex(top => Math.abs(window.scrollY - top) < 3);
    return readers[index];
  }

  function cancelReading() {
    cancelAnimationFrame(frame);
    frame = 0;
    reading = null;
  }

  function advance() {
    if (!reading) return;
    const left = goal - reading.scrollTop;
    if (Math.abs(left) <= 3 || reduced.matches) {
      reading.scrollTop = goal;
      cancelReading();
    } else {
      reading.scrollTop += left * .35;
      frame = requestAnimationFrame(advance);
    }
  }

  function canRead(panel: HTMLElement, sign: number) {
    const max = panel.scrollHeight - panel.clientHeight;
    return max > 6 && (sign > 0 ? panel.scrollTop < max - 1 : panel.scrollTop > 1);
  }

  function read(panel: HTMLElement, delta: number) {
    const sign = Math.sign(delta);
    if (reading !== panel || sign !== readingDirection) {
      cancelReading();
      goal = panel.scrollTop;
      reading = panel;
    }
    readingDirection = sign;
    goal = Math.max(0, Math.min(panel.scrollHeight - panel.clientHeight, goal + delta));
    if (!frame) advance();
  }

  function turn(sign: number) {
    if (moving === sign) {
      queued = sign;
      return;
    }
    const panel = activeReader();
    if (!moving && panel && canRead(panel, sign)) {
      read(panel, panel.clientHeight * .82 * sign);
      return;
    }
    cancelReading();
    const y = destination ?? window.scrollY;
    resetTurn();
    const index = Math.max(0, positions.findLastIndex(top => top <= y + 2));
    const next = Math.max(0, Math.min(positions.length - 1, index + sign));
    const target = positions[next];
    if (Math.abs(target - y) <= 1) return;
    const entering = readers[next];
    if (entering) entering.scrollTop = sign < 0 ? entering.scrollHeight : 0;
    destination = target;
    moving = sign;
    window.scrollTo({ top: target });
    // Reduced motion may land synchronously. Keep a fallback for older browsers
    // without scrollend, and release the queue if another control moved the page.
    if (Math.abs(window.scrollY - target) <= 1) resetTurn();
    else fallback = window.setTimeout(() => {
      if (destination !== null && Math.abs(window.scrollY - destination) <= 2) finishTurn();
      else resetTurn();
    }, 850);
  }

  function wheel(event: WheelEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    event.preventDefault();
    const now = performance.now();
    const sign = Math.sign(event.deltaY);
    const gap = now - lastWheel;
    lastWheel = now;
    const delta = Math.abs(event.deltaY) * (event.deltaMode === 0 ? 1 : 24);
    const panel = activeReader();
    if (!moving && panel && canRead(panel, sign)) {
      // Do not let momentum from the preceding page scroll past the first lines.
      if (direction === sign && gap < 110 && now - lastTurn < 680 && delta < peak * .8) return;
      direction = sign;
      accumulated = 6;
      peak = previousDelta = delta;
      peakTime = now;
      lastRead = now;
      read(panel, sign * Math.min(panel.clientHeight * .85, delta));
      return;
    }
    if (sign === direction && gap < 110 && now - lastRead < 360) return;
    const elapsed = now - lastTurn;
    // Separate wheel notches, a fresh trackpad stroke, and sustained scrolling
    // from the diminishing tail of a single flick.
    const renewed = delta >= 8 && delta > previousDelta * 1.6 && elapsed > 170;
    // One continuous trackpad stroke must settle on the overview.
    const atOverview = destination === positions[1] || Math.abs(window.scrollY - positions[1]) < 3;
    const sustained = !atOverview && elapsed > 420 && delta >= (elapsed > 800 ? 6 : 18) &&
      delta >= previousDelta && delta >= peak * .85;
    if (sign !== direction || gap > 110 || renewed || sustained) {
      accumulated = peak = 0;
    }
    direction = sign;
    // A large first notch should not suppress a slower, steady roll indefinitely.
    if (delta >= peak || (now - peakTime > 450 && delta >= previousDelta)) {
      peak = delta;
      peakTime = now;
    }
    previousDelta = delta;
    if (accumulated >= 6) return;
    accumulated += delta;
    if (accumulated < 6) return;
    lastTurn = now;
    turn(sign);
  }

  function key(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        (event.target instanceof Element && event.target.closest('textarea,input,select,video,[contenteditable]'))) return;
    const space = event.key === ' ' && !(event.target instanceof Element && event.target.closest('button,a'));
    const sign = space ? (event.shiftKey ? -1 : 1)
      : ['ArrowDown', 'PageDown'].includes(event.key) ? 1
      : ['ArrowUp', 'PageUp'].includes(event.key) ? -1 : 0;
    if (!sign) return;
    event.preventDefault();
    const panel = activeReader();
    if (!moving && panel && canRead(panel, sign)) {
      read(panel, sign * (event.key.startsWith('Arrow') ? 52 : panel.clientHeight * .82));
    } else if (!event.repeat) turn(sign);
  }

  // Inside a reader the browser handles native touch inertia. Only a new
  // outward swipe that starts at an edge is allowed to change chapters.
  let touch: { panel: HTMLElement | null; y: number; x: number; local: boolean; intent: number } | null = null;
  function touchStart(event: TouchEvent) {
    if (event.target instanceof Element && event.target.closest('.walk-rail,video')) {
      touch = null;
      return;
    }
    const panel = activeReader();
    const finger = event.touches[0];
    touch = finger && event.touches.length === 1 && (panel || window.scrollY <= positions[1] + 2)
      ? { panel, y: finger.clientY, x: finger.clientX, local: !!panel?.contains(event.target as Node), intent: 0 }
      : null;
  }
  function touchMove(event: TouchEvent) {
    if (!touch || event.touches.length !== 1) return;
    const finger = event.touches[0];
    const dy = touch.y - finger.clientY;
    if (!touch.intent) {
      if (Math.abs(dy) < 4 || Math.abs(dy) < Math.abs(touch.x - finger.clientX)) return;
      touch.intent = touch.panel && canRead(touch.panel, Math.sign(dy)) ? 1 : 2;
    }
    if (touch.intent === 1 && touch.local) return;
    if (!event.cancelable) return;
    event.preventDefault();
    if (touch.intent === 1 && touch.panel) {
      touch.panel.scrollTop += dy;
      touch.y = finger.clientY;
    } else if (Math.abs(dy) > 38 && (!touch.panel || !canRead(touch.panel, Math.sign(dy)))) {
      turn(Math.sign(dy));
      touch = null;
    }
  }
  function interrupt() {
    cancelReading();
    resetTurn();
  }
  window.addEventListener('touchstart', touchStart, { passive: true });
  window.addEventListener('touchmove', touchMove, { passive: false });
  window.addEventListener('scrollend', finishTurn);
  window.addEventListener('pointerdown', interrupt);
  window.addEventListener('resize', interrupt);
  window.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('keydown', key);
  return {
    measure,
    dispose() {
      interrupt();
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('scrollend', finishTurn);
      window.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('resize', interrupt);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
    },
  };
}
