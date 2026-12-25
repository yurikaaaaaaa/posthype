// One Timeline. It adds no data of its own: every record comes from another page's data file.
function yearsPage() {
  const first = 1960, last = 2026;
  const lanes = {
    word: ['Words in print', 'A headline or sentence that uses a word from the lexicon.'],
    company: ['Companies', 'Brands founded, sold, opened or given a prize.'],
    piece: ['Pieces', 'Garments, shoes and collaborations from the brand files.'],
    season: ['Collections', 'Seasons listed in the Modern Archive.'],
    museum: ['Museum objects', 'Costume Institute records by the first year the museum gives.']
  };
  // A record is: lane, year, title, detail, link inside the site, source, and a warning if it needs one.
  const records = [
    ...evidence.map(e => { const t = vocabulary[Number(e.term) - 1]; return {lane: 'word', year: +e.date.slice(0, 4), title: t.word, detail: `“${e.quote}” ${e.publication}, ${e.date}`, link: termURL(t.id), source: [e.via ? 'Listed by ' + e.via : e.publication, e.url], date: e.date}; }),
    ...brands.filter(b => /^\d{4}$/.test(b.founded)).map(b => ({lane: 'company', year: +b.founded, title: b.name, detail: `Starts in ${b.place}.`, link: '?page=brands#brand-' + slug(b.name), source: b.source})),
    ...brands.flatMap(b => b.entries.filter(e => e[1] === 'history').map(e => ({lane: 'company', year: e[0], title: b.name, detail: e[2], link: '?page=brands#brand-' + slug(b.name), source: e[3] || b.source}))),
    ...releases.map(r => ({lane: 'piece', year: r.year, title: r.brand.name, detail: r.text, link: '?page=brands#brand-' + slug(r.brand.name), source: r.source, warning: r.kind === 'lead' ? kindNames.lead : ''})),
    ...collectionsBySeason.map(c => ({lane: 'season', year: c.year, title: c.label, detail: `${c.title}, ${seasonName(c)}`, link: '?page=modern#collections', source: c.sources[0], warning: c.standing === 'Partially verified' ? '' : c.standing})),
    ...museum.map(m => ({lane: 'museum', year: m[4], title: m[0], detail: `${m[1]}, ${m[3]}`, link: '?page=brands&label=' + encodeURIComponent(m[0]) + '#museum', source: ['The Met, ' + m[6], 'https://www.metmuseum.org/art/collection/search/' + m[7]]}))
  ].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title) || (a.date || '').localeCompare(b.date || ''));
  for (const r of records) r.text = `${r.title} ${r.detail}`.toLowerCase();
  const old = records.filter(r => r.year < first).length;
  const words = [...new Set(records.filter(r => r.lane === 'word').map(r => r.title))].sort((a, b) => a.localeCompare(b));

  screen('One Timeline', 'What was being said, made, sold and collected in the same year.', `
    <nav class="jump" aria-label="On this page"><a href="#lanes">Timeline</a><a href="#found">That year</a><a href="#howto">How to read it</a><a href="?page=map">Collaboration map</a></nav>
    <section id="lanes"><h3>${records.length.toLocaleString('en-US')} dated records</h3>
      <p>Click a year, follow a word, or search all five rows for something like “denim” or “Nike”.</p>
      <div class="filters"><label>Follow a word<select id="follow"><option value="">No word</option>${words.map(w => `<option>${esc(w)}</option>`).join('')}</select></label>
      <label>Search every row<input type="search" id="yearSearch"></label>
      <label>Year <span id="yearNow"></span><input type="range" id="year" min="${first}" max="${last}" aria-label="Year"></label>
      <label>Show<select id="reach"><option value="0">That year only</option><option value="2">Two years either side</option><option value="5">Five years either side</option></select></label></div>
      <div id="followed" aria-live="polite"></div>
      <svg id="lanesChart" role="img" aria-label="Five rows of bars showing how many records this site has for each year from ${first} to ${last}. The lists below hold the same records."></svg>
    </section>
    <section id="found"><h3 id="foundTitle"></h3><p class="count" id="foundCount" role="status"></p><div id="foundLists"></div>
      <div class="actions"><button id="yearSave">Download these records (CSV)</button></div></section>
    <section id="howto"><h3>How to read it</h3>
      <p>A tall bar means this site has collected a lot for that year. It does not mean more was happening. The museum row peaks in the 1980s and 1990s because of what the Met acquired and which labels were copied here.</p>
      <p>Each row has its own scale, printed at the left. Compare the shape of two rows, never the height of their bars.</p>
      <p>The date beside a word is the earliest example collected here. People may have used it years before. Something that came just before a word did not necessarily cause it.</p>
      <p>${old} records are older than ${first} and do not fit on the chart. Search for them, or <button class="textlink" id="older">list them all</button>.</p>
    </section>`);

  let showOld = false;
  const open = new Set();
  const matching = () => { const terms = $('yearSearch').value.trim().toLowerCase().split(/\s+/); return records.filter(r => terms.every(t => r.text.includes(t))); };
  const chosen = list => {
    const year = +$('year').value, reach = +$('reach').value;
    return showOld ? list.filter(r => r.year < first) : list.filter(r => Math.abs(r.year - year) <= reach);
  };
  // The earliest example collected for the followed word.
  const start = () => records.find(r => r.lane === 'word' && r.title === $('follow').value);

  function drawLanes(list) {
    const narrow = innerWidth < 700, W = narrow ? 380 : 1100, left = narrow ? 34 : 190, high = narrow ? 54 : 62, gap = narrow ? 34 : 24;
    const step = (W - left - 8) / (last - first + 1), X = y => left + (y - first) * step;
    const H = (high + gap) * 5 + 26, year = +$('year').value, reach = +$('reach').value, mark = start();
    const top = i => gap + i * (high + gap);
    let art = showOld ? '' : `<rect class="window" x="${X(Math.max(first, year - reach)).toFixed(1)}" y="8" width="${((Math.min(last, year + reach) - Math.max(first, year - reach) + 1) * step).toFixed(1)}" height="${H - 30}"/>`;
    Object.entries(lanes).forEach(([lane, [name]], i) => {
      const counts = {};
      for (const r of list) if (r.lane === lane && r.year >= first) counts[r.year] = (counts[r.year] || 0) + 1;
      const most = Math.max(0, ...Object.values(counts)), base = top(i) + high;
      art += `<text class="name" x="0" y="${narrow ? top(i) - 8 : top(i) + 26}">${name}</text><text x="${left - 8}" y="${top(i) + 9}" text-anchor="end">${most || ''}</text><line x1="${left}" x2="${W - 8}" y1="${base}" y2="${base}"/>`;
      art += Object.entries(counts).map(([y, n]) => `<rect class="bar" x="${(X(+y) + step * .12).toFixed(1)}" y="${(base - Math.max(2, n / most * high)).toFixed(1)}" width="${(step * .76).toFixed(1)}" height="${Math.max(2, n / most * high).toFixed(1)}"/>`).join('');
    });
    if (mark && mark.year >= first) art += `<line class="mark" x1="${(X(mark.year) + step / 2).toFixed(1)}" x2="${(X(mark.year) + step / 2).toFixed(1)}" y1="8" y2="${H - 22}"/>`;
    for (let y = first; y <= last; y += narrow ? 20 : 10) art += `<text x="${(X(y) + step / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${y}</text>`;
    for (let y = first; y <= last; y++) art += `<rect class="hit" data-year="${y}" x="${X(y).toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H}"><title>${y}: ${list.filter(r => r.year === y).length} records</title></rect>`;
    $('lanesChart').setAttribute('viewBox', `0 0 ${W} ${H}`);
    $('lanesChart').innerHTML = art;
  }
  function update() {
    const list = matching(), found = chosen(list), year = +$('year').value, reach = +$('reach').value, mark = start();
    $('yearNow').textContent = year;
    $('foundTitle').textContent = showOld ? `Before ${first}` : reach ? `${Math.max(first, year - reach)} to ${Math.min(last, year + reach)}` : year;
    $('foundCount').textContent = `${found.length} of ${list.length} ${$('yearSearch').value.trim() ? 'matching ' : ''}records`;
    $('followed').innerHTML = !mark ? '' : `<p><a href="${mark.link}">${esc(mark.title)}</a>, earliest example collected here: ${esc(mark.detail)}. <span class="cite">${sourceLinks([mark.source])}</span>${mark.year < first ? ' This is older than the chart.' : ''}</p>`;
    drawLanes(list);
    $('foundLists').innerHTML = Object.entries(lanes).map(([lane, [name, about]]) => {
      const rows = found.filter(r => r.lane === lane), few = open.has(lane) ? rows : rows.slice(0, 8);
      return `<article><h4>${name} <small>${rows.length}</small></h4><p>${about}</p>${rows.length ? `<ul>${few.map(r => `<li><b>${r.year}</b> <a href="${esc(r.link)}">${esc(r.title)}</a><br>${esc(r.detail)}${r.warning ? ` <i>${esc(r.warning)}.</i>` : ''}<br><span class="cite">${r.source ? sourceLinks([r.source]) : 'No source yet'}</span></li>`).join('')}</ul>` : '<p>Nothing collected for this.</p>'}${rows.length > few.length ? `<button data-lane="${lane}">Show all ${rows.length}</button>` : ''}</article>`;
    }).join('');
    const url = new URL(location.href);
    mark ? url.searchParams.set('word', mark.title) : url.searchParams.delete('word');
    url.searchParams.set('year', year);
    history.replaceState(null, '', url);
  }
  const reset = () => { showOld = false; open.clear(); update(); };
  $('lanesChart').onclick = e => { if (e.target.dataset.year) { $('year').value = e.target.dataset.year; reset(); } };
  $('foundLists').onclick = e => { if (e.target.dataset.lane) { open.add(e.target.dataset.lane); update(); } };
  $('older').onclick = () => { showOld = true; $('yearSearch').value = ''; open.clear(); update(); $('found').scrollIntoView(); };
  $('follow').oninput = () => { const mark = start(); if (mark) $('year').value = mark.year; reset(); };
  for (const id of ['yearSearch', 'year', 'reach']) $(id).oninput = reset;
  $('yearSave').onclick = () => saveFile('posthype-timeline.csv', toCSV(['row', 'year', 'name', 'detail', 'warning', 'source', 'link'],
    chosen(matching()).map(r => ({row: lanes[r.lane][0], year: r.year, name: r.title, detail: r.detail, warning: r.warning || '', source: r.source?.[0], link: r.source?.[1]}))));

  const asked = new URLSearchParams(location.search), word = words.includes(asked.get('word')) ? asked.get('word') : asked.get('year') ? '' : 'Gorpcore';
  $('follow').value = word;
  const year = Number(asked.get('year')) || start()?.year || 2017;
  $('year').value = Math.min(last, Math.max(first, year));
  update();
}
