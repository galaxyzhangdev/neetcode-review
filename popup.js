const $ = id => document.getElementById(id);
const say = text => { $('msg').textContent = text; };

function show(list) {
  const due = dueToday(list).sort((a, b) => a.due.localeCompare(b.due) || (a.title || '').localeCompare(b.title || ''));
  $('list').replaceChildren();
  $('empty').hidden = due.length > 0;
  for (const p of due) {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    const title = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = COLORS[p.c];
    title.className = 'title';
    title.textContent = p.title || p.slug;
    li.append(dot, title);
    li.onclick = () => { chrome.tabs.create({ url: urlOf(p) }); window.close(); };
    $('list').append(li);
  }
}

allProblems().then(show);

$('export').onclick = async () => {
  const items = Object.fromEntries((await allProblems()).map(({ slug, ...v }) => [PREFIX + slug, v]));
  try {
    await navigator.clipboard.writeText(JSON.stringify(items));
    say(`Copied ${Object.keys(items).length} problems`);
  } catch (e) {
    say("Couldn't copy. Click Export again");
  }
};

$('import').onclick = () => { $('paste').hidden = !$('paste').hidden; $('data').focus(); };

$('merge').onclick = async () => {
  try {
    const n = await importItems(JSON.parse($('data').value));
    say(n ? `Merged ${n} problems` : 'Nothing new');
    $('data').value = '';
    $('paste').hidden = true;
    show(await allProblems());
  } catch (e) {
    say("That doesn't look like exported data");
  }
};
