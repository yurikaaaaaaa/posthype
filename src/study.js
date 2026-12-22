// Study 01: how three Wikipedia articles describe their subject, year by year.
// The counts in data/study.json come from analysis/wikipedia_snapshots.py.
function studyPage() {
  const names = ['Streetwear', 'Sneaker collecting', 'Vintage clothing'], used = study.filter(r => r.words >= 100);
  const rate = (r, k) => 1000 * r[k] / r.words, series = name => used.filter(r => r.article === name);
  const first = name => series(name)[0], last = name => series(name).at(-1), show = (r, k) => rate(r, k).toFixed(1);
  const top = 60, X = y => 36 + (y - 2008) * 250 / 18, Y = v => 190 - v * 170 / top;
  const panel = name => {
    const rows = series(name), end = rows.at(-1), line = k => rows.map((r, i) => (i ? 'L' : 'M') + X(r.year).toFixed(1) + ' ' + Y(rate(r, k)).toFixed(1)).join('');
    return `<figure class="panel" data-name="${name}"><h4>${name}</h4><svg viewBox="0 0 380 220" role="img" aria-label="${name}: commerce words ${show(rows[0], 'commerce')} to ${show(end, 'commerce')} per 1,000, community words ${show(rows[0], 'community')} to ${show(end, 'community')}, ${rows[0].year} to ${end.year}">
      ${[0, 20, 40, 60].map(v => `<path d="M36 ${Y(v)}H286" stroke="var(--rule)"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${[2008, 2014, 2020, 2026].map(y => `<text x="${X(y)}" y="210" text-anchor="middle">${y}</text>`).join('')}
      <path d="${line('commerce')}" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="${line('community')}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 5"/>
      <text x="294" y="${Y(rate(end, 'commerce')) + 4}">Commerce</text><text x="294" y="${Y(rate(end, 'community')) + 4}">Community</text>
      <g class="cross" hidden><path stroke="currentColor"/><circle r="4.5" fill="currentColor" stroke="var(--paper)" stroke-width="2"/><circle r="4.5" fill="var(--paper)" stroke="currentColor" stroke-width="2"/></g>
      ${rows.map(r => `<rect x="${X(r.year) - 7}" y="10" width="14" height="184" fill="transparent" data-year="${r.year}"/>`).join('')}</svg></figure>`;
  };
  screen('Study 01', 'When Wikipedia explains streetwear, does it talk about people or about shopping?', `
    <p class="count">Partially verified. Data collected 22 December 2026. Drafted with AI. The counts can be repeated with the script below.</p>
    <section><h3>What changed</h3>
      <p>At the start of ${first('Streetwear').year}, the English Wikipedia article on streetwear used ${show(first('Streetwear'), 'community')} community words per 1,000 and ${show(first('Streetwear'), 'commerce')} commerce words. By ${last('Streetwear').year} the order had reversed, with ${show(last('Streetwear'), 'community')} community words and ${show(last('Streetwear'), 'commerce')} commerce words. The first switch came between the versions of 2016 and 2017, when the article roughly doubled in length.</p><p>Sneaker collecting took a less tidy route. Commerce led at the start of 2011, community led from 2012 to 2020, and commerce has led since 2021. In the article on vintage clothing, words about buying and selling led in every year.</p>
      <div class="tools"><label>Read one year<input type="range" id="studyYear" min="2008" max="2026" value="2026"></label><output id="studyRead" for="studyYear"></output></div>
      <div class="panels">${names.map(panel).join('')}</div>
      <p><small>Words per 1,000, version live at the start of each year. Solid line: commerce. Dashed line: community. Move over a graph or use the slider.</small></p></section>
    <section><h3>What moved the lines</h3>
      <p>In the streetwear article, “luxury” went from 1 mention in 2012 to 5 in 2026, “brands” from 5 to 8 and “resale” from none to 3. “Culture” also rose, from 2 to 9, while “scene” fell from 4 to 1. The people did not vanish. The shopping grew faster.</p>
      <p>Changes came in jumps. “Luxury” appeared 10 times in the version from the start of 2017 and once in the version from 2022. A single paragraph, added or cut by one editor, can move a line this much.</p></section>
    <section><h3>How it was done</h3>
      <p>The three articles, the years and both word lists were written down before any text was downloaded. For each year the script takes the version that was live at midnight UTC on 1 January. It removes references, templates, tables, image captions and the closing sections, then counts exact words. Vintage clothing is there for comparison, as a related subject that was always partly about shops.</p>
      <p>One rule was added after seeing the data. Versions under 100 words are left out of the graph, because the early ones are redirects or a few sentences. That removes ${study.length - used.length} of ${study.length} versions. They remain in the download.</p>
      <details><summary>The word lists</summary><p><b>Commerce:</b> brand, brands, luxury, market, markets, marketing, retail, retailer, retailers, resale, resell, reseller, resellers, reselling, price, prices, priced, sale, sales, sell, sells, selling, sold, buy, buyers, consumer, consumers, collaboration, collaborations, limited, exclusive, designer, designers, investment, value.</p><p><b>Community:</b> surf, surfing, surfer, surfers, skate, skateboard, skateboarding, skateboarders, skaters, hip, hop, punk, youth, culture, cultures, subculture, subcultures, scene, scenes, community, communities, underground, music, fans, collectors, enthusiasts, graffiti, dance.</p><p>Hyphenated words are split, so “hip-hop” counts twice. This helps the community side in every year.</p></details></section>
    <section><h3>How far to trust it</h3><ul>
      <li>The streetwear reversal between 2012 and 2026 survives removing any single word from the lists.</li>
      <li>The sneaker result is weaker. The two rates were equal in 2010, and between 2012 and 2026 the starting difference depends on one word, “collectors”.</li>
      <li>These are three articles and two lists chosen by one project. Other lists could give other lines, so there is no significance test here.</li>
      <li>Wikipedia’s editors are not a sample of people who wear streetwear. This measures how an encyclopedia describes the subject.</li>
      <li>A commerce word can sit in a critical sentence. Counting cannot tell praise from complaint.</li>
      <li>The timing does not show that commerce changed the language. Streetwear itself changed in these years, and so did Wikipedia’s rules and editors.</li></ul></section>
    <section><h3>Data</h3><div class="tools"><button id="studySave">Download counts</button><a href="https://github.com/yurikaaaaaaa/posthype/blob/main/analysis/wikipedia_snapshots.py">The script</a></div>
      <details><summary>Every version counted</summary><div class="scroll"><table><thead><tr><th>Article</th><th>Start of</th><th>Words</th><th>Commerce per 1,000</th><th>Community per 1,000</th></tr></thead><tbody>${study.map(r => `<tr><th><a href="https://en.wikipedia.org/w/index.php?oldid=${r.revision}">${r.article}</a></th><td>${r.year}</td><td>${r.words.toLocaleString('en')}</td><td>${show(r, 'commerce')}</td><td>${show(r, 'community')}</td></tr>`).join('')}</tbody></table></div></details></section>`);
  function read(year) {
    $('studyYear').value = year;
    $('studyRead').textContent = year + ': ' + names.map(n => { const r = series(n).find(r => r.year === year); return n + ' ' + (r ? show(r, 'commerce') + ' commerce, ' + show(r, 'community') + ' community' : 'too short to count'); }).join('. ') + '.';
    for (const box of document.querySelectorAll('.panel')) {
      const r = series(box.dataset.name).find(r => r.year === year), mark = box.querySelector('.cross'); mark.toggleAttribute('hidden', !r); if (!r) continue;
      const [bar, a, b] = mark.children; bar.setAttribute('d', `M${X(year)} 20V190`);
      for (const [dot, k] of [[a, 'commerce'], [b, 'community']]) { dot.setAttribute('cx', X(year)); dot.setAttribute('cy', Y(rate(r, k))); }
    }
  }
  $('studyYear').oninput = () => read(Number($('studyYear').value));
  for (const bar of document.querySelectorAll('.panel rect')) bar.onpointerenter = bar.onclick = () => read(Number(bar.dataset.year));
  $('studySave').onclick = () => saveFile('posthype-study-01.csv', toCSV(['article', 'year', 'revision', 'words', 'commerce', 'community'], study));
  read(2026);
}
