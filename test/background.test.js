const test = require('node:test');
const assert = require('node:assert');
const vm = require('vm');
const { fakeChrome, src } = require('./helpers');

function loadBackground(chrome, existingAlarm) {
  const noop = { addListener() {} };
  Object.assign(chrome, {
    runtime: { onInstalled: noop, onStartup: noop },
    alarms: { onAlarm: noop, created: [], alarm: existingAlarm,
      async get() { return this.alarm; }, create(n, o) { this.created.push([n, o]); } },
    action: { badge: null, setBadgeText(o) { this.badge = o.text; }, setBadgeBackgroundColor() {} },
  });
  chrome.storage.onChanged = noop;
  const ctx = vm.createContext({ chrome, console, Date, Math, JSON, Object, Promise, String, Number, Array });
  ctx.importScripts = f => vm.runInContext(src(f), ctx);
  vm.runInContext(src('background.js') + '\n;globalThis.tick = tick;', ctx);
  return ctx;
}

test('background: recreates the refresh alarm when Chrome dropped it', async () => {
  const chrome = fakeChrome();
  loadBackground(chrome);
  await new Promise(r => setTimeout(r, 10));
  assert.strictEqual(chrome.alarms.created.length, 1);
  assert.strictEqual(chrome.alarms.created[0][1].periodInMinutes, 30);
});

test('background: does not stack alarms when one exists', async () => {
  const chrome = fakeChrome();
  loadBackground(chrome, { name: 'tick' });
  await new Promise(r => setTimeout(r, 10));
  assert.strictEqual(chrome.alarms.created.length, 0);
});

test('background: badge counts due and overdue problems, moves local ratings into sync', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:a'] = { c: 'r', d: '2026-01-01', due: '2026-01-02', at: 1 };
  chrome.storage.local.m['nr:b'] = { c: 'y', d: '2026-01-01', due: '2099-01-04', at: 1 };
  chrome.storage.local.m['nr:c'] = { c: 'g', d: '2026-01-01', due: '2026-01-08', at: 1 };
  const ctx = loadBackground(chrome);
  await ctx.tick();
  assert.strictEqual(chrome.action.badge, '2');
  assert.deepStrictEqual(Object.keys(chrome.storage.local.m), []);
  assert.deepStrictEqual(Object.keys(chrome.storage.sync.m).sort(), ['nr:a', 'nr:b', 'nr:c']);
});
