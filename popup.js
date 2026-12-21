allProblems().then(list => {
  const due = dueToday(list).sort((a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title));
  document.getElementById('empty').hidden = due.length > 0;
  for (const p of due) {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    const title = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = COLORS[p.c];
    title.className = 'title';
    title.textContent = p.title || p.slug;
    li.append(dot, title);
    li.onclick = () => { chrome.tabs.create({ url: p.url }); window.close(); };
    document.getElementById('list').append(li);
  }
});
