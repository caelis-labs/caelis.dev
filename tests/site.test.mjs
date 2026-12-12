import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { renderChime, waveFile } from '../src/scripts/chime.ts';
import { verifySite } from '../scripts/verify.mjs';

test('pinned public documentation matches its reviewed checksums', () => {
  execFileSync(process.execPath, ['scripts/sync-docs.mjs', '--check'], { stdio: 'pipe' });
});

test('built site preserves links, language pairs, installation URLs, project order, and social metadata', async () => {
  await verifySite();
});

test('both home and product pages provide a playable example without embedded video', async () => {
  for (const path of ['', 'zh-cn/', 'projects/caelis/', 'zh-cn/projects/caelis/']) {
    const html = await readFile('dist/' + path + 'index.html', 'utf8');
    const { document } = parseHTML(html);
    const demo = document.querySelector('#demo-video');
    assert.equal(document.querySelector('video'), null);
    assert.equal(demo.querySelectorAll('.steer').length, 2);
    const stars = [...demo.querySelectorAll('button.star[aria-label]')];
    assert.deepEqual(stars.map(star => star.getAttribute('aria-keyshortcuts')), ['1','2','3','4','5','6','7']);
    assert.ok(demo.querySelector('button.listen') && demo.querySelector('button.clear'));
  }
});

test('retired character reference is absent from both language trees', async () => {
  const redirects = await readFile('dist/_redirects', 'utf8');
  for (const prefix of ['/', '/zh-cn/']) {
    const page = prefix + 'docs/caelis-bot/reference/character-assets/';
    assert.ok(redirects.includes(page + ' https://github.com/caelis-labs/caelis-bot/'));
    await assert.rejects(readFile('dist' + page + 'index.html'), { code: 'ENOENT' });
  }
});

test('the Bot scene links back to the same instrument and exposes preview and export', async () => {
  for (const path of ['', 'zh-cn/']) {
    const { document } = parseHTML(await readFile('dist/' + path + 'index.html', 'utf8'));
    assert.ok(document.querySelector('#demo-video a[href="#companion"]'));
    assert.ok(document.querySelector('#companion a[href="#demo-video"]'));
    assert.ok(document.querySelector('[data-chime] button.preview[aria-label]'));
    assert.ok(document.querySelector('[data-chime] button.save[aria-label]'));
    assert.equal(document.querySelectorAll('#cli [data-copy]').length, 3);
  }
});

test('chime export reflects pitch, rhythm and timbre and writes bounded mono PCM', async () => {
  const tune = [{index: 2, time: 0}, {index: 4, time: 250}, {index: 6, time: 500}];
  const sound = renderChime(tune, false);
  assert.notDeepEqual(sound, renderChime(tune, true));
  assert.notDeepEqual(sound, renderChime([{index: 3, time: 0}, ...tune.slice(1)], false));
  assert.ok(sound.length < renderChime([tune[0], tune[1], {index: 6, time: 1000}], false).length);
  const burst = renderChime(Array(12).fill(tune[0]), true);
  assert.ok(burst.every(n => Math.abs(n) <= 1) && burst.some(n => n > .25));
  const wav = Buffer.from(await waveFile(sound).arrayBuffer());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 24000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), sound.length * 2);
  assert.equal(wav.length, 44 + sound.length * 2);
});
