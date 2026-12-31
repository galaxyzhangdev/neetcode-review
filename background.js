importScripts('shared.js');

async function updateBadge() {
  const n = dueToday(await allProblems()).length;
  chrome.action.setBadgeText({ text: n ? String(n) : '' });
  chrome.action.setBadgeBackgroundColor({ color: COLORS.r });
  chrome.action.setBadgeTextColor?.({ color: '#FFFFFF' });
}

// Move ratings kept only on this computer (older versions, or a full sync
// quota) into Chrome sync. The newer copy of each problem wins.
async function moveLocalToSync() {
  const [local, sync] = await Promise.all([chrome.storage.local.get(null), chrome.storage.sync.get(null)]);
  const move = {}, stale = [];
  for (const [k, v] of Object.entries(local)) {
    if (!k.startsWith(PREFIX)) continue;
    if (!sync[k] || stamp(v) >= stamp(sync[k])) move[k] = v;
    else stale.push(k);
  }
  if (stale.length) await chrome.storage.local.remove(stale);
  if (Object.keys(move).length) await saveProblems(move);
}

async function tick() {
  await moveLocalToSync().catch(() => {});
  await updateBadge();
}

// Chrome may drop alarms on restart or update, so make sure ours exists
// every time the service worker starts.
chrome.alarms.get('tick').then(a => a || chrome.alarms.create('tick', { periodInMinutes: 30 }));

chrome.runtime.onInstalled.addListener(tick);
chrome.runtime.onStartup.addListener(tick);
chrome.alarms.onAlarm.addListener(tick);
chrome.storage.onChanged.addListener(updateBadge);
updateBadge();
