import { initChime, pitches, type Note } from './chime';
import { paintSky } from './nightscape';

// Points are percentages of the instrument area, in ascending pitch order.
const dipper = [[5,42],[21,26],[36,29],[51,40],[58,67],[82,62],[95,27]];
const crown = [[5,26],[17,49],[32,65],[50,71],[68,65],[83,49],[95,26]];

const example = [0, 3, 4, 2, 5, 3, 6, 4, 1, 3, 2, 0];

export function initInstrument(sky: HTMLElement) {
  const stars = [...sky.querySelectorAll<HTMLButtonElement>('.star')];
  const [chart, voice] = sky.querySelectorAll<HTMLButtonElement>('.steer');
  const play = sky.querySelector<HTMLButtonElement>('.listen')!;
  const playText = play.querySelector('span')!;
  const sampleText = playText.textContent;
  const clear = sky.querySelector<HTMLButtonElement>('.clear')!;
  const hint = sky.querySelector<HTMLElement>('.hint')!;
  const sequence = sky.querySelector<HTMLElement>('.sequence')!;
  const canvas = sky.querySelector('canvas')!;
  const path = sky.querySelector('polyline')!;
  const closing = sky.querySelector('line')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const phrase: Note[] = [];
  let bells = false;
  let useCrown = false;
  let playing = false;
  let timer: number;
  let audio: AudioContext | undefined;
  let master: GainNode | undefined;

  function arrange(progress: number) {
    const points = dipper.map(([x,y], i) => {
      const left = x + (crown[i][0] - x) * progress;
      const top = y + (crown[i][1] - y) * progress;
      stars[i].style.left = left + '%';
      stars[i].style.top = top + '%';
      return [left, top];
    });
    path.setAttribute('points', points.map(point => point.join(',')).join(' '));
    closing.setAttribute('x1', String(points[6][0]));
    closing.setAttribute('y1', String(points[6][1]));
    closing.setAttribute('x2', String(points[3][0]));
    closing.setAttribute('y2', String(points[3][1]));
    closing.setAttribute('opacity', String(1-progress));
  }

  let position = 0;
  let animation: number;
  chart.addEventListener('click', () => {
    useCrown = !useCrown;
    cancelAnimationFrame(animation);
    const from = position;
    const start = performance.now();
    function morph(now: number) {
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, (now-start)/650));
      position = from + (Number(useCrown) - from) * (1 - Math.cos(t*Math.PI)) / 2;
      arrange(position);
      if (t < 1) animation = requestAnimationFrame(morph);
    }
    animation = requestAnimationFrame(morph);
  });

  for (const button of [chart, voice]) {
    button.addEventListener('click', () => {
      for (const text of button.querySelectorAll<HTMLElement>('[data-alt]')) {
        const old = text.textContent;
        text.textContent = text.dataset.alt!;
        text.dataset.alt = old;
        if (!motion.matches) text.animate([{ opacity: .2 }, { opacity: 1 }], 450);
      }
    });
  }

  // Create audio only from a deliberate gesture. Keep the visual keyboard usable without it.
  function unlock() {
    const unavailable = () => { sky.querySelector<HTMLElement>('.audio-error')!.hidden = false; };
    try {
      if (!audio) {
        audio = new AudioContext();
        master = audio.createGain();
        master.gain.value = .17;
        master.connect(audio.destination);
      }
      if (audio.state !== 'running') void audio.resume().catch(unavailable);
    } catch { unavailable(); }
    return audio;
  }

  const message = document.querySelector<HTMLElement>('[data-chime]');
  const setChime = message && initChime(message, unlock);
  function syncChime() {
    if (!setChime) return;
    const notes = phrase.length ? phrase : example.map((index, i) => ({ index, time: i * 340 }));
    setChime(notes, bells, phrase.length > 0);
  }
  syncChime();

  const fades: number[] = [];
  function strike(index: number) {
    const key = stars[index];
    clearTimeout(fades[index]);
    key.classList.add('lit');
    fades[index] = window.setTimeout(() => key.classList.remove('lit'), 720);
    if (!audio || !master) return;
    const now = audio.currentTime;
    const partials = bells ? [1, 2.76, 5.4] : [1, 2, 3];
    for (const [i, ratio] of partials.entries()) {
      const wave = audio.createOscillator();
      const envelope = audio.createGain();
      wave.frequency.value = pitches[index] * ratio * (bells ? 2 : 1);
      const duration = (bells ? 2.3 : 1.55) / (i+1);
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime([.85, .25, .1][i], now+.012);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
      wave.connect(envelope).connect(master);
      wave.start(now);
      wave.stop(now + duration);
    }
  }

  function update() {
    play.toggleAttribute('data-playing', playing);
    playText.textContent = playing ? play.dataset.stop! : phrase.length ? play.dataset.replay! : sampleText;
    hint.hidden = phrase.length > 0;
    clear.hidden = sequence.hidden = !phrase.length;
    sequence.textContent = phrase.map(note => note.index + 1).join('');
  }
  function stop() {
    clearTimeout(timer);
    playing = false;
    update();
  }
  function add(index: number) {
    unlock();
    phrase.push({ index, time: performance.now() });
    if (phrase.length > example.length) phrase.shift();
    stop();
    strike(index);
    syncChime();
  }
  // Capture only gestures that start on a key. The background still scrolls on touch.
  stars.forEach((key, index) => {
    let previous = index;
    let gliding = false;
    key.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      previous = index;
      gliding = false;
      key.setPointerCapture(event.pointerId);
    });
    key.addEventListener('pointermove', event => {
      if (!key.hasPointerCapture(event.pointerId)) return;
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>('.star');
      if (!target) return;
      const next = stars.indexOf(target);
      if (next === previous || next < 0) return;
      if (!gliding) add(index);
      gliding = true;
      previous = next;
      add(next);
    });
    key.addEventListener('click', event => {
      if (gliding && event.detail) unlock();
      else add(index);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-7]$/.test(event.key)) return;
    if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
    const bounds = map.getBoundingClientRect();
    if (bounds.top < innerHeight && bounds.bottom > 76) add(Number(event.key)-1);
  });
  clear.addEventListener('click', () => {
    phrase.length = 0;
    syncChime();
    stop();
    play.focus({ preventScroll: true });
  });
  voice.addEventListener('click', () => {
    bells = !bells;
    syncChime();
    if (!playing) { unlock(); strike(phrase.at(-1)?.index ?? 3); }
  });
  play.addEventListener('click', () => {
    if (playing) { stop(); return; }
    unlock();
    const notes = phrase.length ? phrase.map(note => note.index) : example;
    let i = 0;
    playing = true;
    update();
    function next() {
      if (i === notes.length) { stop(); return; }
      strike(notes[i++]);
      // Keep the player's rhythm, trimming long pauses between experiments.
      const delay = phrase[i] ? Math.max(80, Math.min(1250, phrase[i].time - phrase[i-1].time))
        : i % 4 === 0 ? 560 : 340;
      timer = window.setTimeout(next, delay);
    }
    next();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  sky.querySelector('.handoff')?.addEventListener('click', stop);
  const map = sky.querySelector('.map')!;
  let introduced = false;
  new IntersectionObserver(([entry]) => {
    const visible = entry.intersectionRatio >= .35;
    if (!visible) stop();
    if (visible && !introduced && !motion.matches) {
      introduced = true;
      map.classList.add('enter');
      stars.forEach((key, i) => key.querySelector('svg')!.animate(
        [{ opacity: .3 }, { opacity: 1, scale: 1.4 }, { opacity: 1, scale: 1 }],
        { duration: 680, delay: i*140 },
      ));
    }
  }, { threshold: .35 }).observe(sky.querySelector('.instrument')!);
  const redraw = () => paintSky(canvas);
  new ResizeObserver(redraw).observe(canvas);
  window.addEventListener('caelis:themechange', redraw);
  window.addEventListener('caelis:holidaychange', redraw);
  arrange(position);
  sky.setAttribute('data-ready','');
}
