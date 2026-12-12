// Draw the scenery once per layout. The seven playable stars are HTML buttons.
export function paintSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  ctx.scale(scale, scale);
  let seed = 457;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const noise = () => random() + random() + random() - 1.5;

  const horizon = ctx.createLinearGradient(0, 0, 0, h);
  for (const [offset, color] of [
    [0, '#070a20'], [.42, '#191e50'], [.64, '#404185'], [.78, '#9267a0'],
    [.84, '#efac97'], [1, '#171b40'],
  ] as const) horizon.addColorStop(offset, color);
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, w, h);

  // Soft nebulae and fine dust form a diagonal band through the star field.
  const band = (x: number) => h * (.95 - x / w * .88);
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 380; i++) {
    const x = random() * w;
    const y = band(x) + noise() * h * .24;
    const radius = (random() * .13 + .035) * h;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, i % 3 ? '#514bea12' : '#cc83a91b');
    glow.addColorStop(1, '#37298600');
    ctx.fillStyle = glow;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
  }
  ctx.fillStyle = '#e7eeff';
  for (let i = 0; i < w*h / 42; i++) {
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
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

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
      const high = (y + next) / 2 + noise() * (end - x) * .19;
      edge(x, y, mid, high);
      edge(mid, high, end, next);
    };
    const step = w / (peaks.length - 1);
    peaks.slice(1).forEach((v, i) => edge(i*step, peaks[i]*h, (i+1)*step, v*h));
    ctx.lineTo(w, peaks[peaks.length-1]*h);
    ctx.lineTo(w, h);
    ctx.fillStyle = color;
    ctx.fill();
  };
  ridge([.8,.76,.78,.68,.74,.76,.7,.81,.79,.81,.75,.71,.76], '#4b4075');
  ridge([.71,.83,.76,.74,.85,.8,.85,.83,.88,.84,.81,.74,.68], '#282956');
  ridge([.78,.86,.81,.87,.82,.87,.92,.89,.91,.92,.87,.86,.79], '#171932');
  ridge([.81,.85,.92,.91,.93,.98,.94,.95,.98,.94,.9,.85,.84], '#080b1c', true);
}
