const rate = 24000;
export const pitches = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
export type Note = { index: number; time: number };

// Keep recognisable intervals while fitting even a slow phrase into a short notification.
export function renderChime(notes: Note[], bells: boolean) {
  const starts = [0];
  for (let i = 1; i < notes.length; i++) {
    const gap = (notes[i].time - notes[i - 1].time) / 1000;
    starts.push(starts[i-1] + Math.max(.095, Math.min(.255, gap * .48)));
  }
  const tail = Math.round(rate * 1.05);
  const samples = new Float32Array(Math.round(starts.at(-1)! * rate) + tail);
  notes.forEach(({ index }, n) => {
    const pitch = pitches[index] * (bells ? 2 : 1.5);
    const start = Math.round(starts[n] * rate);
    for (let i = 0; i < tail; i++) {
      const t = i / rate;
      const phase = 2 * Math.PI * pitch * t;
      const volume = Math.min(1, t * 120) * Math.exp(-6.5*t) * (1-i/tail);
      const tone = Math.sin(phase) + .23*Math.sin(phase*(bells ? 2.76 : 2))*Math.exp(-7*t);
      samples[start+i] += .35 * tone * volume;
    }
  });
  return samples;
}

export function waveFile(samples: Float32Array) {
  const bytes = new ArrayBuffer(44 + 2 * samples.length);
  const view = new DataView(bytes);
  const tag = (offset: number, name: string) => new Uint8Array(bytes, offset, 4).set(new TextEncoder().encode(name));
  tag(0, 'RIFF');
  view.setUint32(4, bytes.byteLength - 8, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((value, i) => view.setInt16(44 + 2*i, Math.max(-1, Math.min(1, value))*32767, true));
  return new Blob([bytes], { type: 'audio/wav' });
}

export function initChime(panel: HTMLElement, context: () => AudioContext | undefined) {
  const play = panel.querySelector<HTMLButtonElement>('.preview')!;
  const playLabel = play.getAttribute('aria-label')!;
  const status = panel.querySelector<HTMLElement>('[role=status]')!;
  const caption = panel.querySelector('p')!;
  const bars = [...panel.querySelectorAll<SVGRectElement>('rect')];
  let samples: ReturnType<typeof renderChime> | undefined;
  let render: () => ReturnType<typeof renderChime>;
  let visible = false;
  let source: AudioBufferSourceNode | undefined;
  let frame: number;

  function stop() {
    cancelAnimationFrame(frame);
    if (source) {
      source.onended = null;
      source.stop();
      source.disconnect();
      source = undefined;
    }
    play.removeAttribute('data-playing');
    play.setAttribute('aria-label', playLabel);
    bars.forEach(bar => bar.classList.remove('heard'));
  }

  play.addEventListener('click', () => {
    if (source) return stop();
    const audio = context();
    if (!audio) { status.hidden = false; return; }
    const data = currentAudio();
    const buffer = audio.createBuffer(1, data.length, rate);
    buffer.copyToChannel(data, 0);
    source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.onended = stop;
    const start = audio.currentTime;
    source.start(start);
    play.setAttribute('data-playing', '');
    play.setAttribute('aria-label', play.dataset.stop!);
    function progress() {
      const elapsed = (audio!.currentTime-start) / buffer.duration;
      bars.forEach((bar, i) => bar.classList.toggle('heard', i < elapsed * bars.length));
      frame = requestAnimationFrame(progress);
    }
    progress();
  });

  panel.querySelector('.save')!.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(waveFile(currentAudio()));
    link.download = 'caelis-chime.wav';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  panel.hidden = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) currentAudio();
    else stop();
  }).observe(panel);

  return (notes: Note[], bells: boolean, custom: boolean) => {
    stop();
    caption.textContent = custom ? caption.dataset.custom! : caption.dataset.sample!;
    samples = undefined;
    render = () => renderChime(notes, bells);
    if (visible) currentAudio();
  };

  // Synthesize only when the result is visible. Preview and export share one buffer.
  function currentAudio() {
    if (samples) return samples;
    const data = samples = render();
    const stride = Math.ceil(data.length / bars.length);
    bars.forEach((bar, index) => {
      let peak = 0;
      for (let i = index*stride; i < Math.min(data.length, (index+1)*stride); i++) {
        peak = Math.max(peak, Math.abs(data[i]));
      }
      const h = Math.min(42, 4 + Math.sqrt(peak)*57);
      bar.setAttribute('height', String(h));
      bar.setAttribute('y', String((42-h)/2));
    });
    return data;
  }
}
