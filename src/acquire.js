// Acquisition Guide: where to look, proxies, Japanese terms, search builder and cost calculator.
const proxies = [
  ['Buyee', 'https://buyee.jp/', 'Its terms ask a minor to get consent from a parent or guardian before joining.', 'https://buyee.jp/help/common/terms?lang=en'],
  ['ZenMarket', 'https://zenmarket.jp/', 'Its privacy policy says the service is not for anyone under 18.', 'https://zenmarket.jp/privacy.aspx'],
  ['Neokyo', 'https://neokyo.com/', 'Its FAQ says users must be of legal age where they live.', 'https://neokyo.com/en/faq'],
  ['FROM JAPAN', 'https://www.fromjapan.co.jp/', 'Age rule not checked. Read the terms.', ''],
  ['Doorzo', 'https://www.doorzo.com/', 'Age rule not checked. Read the terms.', ''],
  ['Japan Rabbit', 'https://japanrabbit.com/', 'Age rule not checked. Read the terms.', '']
];
const proxySteps = [
  ['Find the listing', 'Save the link and the photographs. Listings disappear.'],
  ['Read the seller', 'Check ratings, other items and how faults are described.'],
  ['Translate the description', 'Look for 難あり, 汚れ and 返品不可 first.'],
  ['Compare measurements', 'Use a garment you own. The Fit Lab does the subtraction.'],
  ['Estimate the full cost', 'Add shipping, fees, duty and tax before you decide.'],
  ['Check the rules', 'Some goods cannot be exported, and some services will not buy from some shops.'],
  ['Order through the service', 'It buys from the seller on your behalf.'],
  ['Wait for the warehouse', 'The service receives the parcel in Japan.'],
  ['Consider inspection', 'Services define inspection differently. It is rarely authentication.'],
  ['Combine parcels', 'One larger box can cost less than several small ones, and can also cross a tax threshold.'],
  ['Choose shipping', 'Compare tracking, insurance and size limits.'],
  ['Pay duty and tax', 'Declare what the thing is and what you paid. A false declaration is customs fraud.'],
  ['Inspect on arrival', 'Photograph the parcel, the labels and any fault the same day.']
];
const currencies = ['JPY', 'USD', 'GBP', 'EUR', 'CAD', 'AUD', 'KRW', 'CNY'];
const costFields = [
  ['price', 'Item price', 'confirmed'], ['domestic', 'Shipping inside Japan or to the forwarder', 'confirmed'], ['proxy', 'Proxy service fee', 'confirmed'],
  ['inspection', 'Inspection fee', 'confirmed'], ['shipping', 'International shipping', 'estimate'], ['paymentRate', 'Payment fee, %', 'estimate'],
  ['dutyRate', 'Import duty, %', 'estimate'], ['taxRate', 'Import tax or VAT, %', 'estimate'], ['repair', 'Repairs or cleaning', 'estimate']
];
// All amounts are in the seller's currency. Percentages follow the note printed under the form.
function landedCost(v) {
  const goods = v.price + v.domestic + v.proxy + v.inspection;
  const payment = goods * v.paymentRate / 100;
  const duty = (v.price + v.shipping) * v.dutyRate / 100;
  const tax = (v.price + v.shipping + duty) * v.taxRate / 100;
  return {confirmed: goods, payment, duty, tax, total: goods + payment + v.shipping + duty + tax + v.repair};
}

function acquire() {
  const kinds = [...new Set(marketplaces.map(m => m.kind))];
  const groups = [...new Set(japanese.map(t => t.group))];
  const options = (group, first) => `<option value="">${first}</option>` + japanese.filter(t => t.group === group).map(t => `<option value="${t.word}">${esc(t.english.split('.')[0])} · ${t.word}</option>`).join('');
  screen('Acquisition Guide', 'How to find a garment, what to ask, and what it will cost by the time it reaches you.', `
    <nav class="jump" aria-label="On this page"><a href="#where">Where to look</a><a href="#proxy">Proxies</a><a href="#glossary">Japanese terms</a><a href="#search">Search builder</a><a href="#cost">Cost</a><a href="?page=identify">Identification Desk</a><a href="?page=fit">Fit Lab</a></nav>
    <p class="aside">Nobody pays to appear here and no link earns a commission. If you are under 18, ask a parent or guardian before opening an account or paying. You do not have to buy anything to study clothes. A shop rail is free to read.</p>
    <section id="where"><h3>Where to look</h3>
      <div class="filters"><label>Type<select id="kind"><option value="">All types</option>${kinds.map(k => `<option>${k}</option>`).join('')}</select></label><label>Search<input type="search" id="marketSearch" placeholder="Japan, auction, local…"></label></div>
      <p id="marketCount" class="count" role="status"></p><div id="markets" class="ledger"></div>
      <p>Listing here means the service was found while researching in December 2026. It says nothing about a particular seller. Specialist archive shops are missing because none has been checked closely enough to name.</p></section>
    <section id="proxy"><h3>Buying through a proxy</h3>
      <p>Many Japanese sellers will not ship abroad. A proxy buys the item, receives it in Japan and sends it on. Fees and supported shops change, so read each service’s own page.</p>
      <ol class="steps">${proxySteps.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol>
      <table><caption>Services to compare</caption><thead><tr><th>Service</th><th>Age rule</th></tr></thead><tbody>${proxies.map(([n, u, t, s]) => `<tr><td><a href="${u}">${n}</a></td><td>${t}${s ? ` <a href="${s}">Terms</a>` : ''}</td></tr>`).join('')}</tbody></table>
      <p>The age rules come from search summaries of the services’ own pages. Open the terms before relying on them.</p></section>
    <section id="glossary"><h3>Reading a Japanese listing</h3>
      <div class="filters"><label>Search<input type="search" id="jaSearch" placeholder="hem, 古着, furugi…"></label><label>Group<select id="jaGroup"><option value="">All groups</option>${groups.map(g => `<option>${g}</option>`).join('')}</select></label></div>
      <p id="jaCount" class="count" role="status"></p><div class="scroll"><table id="jaTable"><thead><tr><th>Japanese</th><th>Reading</th><th>Meaning</th></tr></thead><tbody></tbody></table></div>
      <p>正規品 and 希少 are things a seller says. They need checking like any other claim.</p></section>
    <section id="search"><h3>Search builder</h3>
      <div class="filters"><label>Label<select id="qBrand"><option value="">Any label</option>${designers.map(d => `<option>${esc(d.name)}</option>`).join('')}</select></label>
      <label>Language<select id="qLang"><option value="ja">Japanese</option><option value="en">English</option></select></label>
      <label>Season or collection<input id="qSeason" placeholder="AW2005, Arts &amp; Crafts…"></label>
      <label>Garment<select id="qGarment">${options('Garment', 'Any garment')}</select></label>
      <label>Material, finish or color<select id="qMaterial">${options('Material and finish', 'Any')}</select></label>
      <label>Period or claim<select id="qClaim">${options('Seller language', 'None')}</select></label>
      <label>Condition<select id="qCondition">${options('Condition', 'Any condition')}</select></label>
      <label>Size<input id="qSize" placeholder="2, 46, M…"></label></div>
      <label>Your search<input id="query2" readonly></label><div class="tools"><button id="copyQuery">Copy</button><span id="copied" role="status"></span></div><div id="queryLinks" class="tools"></div>
      <p>Start with two words and add a third. Sellers rarely type everything you would like them to.</p></section>
    <section id="cost"><h3>What it really costs</h3>
      <div class="filters"><label>Seller’s currency<select id="costFrom">${currencies.map(c => `<option>${c}</option>`).join('')}</select></label><label>Your currency<select id="costTo">${currencies.map(c => `<option${c === 'USD' ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
      <label><span id="rateLabel"></span><input id="costRate" type="number" min="0" step="any" inputmode="decimal"></label><label>Name this scenario<input id="costName" placeholder="Seller A, air mail"></label></div>
      <div class="filters">${costFields.map(([id, name, kind]) => `<label>${name} <small>${kind}</small><input type="number" min="0" step="any" inputmode="decimal" id="cost-${id}"></label>`).join('')}</div>
      <div id="receipt" aria-live="polite"></div>
      <div class="tools"><button id="costSave">Keep for comparison</button><button id="costExport" disabled>Download comparison</button><button id="costClear">Clear</button></div><div id="scenarios" class="scroll"></div>
      <p>Duty is worked out on item price plus international shipping. Tax is worked out on that sum plus duty. Countries differ, and some have a tax-free threshold. Your customs authority has the real rule. Exchange rates are typed by you, since this page does not fetch any.</p></section>`);

  function listMarkets() {
    const words = $('marketSearch').value.trim().toLowerCase();
    const found = marketplaces.filter(m => (!$('kind').value || m.kind === $('kind').value) && Object.values(m).join(' ').toLowerCase().includes(words));
    $('marketCount').textContent = found.length + ' of ' + marketplaces.length;
    $('markets').innerHTML = found.map(m => `<article><small>${m.country} · ${m.kind}</small><h4>${m.url ? `<a href="${m.url}">${esc(m.name)}</a>` : esc(m.name)}</h4><p>${esc(m.note)}</p></article>`).join('') || '<p>Nothing matches.</p>';
  }
  function listTerms() {
    const words = $('jaSearch').value.trim().toLowerCase(), plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const found = japanese.filter(t => (!$('jaGroup').value || t.group === $('jaGroup').value) && (t.word.includes(words) || plain(t.reading + ' ' + t.english).includes(plain(words))));
    $('jaCount').textContent = found.length + ' of ' + japanese.length + ' terms';
    $('jaTable').tBodies[0].innerHTML = found.map(t => `<tr><td lang="ja">${t.word}</td><td>${t.reading}</td><td>${esc(t.english)}</td></tr>`).join('');
  }
  function buildQuery() {
    const ja = $('qLang').value === 'ja', brand = designers.find(d => d.name === $('qBrand').value);
    const word = id => { const t = japanese.find(x => x.word === $(id).value); return t ? (ja ? t.word : t.english.split(/[.,]/)[0]) : ''; };
    const name = brand ? (ja && brand.japanese || brand.name.replace(/ \(.*(Slimane|Tisci|Grand Bleu)\)$/, '')) : '';
    const parts = [name, $('qSeason').value.trim(), word('qClaim'), word('qMaterial'), word('qGarment'), word('qCondition'), $('qSize').value.trim()].filter(Boolean);
    $('query2').value = parts.join(' ');
    $('copied').textContent = ja && brand && !brand.japanese ? 'No Japanese spelling recorded for this label, so the Latin name is used.' : '';
    $('queryLinks').innerHTML = parts.length ? marketplaces.filter(m => m.search).map(m => `<a href="${esc(m.search.replace('{q}', encodeURIComponent(parts.join(' '))))}">${esc(m.name)}</a>`).join('') : '';
  }
  for (const id of ['kind', 'marketSearch']) $(id).oninput = listMarkets;
  for (const id of ['jaSearch', 'jaGroup']) $(id).oninput = listTerms;
  for (const id of ['qBrand', 'qLang', 'qSeason', 'qGarment', 'qMaterial', 'qClaim', 'qCondition', 'qSize']) $(id).oninput = buildQuery;
  $('copyQuery').onclick = async () => {
    try { await navigator.clipboard.writeText($('query2').value); $('copied').textContent = 'Copied.'; }
    catch { $('query2').select(); $('copied').textContent = 'Press Ctrl+C or Cmd+C to copy.'; }
  };
  const wanted = new URLSearchParams(location.search).get('brand');
  if (designers.some(d => d.name === wanted)) $('qBrand').value = wanted;

  const money = (amount, code) => new Intl.NumberFormat('en', {style: 'currency', currency: code}).format(amount);
  const saved = storage('costs') || [];
  const values = () => Object.fromEntries(costFields.map(([id]) => [id, Math.max(0, Number($('cost-' + id).value) || 0)]));
  function showCost() {
    const from = $('costFrom').value, to = $('costTo').value, v = values(), c = landedCost(v);
    const rate = from === to ? 1 : Number($('costRate').value) || 0;
    $('rateLabel').textContent = '1 ' + from + ' in ' + to; $('costRate').disabled = from === to;
    const rows = [['Item price', v.price], ['Domestic shipping', v.domestic], ['Proxy service', v.proxy], ['Inspection', v.inspection], ['Subtotal, confirmed', c.confirmed, 1],
      ['Payment fee, estimated', c.payment], ['International shipping, estimated', v.shipping], ['Import duty, estimated', c.duty], ['Import tax, estimated', c.tax], ['Repairs, estimated', v.repair], ['Total', c.total, 1]];
    $('receipt').innerHTML = `<table class="receipt"><caption>Garment acquisition / ${esc($('costName').value) || 'untitled'}</caption><tbody>${rows.map(([n, a, strong]) => `<tr${strong ? ' class="sum"' : ''}><th>${n}</th><td>${money(a, from)}</td><td>${rate ? money(a * rate, to) : 'Enter a rate'}</td></tr>`).join('')}</tbody></table>`;
  }
  function showScenarios() {
    $('costExport').disabled = !saved.length;
    $('scenarios').innerHTML = saved.length ? `<table><caption>Scenarios saved in this browser</caption><thead><tr><th>Scenario</th><th>Confirmed</th><th>Total</th><th>Converted</th><th></th></tr></thead><tbody>${saved.map((s, i) => `<tr><td>${esc(s.name)}</td><td>${money(s.confirmed, s.from)}</td><td>${money(s.total, s.from)}</td><td>${s.rate ? money(s.total * s.rate, s.to) : '—'}</td><td><button data-drop="${i}" aria-label="Remove ${esc(s.name)}">Remove</button></td></tr>`).join('')}</tbody></table>` : '';
    for (const b of $('scenarios').querySelectorAll('[data-drop]')) b.onclick = () => { saved.splice(Number(b.dataset.drop), 1); storage('costs', saved); showScenarios(); };
  }
  for (const id of ['costFrom', 'costTo', 'costRate', 'costName', ...costFields.map(([id]) => 'cost-' + id)]) $(id).oninput = showCost;
  $('costSave').onclick = () => {
    const from = $('costFrom').value, to = $('costTo').value, v = values();
    saved.push({name: $('costName').value.trim() || 'Scenario ' + (saved.length + 1), from, to, rate: from === to ? 1 : Number($('costRate').value) || 0, ...v, ...landedCost(v)});
    storage('costs', saved); showScenarios();
  };
  $('costExport').onclick = () => saveFile('posthype-costs.csv', toCSV(['name', 'from', 'to', 'rate', ...costFields.map(([id]) => id), 'confirmed', 'payment', 'duty', 'tax', 'total'], saved));
  $('costClear').onclick = () => { for (const [id] of costFields) $('cost-' + id).value = ''; showCost(); };
  listMarkets(); listTerms(); buildQuery(); showCost(); showScenarios();
}
