// Home page, Ballhog case study, price research, method page, display settings and shared CSV tools.

// Quotes every cell. A leading apostrophe stops a spreadsheet running a cell as a formula.
function toCSV(fields, rows) {
  const cell = v => { const t = String(v ?? ''); return '"' + (/^[=+@\t]|^-(?!\d)/.test(t) ? "'" + t : t).replaceAll('"', '""') + '"'; };
  return '\uFEFF' + [fields, ...rows.map(r => fields.map(f => r[f]))].map(r => r.map(cell).join(',')).join('\n');
}
function readCSV(text) {
  const rows = [[]]; let cell = '', quoted = false; text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') { rows.at(-1).push(cell.trim()); cell = ''; if (c === '\n') rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell.trim());
  return rows.filter(r => r.some(Boolean));
}

function home() {
  const h = homepage, garment = garments.find(g => g.name === h.garment), show = collectionsBySeason.find(c => c.title === h.collection), [author, work, year, note] = books[h.book];
  $('issue').textContent = 'POSTHYPE / ' + h.issue + ' / ' + h.edition; $('statement').textContent = h.statement;
  $('features').innerHTML = h.features.map(([a, b, url], i) => `<a href="${url}"><small>${number(i + 1).slice(1)} / ${a}</small><span>${b}</span></a>`).join('');
  $('styleLink').textContent = 'All ' + dossiers.length + ' styles and scenes'; $('lexiconLink').textContent = 'All ' + vocabulary.length + ' entries';
  let current = 0;
  const pictures = h.photographs.map(p => {
    if (p.object === undefined) return p;
    const [id, name, date, , , src] = plates[p.object];
    return {src, alt: name + ', ' + date, caption: name + ' / ' + date, credit: 'The Metropolitan Museum of Art, ' + id, link: 'https://www.metmuseum.org/art/collection/search/' + id, contain: true};
  });
  function photo(step) {
    current = (current + step + pictures.length) % pictures.length; const p = pictures[current], img = $('plate');
    img.src = p.src; img.alt = p.alt; img.classList.toggle('contain', !!p.contain);
    $('plateText').innerHTML = `<span>${esc(p.caption)}</span><a href="${p.link}">${esc(p.credit)}</a>`; $('plateCount').textContent = (current + 1) + ' / ' + pictures.length;
  }
  $('previous').onclick = () => photo(-1); $('next').onclick = () => photo(1); photo(0);
  $('spotlight').innerHTML = `<article class="lead"><small>Garment · ${esc(garment.label)}, ${esc(garment.season)}</small><h3>${esc(garment.name)}</h3><p>${esc(garment.description)} ${esc(garment.check)}</p><a href="?page=modern#garments">Garment files</a></article>
    <article><small>Collection · ${seasonName(show)}</small><h3>${esc(show.title)}</h3><p>${esc(show.label)}. ${esc(show.note)}</p><a href="?page=modern#collections">${collectionsBySeason.length} collections by season</a></article>
    <article><small>Reading · ${year}</small><h3>${work}</h3><p>${author}. ${note}</p><a href="?page=books#book-${h.book}">Reading room</a></article>`;
  $('changes').innerHTML = h.changelog.map(([d, t]) => `<li><time>${d}</time><span>${t}</span></li>`).join('');
  $('journalLink').textContent = 'All ' + issues.length + ' issues'; const latest = essays.at(-1);
  if (latest) $('latest').innerHTML = `<h3><a href="?page=journal#essay-${slug(latest.title)}">${esc(latest.title)}</a></h3><p>${esc(h.essayLine)}</p><small>${esc(latest.date)} · ${readingTime(latest.text)}</small>`;
}

function ballhog() {
  const cite = {d: ['Dazed', 'https://www.dazeddigital.com/fashion/article/71240/1/wtf-ballhog-fashion-most-unserious-aesthetic-archive-algorithm'], k: ['Know Your Meme', 'https://knowyourmeme.com/memes/ballhog-fashion']};
  const ref = (...keys) => `<span class="cite">${keys.map(k => `<a href="${cite[k][1]}">${cite[k][0]}</a>`).join(', ')}</span>`;
  screen('Ballhog', 'A case study in clothes that look ordinary on purpose.', `<div class="essay">
    <small>Partially verified. Two publications read in December 2026, both from October 2026.</small>
    <section><h3>The name</h3><p>In basketball a ball hog will not pass. Dazed traces the fashion name to the Ball Hog Collective, friends who met on Discord through clothes and NBA 2K. Know Your Meme names the streamer Bradygoo as the person who made the look popular. ${ref('d', 'k')}</p><p>Both sources connect Bradygoo, BruceDropEmOff and Protect with the group. Neither gives a founding date or a full list of members, so none appears here.</p></section>
    <section><h3>The clothes</h3><p>Dazed describes expensive and often obscure designer pieces in outfits that look normal to the untrained eye. Its example is a Number (N)ine hoodie with Undercover 85s, and a Hysteric Glamour T-shirt with a plaid shirt and worn Jeremy Scott trainers. ${ref('d')}</p><p>None of this makes a price tag the entry fee. Dazed also reports reproductions, thrifted finds and jokes.</p></section>
    <section><h3>Recognition as currency</h3><p><i>Editorial interpretation.</i> Two people see the same faded jeans. One sees jeans. The other can name a season, and now they share something the first person cannot see. Thornton called this kind of knowledge subcultural capital. Here it has a precise form: an ID.</p><p>Refusing to give an ID keeps its value up. Giving it away earns a different kind of status. Both moves need an audience that cares.</p><p>${termRef(85)} ${termRef(148)} ${termRef(266)}</p></section>
    <section><h3>How it spread</h3><ol class="ledger"><li><time>2025<small>late</small></time><div><p>Examples appear on Bradygoo’s Instagram. ${ref('k')}</p></div></li><li><time>2026<small>July to August</small></time><div><p>One TikTok from July passes 330,000 views. A YouTube reaction video from August reaches 62,000 in two months. ${ref('k')}</p></div></li><li><time>2026<small>October</small></time><div><p>The Cut and Dazed publish explainers. Resale sellers add the word to listings for all kinds of clothing. ${ref('k', 'd')}</p></div></li></ol></section>
    <section><h3>Joke or style?</h3><p>The owner of one account told Dazed that some people laugh with Ballhog and others laugh at it, and that some now treat it as a style. An anti-trend becomes a trend when people can search for it. ${ref('d')}</p></section>
    <section><h3>Still open</h3><ul><li><b>Research hypothesis:</b> requests for IDs fall once a garment has a common nickname. This could be counted in public comments, with usernames removed.</li><li>How far does the look depend on Hedi Slimane’s clothes? Fans make the comparison. The two sources read here do not establish it.</li><li>What do members of the collective say themselves? Only an interview, with consent, can answer that.</li><li>The Cut’s article has not been read for this page.</li></ul></section>
    <p><a href="?page=lexicon#169">Lexicon entry</a> · <a href="?page=field#24">Style file</a> · <a href="?page=modern#garments">Garment files</a></p></div>`);
}

// Linear interpolation between ranked values, the same method as Excel's QUARTILE.INC.
function quantile(sorted, q) { const at = (sorted.length - 1) * q, low = Math.floor(at); return sorted[low] + ((sorted[low + 1] ?? sorted[low]) - sorted[low]) * (at - low); }
function summarize(values) { const s = [...values].sort((a, b) => a - b); return {n: s.length, median: quantile(s, .5), low: s[0], high: s.at(-1), q1: quantile(s, .25), q3: quantile(s, .75)}; }
const priceKinds = {sold: 'Completed sales', asking: 'Asking prices', retail: 'Original retail', estimate: 'Estimates'};
function prices() {
  screen('Price research', 'Bring your own observations. Nothing is fetched, and nothing is filled in for you.', `
    <p>Copy prices by hand from pages you are allowed to use, or from your own receipts. An asking price is what a seller hopes for. A completed sale is what somebody paid. They are never averaged together here, and neither are different currencies.</p>
    <div class="tools"><button id="priceTemplate">Download template</button><label class="button-like">Import CSV<input type="file" id="priceFile" accept=".csv"></label><button id="priceDemo">Load invented example</button><button id="priceExport" disabled>Download summary</button></div><p id="priceMessage" role="status"></p>
    <div class="filters"><label>Garment<select id="priceItem"></select></label><label>Split by<select id="priceSplit"><option value="">No split</option><option value="condition">Condition</option><option value="marketplace">Marketplace</option><option value="year">Year</option></select></label></div><div id="priceTable" class="scroll"></div><div id="pricePlot"></div>
    <details><summary>What the numbers mean</summary><p>The median is the middle price. Half of the prices fall between the first and third quartiles. With fewer than five prices the quartiles say very little, so those rows are marked. Splitting by year shows change over time, though a change may come from condition or size. Convert currencies with the rate from the sale date, in your own file, and record the rate. Platform fees belong in the notes column.</p><p>Collectibles are not a safe investment. A median of past sales does not predict the next one.</p></details>`);
  const fields = ['date', 'item', 'marketplace', 'price_type', 'currency', 'price', 'condition', 'source_url', 'notes']; let rows = [], summary = [];
  function use(text, name) {
    const [head, ...body] = readCSV(text), at = Object.fromEntries((head || []).map((h, i) => [h.toLowerCase(), i]));
    const missing = ['date', 'item', 'price_type', 'currency', 'price'].filter(f => at[f] === undefined);
    if (missing.length) { $('priceMessage').textContent = 'Missing columns: ' + missing.join(', ') + '. Use the template.'; return; }
    const parsed = body.map(r => Object.fromEntries(fields.map(f => [f, r[at[f]] ?? ''])));
    const good = parsed.filter(r => /^\d{4}(-\d{2}){0,2}$/.test(r.date) && r.item && priceKinds[r.price_type.toLowerCase()] && /^[A-Za-z]{3}$/.test(r.currency) && /^\d+(\.\d+)?$/.test(r.price));
    rows = good.map(r => ({...r, price: Number(r.price), price_type: r.price_type.toLowerCase(), currency: r.currency.toUpperCase(), year: r.date.slice(0, 4)}));
    $('priceMessage').textContent = name + ': ' + rows.length + ' prices used' + (parsed.length - rows.length ? ', ' + (parsed.length - rows.length) + ' skipped. Check dates, price_type (sold, asking, retail, estimate), three-letter currency and plain numbers.' : '.');
    $('priceItem').innerHTML = '<option value="">All garments</option>' + [...new Set(rows.map(r => r.item))].sort().map(i => `<option>${esc(i)}</option>`).join(''); draw();
  }
  function draw() {
    const split = $('priceSplit').value, groups = new Map();
    for (const r of rows.filter(r => !$('priceItem').value || r.item === $('priceItem').value)) { const key = [r.price_type, r.currency, split ? r[split] || 'Not recorded' : ''].join('|'); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(r.price); }
    summary = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, list]) => { const [type, currency, part] = key.split('|'); return {type, currency, group: part, ...summarize(list), list}; });
    $('priceExport').disabled = !summary.length; const f = n => n.toLocaleString('en', {maximumFractionDigits: 0});
    $('priceTable').innerHTML = summary.length ? `<table><thead><tr><th>Prices</th><th>n</th><th>Median</th><th>Middle half</th><th>Range</th></tr></thead><tbody>${summary.map(s => `<tr><th>${priceKinds[s.type]}, ${s.currency}${s.group ? '<br>' + esc(s.group) : ''}</th><td>${s.n}${s.n < 5 ? '<br><small>small sample</small>' : ''}</td><td>${f(s.median)}</td><td>${f(s.q1)}–${f(s.q3)}</td><td>${f(s.low)}–${f(s.high)}</td></tr>`).join('')}</tbody></table>` : '';
    // Each currency has its own scale, printed beside its name.
    $('pricePlot').innerHTML = [...new Set(summary.map(s => s.currency))].map(c => { const set = summary.filter(s => s.currency === c), top = Math.max(...set.map(s => s.high)) || 1; return `<h4>${c}, 0 to ${f(top)}</h4>` + set.map(s => `<div class="strip"><span>${priceKinds[s.type]}${s.group ? ', ' + esc(s.group) : ''}</span><svg viewBox="0 0 600 30" role="img" aria-label="${s.n} prices, median ${f(s.median)} ${c}"><path d="M5 15H595" stroke="var(--rule)"/>${s.list.map(p => `<circle cx="${5 + 590 * p / top}" cy="15" r="6" fill="none" stroke="currentColor"/>`).join('')}<path d="M${5 + 590 * s.median / top} 3V27" stroke="currentColor" stroke-width="3"/></svg></div>`).join(''); }).join('') + (summary.length ? '<p><small>Circles are prices. The bar is the median.</small></p>' : '');
  }
  $('priceTemplate').onclick = () => saveFile('posthype-prices-template.csv', '\uFEFF' + fields.join(',') + '\n');
  $('priceFile').onchange = async () => { const file = $('priceFile').files[0]; if (file) use(await file.text(), file.name); $('priceFile').value = ''; };
  $('priceDemo').onclick = () => { const demo = [['2024-03', 'sold', 210, 'Good'], ['2024-06', 'sold', 260, 'Good'], ['2024-09', 'sold', 180, 'Worn'], ['2025-02', 'sold', 320, 'Good'], ['2025-05', 'sold', 240, 'Worn'], ['2025-08', 'sold', 410, 'Unused'], ['2025-04', 'asking', 600, 'Good'], ['2025-07', 'asking', 750, 'Unused']]; use(fields.join(',') + '\n' + demo.map(([d, t, p, c]) => [d, 'Invented jacket', 'Invented market', t, 'USD', p, c, '', ''].join(',')).join('\n'), 'Demonstration data, not real sales'); };
  $('priceExport').onclick = () => saveFile('posthype-price-summary.csv', toCSV(['type', 'currency', 'group', 'n', 'median', 'q1', 'q3', 'low', 'high'], summary));
  $('priceItem').onchange = $('priceSplit').onchange = draw;
}

function about() {
  const drafts = vocabulary.filter(t => t.status === 'Draft'), leads = designers.filter(d => !d.sources.length), titles = collectionsBySeason.filter(c => c.standing === 'Unverified');
  screen('Method', 'How this archive decides what to say, and what it still does not know.', `
    <section><h3>The question</h3><p>How does the commercialization of underground fashion subcultures transform the language through which young people express identity and belonging?</p><p>When everyone learns the language of a subculture, what happens to the people who invented it?</p></section>
    <section><h3>Labels</h3><dl class="terms"><dt>Verified</dt><dd>Two or more publications, and a named person has opened and checked each one.</dd><dt>Partially verified</dt><dd>Compared with at least one published source. No person has signed it off.</dd><dt>Community terminology</dt><dd>A name people use that has no official standing.</dd><dt>Editorial interpretation</dt><dd>An argument or observation made here. Field notes on lexicon entries belong to this group.</dd><dt>Research hypothesis</dt><dd>Something that could be tested and has not been.</dd><dt>Draft</dt><dd>A working definition without a source.</dd><dt>Unverified</dt><dd>A lead. It may be wrong.</dd><dt>Demonstration data</dt><dd>Invented to show how a tool works.</dd></dl></section>
    <section><h3>Who wrote what</h3><p>Definitions, field notes and site copy were drafted with AI assistance and compared with the linked sources. The first essay and Study 01 were also drafted with AI, and each says so. Other journal pages hold outlines and prompts.</p><p>${reviews.length} of ${vocabulary.length} entries have been checked by a person. The <a href="?page=review">Sign-off desk</a> shows what is ready.</p></section>
    <section><h3>Open work</h3><details><summary>${drafts.length} lexicon drafts</summary><p>${drafts.map(t => `<a href="${termURL(t.id)}">${t.word}</a>`).join(', ')}</p></details><details><summary>${leads.length} labels without a source</summary><p>${leads.map(d => esc(d.name)).join(', ')}</p></details><details><summary>${titles.length} collection titles to confirm</summary><p>${titles.map(c => esc(c.label + ', ' + c.title + ', ' + seasonName(c))).join('<br>')}</p><p>“Dream Baby Dream” was suggested for Number (N)ine Spring/Summer 2004. No source naming it as a collection was found, so it is left out.</p></details></section>
    <section><h3>Data</h3><p>Wikipedia pageviews count visits to articles. Google Trends reports search interest scaled from 0 to 100 inside one export. They measure different kinds of attention. Two separate Trends exports are scaled separately and cannot share an axis.</p><p>Nothing you type is sent anywhere. Notes, drafts and closet records stay in your browser. The page loads fonts from Google, charts from jsDelivr and photographs from museums and Wikimedia, and those services see an ordinary web request.</p></section>`);
}

// ---------- Display settings ----------
const displayOptions = {
  type: ['Typeface', ['Editorial', 'System fonts', 'All sans serif']], size: ['Text size', ['Standard', 'Large', 'Largest']], density: ['Spacing', ['Standard', 'Compact', 'Open']],
  width: ['Reading width', ['Standard', 'Narrow', 'Wide']], motion: ['Motion', ['Follow device', 'Reduce']], contrast: ['Contrast', ['Theme', 'High']], photos: ['Photographs', ['Show', 'Hide']]
};
function applyDisplay() { const saved = storage('display') || {}; for (const key in displayOptions) document.documentElement.dataset[key] = displayOptions[key][1].indexOf(saved[key]) > 0 ? saved[key].toLowerCase().replaceAll(' ', '-') : ''; }
function openDisplay() {
  const saved = storage('display') || {};
  $('swatches').innerHTML = palettes.map(([name, paper, ink, rule], i) => `<button type="button" aria-pressed="${name === $('theme').value}" data-i="${i}" style="background:${paper};color:${ink};border-color:${rule}"><b>Aa</b>${name}</button>`).join('');
  for (const b of $('swatches').children) b.onclick = () => { $('theme').selectedIndex = Number(b.dataset.i); $('theme').onchange(); for (const c of $('swatches').children) c.setAttribute('aria-pressed', c === b); };
  $('displayOptions').innerHTML = Object.entries(displayOptions).map(([key, [name, list]]) => `<label>${name}<select data-key="${key}">${list.map(o => `<option${saved[key] === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`).join('');
  for (const s of $('displayOptions').querySelectorAll('select')) s.onchange = () => { storage('display', {...storage('display'), [s.dataset.key]: s.value}); applyDisplay(); };
  $('display').showModal();
}

// ---------- Language lab: neighbors, phrases, variety and position ----------
function labExtras(parts, word) {
  const out = $('labExtra'); if (!out) return;
  const lists = parts.map(p => p.tokens.map(t => t[0].toLowerCase())), top = map => [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  const neighbors = list => { const near = new Map(); list.forEach((w, i) => { if (w !== word) return; for (let j = Math.max(0, i - 4); j <= Math.min(list.length - 1, i + 4); j++) if (j !== i && list[j] !== word) near.set(list[j], (near.get(list[j]) || 0) + 1); }); return top(near); };
  const phrases = (list, n) => { const m = new Map(); for (let i = 0; i + n <= list.length; i++) { const k = list.slice(i, i + n).join(' '); m.set(k, (m.get(k) || 0) + 1); } return top(m).filter(([, c]) => c > 1); };
  // Longer texts repeat more words, so variety is compared on the same number of words from each.
  const shared = Math.min(...lists.map(l => l.length)), size = $('gram').value;
  const cell = rows => rows.length ? rows.map(([w, n]) => esc(w) + ' ' + n).join('<br>') : 'None';
  const place = list => `<svg viewBox="0 0 300 24" role="img" aria-label="Where the keyword falls in the text"><path d="M0 12H300" stroke="var(--rule)"/>${list.map((w, i) => w === word ? `<path d="M${300 * (i + .5) / list.length} 2V22" stroke="currentColor" stroke-width="2"/>` : '').join('')}</svg>`;
  out.innerHTML = lists.some(l => l.length) ? `<table class="lab"><thead><tr><th>Measure</th><th>A</th><th>B</th></tr></thead><tbody>
    <tr><th>Different words in the first ${shared || '—'}</th>${lists.map(l => `<td>${shared ? new Set(l.slice(0, shared)).size + ', ratio ' + (new Set(l.slice(0, shared)).size / shared).toFixed(2) : '—'}</td>`).join('')}</tr>
    <tr><th>Where “${esc(word)}” falls</th>${lists.map(l => `<td>${place(l)}</td>`).join('')}</tr>
    <tr><th>Within four words of “${esc(word)}”</th>${lists.map(l => `<td>${cell(neighbors(l))}</td>`).join('')}</tr>
    <tr><th>Repeated ${size}-word phrases</th>${lists.map(l => `<td>${cell(phrases(l, Number(size)))}</td>`).join('')}</tr></tbody></table>` : '';
}
