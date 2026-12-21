importScripts('shared.js');

async function updateBadge() {
  const n = dueToday(await allProblems()).length;
  chrome.action.setBadgeText({ text: n ? String(n) : '' });
  chrome.action.setBadgeBackgroundColor({ color: COLORS.r });
  chrome.action.setBadgeTextColor?.({ color: '#FFFFFF' });
}

chrome.runtime.onInstalled.addListener(() => chrome.alarms.create('tick', { periodInMinutes: 30 }));
chrome.runtime.onStartup.addListener(updateBadge);
chrome.alarms.onAlarm.addListener(updateBadge);
chrome.storage.onChanged.addListener(updateBadge);
updateBadge();
