// Hype Index: Wikipedia pageviews included with the site, or a Google Trends file you import.
if (view === 'index' && window.Chart && window.Papa) {
  const csv = $('csv'), problem = $('problem');
  let plot, current = null; // current = {rows, title, unit}
  let marks = storage('annotations') || [];
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const short = n => n < 1 && n > 0 ? '<1' : n.toLocaleString('en', {maximumFractionDigits: n < 10 ? 1 : 0});
  // Each point becomes the average of itself and the points just before it.
  const rolling = (data, size) => data.map((_, i) => i < size - 1 ? null : mean(data.slice(i - size + 1, i + 1)));

  function measures(data, labels) {
    const peak = Math.max(...data), at = data.indexOf(peak), average = mean(data);
    const early = mean(data.slice(0, 3)), late = mean(data.slice(-3));
    const spread = Math.sqrt(mean(data.map(n => (n - average) ** 2)));
    let low = peak, gain = 0, when = '';
    for (let i = at + 1; i < data.length; i++) { low = Math.min(low, data[i]); if (data[i] - low > gain) { gain = data[i] - low; when = labels[i]; } }
    return [short(peak) + ', ' + labels[at], data.length < 6 || !early ? 'Too few points' : (late >= early ? '+' : '') + Math.round((late / early - 1) * 100) + '%',
      average ? Math.round(100 * spread / average) + '%' : '—', peak ? data.filter(n => n >= peak / 2).length + ' of ' + data.length : '—', gain ? '+' + short(gain) + ' by ' + when : 'None'];
  }
  function selection() {
    const [header, ...rows] = current.rows;
    return [header, ...rows.filter(r => r[0] >= $('from').value && r[0] <= $('until').value)];
  }
  function draw() {
    let [header, ...rows] = selection(); const size = Number($('smooth').value);
    if (!rows.length) { problem.textContent = 'The start date is after the end date.'; return; }
    problem.textContent = '';
    const labels = rows.map(r => r[0]), colors = ['#171717', '#66665e', '#393936', '#777770', '#292927'];
    const datasets = header.slice(1).map((label, i) => {
      const data = rows.map(r => r[i + 1]);
      return {label, data: size > 1 ? rolling(data, size) : data, borderColor: colors[i], borderDash: [[], [8, 4], [2, 3], [12, 3, 2, 3], [5, 5]][i], borderWidth: 2, pointRadius: data.length > 36 ? 0 : 2};
    });
    const notes = marks.filter(m => labels.includes(m.date));
    // A small Chart.js plugin draws a vertical line for each note and a paper color behind the graph.
    const marker = {id: 'marks', beforeDraw(chart) { const {ctx} = chart; ctx.save(); ctx.fillStyle = '#f2f0e9'; ctx.fillRect(0, 0, chart.width, chart.height); ctx.restore(); },
      afterDraw(chart) { const {ctx, chartArea: a, scales: {x}} = chart; ctx.save(); ctx.strokeStyle = '#8c1d18'; ctx.fillStyle = '#8c1d18'; ctx.font = '12px sans-serif'; notes.forEach((m, i) => { const at = x.getPixelForValue(labels.indexOf(m.date)); ctx.beginPath(); ctx.moveTo(at, a.top); ctx.lineTo(at, a.bottom); ctx.stroke(); ctx.fillText(String(i + 1), at + 4, a.top + 12); }); ctx.restore(); }};
    plot?.destroy();
    plot = new Chart($('chart'), {type: 'line', data: {labels, datasets}, plugins: [marker], options: {animation: false, maintainAspectRatio: false, interaction: {mode: 'index', intersect: false}, scales: {y: {min: 0, max: current.unit === 'index' ? 100 : undefined}, x: {ticks: {maxTicksLimit: 8}}}}});
    $('dataset').textContent = current.title + (size > 1 ? ' · rolling average of ' + size + ' points' : '');
    $('peaks').innerHTML = '<div class="scroll"><table><thead><tr><th>Series</th><th>Peak</th><th>Growth</th><th>Volatility</th><th>Persistence</th><th>Largest rebound</th></tr></thead><tbody>' + header.slice(1).map((label, i) => `<tr><th>${esc(label)}</th>${measures(rows.map(r => r[i + 1]), labels).map(t => `<td>${esc(t)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
    $('markDate').replaceChildren(...labels.map(l => new Option(l, l)));
    $('markList').replaceChildren(...notes.map((m, i) => { const li = make('li', (i + 1) + '. ' + m.date + ' ' + m.text + ' '), b = make('button', 'Remove'); b.onclick = () => { marks = marks.filter(x => x !== m); storage('annotations', marks); draw(); }; li.append(b); return li; }));
  }
  function use(rows, title, unit) {
    current = {rows, title, unit}; const dates = rows.slice(1).map(r => r[0]);
    for (const id of ['from', 'until']) $(id).replaceChildren(...dates.map(d => new Option(d, d)));
    $('until').value = dates.at(-1); draw();
  }
  function demo() {
    csv.value = '';
    use([['Month', 'Gorpcore', 'Normcore', 'Blokecore'], ['2024-01', 18, 48, 8], ['2024-02', 25, 40, 13], ['2024-03', 32, 45, 15], ['2024-04', 50, 35, 26], ['2024-05', 46, 28, 48], ['2024-06', 38, 31, 75], ['2024-07', 51, 28, 100], ['2024-08', 64, 23, 76], ['2024-09', 68, 25, 54], ['2024-10', 86, 24, 35], ['2024-11', 79, 30, 29], ['2024-12', 93, 26, 20]], 'Demonstration data · invented', 'index');
  }
  csv.onchange = async () => {
    const file = csv.files[0]; if (!file) return;
    try {
      if (file.size > 1000000) throw Error();
      const parsed = Papa.parse(await file.text(), {delimiter: ',', skipEmptyLines: 'greedy'});
      if (csv.files[0] !== file) return;
      const rows = parsed.data.map(r => r.map(c => c.trim())), start = rows.findIndex(r => /^(day|week|month|year|date|hour)$/i.test(r[0])), header = rows[start];
      if (parsed.errors.length || !header || header.length < 2 || header.length > 6 || header.includes('') || rows.length - start < 3) throw Error();
      const values = rows.slice(start + 1);
      for (const row of values) {
        if (row.length !== header.length || !/^\d{4}([-/ T]|$)/.test(row[0])) throw Error();
        for (let i = 1; i < row.length; i++) { if (!/^(<1|100|\d{1,2})$/.test(row[i])) throw Error(); row[i] = row[i] === '<1' ? .5 : Number(row[i]); }
      }
      use([header, ...values], 'Your file · ' + file.name, 'index');
    } catch { problem.textContent = 'Import failed. Check the English CSV format, values and 1 MB limit.'; }
  };
  $('demo').onclick = demo;
  const months = Array.from({length: 24}, (_, i) => (2024 + Math.floor(i / 12)) + '-' + String(i % 12 + 1).padStart(2, '0'));
  const choices = readership.map(([id, url], i) => {
    const name = id.replaceAll('_', ' '), input = Object.assign(make('input'), {type: 'checkbox', checked: i < 2}), label = make('label');
    label.append(input, name); $('series').append(label); $('sources').append(Object.assign(make('a', name), {href: url})); return input;
  });
  const tableFor = series => [['Month', ...series.map(r => r[0].replaceAll('_', ' '))], ...months.map((m, i) => [m, ...series.map(r => r[2][i])])];
  $('wiki').onclick = () => {
    const picked = readership.filter((_, i) => choices[i].checked);
    if (!picked.length || picked.length > 5) { problem.textContent = 'Choose one to five titles.'; return; }
    csv.value = ''; use(tableFor(picked), 'English Wikipedia · monthly pageviews · 2024–25', 'views');
  };
  $('downloadData').onclick = () => saveFile('wikipedia-2024-2025.csv', Papa.unparse(tableFor(readership)));
  $('downloadShown').onclick = () => saveFile('posthype-hype-index.csv', Papa.unparse(selection(), {escapeFormulae: true}));
  $('downloadGraph').onclick = () => { const a = make('a'); a.download = 'posthype-hype-index.png'; a.href = plot.toBase64Image(); a.click(); };
  $('addMark').onclick = () => { const text = $('markText').value.trim(); if (!text) return; marks.push({date: $('markDate').value, text}); marks.sort((a, b) => a.date.localeCompare(b.date)); storage('annotations', marks); $('markText').value = ''; draw(); };
  $('from').onchange = $('until').onchange = $('smooth').onchange = draw;
  $('wiki').click();
} else if (view === 'index') { $('problem').textContent = 'The graph could not load. Check your connection to jsDelivr.'; }
