// Modern Archive: labels, collections and garments.
// Text from the data files is trusted. Anything a visitor types goes through esc() first.
const esc = text => String(text ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const slug = text => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sourceLinks = list => list.map(([name, url]) => `<a href="${esc(url)}">${esc(name)}</a>`).join(' · ');

const areaNames = {
  JP: ['Japanese designers', 'Labels founded in Japan or run by Japanese designers.'],
  JR: ['Japanese rock, 2000s', 'Rock and visual kei-adjacent menswear: flared denim, coated finishes, leather, studs. Many of these were ordinary shopping-center brands in Japan. Overseas demand came later, and age alone does not make a piece scarce.'],
  HS: ['Hedi Slimane by house', 'Four houses, four sets of labels. Date the garment first and the designer second.'],
  BE: ['Belgian', 'The Antwerp Six and the designers around and after them.'],
  AV: ['Avant-garde and artisanal', 'Small production, treated leather and unusual pattern cutting. Independent sources are thin and sellers write most of the history.'],
  IT: ['Italian', 'Technical fabric, sportswear, denim and luxury houses.'],
  FR: ['French and European luxury', 'Houses where a change of designer matters more than the name on the label.'],
  US: ['American and contemporary', 'Includes labels shops file here by habit. The origin column gives the country in the source.'],
  TE: ['Technical and functional', 'Clothing sold on what it does.'],
  ST: ['Historical streetwear', 'Skate, surf and Ura-Harajuku labels.']
};
const labelStatus = d => d.sources.length ? 'Partially verified' : 'Unverified';
const seasonName = c => ({SS: 'Spring/Summer ', AW: 'Autumn/Winter '}[c.half] || '') + c.year;

function modern() {
  const known = designers.filter(d => d.sources.length).length;
  screen('Modern Archive', 'Which label, which years, and who says so.', `
    <nav class="jump" aria-label="On this page"><a href="#meaning">What counts</a><a href="#labels">Labels</a><a href="#collections">Collections</a><a href="#garments">Garments</a><a href="?page=acquire">Acquisition Guide</a></nav>
    <section id="meaning"><h3>Four people say “archive”</h3>
      <dl class="terms">
        <dt>A museum</dt><dd>Keeps an object with a record: maker, date, material, how it arrived. The record matters as much as the coat.</dd>
        <dt>A fashion house</dt><dd>Keeps its own past designs and may reissue them. It also decides what to leave out.</dd>
        <dt>A collector or dealer</dt><dd>Means a past season that people still look for. The word raises the price.</dd>
        <dt>A teenager on TikTok</dt><dd>May mean any older designer piece, or the look built from them.</dd>
      </dl>
      <p>An old garment is not important because it is old. Ask what it changed, who documented it, and whether anybody apart from the seller thinks so.</p>
      <p>${termRef(2)} ${termRef(171)}</p>
    </section>
    <section id="labels"><h3>Labels</h3>
      <p>${designers.length} names. ${known} have been compared with a published source. The other ${designers.length - known} are listed as leads, with nothing claimed about them until somebody finds one.</p>
      <div class="filters"><label>Area<select id="area"><option value="">All areas</option>${Object.entries(areaNames).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label>Name or Japanese spelling<input type="search" id="labelSearch"></label>
      <label>Source<select id="labelStatus"><option value="">Any</option><option>Partially verified</option><option>Unverified</option></select></label></div>
      <p id="areaNote"></p><p id="labelCount" class="count" role="status"></p><div id="labelList"></div>
    </section>
    <section id="collections"><h3>Collections by season</h3>
      <p>Autumn/Winter 2001 was shown in January 2001 and sold from the following summer. Sources differ on which year to print, so search both.</p>
      <div class="filters"><label>Label<select id="seasonLabel"><option value="">All labels</option>${[...new Set(collectionsBySeason.map(c => c.label))].sort().map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
      <label>Standing<select id="seasonStanding"><option value="">Any</option><option>Partially verified</option><option>Community terminology</option><option>Unverified</option></select></label></div>
      <p class="count" id="seasonCount" role="status"></p><ol id="seasons" class="ledger"></ol>
      <p><b>Community terminology</b> marks a name that fans use for an untitled collection. <b>Unverified</b> marks a title found in search results or listings whose page has not been read.</p>
    </section>
    <section id="garments"><h3>Garments</h3><div class="ledger">${garments.map((g, i) => `<article class="garment"><small>G/${number(i + 1)} · ${esc(g.label)} · ${esc(g.season)}</small><h4>${esc(g.name)}</h4><p>${esc(g.description)}</p><p><b>Before you trust a listing:</b> ${esc(g.check)}</p><p class="cite">${sourceLinks(g.sources)}</p></article>`).join('')}</div></section>`);

  function listLabels() {
    const area = $('area').value, words = $('labelSearch').value.trim().toLowerCase(), status = $('labelStatus').value;
    const found = designers.filter(d => (!area || d.areas.includes(area)) && (!status || labelStatus(d) === status) &&
      (d.name + ' ' + d.japanese + ' ' + d.origin).toLowerCase().includes(words));
    $('areaNote').textContent = area ? areaNames[area][1] : '';
    $('labelCount').textContent = found.length + ' of ' + designers.length + ' labels';
    $('labelList').innerHTML = found.map(d => {
      const seasons = collectionsBySeason.filter(c => d.name.startsWith(c.label));
      return `<details class="label-file" id="label-${slug(d.name)}"><summary><span>${esc(d.name)}</span><small>${esc([d.origin, d.founded].filter(Boolean).join(', ')) || '—'}</small><small>${labelStatus(d)}</small></summary>
        <p>${esc(d.note) || 'No independent source has been read yet, so this page makes no claim about the label’s history.'}</p>
        <p><small>${d.areas.map(a => areaNames[a][0]).join(' / ')}</small></p>
        ${d.japanese ? `<p lang="ja">${esc(d.japanese)} <small lang="en">Common spelling in Japanese listings</small></p>` : ''}
        ${seasons.length ? '<p>' + seasons.map(c => esc(seasonName(c) + ', ' + c.title)).join('<br>') + '</p>' : ''}
        ${d.sources.length ? `<p class="cite">${sourceLinks(d.sources)}</p>` : ''}
        <a href="?page=acquire&brand=${encodeURIComponent(d.name)}#search">Build a search for this label</a></details>`;
    }).join('') || '<p>No label matches. Try fewer letters.</p>';
  }
  function listSeasons() {
    const found = collectionsBySeason.filter(c => (!$('seasonLabel').value || c.label === $('seasonLabel').value) && (!$('seasonStanding').value || c.standing === $('seasonStanding').value));
    $('seasonCount').textContent = found.length + ' of ' + collectionsBySeason.length + ' collections';
    $('seasons').innerHTML = found.map(c => `<li><time>${c.year}<small>${c.half || 'Season unknown'}</small></time><div><small>${esc(c.label)} · ${c.standing}</small><h4>${esc(c.title)}</h4>${c.note ? `<p>${esc(c.note)}</p>` : ''}<p class="cite">${sourceLinks(c.sources)}</p></div></li>`).join('');
  }
  for (const id of ['area', 'labelSearch', 'labelStatus']) $(id).oninput = listLabels;
  for (const id of ['seasonLabel', 'seasonStanding']) $(id).oninput = listSeasons;
  const area = new URLSearchParams(location.search).get('area');
  if (areaNames[area]) $('area').value = area;
  listLabels(); listSeasons();
  if (location.hash.startsWith('#label-')) $(location.hash.slice(1))?.setAttribute('open', '');
}
