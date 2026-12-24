// Draw the scenery once per layout. The seven playable stars are HTML buttons.
export function paintSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  const dark = document.documentElement.dataset.theme === 'dark';
  const xmas = document.documentElement.dataset.holiday === 'christmas';
  const palette = getComputedStyle(canvas);
  const page = palette.getPropertyValue('--page').trim();
  const valley = palette.getPropertyValue('--valley').trim();
  const scale = Math.min(devicePixelRatio, 2, 3400/w);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.scale(scale, scale);
  let seed = 457;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const noise = () => random() + random() + random() - 1.5;

  // Keep the mountains below the controls, even on tall, single-column layouts.
  const landscape = Math.min(1, (w <= 850 ? 490 : 760) / h);
  const level = (y: number) => 1 - (1 - y) * landscape;
  const horizon = ctx.createLinearGradient(0, 0, 0, h);
  const stops = xmas
    ? [
        [0, page], [.35, dark ? '#0d1d22' : '#e6f0ec'],
        [level(.67), dark ? '#1b3d3c' : '#cde0d6'], [level(.78), dark ? '#4b5a55' : '#efe3cc'],
        [level(.87), dark ? '#d4b178' : '#f9ecd4'], [1, valley],
      ] as const
    : [
        [0, page], [.35, dark ? '#11142f' : '#e9e9ff'],
        [level(.67), dark ? '#272c60' : '#c4ccff'], [level(.78), dark ? '#62548f' : '#edddfc'],
        [level(.87), dark ? '#efac97' : '#ffeadf'], [1, valley],
      ] as const;
  for (const [offset, color] of stops) horizon.addColorStop(offset, color);
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, w, h);

  // Soft nebulae and fine dust form a diagonal band through the star field.
  const band = (x: number) => h * (w <= 850 ? .88 - x / w * .39 : .95 - x / w * .88);
  ctx.save();
  ctx.globalCompositeOperation = dark ? 'screen' : 'multiply';
  ctx.globalAlpha = (dark ? .72 : .42) * Math.min(1, w / h);
  for (let i = 0; i < 380; i++) {
    const x = random() * w;
    const y = band(x) + noise() * h * .24;
    const radius = (random() * .13 + .035) * h;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, xmas ? (i % 3 ? '#2c7e6216' : '#d5ae5e1d') : (i % 3 ? '#514bea12' : '#cc83a91b'));
    glow.addColorStop(1, xmas ? '#18403400' : '#37298600');
    ctx.fillStyle = glow;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = xmas ? (dark ? '#f7f1dd' : '#ffffff') : (dark ? '#e7eeff' : '#ffffff');
  for (let i = 0; i < Math.min(w*h / 55, 30000); i++) {
    const x = random() * w;
    const y = i % 3 ? band(x) + noise() * h * .21 : random() * h;
    const size = .45 + Math.pow(random(), 7) * (i % 3 ? .7 : 1.35);
    ctx.globalAlpha = .1 + random() * .72;
    ctx.fillRect(x, y, size, size);
    if (size > 1.68) {
      ctx.fillRect(x+.5, y-3, .75, 8);
      ctx.fillRect(x-2, y+.5, 6, .75);
    }
  }
  ctx.restore();
  const mist = ctx.createLinearGradient(0, 0, 0, .26*h);
  mist.addColorStop(0, page);
  mist.addColorStop(1, page + '00');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 0, w, .26*h);

  // Subdivide each ridge so its silhouette stays sharp across screen sizes.
  const ridge = (peaks: number[], color: string, trees = false) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    const edge = (x: number, y: number, end: number, next: number) => {
      if (end - x < 1.5) {
        ctx.lineTo(x, y);
        if (trees && random() < .24) {
          const height = (5 + 34 * random()) * Math.pow(Math.abs(x/w-.55)*1.9, 2);
          ctx.lineTo(x + height*.12, y-height);
          ctx.lineTo(x + height*.24, y);
        }
        return;
      }
      const mid = (x + end) / 2;
      const high = (y + next) / 2 + noise() * Math.min(end - x, h*.09) * .15;
      edge(x, y, mid, high);
      edge(mid, high, end, next);
    };
    peaks = peaks.map(level);
    const step = w / (peaks.length - 1);
    peaks.slice(1).forEach((v, i) => edge(i*step, peaks[i]*h, (i+1)*step, v*h));
    ctx.lineTo(w, peaks[peaks.length-1]*h);
    ctx.lineTo(w, h);
    ctx.fillStyle = color;
    ctx.fill();
  };
  ridge([.79,.76,.81,.85,.8,.75,.81,.78,.84,.86,.8,.74,.77], xmas ? (dark ? '#385852' : '#bdd1c7') : (dark ? '#534d83' : '#c6b8e6'));
  ridge([.84,.86,.83,.82,.87,.79,.86,.87,.9,.85,.84,.81,.73], xmas ? (dark ? '#233f3b' : '#a4bfb3') : (dark ? '#2b2c5a' : '#b1addd'));
  ridge([.84,.88,.83,.88,.83,.87,.92,.89,.91,.92,.87,.86,.79], xmas ? (dark ? '#172e2b' : '#85a798') : (dark ? '#1c1f46' : '#9898cf'));
  ridge([.82,.85,.92,.91,.93,.98,.94,.95,.98,.94,.9,.85,.84], xmas ? (dark ? '#0c171a' : '#6c8d7f') : (dark ? '#101126' : '#878dc3'), true);
  const fog = ctx.createLinearGradient(0, level(.84)*h, 0, .997*h);
  fog.addColorStop(0, valley + '00');
  fog.addColorStop(1, valley);
  ctx.fillStyle = fog;
  ctx.fillRect(0, level(.84)*h, w, h);
}
