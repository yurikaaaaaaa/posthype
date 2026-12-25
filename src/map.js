// Collaboration map. Every line comes from data/collaborations.json.
// a and b are the partners. kind says what b is: fashion, artist or company.
function mapPage() {
  // Four Nike files and two Adidas files share one dot each.
  const filesOf = name => ({Nike: ['Nike SB', 'Nike Dunk', 'Air Force 1', 'Air Jordan'], Adidas: ['Adidas Superstar', 'Yeezy']}[name] || [name]).filter(n => brands.some(b => b.name === n));
  const kindOf = {};
  for (const c of collaborations) { kindOf[c.a] = 'fashion'; kindOf[c.b] ??= c.kind; }
  const names = Object.keys(kindOf).sort((a, b) => a.localeCompare(b));
  const pairs = {};
  for (const c of collaborations) (pairs[[c.a, c.b].sort().join('|')] ??= []).push(c);
  const lines = Object.values(pairs).map(records => ({a: records[0].a, b: records[0].b, records, lead: records.every(r => r.lead)}));
  const allYears = collaborations.flatMap(c => c.years), first = Math.min(...allYears), last = Math.max(...allYears);
  const partnersIn = (list, name) => list.filter(l => l.a === name || l.b === name).map(l => l.a === name ? l.b : l.a);
  const count = Object.fromEntries(names.map(n => [n, partnersIn(lines, n).length]));
  const ranked = [...names].sort((a, b) => count[b] - count[a] || a.localeCompare(b));

  // Size of the largest group that hangs together, with one name left out.
  function largestGroup(without) {
    let best = 0;
    const seen = new Set([without]);
    for (const start of names) {
      if (seen.has(start)) continue;
      const group = [start];
      seen.add(start);
      for (const name of group) for (const next of partnersIn(lines, name)) if (!seen.has(next)) { seen.add(next); group.push(next); }
      best = Math.max(best, group.length);
    }
    return best;
  }
  // Breadth-first search gives one of the shortest chains between two names.
  function chain(from, to, avoid) {
    const cameFrom = {[from]: null}, queue = [from];
    for (const name of queue) {
      if (name === to) break;
      for (const next of partnersIn(lines, name)) if (!(next in cameFrom) && next !== avoid) { cameFrom[next] = name; queue.push(next); }
    }
    if (!(to in cameFrom)) return null;
    const steps = [];
    for (let name = to; name; name = cameFrom[name]) steps.unshift(name);
    return steps;
  }

  const options = names.map(n => `<option>${esc(n)}</option>`).join('');
  const top = ranked[0];
  screen('Collaboration Map', 'Who worked with whom, and where that is written down.', `
    <nav class="jump" aria-label="On this page"><a href="#who-with-whom">Map</a><a href="#chain">Find a chain</a><a href="#notice">What it shows</a><a href="#table">Table</a><a href="?page=brands">Brand files</a></nav>
    <section id="who-with-whom"><h3>${names.length} names, ${lines.length} connections</h3>
      <p>Choose a dot or a name. A bigger dot has more partners here.</p>
      <div class="filters"><label>Name<select id="who"><option value="">Nobody selected</option>${options}</select></label>
      <label>Partners<select id="kind"><option value="">Everyone</option><option value="fashion">Fashion and shoe brands only</option></select></label>
      <label>Up to <span id="yearShown">${last}</span><input type="range" id="upTo" aria-label="Show collaborations up to this year" min="${first}" max="${last}" value="${last}"></label></div>
      <p class="legend"><span><i class="mark full"></i>Fashion or shoe brand</span><span><i class="mark"></i>Artist, person or other company</span><span><i class="dash"></i>Lead, source not read</span></p>
      <p class="count" id="mapCount" role="status"></p>
      <div class="network"><svg id="network" role="img" aria-label="Network of ${names.length} brands, artists and companies. The table below holds the same information."></svg>
      <div id="mapDetail" aria-live="polite"></div></div>
    </section>
    <section id="chain"><h3>Find a chain</h3>
      <p>Pick two names to see how few collaborations separate them. Leave ${esc(top)} out for a harder route.</p>
      <div class="filters"><label>From<select id="from">${options}</select></label><label>To<select id="to">${options}</select></label>
      <label>Leave out<select id="avoid"><option value="">Nobody</option>${options}</select></label></div>
      <div id="chainFound" role="status"></div>
    </section>
    <section id="notice"><h3>What it shows</h3>
      <p>${ranked.slice(0, 5).map(n => `${esc(n)} has ${count[n]} partners`).join(', ')}. The largest connected group holds ${largestGroup()} of the ${names.length} names. Without ${esc(top)} it holds ${largestGroup(top)}.</p>
      <p>Part of that comes from how the list was made. It was built mostly from Wikipedia pages about streetwear brands, and ${esc(top)} has several long pages while a small label may have three sentences. Two dots without a line may still have worked together.</p>
      <p>A line means one source says the two made something together or announced a partnership. It leaves out celebrities who only wore the clothes, team sponsorships and one company buying another. Line length and position mean nothing. The computer moves connected dots closer so they are easier to read.</p>
    </section>
    <section id="table"><h3>Table</h3>
      <div class="actions"><button id="mapSave">Download (CSV)</button></div>
      <details><summary>All ${collaborations.length} records</summary><div class="wide"><table><thead><tr><th>Brand</th><th>Partner</th><th>Years</th><th>What</th><th>Source</th></tr></thead><tbody>
      ${[...collaborations].sort((x, y) => x.a.localeCompare(y.a) || (x.years[0] || 9999) - (y.years[0] || 9999)).map(c => `<tr><td>${esc(c.a)}</td><td>${esc(c.b)}</td><td>${c.years.join(', ') || 'Not given'}</td><td>${esc(c.what)}</td><td>${sourceLinks([c.source])}${c.lead ? ' (lead)' : ''}</td></tr>`).join('')}</tbody></table></div></details>
    </section>`);

  // Place the dots. They push each other apart, lines pull partners together, and the loop repeats until it settles.
  const narrow = innerWidth < 700, W = narrow ? 560 : 1000, H = narrow ? 860 : 780;
  const radius = name => 5 + Math.sqrt(count[name]) * 2.6;
  const spots = names.map((name, i) => ({name, x: W / 2 + Math.cos(i * 2.4) * W * .4 * Math.sqrt(i / names.length), y: H / 2 + Math.sin(i * 2.4) * H * .4 * Math.sqrt(i / names.length), dx: 0, dy: 0}));
  const spot = Object.fromEntries(spots.map(s => [s.name, s]));
  const room = Math.sqrt(W * H / names.length);
  for (let step = 0; step < 420; step++) {
    const heat = room * .5 * (1 - step / 420) + .3;
    for (const s of spots) { s.dx = (W / 2 - s.x) * .9 * H / W; s.dy = (H / 2 - s.y) * .9 * W / H; }
    for (let i = 0; i < spots.length; i++) for (let j = 0; j < i; j++) {
      const p = spots[i], q = spots[j], x = p.x - q.x || .1, y = p.y - q.y || .1, near = Math.max(x * x + y * y, 20), push = room * room * .4 / near;
      p.dx += x * push; p.dy += y * push; q.dx -= x * push; q.dy -= y * push;
    }
    for (const l of lines) {
      const p = spot[l.a], q = spot[l.b], x = p.x - q.x, y = p.y - q.y, pull = Math.hypot(x, y) / room * .5;
      p.dx -= x * pull; p.dy -= y * pull; q.dx += x * pull; q.dy += y * pull;
    }
    for (const s of spots) {
      const move = Math.hypot(s.dx, s.dy) || 1, limit = Math.min(move, heat);
      s.x += s.dx / move * limit;
      s.y += s.dy / move * limit;
    }
  }
  // Stretch the result to fit the frame, then separate dots that still overlap.
  const fit = (axis, size) => {
    const values = spots.map(s => s[axis]), low = Math.min(...values), high = Math.max(...values);
    for (const s of spots) s[axis] = 26 + (s[axis] - low) / (high - low) * (size - 52);
  };
  fit('x', W); fit('y', H);
  for (let step = 0; step < 60; step++) for (const p of spots) for (const q of spots) {
    if (p === q) continue;
    const x = p.x - q.x || .1, y = p.y - q.y, apart = Math.hypot(x, y), gap = radius(p.name) + radius(q.name) + 9;
    if (apart < gap) { const nudge = (gap - apart) / apart / 2; p.x += x * nudge; p.y += y * nudge; q.x -= x * nudge; q.y -= y * nudge; }
  }
  fit('x', W); fit('y', H);
  const svg = $('network');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let selected = '';

  function visibleLines() {
    const limit = +$('upTo').value;
    return lines.filter(l => (!$('kind').value || (kindOf[l.a] === 'fashion' && kindOf[l.b] === 'fashion')) &&
      (limit === last || l.records.some(r => r.years.some(y => y <= limit))));
  }
  // Try four places around a dot and give up if every one is taken. The biggest names may cover small dots.
  function placeLabels(shown, focus, near) {
    const size = narrow ? 17 : 14, dots = shown.map(n => [spot[n].x - radius(n), spot[n].y - radius(n), spot[n].x + radius(n), spot[n].y + radius(n)]), taken = [];
    const hits = (box, list) => list.some(t => t[0] < box[2] && t[2] > box[0] && t[1] < box[3] && t[3] > box[1]);
    const wanted = focus ? [focus, ...near] : ranked.filter(n => shown.includes(n) && count[n] >= 3);
    return wanted.map(n => {
      const {x, y} = spot[n], r = radius(n) + 5, w = n.length * size * .56;
      const places = [[x + r, y + size * .35, 'start', x + r], [x - r, y + size * .35, 'end', x - r - w], [x, y - r, 'middle', x - w / 2], [x, y + r + size * .8, 'middle', x - w / 2]];
      for (const strict of n === focus || ranked.indexOf(n) < 5 ? [true, false] : [true]) for (const [tx, ty, anchor, left] of places) {
        const box = [left, ty - size * .85, left + w, ty + size * .2];
        if (box[0] < 0 || box[2] > W || box[1] < 0 || box[3] > H) continue;
        if (hits(box, taken) || (strict && hits(box, dots))) continue;
        taken.push(box);
        return `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}" font-size="${size}"${n === focus ? ' class="focus"' : ''}>${esc(n)}</text>`;
      }
      return '';
    }).join('');
  }
  function draw(focus = selected) {
    const list = visibleLines(), shown = [...new Set(list.flatMap(l => [l.a, l.b]))];
    if (!shown.includes(focus)) focus = '';
    const near = focus ? partnersIn(list, focus) : [];
    const lit = n => !focus || n === focus || near.includes(n);
    svg.innerHTML = list.map(l => `<line x1="${spot[l.a].x.toFixed(1)}" y1="${spot[l.a].y.toFixed(1)}" x2="${spot[l.b].x.toFixed(1)}" y2="${spot[l.b].y.toFixed(1)}" class="${l.lead ? 'lead ' : ''}${focus && (l.a === focus || l.b === focus) ? 'lit' : focus ? 'dim' : ''}"/>`).join('') +
      shown.map(n => `<g data-name="${esc(n)}" class="${kindOf[n] === 'fashion' ? 'full' : 'open'}${lit(n) ? '' : ' dim'}"><title>${esc(n)}, ${partnersIn(list, n).length} partner${partnersIn(list, n).length === 1 ? '' : 's'}</title><circle cx="${spot[n].x.toFixed(1)}" cy="${spot[n].y.toFixed(1)}" r="${narrow ? 20 : 15}" class="target"/><circle cx="${spot[n].x.toFixed(1)}" cy="${spot[n].y.toFixed(1)}" r="${radius(n).toFixed(1)}"/></g>`).join('') + placeLabels(shown, focus, near);
    $('yearShown').textContent = $('upTo').value;
    $('mapCount').textContent = `${shown.length} names and ${list.length} connections shown`;
  }
  const record = r => `<li><b>${r.years.join(', ') || 'Year not given'}</b> ${esc(r.what)} <span class="cite">${sourceLinks([r.source])}${r.lead ? ', lead, source not read' : ''}</span></li>`;
  function detail() {
    const list = visibleLines().filter(l => l.a === selected || l.b === selected);
    $('mapDetail').innerHTML = !selected ? '' : `<h4>${esc(selected)}</h4><p>${list.length ? `${list.length} partner${list.length === 1 ? '' : 's'} with these settings.` : 'No partners with these settings. Move the year forward or show everyone.'}</p>` +
      (filesOf(selected).length ? `<p>${filesOf(selected).map(n => `<a href="?page=brands#brand-${slug(n)}">${esc(n)} file</a>`).join(' · ')}</p>` : '') +
      list.sort((x, y) => (x.records[0].years[0] || 9999) - (y.records[0].years[0] || 9999)).map(l => `<h5><button data-go="${esc(l.a === selected ? l.b : l.a)}">${esc(l.a === selected ? l.b : l.a)}</button></h5><ul>${l.records.map(record).join('')}</ul>`).join('');
  }
  function choose(name) {
    selected = names.includes(name) ? name : '';
    $('who').value = selected;
    const url = new URL(location.href);
    selected ? url.searchParams.set('name', selected) : url.searchParams.delete('name');
    history.replaceState(null, '', url);
    draw(); detail();
  }
  function findChain() {
    const from = $('from').value, to = $('to').value, avoid = $('avoid').value;
    if (from === to) { $('chainFound').innerHTML = '<p>Choose two different names.</p>'; return; }
    if (avoid === from || avoid === to) { $('chainFound').innerHTML = '<p>The name you leave out has to be a third one.</p>'; return; }
    const steps = chain(from, to, avoid);
    $('chainFound').innerHTML = !steps ? '<p>No chain in this list. That says what has been collected here. The two may still be linked somewhere else.</p>' :
      `<p class="steps">${steps.map(esc).join(' → ')}</p><ol>${steps.slice(1).map((name, i) => {
        const r = pairs[[steps[i], name].sort().join('|')][0];
        return `<li>${esc(steps[i])} and ${esc(name)}, ${r.years[0] || 'year not given'}. ${esc(r.what)} <span class="cite">${sourceLinks([r.source])}${r.lead ? ', lead, source not read' : ''}</span></li>`;
      }).join('')}</ol>`;
  }

  svg.onclick = e => { const name = e.target.closest('g')?.dataset.name || ''; choose(name === selected ? '' : name); };
  svg.onpointerover = e => { if (e.pointerType === 'mouse' && !selected) { const name = e.target.closest('g')?.dataset.name || ''; if (name !== svg.dataset.over) { svg.dataset.over = name; draw(name); } } };
  svg.onpointerleave = () => { svg.dataset.over = ''; draw(); };
  $('mapDetail').onclick = e => { if (e.target.dataset.go) choose(e.target.dataset.go); };
  $('who').oninput = () => choose($('who').value);
  for (const id of ['kind', 'upTo']) $(id).oninput = () => { draw(); detail(); };
  for (const id of ['from', 'to', 'avoid']) $(id).oninput = findChain;
  $('mapSave').onclick = () => saveFile('posthype-collaborations.csv', toCSV(['brand', 'partner', 'partner kind', 'years', 'what', 'standing', 'source', 'link'],
    collaborations.map(c => ({brand: c.a, partner: c.b, 'partner kind': c.kind, years: c.years.join(' '), what: c.what, standing: c.lead ? 'Lead' : 'Source read', source: c.source[0], link: c.source[1]}))));
  $('from').value = 'Palace'; $('to').value = 'Chrome Hearts';
  choose(new URLSearchParams(location.search).get('name') || '');
  findChain();
}
