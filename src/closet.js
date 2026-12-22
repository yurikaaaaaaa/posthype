// Personal Archive. Records and photographs live in IndexedDB, a database inside this browser.
const closetFields = [
  ['name', 'Garment name'], ['designer', 'Designer or label'], ['collection', 'Collection'], ['season', 'Season'], ['code', 'Product code'], ['category', 'Category'],
  ['size', 'Size'], ['measurements', 'Measurements'], ['date', 'Purchase date', 'date'], ['currency', 'Currency'], ['price', 'Price', 'number'], ['fees', 'Shipping and fees', 'number'],
  ['wears', 'Times worn', 'number'], ['condition', 'Condition'], ['alterations', 'Alterations'], ['url', 'Source link', 'url'], ['provenance', 'Provenance']
];
const closetStates = ['Owned', 'Grail', 'Watchlist', 'Researching', 'Sold'];
const totalOf = g => (Number(g.price) || 0) + (Number(g.fees) || 0);

function openCloset() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('posthype-closet', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('garments', {keyPath: 'id'});
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
// Runs one action on the store and waits until the browser has finished writing.
async function closetDo(action, mode = 'readonly') {
  const db = await openCloset();
  return new Promise((resolve, reject) => {
    const work = db.transaction('garments', mode), request = action(work.objectStore('garments'));
    work.oncomplete = () => { db.close(); resolve(request?.result); };
    work.onerror = work.onabort = () => { db.close(); reject(work.error); };
  });
}
// Photographs are reduced to 1200 pixels so the database and backup stay manageable.
async function shrinkPhoto(file) {
  const picture = await createImageBitmap(file), scale = Math.min(1, 1200 / Math.max(picture.width, picture.height));
  const canvas = Object.assign(document.createElement('canvas'), {width: Math.round(picture.width * scale), height: Math.round(picture.height * scale)});
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', .82);
}

function closet() {
  screen('Personal Archive', 'A private record of what you own, want or are still trying to identify.', `
    <p class="aside"><b>Back this up.</b> Everything here stays in this browser on this device. Clearing site data, private browsing or a new computer will lose it. Download a backup after every session. Nobody else can see your records, including the owner of this site.</p>
    <div class="tools"><button id="closetNew">Add a garment</button><button id="closetBackup">Download backup</button><label class="button-like">Restore backup<input type="file" id="closetRestore" accept=".json,application/json"></label><button id="closetCSV">Download CSV</button></div><p id="closetMessage" role="status"></p>
    <div class="filters"><label>View<select id="closetView"><option value="">Everything</option>${closetStates.map(s => `<option>${s}</option>`).join('')}<option value="recent">Recently acquired</option></select></label><label>Search<input type="search" id="closetSearch"></label>
    <label>Sort<select id="closetSort"><option value="added">Last added</option><option value="name">Name</option><option value="designer">Designer</option><option value="date">Purchase date</option><option value="total">Total cost</option><option value="priority">Wishlist priority</option></select></label><label>Layout<select id="closetLayout"><option value="list">List</option><option value="timeline">Timeline by season</option></select></label></div>
    <div id="closetStats"></div><p id="closetCount" class="count" role="status"></p><div id="closetList" class="closet"></div>
    <dialog id="closetDialog" aria-labelledby="closetTitle"><form id="closetForm"><h2 id="closetTitle">Garment</h2><div class="filters">
      <label>Status<select name="state">${closetStates.map(s => `<option>${s}</option>`).join('')}</select></label><label>Wishlist priority<select name="priority"><option value="">None</option><option value="1">1, first</option><option value="2">2</option><option value="3">3, someday</option></select></label>
      <label>Identification<select name="standing">${[...ladder].reverse().map(([n]) => `<option>${n}</option>`).join('')}</select></label>
      ${closetFields.map(([id, label, type]) => `<label>${label}<input name="${id}"${type ? ` type="${type}"` : ''}${type === 'number' ? ' min="0" step="any" inputmode="decimal"' : ''}${id === 'name' ? ' required' : ''}${id === 'currency' ? ' list="codes" maxlength="3" placeholder="JPY"' : ''}></label>`).join('')}<datalist id="codes">${currencies.map(c => `<option>${c}</option>`).join('')}</datalist></div>
      <label>Research references<textarea name="references"></textarea></label><label>Notes<textarea name="notes"></textarea></label><label>Photographs<input type="file" id="closetPhotos" accept="image/*" multiple></label><div id="photoList" class="photos"></div>
      <p id="closetError" role="alert"></p><div class="tools"><button>Save</button><button type="button" id="closetCancel">Cancel</button><button type="button" id="closetDelete">Delete</button></div></form></dialog>`);
  let garmentsHere = [], current = null, photos = [];
  const say = text => { $('closetMessage').textContent = text; };
  const form = $('closetForm');
  const photoSafe = p => typeof p === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p);

  function showPhotos() {
    $('photoList').innerHTML = photos.map((p, i) => `<figure><img src="${p}" alt="Photograph ${i + 1}"><button type="button" data-i="${i}">Remove</button></figure>`).join('');
    for (const b of $('photoList').querySelectorAll('button')) b.onclick = () => { photos.splice(Number(b.dataset.i), 1); showPhotos(); };
  }
  function edit(garment) {
    current = garment || {id: crypto.randomUUID?.() || String(Date.now()) + Math.random(), added: new Date().toISOString()};
    photos = [...(current.photos || [])]; form.reset();
    for (const input of form.elements) if (input.name && current[input.name] !== undefined) input.value = current[input.name];
    $('closetTitle').textContent = garment ? garment.name : 'New garment'; $('closetDelete').hidden = !garment; $('closetError').textContent = '';
    showPhotos(); $('closetDialog').showModal();
  }
  function show() {
    const view = $('closetView').value, words = $('closetSearch').value.trim().toLowerCase(), sort = $('closetSort').value;
    const text = g => Object.entries(g).filter(([k]) => k !== 'photos').map(([, v]) => v).join(' ').toLowerCase();
    let found = garmentsHere.filter(g => (!view || g.state === view || view === 'recent' && g.state === 'Owned' && g.date) && text(g).includes(words));
    const compare = {added: (a, b) => (b.added || '').localeCompare(a.added || ''), total: (a, b) => totalOf(b) - totalOf(a), date: (a, b) => (b.date || '').localeCompare(a.date || ''), priority: (a, b) => (a.priority || '9').localeCompare(b.priority || '9')};
    found.sort(view === 'recent' ? compare.date : compare[sort] || ((a, b) => (a[sort] || '').localeCompare(b[sort] || '')));
    const timeline = $('closetLayout').value === 'timeline', year = g => ((g.season || '').match(/(19|20)\d\d/) || [''])[0];
    if (timeline) found.sort((a, b) => (year(a) || '9999').localeCompare(year(b) || '9999'));
    if (view === 'recent') found = found.slice(0, 12);
    $('closetCount').textContent = found.length + ' of ' + garmentsHere.length + ' garments';
    $('closetList').innerHTML = found.map(g => `${timeline ? `<h4 class="year">${year(g) || 'Season unknown'}</h4>` : ''}<article>${photoSafe(g.photos?.[0]) ? `<img src="${g.photos[0]}" alt="">` : '<div class="nophoto">No photograph</div>'}<div><small>${esc(g.state)}${g.priority ? ' · priority ' + esc(g.priority) : ''} · ${esc(g.standing || 'Unverified')}</small><h4>${esc(g.name)}</h4><p>${esc([g.designer, g.collection, g.season, g.size && 'size ' + g.size].filter(Boolean).join(', '))}</p>${totalOf(g) ? `<p>${esc(g.currency || '')} ${totalOf(g).toLocaleString('en')} in total${Number(g.wears) ? `, ${(totalOf(g) / g.wears).toFixed(2)} per wear` : ''}</p>` : ''}<button data-id="${esc(g.id)}">Open</button></div></article>`).join('') || `<p>${garmentsHere.length ? 'Nothing matches this view.' : 'No garments yet. Start with something you already wear.'}</p>`;
    for (const b of $('closetList').querySelectorAll('button')) b.onclick = () => edit(garmentsHere.find(g => g.id === b.dataset.id));
    const spent = {};
    for (const g of garmentsHere) if (['Owned', 'Sold'].includes(g.state) && totalOf(g)) (spent[g.currency || 'No currency'] ||= []).push(totalOf(g));
    $('closetStats').innerHTML = garmentsHere.length ? `<p class="stats">${closetStates.map(s => `${s} ${garmentsHere.filter(g => g.state === s).length}`).join(' · ')}${Object.entries(spent).map(([c, list]) => `<br>Spent in ${esc(c)}: ${list.reduce((a, b) => a + b, 0).toLocaleString('en')} on ${list.length}`).join('')}</p>` : '';
  }
  async function load() {
    try { garmentsHere = await closetDo(s => s.getAll()); show(); }
    catch { say('This browser is blocking its local database, so records cannot be saved. Private browsing often does this.'); show(); }
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const record = {...current, ...Object.fromEntries([...new FormData(form)].filter(([k]) => k)), photos};
    if (record.url && !/^https?:\/\//i.test(record.url)) { $('closetError').textContent = 'The source link must start with http:// or https://'; return; }
    record.currency = (record.currency || '').toUpperCase();
    try { await closetDo(s => s.put(record), 'readwrite'); $('closetDialog').close(); say('Saved. Remember to download a backup.'); await load(); }
    catch { $('closetError').textContent = 'Could not save. The browser may be out of space. Try fewer photographs.'; }
  };
  $('closetPhotos').onchange = async () => {
    for (const file of $('closetPhotos').files) { try { photos.push(await shrinkPhoto(file)); } catch { $('closetError').textContent = file.name + ' could not be read as an image.'; } }
    $('closetPhotos').value = ''; showPhotos();
  };
  $('closetDelete').onclick = async () => { if (!confirm('Delete this record and its photographs from this browser?')) return; await closetDo(s => s.delete(current.id), 'readwrite'); $('closetDialog').close(); say('Deleted.'); load(); };
  $('closetCancel').onclick = () => $('closetDialog').close();
  $('closetNew').onclick = () => edit();
  $('closetBackup').onclick = () => { saveFile('posthype-closet.json', JSON.stringify({format: 'posthype-closet', version: 1, garments: garmentsHere})); say('Backup downloaded with ' + garmentsHere.length + ' garments.'); };
  $('closetCSV').onclick = () => saveFile('posthype-closet.csv', toCSV(['state', 'priority', 'standing', ...closetFields.map(([id]) => id), 'total', 'references', 'notes'], garmentsHere.map(g => ({...g, total: totalOf(g)}))));
  $('closetRestore').onchange = async () => {
    const file = $('closetRestore').files[0]; $('closetRestore').value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.format !== 'posthype-closet' || !Array.isArray(data.garments) || !data.garments.every(g => g && typeof g.id === 'string' && typeof g.name === 'string')) throw Error();
      const replaced = data.garments.filter(g => garmentsHere.some(h => h.id === g.id)).length;
      if (replaced && !confirm(replaced + ' records already exist here and will be replaced by the backup. Continue?')) return;
      await closetDo(s => { for (const g of data.garments) s.put({...g, photos: (g.photos || []).filter(photoSafe)}); }, 'readwrite');
      await load(); say('Restored ' + data.garments.length + ' garments.');
    } catch { say('That file is not a POSTHYPE closet backup. Nothing was changed.'); }
  };
  for (const id of ['closetView', 'closetSearch', 'closetSort', 'closetLayout']) $(id).oninput = show;
  load();
}
