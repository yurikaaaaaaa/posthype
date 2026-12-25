// Brands & Pieces. Brand files come from data/brands.json, museum objects from data/museum.json.
// Each museum row is: label, title, kind, date, first year, material, accession number, Met object number.
const kindNames = {piece: 'Piece', history: 'Company', lead: 'Lead, source not read'};
const releases = brands.flatMap(b => b.entries.filter(e => e[1] !== 'history').map(e => ({brand: b, year: e[0], kind: e[1], text: e[2], source: e[3] || b.source})))
  .sort((a, b) => a.year - b.year || a.brand.name.localeCompare(b.brand.name));
const optionList = list => list.map(n => `<option>${esc(n)}</option>`).join('');
const unique = list => [...new Set(list)].sort((a, b) => a.localeCompare(b));

function brandsPage() {
  const leads = releases.filter(r => r.kind === 'lead').length;
  let shown = 40;
  screen('Brands & Pieces', 'What a brand made, when, and where that date comes from.', `
    <nav class="jump" aria-label="On this page"><a href="#files">Brand files</a><a href="#releases">Pieces by year</a><a href="#museum">In the museum</a><a href="?page=map">Collaboration map</a><a href="?page=modern#labels">Designer labels</a></nav>
    <section id="files"><h3>Brand files</h3>
      <p>${brands.length} brands from skate, hip-hop, Ura-Harajuku, sneakers, denim, workwear and outdoor clothing. Dates come from the page linked in each file, and nearly all of those are Wikipedia, so treat them as a starting point.</p>
      <div class="filters"><label>Brand, person or word<input type="search" id="brandSearch"></label>
      <label>Scene<select id="brandScene"><option value="">All scenes</option>${optionList(unique(brands.map(b => b.scene)))}</select></label>
      <label>Place<select id="brandPlace"><option value="">Everywhere</option>${optionList(unique(brands.map(b => b.place)))}</select></label></div>
      <p class="count" id="brandCount" role="status"></p><div id="brandList"></div>
    </section>
    <section id="releases"><h3>Pieces by year</h3>
      <p>${releases.length} garments, shoes and collaborations. The year is the one the source prints. It may be a runway date or a shop date. ${leads} are marked <b>Lead</b>: the date appeared in search results and the page behind it has not been read.</p>
      <div class="filters"><label>Brand, partner or garment<input type="search" id="pieceSearch"></label>
      <label>Years<select id="pieceDecade"><option value="">All years</option><option value="0-1979">Before 1980</option><option value="1980-1989">1980s</option><option value="1990-1999">1990s</option><option value="2000-2009">2000s</option><option value="2010-2019">2010s</option><option value="2020-2029">2020s</option></select></label>
      <label>Standing<select id="pieceKind"><option value="">Any</option><option value="piece">Source read</option><option value="lead">Lead</option></select></label></div>
      <div class="actions"><button id="pieceSave">Download the list (CSV)</button></div>
      <p class="count" id="pieceCount" role="status"></p><ol class="ledger" id="pieceList"></ol>
    </section>
    <section id="museum"><h3>In the museum</h3>
      <p>${museum.length.toLocaleString('en-US')} objects by ${new Set(museum.map(m => m[0])).size} labels in the Costume Institute at the Metropolitan Museum of Art. Label, date, material and accession number come from the museum’s <a href="https://github.com/metmuseum/openaccess">open data</a>, copied in December 2026. Open a record to see whether the museum has a photograph.</p>
      <p>This list has no Supreme, Stüssy or Bape. That says something about what this museum had collected and recorded by then. It does not say those clothes were unimportant. A few T-shirts with explicit titles are left out here.</p>
      <div class="filters"><label>Garment, material or number<input type="search" id="objectSearch"></label>
      <label>Label<select id="objectLabel"><option value="">All labels</option>${optionList(unique(museum.map(m => m[0])))}</select></label>
      <label>Order<select id="objectOrder"><option value="1">Oldest first</option><option value="-1">Newest first</option></select></label></div>
      <p class="count" id="objectCount" role="status"></p><ol class="ledger" id="objectList"></ol>
      <div class="actions"><button id="objectMore">Show 40 more</button></div>
    </section>`);

  const has = (text, id) => $(id).value.trim().toLowerCase().split(/\s+/).every(word => text.toLowerCase().includes(word));
  const line = e => `<li><time>${e[0]}</time><div><small>${kindNames[e[1]]}</small><p>${esc(e[2])}</p>${e[3] ? `<p class="cite">${sourceLinks([e[3]])}</p>` : ''}</div></li>`;

  function listBrands() {
    const found = brands.filter(b => (!$('brandScene').value || b.scene === $('brandScene').value) && (!$('brandPlace').value || b.place === $('brandPlace').value) &&
      has([b.name, b.people, b.note, ...b.entries.map(e => e[2])].join(' '), 'brandSearch'));
    $('brandCount').textContent = `${found.length} of ${brands.length} brands`;
    $('brandList').innerHTML = found.map(b => {
      const owned = museum.filter(m => m[0] === b.name).length;
      return `<details class="label-file" id="brand-${slug(b.name)}"><summary><span>${esc(b.name)}</span><small>${esc(b.place)}, ${esc(b.founded)}</small><small>${esc(b.scene)}</small></summary>
        <p>${esc(b.note)}</p><p><small>${esc(b.people)}</small></p>
        ${b.entries.length ? `<ol class="ledger">${b.entries.map(line).join('')}</ol>` : ''}
        ${b.words.length ? '<p>Words: ' + b.words.map(w => termRef(vocabulary.findIndex(t => t.word === w) + 1)).join(' · ') + '</p>' : ''}
        ${collaborations.some(c => c.a === b.name || c.b === b.name) ? `<p><a href="?page=map&name=${encodeURIComponent(b.name)}">Partners on the map</a></p>` : ''}
        ${owned ? `<p><a href="?page=brands&label=${encodeURIComponent(b.name)}#museum">${owned} in the museum list</a></p>` : ''}
        <p class="cite">${sourceLinks([b.source])}</p>
        <a href="?page=acquire&brand=${encodeURIComponent(b.name)}#search">Build a search for this brand</a></details>`;
    }).join('') || '<p>No brand matches. Try fewer letters.</p>';
  }
  const foundReleases = () => {
    const [from, to] = ($('pieceDecade').value || '0-9999').split('-').map(Number);
    return releases.filter(r => r.year >= from && r.year <= to && (!$('pieceKind').value || r.kind === $('pieceKind').value) && has(r.brand.name + ' ' + r.text, 'pieceSearch'));
  };
  function listReleases() {
    const found = foundReleases();
    $('pieceCount').textContent = `${found.length} of ${releases.length} pieces`;
    $('pieceList').innerHTML = found.map(r => `<li><time>${r.year}</time><div><small>${esc(r.brand.name)}${r.kind === 'lead' ? ' · ' + kindNames.lead : ''}</small><p>${esc(r.text)}</p><p class="cite">${sourceLinks([r.source])}</p></div></li>`).join('');
  }
  function listObjects() {
    const found = museum.filter(m => (!$('objectLabel').value || m[0] === $('objectLabel').value) && has(m.join(' '), 'objectSearch'));
    if ($('objectOrder').value === '-1') found.reverse();
    $('objectCount').textContent = `${found.length} of ${museum.length} objects, ${Math.min(shown, found.length)} shown`;
    $('objectList').innerHTML = found.slice(0, shown).map(([label, title, kind, date, year, material, number, id]) => `<li><time>${year}<small>${esc(date)}</small></time><div><small>${esc(label)}${kind ? ' · ' + esc(kind) : ''}</small><h4>${esc(title)}</h4>${material ? `<p>${esc(material)}</p>` : ''}<p class="cite"><a href="https://www.metmuseum.org/art/collection/search/${id}">The Met, ${esc(number)}</a></p></div></li>`).join('');
    $('objectMore').hidden = found.length <= shown;
  }
  for (const id of ['brandSearch', 'brandScene', 'brandPlace']) $(id).oninput = listBrands;
  for (const id of ['pieceSearch', 'pieceDecade', 'pieceKind']) $(id).oninput = listReleases;
  for (const id of ['objectSearch', 'objectLabel', 'objectOrder']) $(id).oninput = () => { shown = 40; listObjects(); };
  $('objectMore').onclick = () => { shown += 40; listObjects(); };
  $('pieceSave').onclick = () => saveFile('posthype-pieces.csv', toCSV(['brand', 'year', 'piece', 'standing', 'source', 'link'], foundReleases().map(r => ({brand: r.brand.name, year: r.year, piece: r.text, standing: r.kind === 'lead' ? 'Lead' : 'Source read', source: r.source[0], link: r.source[1]}))));

  const label = new URLSearchParams(location.search).get('label');
  if (museum.some(m => m[0] === label)) $('objectLabel').value = label;
  listBrands(); listReleases(); listObjects();
  // A link such as #brand-supreme clears the filters, so the file it points to is always there.
  const openLinked = () => {
    if (!location.hash.startsWith('#brand-')) return;
    for (const id of ['brandSearch', 'brandScene', 'brandPlace']) $(id).value = '';
    listBrands();
    const file = $(location.hash.slice(1));
    if (file) { file.open = true; file.scrollIntoView(); }
  };
  openLinked(); addEventListener('hashchange', openLinked);
}
