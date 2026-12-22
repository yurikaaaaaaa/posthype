// Journal: published essays, unpublished outlines and private drafts.

// Turns a small part of Markdown into HTML. The text is escaped before any tag is added.
// Supports headings, paragraphs, quotations, lists, **bold**, *italic*, [links](https://…) and footnotes[^1].
function markdown(text) {
  const notes = new Map(), order = [], id = 'n' + Math.random().toString(36).slice(2, 7);
  const lines = text.replace(/\r/g, '').split('\n').filter(line => { const m = line.match(/^\[\^([\w-]+)\]:\s*(.+)$/); if (m) notes.set(m[1], m[2]); return !m; });
  const inline = s => esc(s)
    .replace(/\[\^([\w-]+)\]/g, (all, key) => { if (!notes.has(key)) return all; if (!order.includes(key)) order.push(key); const n = order.indexOf(key) + 1; return `<sup><a href="#${id}-${n}" data-note="${id}-${n}">${n}</a></sup>`; })
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
  const html = lines.join('\n').split(/\n\s*\n/).map(block => {
    block = block.trim(); if (!block) return '';
    const heading = block.match(/^(#{1,3})\s+(.+)$/); if (heading) return `<h${heading[1].length + 2}>${inline(heading[2])}</h${heading[1].length + 2}>`;
    const rows = block.split('\n');
    if (rows.every(r => /^>/.test(r))) return '<blockquote>' + inline(rows.map(r => r.replace(/^>\s?/, '')).join(' ')) + '</blockquote>';
    if (rows.every(r => /^[-*]\s/.test(r))) return '<ul>' + rows.map(r => '<li>' + inline(r.slice(2)) + '</li>').join('') + '</ul>';
    if (rows.every(r => /^\d+\.\s/.test(r))) return '<ol>' + rows.map(r => '<li>' + inline(r.replace(/^\d+\.\s/, '')) + '</li>').join('') + '</ol>';
    return '<p>' + inline(rows.join(' ')) + '</p>';
  }).join('');
  return html + (order.length ? '<h4>Notes</h4><ol class="notes">' + order.map((key, i) => `<li id="${id}-${i + 1}">${inline(notes.get(key))}</li>`).join('') + '</ol>' : '');
}
const countWords = text => (text.replace(/^\[\^.*$/gm, '').match(/\p{L}+(?:['’-]\p{L}+)*/gu) || []).length;
const readingTime = text => Math.max(1, Math.ceil(countWords(text) / 220)) + ' min read';
// Links to notes must not change the page address, which already names the essay.
function wireNotes(box) { for (const a of box.querySelectorAll('[data-note]')) a.onclick = e => { e.preventDefault(); $(a.dataset.note)?.scrollIntoView({block: 'center'}); }; }

function journal() {
  const total = issues.reduce((sum, [, list]) => sum + list.length, 0);
  screen('Journal', essays.length ? essays.length + ' published. ' + total + ' outlines in ' + issues.length + ' planned issues.' : issues.length + ' issues in preparation. ' + total + ' outlines, nothing published yet.',
    '<div id="published"></div><div id="issues" class="tools"></div><div id="contents"></div><dialog id="reader" aria-label="Journal page"><form method="dialog"><button>Close ×</button></form><div id="essay"></div></dialog>');
  function read(e) {
    $('essay').innerHTML = `<small>${esc([e.issue && 'Issue ' + number(e.issue), e.date, readingTime(e.text)].filter(Boolean).join(' / '))}</small><h2>${esc(e.title)}</h2><p class="byline">${esc(e.author)}</p>${e.note ? `<p class="count">${esc(e.note)}</p>` : ''}${markdown(e.text)}${e.references?.trim() ? '<h4>Bibliography</h4>' + markdown(e.references) : ''}<div class="tools"><button id="print">Print</button></div>`;
    wireNotes($('essay')); $('print').onclick = () => window.print();
    history.replaceState(null, '', '#essay-' + slug(e.title)); $('reader').showModal(); $('reader').scrollTop = 0;
  }
  if (essays.length) $('published').append(make('h3', 'Published'));
  for (const e of essays) { const b = make('button', e.title); b.className = 'essay-link'; b.onclick = () => read(e); $('published').append(b); }

  function showIssue(i) {
    const [title, list] = issues[i];
    for (const [j, b] of [...$('issues').children].entries()) b.setAttribute('aria-pressed', i === j);
    $('contents').innerHTML = '<h3>' + title + '</h3>';
    list.forEach(([name, prompt, id, book], j) => {
      const b = make('button', name); b.className = 'essay-link'; b.prepend(make('small', number(j + 1)));
      b.onclick = () => {
        const [author, work] = books[book];
        $('essay').innerHTML = `<small>Issue ${number(i + 1)} / Draft outline, unpublished</small><h2>${name}</h2><p>${prompt}</p><p id="reference">Suggested reading: ${author}, <i>${work}</i>. <a href="?page=books#book-${book}">Reading note</a></p><div class="tools">${termRef(id)}<button id="print">Print outline</button></div>`;
        $('print').onclick = () => window.print();
        draftPanel(i + '-' + j, name, prompt, author + ' / ' + work, i + 1);
        history.replaceState(null, '', '#' + i + '-' + j); $('reader').showModal();
      };
      $('contents').append(b);
    });
  }
  issues.forEach((_, i) => { const b = make('button', 'Issue ' + number(i + 1)); b.onclick = () => showIssue(i); $('issues').append(b); });
  const obituary = make('button', 'Cultural obituary'); obituary.className = 'essay-link'; obituary.prepend(make('small', 'Open'));
  obituary.onclick = () => {
    const prompt = 'Name a style that someone pronounced dead. Start with the date and the speaker. Find a photograph of somebody wearing it afterwards. Give that person the last paragraph.';
    $('essay').innerHTML = '<small>Open commission / Unpublished</small><h2>Cultural obituary</h2><p>' + prompt + '</p>';
    draftPanel('obituary', 'Cultural obituary', prompt, 'Use dated sources for both the declaration and the later sighting.', 0); $('reader').showModal();
  };
  $('contents').after(obituary);
  const hash = location.hash.slice(1), [i, j] = (hash || '0').split('-').map(Number);
  showIssue(issues[i] ? i : 0);
  if (hash.startsWith('essay-')) { const e = essays.find(e => 'essay-' + slug(e.title) === hash); if (e) read(e); }
  else if (Number.isInteger(j)) $('contents').querySelectorAll('button')[j]?.click();
}

function draftPanel(id, title, prompt, reference, issue) {
  const key = 'draft-' + id, panel = make('details');
  panel.innerHTML = `<summary>Write a private draft</summary><p>Saved in this browser only. Download a copy before clearing site data. Nothing is published from here.</p><label>Author<input id="byline"></label>
    <label>Essay, in Markdown<textarea id="writing"></textarea></label><p><small># heading, **bold**, *italic*, &gt; quotation, - list, [link](https://…), footnote[^1] with [^1]: the note on its own line</small></p><label>References<textarea id="refs"></textarea></label><p id="progress" class="count" role="status"></p>
    <div class="tools"><button id="previewEssay">Preview</button><button id="saveEssay">Download Markdown</button><label class="button-like">Import Markdown<input type="file" id="loadEssay" accept=".md,.txt,text/markdown,text/plain"></label><button id="publishEssay">Download for publishing</button><button id="deleteEssay">Delete draft</button></div><div id="preview"></div>`;
  $('essay').append(panel);
  const fields = ['byline', 'writing', 'refs'], saved = storage(key) || {};
  function update(write) {
    const data = Object.fromEntries(fields.map(f => [f, $(f).value]));
    $('progress').textContent = countWords(data.writing) + ' words, ' + readingTime(data.writing) + (write ? storage(key, data) ? ', saved in this browser' : ', storage unavailable, download now' : '');
  }
  for (const f of fields) { $(f).value = saved[f] || ''; $(f).oninput = () => update(true); }
  update(false);
  $('previewEssay').onclick = () => { $('preview').innerHTML = '<h2>' + title + '</h2>' + (markdown($('writing').value) || '<p>Nothing written yet.</p>') + ($('refs').value.trim() ? '<h4>Bibliography</h4>' + markdown($('refs').value) : ''); wireNotes($('preview')); $('preview').scrollIntoView({block: 'start'}); };
  $('saveEssay').onclick = () => saveFile('posthype-' + id + '.md', ['# ' + title, 'Author: ' + $('byline').value, $('writing').value, '## References', $('refs').value].join('\n\n'));
  $('loadEssay').onchange = async () => {
    const file = $('loadEssay').files[0]; $('loadEssay').value = '';
    if (!file || $('writing').value.trim() && !confirm('Replace the draft on this page with ' + file.name + '?')) return;
    let text = (await file.text()).replace(/\r/g, '').replace(/^# .*\n+/, '');
    const author = text.match(/^Author: (.*)\n+/); if (author) { $('byline').value = author[1]; text = text.slice(author[0].length); }
    const [body, refs = ''] = text.split(/\n## References\n/); $('writing').value = body.trim(); $('refs').value = refs.trim(); update(true);
  };
  $('publishEssay').onclick = () => {
    if (!$('byline').value.trim() || !$('writing').value.trim()) { $('progress').textContent = 'Add an author and some text first.'; return; }
    saveFile('posthype-' + id + '.json', JSON.stringify({title, author: $('byline').value.trim(), date: new Date().toISOString().slice(0, 10), issue, text: $('writing').value, references: $('refs').value}, null, 1));
  };
  $('deleteEssay').onclick = () => { if (!confirm('Delete this draft from this browser?')) return; fields.forEach(f => $(f).value = ''); update(true); $('preview').replaceChildren(); };
}
