// Problem page: a red/yellow/green pill next to the title.
// List page: a small dot next to each problem's status check.
let data = {};
const slugOf = path => (path.match(/^\/problems\/([^/?#]+)/) || [])[1];

function label(p) {
  const n = daysUntil(p.due);
  return n <= 0 ? 'Review today' : n === 1 ? 'Review tomorrow' : `Review in ${n} days`;
}

function rate(slug, c, title) {
  const cur = data[slug];
  if (cur && cur.c === c && cur.d === today()) return;
  // Changing your mind on the same day doesn't count as another review.
  const prev = cur && cur.d === today() ? cur.prev : cur && { c: cur.c, iv: cur.iv };
  const v = { ...schedule(prev, c), prev: prev || null, title, at: Date.now() };
  if (location.host === 'leetcode.com') v.site = 'l';
  saveProblems({ [PREFIX + slug]: v });
}

function renderProblem() {
  const slug = slugOf(location.pathname);
  const h1 = slug && [...document.querySelectorAll('h1')].find(h => h.offsetParent);
  document.querySelectorAll('.nr-pill, .nr-note').forEach(el => {
    if (!h1 || el.dataset.slug !== slug) el.remove();
  });
  if (!h1) return;

  let pill = h1.querySelector('.nr-pill');
  if (!pill) {
    pill = document.createElement('span');
    pill.className = 'nr-pill';
    pill.dataset.slug = slug;
    for (const c of 'ryg') {
      const b = document.createElement('button');
      b.className = 'nr-dot';
      b.dataset.c = c;
      b.style.background = COLORS[c];
      b.title = { r: 'Hard: review tomorrow', y: 'So-so: review in 3 days', g: 'Easy: review in a week' }[c];
      b.onclick = e => {
        e.preventDefault();
        e.stopPropagation();
        rate(slug, c, h1.textContent.trim() || document.title.split(' - ')[0]);
      };
      pill.append(b);
    }
    // Sit just left of the site's own solved check, if it's inside the title.
    const check = h1.querySelector(':scope > svg, :scope > img');
    check ? check.before(pill) : h1.append(pill);
  }

  const p = data[slug];
  pill.classList.toggle('nr-set', !!p);
  pill.querySelectorAll('.nr-dot').forEach(b => b.classList.toggle('nr-on', !!p && b.dataset.c === p.c));

  const row = getComputedStyle(h1.parentElement).display.includes('flex') &&
    getComputedStyle(h1.parentElement).flexDirection === 'row' ? h1.parentElement : h1;
  let note = document.querySelector('.nr-note');
  if (!p) return note?.remove();
  if (!note) {
    note = document.createElement('div');
    note.className = 'nr-note';
    note.dataset.slug = slug;
    row.after(note);
  }
  if (note.textContent !== label(p)) note.textContent = label(p);
}

// A list row can link to the same problem on NeetCode and on LeetCode, under
// different names. Decide per row, so one unrated link can't undo another.
function ratingFor(row) {
  for (const a of row.querySelectorAll('a[href*="/problems/"]')) {
    const p = data[slugOf(new URL(a.href).pathname)];
    if (p) return p;
  }
}

// Center the dot between the status icon and the right edge of its cell,
// so it never lands on a neighbouring column (NeetCode added a Save column).
const dotLeft = (icon, cell, width) => Math.round((icon.right + cell.right) / 2 - cell.left - width / 2);

function markRow(cell, p) {
  let dot = cell.querySelector('.nr-mark');
  if (!p) return dot?.remove();
  if (!dot) {
    dot = document.createElement('span');
    dot.className = 'nr-mark';
    if (getComputedStyle(cell).position === 'static') cell.style.position = 'relative';
    cell.append(dot);
  }
  // Chrome reads colors back as rgb(), so track the rating on the element itself.
  if (dot.dataset.c !== p.c) { dot.dataset.c = p.c; dot.style.background = COLORS[p.c]; }
  const icon = cell.querySelector('svg, img');
  if (icon && icon.getBoundingClientRect().width) {
    const left = `${dotLeft(icon.getBoundingClientRect(), cell.getBoundingClientRect(), dot.offsetWidth)}px`;
    if (dot.style.left !== left) dot.style.left = left;
  }
}

function renderList() {
  for (const row of document.querySelectorAll('tr')) {
    if (!row.cells[0] || !row.querySelector('a[href*="/problems/"]')) continue;
    try { markRow(row.cells[0], ratingFor(row)); } catch (e) { /* skip this row only */ }
  }
}

let queued = false;
function render() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    // Separate, so a failure on one part of the page doesn't hide the other.
    try { renderProblem(); } catch (e) { /* page changed under us; try next time */ }
    try { renderList(); } catch (e) { /* same */ }
  });
}

function load() {
  return allProblems().then(list => {
    data = Object.fromEntries(list.map(p => [p.slug, p]));
    render();
  });
}

load().then(() => {
  new MutationObserver(render).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', render);
});

// Changes from this tab, another tab, or another computer through Chrome sync.
chrome.storage.onChanged.addListener(changes => {
  if (Object.keys(changes).some(k => k.startsWith(PREFIX))) load();
});
