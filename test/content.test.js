const test = require('node:test');
const assert = require('node:assert');
const { loadPage, fakeChrome, settle } = require('./helpers');

const row = (nc, lc) => `<tr><td><div><button><svg></svg></button></div></td><td></td>
  <td><a href="/problems/${nc}/question?list=neetcode150">T</a> <a href="https://leetcode.com/problems/${lc}/">LC</a></td></tr>`;
const table = rows => `<table><tr><th>Status</th><th>Save</th><th>Problem</th></tr>${rows.join('')}</table>`;
const rated = (c, due = '2099-01-01') => ({ c, d: '2026-12-31', due, at: 1 });

test('list: a row with a NeetCode and a LeetCode link keeps its dot (regression)', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:duplicate-integer'] = rated('y');
  const { doc } = await loadPage(table([row('duplicate-integer', 'contains-duplicate')]), { chrome });
  const dots = doc.querySelectorAll('.nr-mark');
  assert.strictEqual(dots.length, 1);
  assert.strictEqual(dots[0].dataset.c, 'y');
  assert.strictEqual(dots[0].style.background, 'rgb(255, 149, 0)');
  assert.ok(dots[0].parentElement.matches('td:first-child'));
});

test('list: a problem rated on LeetCode shows on the NeetCode list', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:contains-duplicate'] = rated('g');
  const { doc } = await loadPage(table([row('duplicate-integer', 'contains-duplicate')]), { chrome });
  assert.strictEqual(doc.querySelectorAll('.nr-mark').length, 1);
});

test('list: unrated rows get no dot, repeated renders keep one dot, clearing removes it', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:a'] = rated('r');
  const { w, doc } = await loadPage(table([row('a', 'a-lc'), row('b', 'b-lc')]), { chrome });
  w.render(); await settle(w); w.render(); await settle(w);
  const rows = doc.querySelectorAll('tr');
  assert.strictEqual(rows[1].querySelectorAll('.nr-mark').length, 1);
  assert.strictEqual(rows[2].querySelectorAll('.nr-mark').length, 0);
  w.eval('data = {}'); w.render(); await settle(w);
  assert.strictEqual(doc.querySelectorAll('.nr-mark').length, 0);
});

test('list: one broken row does not stop the other rows', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:b'] = rated('g');
  const html = table([`<tr><td></td><td><a href="http://[bad">x</a><a href="/problems/a/question">a</a></td></tr>`, row('b', 'b-lc')]);
  const { doc } = await loadPage(html, { chrome });
  assert.strictEqual(doc.querySelectorAll('.nr-mark').length, 1);
});

test('list: rows added later (lazy render) get dots too', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:late'] = rated('r');
  const { w, doc } = await loadPage(table([]), { chrome });
  doc.querySelector('table').insertAdjacentHTML('beforeend', row('late', 'late-lc'));
  await settle(w); await settle(w);
  assert.strictEqual(doc.querySelectorAll('.nr-mark').length, 1);
});

test('list: dot sits between the status icon and the edge of its own cell', async () => {
  const { w } = await loadPage(table([]));
  // Measured on neetcode.io (Dec 31, 2026): status cell 587-675, check icon ends at 638.
  const left = w.eval('dotLeft')({ right: 638 }, { left: 587, right: 675 }, 11);
  assert.strictEqual(left, 64);
  assert.ok(587 + left + 11 <= 675, 'dot stays inside the status cell');
  assert.ok(587 + left >= 638, 'dot does not cover the icon');
});

test('problem page: one pill, click rates it, re-render keeps one pill and shows the date', async () => {
  const chrome = fakeChrome();
  chrome._listeners.length = 0;
  const html = '<div><h1>Contains Duplicate</h1></div><div>Easy</div>';
  const { w, doc } = await loadPage(html, { url: 'https://neetcode.io/problems/duplicate-integer/question', chrome });
  assert.strictEqual(doc.querySelectorAll('.nr-pill').length, 1);
  doc.querySelector('.nr-dot[data-c="y"]').click();
  await new Promise(r => setTimeout(r, 20));
  const saved = chrome.storage.sync.m['nr:duplicate-integer'];
  assert.strictEqual(saved.c, 'y');
  assert.strictEqual(saved.iv, 3);
  assert.strictEqual(saved.title, 'Contains Duplicate');
  await w.load(); await settle(w); w.render(); await settle(w);
  assert.strictEqual(doc.querySelectorAll('.nr-pill').length, 1);
  assert.strictEqual(doc.querySelector('.nr-dot.nr-on').dataset.c, 'y');
  assert.strictEqual(doc.querySelector('.nr-note').textContent, 'Review in 3 days');
});

test('problem page: navigating to another problem without reload swaps the pill', async () => {
  const chrome = fakeChrome();
  chrome.storage.sync.m['nr:a'] = rated('r');
  const { w, doc } = await loadPage('<h1>A</h1>', { url: 'https://neetcode.io/problems/a/question', chrome });
  assert.strictEqual(doc.querySelector('.nr-pill').dataset.slug, 'a');
  w.history.pushState({}, '', '/problems/b/question');
  doc.querySelector('h1').textContent = 'B';
  await settle(w); await settle(w);
  const pills = doc.querySelectorAll('.nr-pill');
  assert.strictEqual(pills.length, 1);
  assert.strictEqual(pills[0].dataset.slug, 'b');
  assert.strictEqual(doc.querySelectorAll('.nr-dot.nr-on').length, 0);
  assert.strictEqual(doc.querySelectorAll('.nr-note').length, 0);
});
