const test = require('node:test');
const assert = require('node:assert');
const { loadShared, fakeChrome } = require('./helpers');

test('schedule: red 1 day, yellow 3, green 7 then doubles, red resets', () => {
  const s = loadShared();
  let p = s.schedule(null, 'g'); assert.strictEqual(p.iv, 7);
  p = s.schedule(p, 'g'); assert.strictEqual(p.iv, 14);
  p = s.schedule(p, 'g'); assert.strictEqual(p.iv, 28);
  p = s.schedule(p, 'r'); assert.strictEqual(p.iv, 1);
  assert.strictEqual(s.schedule(p, 'y').iv, 3);
  assert.strictEqual(s.schedule(p, 'g').iv, 7);
});

test('schedule: green after a green without an interval never gives NaN', () => {
  const s = loadShared();
  const p = s.schedule({ c: 'g' }, 'g');
  assert.strictEqual(p.iv, 7);
  assert.match(p.due, /^\d{4}-\d\d-\d\d$/);
});

test('dates: adding days across DST and month/year ends (America/Toronto)', () => {
  const s = loadShared();
  assert.strictEqual(s.addDays('2027-03-13', 1), '2027-03-14'); // DST starts
  assert.strictEqual(s.addDays('2026-11-01', 1), '2026-11-02'); // DST ends
  assert.strictEqual(s.addDays('2026-12-30', 3), '2027-01-02');
  assert.strictEqual(s.addDays('2028-02-28', 1), '2028-02-29');
  const t = s.today();
  assert.strictEqual(s.daysUntil(t), 0);
  assert.strictEqual(s.daysUntil(s.addDays(t, 1)), 1);
  assert.strictEqual(s.daysUntil(s.addDays(t, 28)), 28);
  assert.strictEqual(s.daysUntil(s.addDays(t, -2)), -2);
});

test('merge: newest rating wins, sync wins ties, junk is ignored', async () => {
  const chrome = fakeChrome();
  const s = loadShared(chrome);
  chrome.storage.local.m['nr:a'] = { c: 'r', d: '2026-12-21', due: '2026-12-22', at: 1 };
  chrome.storage.sync.m['nr:a'] = { c: 'g', d: '2026-12-21', due: '2026-12-28', at: 2 };
  chrome.storage.local.m['nr:b'] = { c: 'y', d: '2026-12-21', due: '2026-12-24', at: 5 };
  chrome.storage.sync.m['nr:b'] = { c: 'g', d: '2026-12-20', due: '2026-12-27', at: 4 };
  chrome.storage.sync.m['nr:bad1'] = { c: 'x', due: '2026-12-24' };
  chrome.storage.sync.m['nr:bad2'] = { c: 'r' };
  chrome.storage.sync.m['other'] = { c: 'r', due: '2026-12-24' };
  const got = Object.fromEntries((await s.allProblems()).map(p => [p.slug, p.c]));
  assert.deepStrictEqual(got, { a: 'g', b: 'y' });
});

test('save: falls back to local per problem when sync is full', async () => {
  const chrome = fakeChrome({ syncLimit: 2 });
  const s = loadShared(chrome);
  chrome.storage.sync.m['nr:x'] = { c: 'r', d: '2026-12-21', due: '2026-12-22' };
  await s.saveProblems({
    'nr:a': { c: 'g', d: '2026-12-22', due: '2026-12-29' },
    'nr:b': { c: 'y', d: '2026-12-22', due: '2026-12-25' },
  });
  assert.deepStrictEqual(Object.keys(chrome.storage.sync.m).sort(), ['nr:a', 'nr:x']);
  assert.deepStrictEqual(Object.keys(chrome.storage.local.m), ['nr:b']);
  assert.strictEqual((await s.allProblems()).length, 3);
});

test('import: only newer ratings are written, bad input changes nothing', async () => {
  const chrome = fakeChrome();
  const s = loadShared(chrome);
  chrome.storage.sync.m['nr:a'] = { c: 'r', d: '2026-12-21', due: '2026-12-22', at: 10 };
  const n = await s.importItems({
    'nr:a': { c: 'g', d: '2026-12-20', due: '2026-12-27', at: 5 },
    'nr:b': { c: 'y', d: '2026-12-21', due: '2026-12-24', at: 6 },
    'nr:c': { c: 'purple', due: '2026-12-24' },
  });
  assert.strictEqual(n, 1);
  assert.strictEqual(chrome.storage.sync.m['nr:a'].c, 'r');
  assert.strictEqual(chrome.storage.sync.m['nr:b'].c, 'y');
  assert.strictEqual(await s.importItems(42), 0);
  assert.strictEqual(await s.importItems([]), 0);
});
