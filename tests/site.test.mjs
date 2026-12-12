import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { verifySite } from '../scripts/verify.mjs';

test('pinned public documentation matches its reviewed checksums', () => {
  execFileSync(process.execPath, ['scripts/sync-docs.mjs', '--check'], { stdio: 'pipe' });
});

test('built site preserves links, language pairs, installation URLs, project order, and social metadata', async () => {
  await verifySite();
});

test('demo controls match the recorded terminal session on both home and product pages', async () => {
  const recording = JSON.parse(await readFile('tools/recordings/session.json', 'utf8'));
  assert.ok(recording.poster > 0 && recording.poster < recording.duration);
  assert.ok(recording.frames.some(([, rows]) => Object.values(rows).some(line => line.includes(recording.version))));
  for (const path of ['', 'zh-cn/', 'projects/caelis/', 'zh-cn/projects/caelis/']) {
    const html = await readFile('dist/' + path + 'index.html', 'utf8');
    const demo = parseHTML(html).document.querySelector('#demo-video');
    const source = demo.querySelector('video source').getAttribute('data-src');
    assert.equal(source, demo.querySelector('a').getAttribute('href'));
    assert.ok(demo.textContent.includes(recording.version));
    assert.equal(Number(demo.querySelector('input[type="range"]').getAttribute('max')), recording.duration / 1000);
  }
});
