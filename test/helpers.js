// Loads the extension's scripts into a fake browser with a fake chrome API.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { JSDOM } = require('jsdom');

const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function fakeArea(limit) {
  const m = {};
  return {
    m,
    async get() { return JSON.parse(JSON.stringify(m)); },
    async set(o) {
      if (limit && Object.keys({ ...m, ...o }).length > limit) throw new Error('QUOTA_BYTES quota exceeded');
      Object.assign(m, JSON.parse(JSON.stringify(o)));
    },
    async remove(ks) { for (const k of [].concat(ks)) delete m[k]; },
  };
}

function fakeChrome({ syncLimit } = {}) {
  const listeners = [];
  return {
    storage: {
      sync: fakeArea(syncLimit),
      local: fakeArea(),
      onChanged: { addListener: f => listeners.push(f) },
    },
    _listeners: listeners,
  };
}

// shared.js alone, in a plain context.
function loadShared(chrome = fakeChrome()) {
  const ctx = vm.createContext({ chrome, console, Date, Math, JSON, Object, Promise, String, Number, Array });
  vm.runInContext(src('shared.js') + '\n;Object.assign(globalThis, { schedule, addDays, daysUntil, today, mergeInto, allProblems, saveProblems, importItems, dueToday, PREFIX });', ctx);
  return ctx;
}

// shared.js + content.js on a page built from html.
async function loadPage(html, { url = 'https://neetcode.io/practice', chrome = fakeChrome() } = {}) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  // jsdom has no layout; treat every attached element as visible.
  Object.defineProperty(w.HTMLElement.prototype, 'offsetParent', { get() { return this.parentNode; } });
  w.chrome = chrome;
  // Run as real scripts, like Chrome does, so top-level let/const are shared.
  const ctx = dom.getInternalVMContext();
  new vm.Script(src('shared.js')).runInContext(ctx);
  new vm.Script(src('content.js')).runInContext(ctx);
  await settle(w);
  return { w, doc: w.document, chrome };
}

const settle = w => new Promise(r => setTimeout(() => w.requestAnimationFrame(() => r()), 20));

module.exports = { fakeChrome, loadShared, loadPage, settle, src };
