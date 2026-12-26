// Pages for the person running the archive: signing off sources, and fieldwork.

function review() {
  const ready = vocabulary.filter(t => t.status !== 'Verified' && publicationsFor(t.id).size > 1);
  screen('Sign-off desk', 'Open the source, find the quotation, tick it. Nothing becomes Verified until a person has done this.', `
    <p>${ready.length} entries have two or more publications behind them and can be signed off. ${vocabulary.filter(t => t.status === 'Verified').length} are done. Ticks stay in this browser.</p>
    <ol class="steps"><li>Open each link and search the page for a few words of the quotation.</li><li>Ask whether the definition says what the source says. If it does not, leave the box empty and write down why.</li><li>When every box under a word is ticked, its line appears at the bottom of this page.</li><li>Paste the lines between the brackets in <b>data/reviews.json</b>, with a comma between two lines, and publish.</li></ol>
    <div class="filters"><label>Your name, as it should appear<input id="reviewer" autocomplete="off"></label><label>Show<select id="reviewShow"><option value="first">First ${reading.length} words</option><option value="open">Every unfinished word</option><option value="">Every word</option></select></label></div>
    <p>The name will be public. A first name or initials is enough.</p>
    <p id="readingNote">These ${reading.length} words are a good place to start. The easiest come first, and four a day takes a school week. Each has something to read and a question to answer in your own words. If the answer changes the definition, edit it in <b>data/lexicon.json</b>.</p>
    <p id="reviewCount" class="count" role="status"></p><div id="reviewList"></div>
    <section><h3>Lines to paste</h3><label>Finished entries<textarea id="reviewLines" readonly></textarea></label><div class="tools"><button id="reviewSave">Download lines</button><button id="notesSave">Download my notes</button></div></section>`);
  const saved = storage('reviews') || {ticks: {}, notes: {}, dates: {}};
  $('reviewer').value = saved.name || '';
  const sources = t => [...referencesFor(t.id).map(r => ({quote: r.quote, label: r.work + ', “' + r.title + '”', url: r.url})), ...evidenceFor(t.id).map(e => ({quote: e.quote, label: e.publication + ', ' + e.date + (e.via ? ', read via ' + e.via : ''), url: e.url}))];
  // The key contains the quotation, so changing a quotation removes its tick.
  const keyOf = (t, s) => t.id + '|' + s.url + '|' + s.quote.slice(0, 40);
  const guide = Object.fromEntries(reading.map(r => [r.term, r]));
  const done = t => sources(t).every(s => saved.ticks[keyOf(t, s)]);
  const today = () => new Date().toLocaleDateString('sv'); // Swedish dates are written YYYY-MM-DD
  function lines() {
    storage('reviews', saved);
    const finished = ready.filter(done), by = $('reviewer').value.trim();
    $('reviewCount').textContent = finished.length + ' of ' + ready.length + ' finished';
    $('reviewLines').value = !finished.length ? '' : !by ? 'Add your name first.' : finished.map(t => JSON.stringify({term: t.id, by, date: saved.dates[t.id]})).join(',\n');
    $('reviewSave').disabled = !finished.length || !by;
  }
  function show() {
    const first = $('reviewShow').value === 'first';
    const list = first ? reading.map(r => vocabulary[Number(r.term) - 1]) : ready.filter(t => !$('reviewShow').value || !done(t));
    $('readingNote').hidden = !first;
    // What to read, and what to ask while reading it.
    const task = t => !guide[t.id] ? '' : `<p><b>Read</b> ${sourceLinks([guide[t.id].read])}</p><p><b>Ask</b> ${esc(guide[t.id].ask)}</p>`;
    const state = t => t.status === 'Verified' ? '<p>Signed off.</p>' : ready.includes(t) ? '' : '<p><b>Not ready to sign off.</b> It needs a second publication first.</p>';
    $('reviewList').innerHTML = list.map(t => `<details class="label-file"><summary><span>${esc(t.word)}</span><small>${t.category}</small><small>${sources(t).filter(s => saved.ticks[keyOf(t, s)]).length} of ${sources(t).length} checked</small></summary><p><b>Our definition</b> ${esc(t.definition)}</p>${task(t)}${state(t)}${sources(t).map(s => `<div class="evidence"><blockquote>${esc(s.quote)}</blockquote><p class="cite"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></p><label class="tick"><input type="checkbox" data-id="${t.id}" data-key="${esc(keyOf(t, s))}"${saved.ticks[keyOf(t, s)] ? ' checked' : ''}> I opened this page and found the quotation</label></div>`).join('')}<label>Your notes and answer<textarea data-note="${t.id}">${esc(saved.notes[t.id] || '')}</textarea></label></details>`).join('') || '<p>Everything that can be signed off is finished.</p>';
    for (const box of $('reviewList').querySelectorAll('[data-key]')) box.onchange = () => {
      saved.ticks[box.dataset.key] = box.checked; const t = vocabulary[Number(box.dataset.id) - 1];
      if (done(t)) saved.dates[t.id] = today();
      box.closest('details').querySelector('summary small:last-child').textContent = sources(t).filter(s => saved.ticks[keyOf(t, s)]).length + ' of ' + sources(t).length + ' checked'; lines();
    };
    for (const note of $('reviewList').querySelectorAll('[data-note]')) note.oninput = () => { saved.notes[note.dataset.note] = note.value; storage('reviews', saved); };
    lines();
  }
  $('reviewer').oninput = () => { saved.name = $('reviewer').value; lines(); };
  $('reviewShow').onchange = show;
  $('reviewSave').onclick = () => saveFile('posthype-reviews.txt', $('reviewLines').value);
  $('notesSave').onclick = () => {
    const written = vocabulary.filter(t => saved.notes[t.id]?.trim());
    if (written.length) saveFile('posthype-reading-notes.md', written.map(t => `## ${t.word}\n\nDefinition: ${t.definition}\n\n${guide[t.id] ? `Question: ${guide[t.id].ask}\n\nRead: ${guide[t.id].read[1]}\n\n` : ''}${saved.notes[t.id].trim()}`).join('\n\n'));
    else $('reviewCount').textContent = 'No notes yet. Write one under a word first.';
  };
  show();
}

const questions = [
  'What was the first piece of clothing you learned the proper name for?', 'Who taught you that name, or where did you read it?', 'What do you call the clothes you collect or wear? What would you never call them?',
  'Tell me about the last time you asked somebody for an ID, or somebody asked you.', 'Has there been a time when you chose not to answer? What happened?', 'Which word do you hear too often now? When did it change for you?',
  'How do you know which season something is from? Show me with one garment.', 'What did you get wrong when you started?', 'Is there anybody who should be credited for this style and usually is not?', 'What should I have asked?'
];
const testTasks = ['Find out what “grail” means.', 'Find a label from Belgium.', 'Work out what a ¥10,000 jacket would cost you delivered.', 'Find out whether “Scab” is a confirmed collection title.', 'Say in one sentence what this site is for.'];
const testPages = ['Lexicon', 'Styles', 'Modern Archive', 'Objects', 'Lab', 'Hype Index', 'Journal', 'My Archive', 'Acquisition Guide', 'Fit Lab', 'Price research'];
const shots = [['A label, front and back', 'Fill the frame. Keep the stitching visible.'], ['A care tag', 'Daylight from one side makes faint print readable.'], ['A repair', 'One picture of the mend, one of the whole garment.'], ['A worn edge', 'Cuff, hem or pocket. Put a ruler beside it.'], ['A shop rail', 'Ask the shop first. Keep price tags with names on them out of view.'], ['The same jacket on two people', 'Same spot, same distance. Both of them agree to publication.']];
function fieldwork() {
  screen('Fieldwork', 'Interviews, usability tests and photographs. The forms are ready and empty.', `
    <nav class="jump" aria-label="On this page"><a href="#interview">Interview</a><a href="#watching">Watch someone use the site</a><a href="#pictures">Photographs</a></nav>
    <section id="interview"><h3>Interview</h3>
      <p>Choose somebody who uses the words: a collector, a shop worker, a friend who sells online. Tell a parent or guardian before meeting anyone you know only from the internet. Meet in public or talk by video. If the person is under 18, ask their parent or guardian too.</p>
      <details><summary>Permission to read aloud or send</summary><p id="consent">I’m making POSTHYPE, an independent website about the language of streetwear. I’d like to ask about ten questions, which takes around half an hour. You can skip any question or stop. I’ll take notes, and I’ll only record sound if you agree. You can choose to be named, use another name or stay anonymous. I’ll show you every quotation before I publish it, and you can change it or take it back until then. After it is published you can still ask me to remove it, though copies may exist elsewhere. Is that all right?</p></details>
      <div class="filters"><label>Name to publish<input id="talkName" placeholder="Name, alias or anonymous"></label><label>Date<input type="date" id="talkDate"></label></div>
      <label class="tick"><input type="checkbox" id="talkAgreed"> They heard the permission text and agreed</label><label class="tick"><input type="checkbox" id="talkChecked"> They have seen and approved their quotations</label>
      ${questions.map((q, i) => `<label class="question">${i + 1}. ${q}<textarea id="talk${i}"></textarea></label>`).join('')}
      <p>Write the exact words in quotation marks and your own summary without them. Ask for a story when you get an opinion.</p>
      <div class="tools"><button id="talkSave">Download interview</button><button id="talkClear">Clear</button></div><p id="talkState" class="count" role="status"></p></section>
    <section id="watching"><h3>Watch someone use the site</h3>
      <p>Three people are enough to find the worst problems. Give one task at a time and stay quiet. If they ask for help, write down the question. You are testing the site and not the person.</p>
      <div class="filters"><label>Tester<select id="tester"><option value="0">First person</option><option value="1">Second person</option><option value="2">Third person</option></select></label></div><div id="tasks"></div>
      <div class="scroll" id="testResult"></div><div class="tools"><button id="testSave">Download results</button></div>
      <p>A page nobody opens in three tests is a candidate for removal from the menu. These five tasks lead to some pages and not others, so also give each person two minutes to wander.</p></section>
    <section id="pictures"><h3>Photographs</h3><ol class="steps">${shots.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol>
      <p>Get permission from anyone who can be recognized, and from a parent or guardian if they are under 18. Phones can store the location inside a picture. This tool removes it by redrawing the image, and makes the file small enough for the site.</p>
      <label>Prepare a photograph<input type="file" id="shot" accept="image/*"></label><div class="filters"><label>Describe it for someone who cannot see it<input id="shotAlt"></label><label>Caption<input id="shotCaption" placeholder="Care label, 2026"></label><label>Credit<input id="shotCredit" placeholder="Photograph by…"></label></div>
      <img id="shotView" alt="" hidden><div class="tools"><button id="shotSave" disabled>Download picture</button></div><label>Line for data/home.json<textarea id="shotLine" readonly></textarea></label>
      <p>Upload the picture to the <b>photos</b> folder of the repository. Then paste the line into the <b>photographs</b> list, with a comma after it.</p></section>`);
  const talkFields = ['talkName', 'talkDate', ...questions.map((_, i) => 'talk' + i)], talk = storage('interview') || {};
  const keep = () => { for (const f of talkFields) talk[f] = $(f).value; for (const f of ['talkAgreed', 'talkChecked']) talk[f] = $(f).checked; $('talkState').textContent = storage('interview', talk) ? 'Saved in this browser.' : 'Storage unavailable. Download before leaving.'; $('talkSave').disabled = !talk.talkAgreed; };
  for (const f of talkFields) { $(f).value = talk[f] || ''; $(f).oninput = keep; }
  for (const f of ['talkAgreed', 'talkChecked']) { $(f).checked = !!talk[f]; $(f).onchange = keep; }
  $('talkSave').disabled = !talk.talkAgreed;
  $('talkState').textContent = talk.talkAgreed ? '' : 'Tick the permission box to download.';
  $('talkSave').onclick = () => saveFile('posthype-interview.md', ['# Interview with ' + ($('talkName').value || 'unnamed'), 'Date: ' + $('talkDate').value, 'Permission given: yes', 'Quotations approved: ' + ($('talkChecked').checked ? 'yes' : 'NO, do not publish yet'), ...questions.map((q, i) => '## ' + q + '\n\n' + $('talk' + i).value)].join('\n\n'));
  $('talkClear').onclick = () => { if (!confirm('Delete these interview notes from this browser?')) return; for (const f of talkFields) $(f).value = ''; $('talkAgreed').checked = $('talkChecked').checked = false; keep(); };

  const tests = storage('tests') || [{}, {}, {}];
  function showTester() {
    const t = tests[$('tester').value];
    $('tasks').innerHTML = testTasks.map((task, i) => `<div class="task"><p>${task}</p><label>Result<select data-f="r${i}">${['', 'Done', 'Done with help', 'Gave up'].map(o => `<option${t['r' + i] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label><label>What they did or said<input data-f="n${i}" value="${esc(t['n' + i] || '')}"></label></div>`).join('') + '<p>Pages they opened</p><div class="tools">' + testPages.map((p, i) => `<label class="tick"><input type="checkbox" data-f="p${i}"${t['p' + i] ? ' checked' : ''}> ${p}</label>`).join('') + '</div>';
    for (const input of $('tasks').querySelectorAll('[data-f]')) input.oninput = () => { t[input.dataset.f] = input.type === 'checkbox' ? input.checked : input.value; storage('tests', tests); totals(); };
    totals();
  }
  function totals() {
    const used = tests.filter(t => Object.values(t).some(Boolean)), unopened = testPages.filter((_, i) => !used.some(t => t['p' + i]));
    $('testSave').disabled = !used.length;
    $('testResult').innerHTML = used.length ? `<table><caption>${used.length} of 3 people tested</caption><tbody>${testTasks.map((task, i) => `<tr><th>${task}</th><td>${used.filter(t => t['r' + i] === 'Done').length} without help</td></tr>`).join('')}</tbody></table>${used.length === 3 && unopened.length ? '<p>Nobody opened: ' + unopened.join(', ') + '.</p>' : ''}` : '';
  }
  $('tester').onchange = showTester; showTester();
  $('testSave').onclick = () => saveFile('posthype-usability.csv', toCSV(['person', 'task', 'result', 'notes'], tests.flatMap((t, p) => [...testTasks.map((task, i) => ({person: p + 1, task, result: t['r' + i] || '', notes: t['n' + i] || ''})), {person: p + 1, task: 'Pages opened', result: testPages.filter((_, i) => t['p' + i]).join('; ')}])));

  let picture = '', fileName = '';
  const line = () => { $('shotLine').value = picture ? JSON.stringify({src: 'photos/' + fileName, alt: $('shotAlt').value, caption: $('shotCaption').value, credit: $('shotCredit').value, link: 'photos/' + fileName}) : ''; $('shotSave').disabled = !picture || !$('shotAlt').value.trim() || !$('shotCredit').value.trim(); };
  $('shot').onchange = async () => {
    const file = $('shot').files[0]; if (!file) return;
    try { picture = await shrinkPhoto(file); fileName = (slug(file.name.replace(/\.[^.]+$/, '')) || 'photo') + '.jpg'; $('shotView').src = picture; $('shotView').hidden = false; }
    catch { picture = ''; $('shotView').hidden = true; $('shotLine').value = ''; alert('This file could not be read as an image. Try exporting it as a JPEG.'); }
    line();
  };
  for (const id of ['shotAlt', 'shotCaption', 'shotCredit']) $(id).oninput = line;
  $('shotSave').onclick = () => { const a = make('a'); a.download = fileName; a.href = picture; a.click(); };
}
