const search = document.querySelector('#search');
const category = document.querySelector('#category');
const sort = document.querySelector('#sort');
const count = document.querySelector('#result-count');
const entries = document.querySelector('#entries');
const dialog = document.querySelector('dialog');
let terms = [];

// Keep text from the database separate from HTML markup.
function element(tag, text, className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function termLink(term, text) {
  const link = element('a', text);
  link.href = '#' + term.id;
  return link;
}

function render() {
  // The homepage features the original three records in catalogue order.
  let visible = terms.slice(0, 3);
  if (search) {
    const query = search.value.trim().toLowerCase();
    visible = terms.filter(term => {
      const text = [term.word, term.definition, term.category].join(' ').toLowerCase();
      return (!category.value || term.category === category.value) && text.includes(query);
    });
    visible.sort((a, b) => Number(sort.value) * a.word.localeCompare(b.word, 'en'));
    count.textContent = visible.length + (visible.length === 1 ? ' entry found' : ' entries found');
  }

  entries.replaceChildren();
  if (!visible.length) entries.textContent = 'Try another word or choose All categories.';
  for (const term of visible) {
    const article = element('article', '');
    const link = termLink(term, '');
    link.append(element('small', term.id + '  /  ' + term.category),
      element('h3', term.word), element('p', term.definition), element('small', term.status));
    article.append(link);
    entries.append(article);
  }
}

// A URL fragment identifies an entry, so Back and shared links work.
function showEntry() {
  const term = terms.find(item => item.id === location.hash.slice(1));
  if (!term) {
    dialog.close();
    return;
  }
  const detail = document.querySelector('#detail');
  const title = element('h2', term.word);
  title.id = 'term';
  detail.replaceChildren(element('small', term.id + ' / ' + term.status), title,
    element('small', term.partOfSpeech + ' / ' + term.category), element('p', term.definition));
  const fields = [
    ['Pronunciation', term.pronunciation], ['Critical reading', term.interpretation],
    ['Illustrative usage', term.examples.join(' ')], ['Etymology', term.etymology],
    ['Earliest documented use', term.earliestUsage], ['Historical context', term.historicalContext],
    ['Sources', term.sources.join(' · ') || 'Awaiting verification.']
  ];
  for (const [label, value] of fields) {
    if (value) detail.append(element('small', label), element('p', value));
  }
  detail.append(element('small', 'Related terms'));
  for (const word of term.related) {
    const related = terms.find(item => item.word === word);
    if (related) detail.append(termLink(related, word + ' →'));
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  if (terms.some(term => '#' + term.id === location.hash)) {
    history.replaceState(null, '', location.pathname + location.search);
  }
});

async function loadLexicon() {
  try {
    const response = await fetch('lexicon.json');
    if (!response.ok) throw new Error(response.statusText);
    terms = await response.json();
    if (!terms.length) throw new Error('Empty catalogue');
    if (search) {
      const categories = new Set(terms.map(term => term.category));
      for (const name of [...categories].sort()) category.add(new Option(name, name));
      search.addEventListener('input', render);
      category.addEventListener('change', render);
      sort.addEventListener('change', render);
      if (location.hash === '#search') search.focus();
    }
    render();
    showEntry();
    window.addEventListener('hashchange', showEntry);
  } catch (error) {
    console.error(error);
    if (count) count.textContent = '';
    entries.textContent = 'The lexicon could not load. Please refresh or try again later.';
  }
}
loadLexicon();
