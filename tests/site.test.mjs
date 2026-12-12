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
