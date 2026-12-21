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
  const url = location.host === 'leetcode.com'
    ? `https://leetcode.com/problems/${slug}/`
    : `https://neetcode.io/problems/${slug}/question`;
  chrome.storage.local.set({ [PREFIX + slug]: { ...schedule(prev, c), prev: prev || null, title, url } });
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
        rate(slug, c, h1.innerText.trim() || document.title.split(' - ')[0]);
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

function renderList() {
  for (const a of document.querySelectorAll('tr a[href*="/problems/"]')) {
    const cell = a.closest('tr').cells[0];
    const p = data[slugOf(new URL(a.href).pathname)];
    let dot = cell.querySelector('.nr-mark');
    if (!p) { dot?.remove(); continue; }
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'nr-mark';
      if (getComputedStyle(cell).position === 'static') cell.style.position = 'relative';
      cell.append(dot);
    }
    if (dot.style.background !== COLORS[p.c]) dot.style.background = COLORS[p.c];
    // Center the dot in the gap between the solved check and the problem title.
    const check = [...cell.children].find(el => el !== dot);
    if (check) {
      const mid = (check.getBoundingClientRect().right + a.getBoundingClientRect().left) / 2;
      const left = `${Math.round(mid - cell.getBoundingClientRect().left - dot.offsetWidth / 2)}px`;
      if (check.offsetWidth && dot.style.left !== left) dot.style.left = left;
    }
  }
}

let queued = false;
function render() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    try { renderProblem(); renderList(); } catch (e) { /* page changed under us; try next time */ }
  });
}

allProblems().then(list => {
  data = Object.fromEntries(list.map(p => [p.slug, p]));
  render();
  new MutationObserver(render).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', render);
});

chrome.storage.onChanged.addListener(changes => {
  for (const [k, { newValue }] of Object.entries(changes)) {
    if (!k.startsWith(PREFIX)) continue;
    const slug = k.slice(PREFIX.length);
    newValue ? (data[slug] = { slug, ...newValue }) : delete data[slug];
  }
  render();
});
