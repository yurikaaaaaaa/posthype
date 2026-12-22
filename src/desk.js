// Identification Desk, Fit Lab and garment care.
const ladder = [
  ['Documented provenance', 'A receipt, a dated photograph or a named previous owner connects this exact garment to a place and time.'],
  ['Professional opinion', 'A specialist has examined it. Write down who, when and what they looked at.'],
  ['Consistent with known examples', 'Labels, fabric and construction match dated pieces. This is good evidence and still not proof.'],
  ['Seller’s claim', 'Somebody with something to sell says so.'],
  ['Unverified', 'Nobody has checked yet.']
];
function identify() {
  screen('Identification Desk', 'Work out what a garment is before you work out what it is worth.', `
    <section><h3>How sure are you?</h3><ol class="steps ladder">${ladder.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol>
      <p>Photographs and one label can never guarantee authenticity. Nothing on this page does either.</p></section>
    <section><h3>What to record</h3><p>Main label, size label, care label, product code, fabric composition, country of manufacture, zips, buttons, stitch types, measurements, and the seller’s exact words. Photograph the inside before the outside.</p>
      <p>A product code follows its own label’s system. No general decoder works, and none is offered here.</p></section>
    <section id="checks"><h3>Checklist</h3><div class="filters"><label>What are you asking?<select id="checkType">${identification.map((c, i) => `<option value="${i}">${c.name}</option>`).join('')}</select></label><label>Garment<input id="checkName" placeholder="Black waxed jeans, size 2"></label></div>
      <div id="checkList"></div><label>Where it stands<select id="checkLevel">${[...ladder].reverse().map(([n]) => `<option>${n}</option>`).join('')}</select></label>
      <label>Research notes<textarea id="checkNotes"></textarea></label><div class="tools"><button id="checkSave">Download notes</button><button id="checkClear">Start again</button></div><p id="checkState" class="count" role="status"></p>
      <p>Notes stay in this browser. Sellers’ names and addresses do not belong in them.</p></section>`);
  const fields = ['checkName', 'checkLevel', 'checkNotes'];
  let data = storage('desk') || {};
  function show() {
    const type = identification[$('checkType').value], ticked = data.ticked?.[type.name] || [];
    $('checkList').innerHTML = type.checks.map((c, i) => `<label class="tick"><input type="checkbox" value="${i}"${ticked.includes(i) ? ' checked' : ''}> ${c}</label>`).join('');
    for (const box of $('checkList').querySelectorAll('input')) box.onchange = keep;
    count();
  }
  const picked = () => [...$('checkList').querySelectorAll('input:checked')].map(b => Number(b.value));
  const count = () => { $('checkState').textContent = picked().length + ' of ' + identification[$('checkType').value].checks.length + ' steps done. Finishing the list does not prove anything by itself.'; };
  function keep() {
    data = {...data, ...Object.fromEntries(fields.map(f => [f, $(f).value])), ticked: {...data.ticked, [identification[$('checkType').value].name]: picked()}};
    storage('desk', data); count();
  }
  for (const f of fields) { if (data[f]) $(f).value = data[f]; $(f).oninput = keep; }
  $('checkType').onchange = show;
  $('checkSave').onclick = () => {
    const lines = identification.flatMap(t => (data.ticked?.[t.name] || []).length ? ['', t.name, ...t.checks.map((c, i) => (data.ticked[t.name].includes(i) ? '[x] ' : '[ ] ') + c)] : []);
    saveFile('posthype-identification.txt', [$('checkName').value || 'Unnamed garment', 'Standing: ' + $('checkLevel').value, ...lines, '', 'Notes', $('checkNotes').value].join('\n'));
  };
  $('checkClear').onclick = () => { if (!confirm('Clear the checklist and notes in this browser?')) return; data = {}; storage('desk', data); $('checkName').value = $('checkNotes').value = ''; $('checkLevel').selectedIndex = 0; show(); };
  show();
}

// Each drawing is a flat outline. A line is [number, x1, y1, x2, y2] in a 300 by 320 box.
const topLines = {'Shoulder width': [1, 95, 40, 205, 40], 'Chest width': [2, 88, 115, 212, 115], 'Back length': [3, 150, 34, 150, 290], 'Sleeve length': [4, 205, 40, 268, 210]};
const legLines = {'Waist': [1, 95, 30, 205, 30], 'Front rise': [2, 150, 34, 150, 110], 'Back rise': [3, 162, 28, 162, 110], 'Thigh': [4, 84, 118, 146, 118], 'Knee': [5, 78, 200, 134, 200], 'Inseam': [6, 150, 114, 130, 295], 'Outseam': [7, 92, 34, 66, 295], 'Leg opening': [8, 66, 300, 128, 300]};
const bootLines = {'Outsole length': [1, 60, 290, 240, 290], 'Outsole width': [2, 176, 274, 240, 274], 'Shaft height': [3, 70, 60, 70, 250], 'Shaft opening': [4, 70, 55, 140, 55]};
const shapes = {
  long: 'M110 34 Q150 52 190 34 L215 48 L280 215 L250 226 L212 120 L212 290 L88 290 L88 120 L50 226 L20 215 L85 48 Z',
  short: 'M110 34 Q150 52 190 34 L215 48 L262 120 L230 138 L212 112 L212 290 L88 290 L88 112 L70 138 L38 120 L85 48 Z',
  legs: 'M92 28 L208 28 L236 298 L172 298 L150 114 L128 298 L64 298 Z',
  boot: 'M68 52 L142 52 L148 190 Q180 212 224 228 Q246 240 242 280 L60 280 L66 230 Z'
};
const fitTypes = {'T-shirt': [{...topLines, 'Sleeve length': [4, 215, 48, 246, 129]}, 'short'], 'Shirt': [topLines, 'long'], 'Knitwear': [topLines, 'long'], 'Jacket': [topLines, 'long'], 'Outerwear': [topLines, 'long'], 'Jeans': [legLines, 'legs'], 'Trousers': [legLines, 'legs'], 'Boots': [bootLines, 'boot']};
const fitAdvice = {
  'T-shirt': 'Jersey stretches and shrinks. Ask whether the listing was measured after washing.', 'Shirt': 'Check the collar as well. It is hard to alter.',
  'Knitwear': 'Knits relax. Two people measuring one sweater can differ by a couple of centimeters.', 'Jacket': 'Shoulders are the hardest part to alter. Sleeves are easier, unless the cuffs have working buttons.',
  'Outerwear': 'Measure your own coat over the clothes you wear under it.', 'Jeans': 'A 1 cm difference across the flat waist is 2 cm around the body. Raw denim may shrink and then stretch.',
  'Trousers': 'Look for spare cloth in the hem and the back seam before planning alterations.', 'Boots': 'Outsole length is not foot length. Lasts differ between makers.'
};
function fit() {
  screen('Fit Lab', 'Lay a garment you own flat. Compare it with the one in the listing.', `
    <div class="filters"><label>Garment<select id="fitType">${Object.keys(fitTypes).map(t => `<option>${t}</option>`).join('')}</select></label><label>Unit<select id="fitUnit"><option value="cm">Centimeters</option><option value="in">Inches</option></select></label><label>Fabric<select id="fitStretch"><option value="0">No stretch</option><option value="1">Some stretch</option></select></label><label>Your measuring error<select id="fitError"><option value="0.5">0.5 cm</option><option value="1" selected>1 cm</option><option value="2">2 cm</option></select></label></div>
    <div class="spread fit"><div id="fitDrawing"></div><div><table id="fitTable"><thead><tr><th>Measurement</th><th>Yours</th><th>Listing</th><th>Difference</th></tr></thead><tbody></tbody></table></div></div>
    <p id="fitAdvice"></p><div class="tools"><button id="fitSave">Save my garment</button><button id="fitClear">Clear</button><span id="fitState" role="status"></span></div>
    <section><h3>Measuring flat</h3><p>Close every button and zip. Smooth the cloth without pulling. Measure straight across, then double a width to get the circumference. Shoulder width runs from seam to seam. The inseam runs from the crotch seam to the hem.</p>
      <p>Sellers measure in different ways. A waist can be taken along the curve of the waistband or straight across. If a number matters, ask for a photograph with the tape in place.</p>
      <p>Similar numbers do not guarantee a similar fit. Cut, cloth and your own preference are not in the table. This page has no size chart for any label, because none of the ones circulating online has been checked.</p></section>
    <section><h3>Convert</h3><div class="filters"><label>Centimeters<input type="number" step="any" id="toIn"></label><label>Inches<input type="number" step="any" id="toCm"></label></div></section>`);
  let unit = 'cm';
  const rows = () => [...$('fitTable').tBodies[0].rows];
  function draw() {
    const [lines, shape] = fitTypes[$('fitType').value], mine = (storage('fit') || {})[$('fitType').value] || {};
    $('fitDrawing').innerHTML = `<svg viewBox="0 0 300 320" role="img" aria-label="Flat drawing with numbered measuring lines"><path d="${shapes[shape]}" fill="none" stroke="currentColor" stroke-width="2"/>${Object.values(lines).map(([n, a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}" stroke="currentColor" stroke-dasharray="5 4"/><circle cx="${(a + c) / 2}" cy="${(b + d) / 2}" r="10" fill="var(--paper)" stroke="currentColor"/><text x="${(a + c) / 2}" y="${(b + d) / 2 + 4}" text-anchor="middle" font-size="12" fill="currentColor">${n}</text>`).join('')}</svg>`;
    $('fitTable').tBodies[0].innerHTML = Object.entries(lines).map(([name, [n]]) => `<tr data-name="${name}"><th>${n}. ${name}</th><td><input type="number" min="0" step="any" inputmode="decimal" aria-label="Your ${name}" value="${mine[name] ? +(unit === 'cm' ? mine[name] : mine[name] / 2.54).toFixed(2) : ''}"></td><td><input type="number" min="0" step="any" inputmode="decimal" aria-label="Listing ${name}"></td><td></td></tr>`).join('');
    for (const i of $('fitTable').querySelectorAll('input')) i.oninput = compare;
    $('fitAdvice').textContent = fitAdvice[$('fitType').value]; compare();
  }
  function compare() {
    const error = Number($('fitError').value) / (unit === 'cm' ? 1 : 2.54);
    for (const row of rows()) {
      const [a, b] = [...row.querySelectorAll('input')].map(i => Number(i.value));
      const gap = b - a, soft = $('fitStretch').value === '1' && gap < 0;
      row.cells[3].textContent = !a || !b ? '—' : (gap > 0 ? '+' : '') + gap.toFixed(1) + ' ' + unit + (Math.abs(gap) <= error + 1e-9 ? ', within error' : gap > 0 ? ', larger' : soft ? ', smaller, may stretch' : ', smaller');
    }
  }
  $('fitType').onchange = draw; $('fitError').onchange = $('fitStretch').onchange = compare;
  $('fitUnit').onchange = () => {
    const next = $('fitUnit').value;
    for (const i of $('fitTable').querySelectorAll('input')) if (i.value) i.value = +(next === 'in' ? i.value / 2.54 : i.value * 2.54).toFixed(2);
    unit = next; compare();
  };
  $('fitSave').onclick = () => {
    const mine = Object.fromEntries(rows().map(r => [r.dataset.name, Number(r.querySelector('input').value) * (unit === 'cm' ? 1 : 2.54)]).filter(([, v]) => v));
    $('fitState').textContent = storage('fit', {...storage('fit'), [$('fitType').value]: mine}) ? 'Saved in this browser.' : 'Storage is unavailable in this browser.';
  };
  $('fitClear').onclick = () => { for (const i of $('fitTable').querySelectorAll('input')) i.value = ''; compare(); };
  $('toIn').oninput = () => { $('toCm').value = $('toIn').value ? +($('toIn').value / 2.54).toFixed(2) : ''; };
  $('toCm').oninput = () => { $('toIn').value = $('toCm').value ? +($('toCm').value * 2.54).toFixed(2) : ''; };
  draw();
}

function carePage() {
  screen('Garment care', 'Keeping old clothes wearable, or at least intact.', `
    <p>Read the care label first. If a garment is fragile, valuable or historically important, ask a textile conservator before cleaning it. Museums aim to keep an object unchanged. You may prefer to wear yours.</p>
    <div class="filters"><label>Show<select id="careGroup"><option value="">Materials and problems</option><option value="Material">Materials</option><option value="Problem">Problems</option></select></label><label>Search<input type="search" id="careSearch" placeholder="sticky, leather, moth…"></label></div>
    <p id="careCount" class="count" role="status"></p><div id="careList" class="ledger two"></div>
    <p>Each note says what it rests on. <b>Conservation guidance</b> follows museum or conservation sources, read partly through search summaries. <b>General advice</b> is common practice without a source yet. <b>Follow the maker</b> means the finish differs between brands.</p>`);
  const show = () => {
    const words = $('careSearch').value.trim().toLowerCase(), found = care.filter(c => (!$('careGroup').value || c.group === $('careGroup').value) && (c.name + ' ' + c.note).toLowerCase().includes(words));
    $('careCount').textContent = found.length + ' of ' + care.length + ' notes';
    $('careList').innerHTML = found.map(c => `<article><small>${c.group} · ${c.basis}</small><h4>${c.name}</h4><p>${c.note}</p>${c.sources.length ? `<p class="cite">${sourceLinks(c.sources)}</p>` : ''}</article>`).join('') || '<p>No note matches.</p>';
  };
  $('careGroup').oninput = $('careSearch').oninput = show; show();
}
