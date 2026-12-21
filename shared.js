// Shared by content script, popup and background.
const COLORS = { r: '#FF3B30', y: '#FF9500', g: '#34C759' };
const PREFIX = 'nr:';

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const daysUntil = s => Math.round((Date.parse(s) - Date.parse(today())) / 864e5);

// red: tomorrow, yellow: 3 days, green: 7 days, doubling on each green in a row.
function schedule(prev, c) {
  const iv = c === 'r' ? 1 : c === 'y' ? 3 : prev && prev.c === 'g' ? prev.iv * 2 : 7;
  return { c, iv, d: today(), due: addDays(today(), iv) };
}

async function allProblems() {
  const all = await chrome.storage.local.get(null);
  return Object.entries(all)
    .filter(([k]) => k.startsWith(PREFIX))
    .map(([k, v]) => ({ slug: k.slice(PREFIX.length), ...v }));
}

const dueToday = list => list.filter(p => p.due <= today());
