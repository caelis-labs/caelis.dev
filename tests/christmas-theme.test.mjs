import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const scriptSource = await readFile(new URL('../public/holiday.js', import.meta.url), 'utf8');

function createHarness(initialLocal) {
  let current = new Date(...initialLocal);
  let nextTimerId = 1;
  const timers = new Map();
  let intervalCalls = 0;
  const docListeners = new Map();
  const winListeners = new Map();
  const events = [];

  class FakeDate extends Date {
    constructor(...args) {
      if (args.length === 0) super(current.getTime());
      else super(...args);
    }
    static now() {
      return current.getTime();
    }
  }

  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  const addListener = (map) => (type, fn) => {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
  };

  const document = {
    hidden: false,
    documentElement: { dataset: {} },
    addEventListener: addListener(docListeners),
  };

  const window = {
    addEventListener: addListener(winListeners),
    dispatchEvent(event) {
      events.push(event);
      return true;
    },
  };

  const setTimeoutFake = (fn, delay) => {
    const id = nextTimerId++;
    timers.set(id, { fn, delay, targetMs: current.getTime() + delay });
    return id;
  };
  const clearTimeoutFake = (id) => {
    timers.delete(id);
  };
  const setIntervalFake = () => {
    intervalCalls++;
    return 999999;
  };

  const context = vm.createContext({
    Date: FakeDate,
    CustomEvent: FakeCustomEvent,
    document,
    window,
    setTimeout: setTimeoutFake,
    clearTimeout: clearTimeoutFake,
    setInterval: setIntervalFake,
    Number,
    Math,
  });

  const runScript = () => vm.runInContext(scriptSource, context);
  runScript();

  const setLocal = (...parts) => {
    current = new Date(...parts);
  };

  const fireNextTimer = () => {
    assert.equal(timers.size, 1, 'Expected exactly one active boundary timer');
    const [id, entry] = [...timers.entries()][0];
    timers.delete(id);
    current = new Date(entry.targetMs);
    entry.fn();
  };

  const emitDoc = (type) => {
    for (const fn of docListeners.get(type) ?? []) fn();
  };
  const emitWin = (type) => {
    for (const fn of winListeners.get(type) ?? []) fn();
  };

  return {
    document,
    window,
    timers,
    events,
    get intervalCalls() {
      return intervalCalls;
    },
    runScript,
    setLocal,
    fireNextTimer,
    emitDoc,
    emitWin,
  };
}

test('activates only on local Dec 25 across exact boundaries and multiple years (including leap years)', () => {
  const cases = [
    [[2025, 11, 24, 23, 59, 59, 999], undefined],
    [[2025, 11, 25, 0, 0, 0, 0], 'christmas'],
    [[2025, 11, 25, 23, 59, 59, 999], 'christmas'],
    [[2025, 11, 26, 0, 0, 0, 0], undefined],
    [[2026, 11, 24, 23, 59, 59, 999], undefined],
    [[2026, 11, 25, 0, 0, 0, 0], 'christmas'],
    [[2026, 11, 25, 12, 30, 0, 0], 'christmas'],
    [[2026, 11, 25, 23, 59, 59, 999], 'christmas'],
    [[2026, 11, 26, 0, 0, 0, 0], undefined],
    [[2028, 1, 29, 12, 0, 0, 0], undefined],
    [[2028, 11, 25, 0, 0, 0, 0], 'christmas'],
    [[2028, 11, 26, 0, 0, 0, 0], undefined],
    [[2030, 0, 1, 0, 0, 0, 0], undefined],
    [[2030, 11, 25, 18, 0, 0, 0], 'christmas'],
    [[2099, 11, 25, 0, 0, 0, 0], 'christmas'],
    [[2099, 11, 26, 0, 0, 0, 0], undefined],
  ];

  for (const [parts, expected] of cases) {
    const h = createHarness(parts);
    assert.equal(h.document.documentElement.dataset.holiday, expected, `date ${parts.join('-')}`);
    assert.equal(h.intervalCalls, 0);
    assert.equal(h.timers.size, 1);
  }
});

test('switches automatically across Dec 24 -> Dec 25 -> Dec 26 midnights without polling or duplicate timers', () => {
  const h = createHarness([2026, 11, 24, 23, 59, 55, 0]);
  assert.equal(h.document.documentElement.dataset.holiday, undefined);
  assert.equal(h.events.length, 0);
  assert.equal([...h.timers.values()][0].delay, 5000);

  // Midnight Dec 25 arrives on an open tab.
  h.fireNextTimer();
  assert.equal(h.document.documentElement.dataset.holiday, 'christmas');
  assert.equal(h.events.length, 1);
  assert.equal(h.events[0].type, 'caelis:holidaychange');
  assert.equal(h.events[0].detail.holiday, 'christmas');
  assert.equal(h.timers.size, 1);
  assert.equal([...h.timers.values()][0].delay, 24 * 60 * 60 * 1000);

  // Midnight Dec 26 arrives on the same long-lived tab.
  h.fireNextTimer();
  assert.equal(h.document.documentElement.dataset.holiday, undefined);
  assert.equal(h.events.length, 2);
  assert.equal(h.events[1].detail.holiday, null);
  assert.equal(h.timers.size, 1);
  assert.equal(h.intervalCalls, 0);
});

test('recovers cleanly after sleep, tab visibility change, BFCache pageshow, and duplicate script loads', () => {
  const h = createHarness([2026, 11, 24, 22, 0, 0, 0]);
  assert.equal(h.document.documentElement.dataset.holiday, undefined);

  // Simulate sleeping past midnight without timers firing, then waking via visibilitychange + focus.
  h.document.hidden = true;
  h.setLocal(2026, 11, 25, 9, 15, 0, 0);
  h.emitDoc('visibilitychange');
  assert.equal(h.document.documentElement.dataset.holiday, undefined, 'Hidden tab should wait until visible');

  h.document.hidden = false;
  h.emitDoc('visibilitychange');
  h.emitWin('focus');
  h.emitWin('online');
  h.runScript(); // Re-running bootstrap must be idempotent.

  assert.equal(h.document.documentElement.dataset.holiday, 'christmas');
  assert.equal(h.timers.size, 1, 'Must never accumulate duplicate timers');
  assert.equal(h.events.length, 1, 'Holiday change event should fire once per transition');

  // Simulate BFCache hide & restore on Dec 26.
  h.emitWin('pagehide');
  assert.equal(h.timers.size, 0, 'pagehide releases active timer');

  h.setLocal(2026, 11, 26, 8, 0, 0, 0);
  h.emitWin('pageshow');
  assert.equal(h.document.documentElement.dataset.holiday, undefined);
  assert.equal(h.timers.size, 1);
  assert.equal(h.events.length, 2);
});

test('caps long-horizon timer delay to avoid 32-bit setTimeout overflow and steps to next Dec 25', () => {
  const h = createHarness([2026, 5, 1, 10, 0, 0, 0]);
  assert.equal(h.document.documentElement.dataset.holiday, undefined);
  const firstDelay = [...h.timers.values()][0].delay;
  assert.ok(firstDelay <= 2147483000 && firstDelay > 20 * 24 * 60 * 60 * 1000);

  // Step forward cleanly through chained long-horizon timeouts until Dec 25 arrives.
  let steps = 0;
  while (h.document.documentElement.dataset.holiday !== 'christmas' && steps < 20) {
    h.fireNextTimer();
    steps++;
  }
  assert.equal(h.document.documentElement.dataset.holiday, 'christmas');
  assert.ok(steps < 15, `Expected coarse multi-week hops rather than polling, got ${steps}`);
});

test('built marketing and docs pages load synchronous holiday bootstrap cleanly', async () => {
  for (const page of ['', 'zh-cn/', 'docs/', 'zh-cn/docs/']) {
    const html = await readFile(new URL(`../dist/${page}index.html`, import.meta.url), 'utf8');
    const { document } = parseHTML(html);
    assert.ok(document.querySelector('head script[src="/holiday.js"]'), `${page}: missing head /holiday.js`);
  }
  for (const home of ['', 'zh-cn/']) {
    const html = await readFile(new URL(`../dist/${home}index.html`, import.meta.url), 'utf8');
    const { document } = parseHTML(html);
    assert.ok(document.querySelector('.hero-xmas-sky.xmas-only'), `${home}: missing Christmas hero sky`);
    assert.ok(document.querySelector('.orbit-xmas.xmas-only'), `${home}: missing Christmas orbit accents`);
  }
});
