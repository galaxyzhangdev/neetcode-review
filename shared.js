// Shared by content script, popup and background.
const COLORS = { r: '#FF3B30', y: '#FF9500', g: '#34C759' };
const PREFIX = 'nr:';

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const daysUntil = s => Math.round((Date.parse(s) - Date.parse(today())) / 864e5);

// red: tomorrow, yellow: 3 days, green: 7 days, doubling on each green in a row.
function schedule(prev, c) {
  const iv = c === 'r' ? 1 : c === 'y' ? 3 : prev && prev.c === 'g' ? Math.max(7, (prev.iv || 0) * 2) : 7;
  return { c, iv, d: today(), due: addDays(today(), iv) };
}

// Ratings live in chrome.storage.sync so they follow you to every computer
// signed in to the same Chrome profile. If sync is full or refuses a write,
// that problem is kept in chrome.storage.local on this computer instead.
const stamp = v => v.at || Date.parse(v.d) || 0;

function mergeInto(out, items) {
  for (const [k, v] of Object.entries(items || {})) {
    // Skip anything that isn't a rating, e.g. a hand-edited import.
    if (!k.startsWith(PREFIX) || !v || !COLORS[v.c] || !/^\d{4}-\d\d-\d\d$/.test(v.due)) continue;
    const slug = k.slice(PREFIX.length);
    if (!out[slug] || stamp(v) >= stamp(out[slug])) out[slug] = { ...v, slug };
  }
  return out;
}

async function allProblems() {
  const [local, sync] = await Promise.all([chrome.storage.local.get(null), chrome.storage.sync.get(null)]);
  return Object.values(mergeInto(mergeInto({}, local), sync));
}

async function saveProblems(items) {
  try {
    await chrome.storage.sync.set(items);
    await chrome.storage.local.remove(Object.keys(items));
  } catch (e) {
    for (const [k, v] of Object.entries(items)) {
      try {
        await chrome.storage.sync.set({ [k]: v });
        await chrome.storage.local.remove(k);
      } catch (e) {
        await chrome.storage.local.set({ [k]: v });
      }
    }
  }
}

// Merge a dump of "nr:slug" items (old local data, or an export) into storage.
// The most recent rating of each problem wins.
async function importItems(items) {
  const current = mergeInto({}, Object.fromEntries((await allProblems()).map(p => [PREFIX + p.slug, p])));
  const changed = {};
  for (const [slug, v] of Object.entries(mergeInto({}, items))) {
    if (!current[slug] || stamp(v) > stamp(current[slug])) {
      const { slug: _, ...rest } = v;
      changed[PREFIX + slug] = rest;
    }
  }
  if (Object.keys(changed).length) await saveProblems(changed);
  return Object.keys(changed).length;
}

const urlOf = p => p.url || (p.site === 'l'
  ? `https://leetcode.com/problems/${p.slug}/`
  : `https://neetcode.io/problems/${p.slug}/question`);

const dueToday = list => list.filter(p => p.due <= today());
