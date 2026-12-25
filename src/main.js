const page = new URLSearchParams(location.search).get('page');
const pageNames = ['lexicon','archive','field','books','journal','lab','objects','modern','brands','map','years','acquire','identify','fit','care','closet','prices','ballhog','about','review','fieldwork','study'];
const view = pageNames.includes(page) ? page : 'index';
const template = document.getElementById(view+'-view');
document.getElementById('mount').append(template?template.content.cloneNode(true):document.createElement('main'));
document.getElementById('paper').onclick=()=>window.print();
for(const a of document.querySelectorAll('nav a'))if(a.search==='?page='+view)a.setAttribute('aria-current','page');
// data/reviews.json lists the entries a person has checked. The Sign-off desk (?page=review) writes the lines.
// All evidence for one entry, oldest first. Dates written year-first sort correctly as text.
const evidenceFor = id => evidence.filter(e => e.term === id).sort((a,b) => a.date.localeCompare(b.date));
const referencesFor = id => references.filter(r => r.term === id);

// A headline listed on Wikipedia shows that a word was used. It says little about the meaning, so it does not count here.
const publicationsFor = id => new Set([...referencesFor(id).map(r => r.work), ...evidenceFor(id).filter(e => e.via !== 'Wikipedia').map(e => e.publication)]);

// The status is worked out from the records, so nobody can forget to update it.
function statusOf(id) {
  const publications = publicationsFor(id);
  if (!publications.size) return 'Draft';
  const reviewed = reviews.some(r => r.term === id && r.by && r.date);
  return reviewed && publications.size >= 2 ? 'Verified' : 'Partially verified';
}
for (const term of vocabulary) term.status = statusOf(term.id);

// Mistakes in the lists above are reported in the browser console (F12).
for (const r of references) {
  if (!vocabulary.some(t => t.id === r.term) || !r.quote || !r.work || !/^https:\/\//.test(r.url)) console.warn('Reference needs fixing:', r);
}
for (const e of evidence) {
  const problems = [];
  if (!vocabulary.some(t => t.id === e.term)) problems.push('unknown term id');
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(e.date)) problems.push('date must be YYYY, YYYY-MM or YYYY-MM-DD');
  if (!['use','quoted','account'].includes(e.kind)) problems.push('unknown kind');
  if (e.kind === 'quoted' && !e.via) problems.push('quoted records need via');
  for (const field of ['quote','author','title','publication']) if (!e[field]) problems.push('missing ' + field);
  if (!/^https:\/\//.test(e.url)) problems.push('url must start with https://');
  if (problems.length) console.warn('Evidence record needs fixing:', problems.join(', '), e);
}

const runway = 'https://www.vogue.com/fashion-shows/';
const collections = [
  ['Helmut Lang','Spring 1998','spring-1998-ready-to-wear/helmut-lang','Pleats and folded strips sit alongside flat slippers and flower-like belt bags.','How much ornament can a minimalist label absorb?','Silhouette','049'],
  ['Raf Simons','Fall 2001','fall-2001-menswear/raf-simons','Oversized bombers and scarves obscure faces and change the proportions of bodies.','When does protection from the cold begin to read as defiance?','Layering','050'],
  ['Maison Margiela','Spring 2009','spring-2009-ready-to-wear/maison-martin-margiela','The house marked its twentieth anniversary amid speculation about Martin Margiela’s departure.','Who gets to define a house’s legacy as its founder steps away?','Archive','002'],
  ['Undercover','Fall 2018','fall-2018-menswear/undercover','Jun Takahashi and Takahiro Miyashita staged a shared finale with opposing groups in black and white.','How can a group announce allegiance using only a silhouette?','Darkwear','008'],
  ['Junya Watanabe','Fall 2022','fall-2022-menswear/junya-watanabe','The collaboration with Jay Kay brought textile motifs from several communities into patchworked jackets.','Whose names appear in the credits when designers borrow patterns?','Bricolage','018'],
  ['Martine Rose','Spring 2023','spring-2023-menswear/martine-rose','Rose staged a show beneath a Vauxhall arch, drawing attention to London nightlife.','Who gets access when a club space becomes a runway?','Underground','020']
];
// Collection, Vogue season slug, observation, question and vocabulary record.
const spring = [
 ['Comme des Garçons','rcomme-des-garcons','Rei Kawakubo put tartan, hibiscus and neon graphics across bulbous forms.','If you drew only the outer edge, could you tell which way the model faced?',49],
 ['Yohji Yamamoto','ryohji-yamamoto','Double Y chain belts and two-tone shoes punctuate familiar silhouettes.','Where does a signature end and a logo begin?',82],
 ['Dries Van Noten','mdries-van-noten','Compare the jackets in looks 23 and 52. Both meet sequined shorts, with different traces of wear.','What makes one jacket look as if somebody has already lived in it?',37],
 ['Prada','rprada','Printed fringe breaks floral shirts into moving strips.','Pause on a single flower. How much of it survives a step?',119],
 ['Miu Miu','rmiu-miu','Coats sit over nightwear. Some saddle shoes are left unbuckled.','What distinguishes getting dressed in a hurry from performing haste?',50],
 ['Rick Owens','mrick-owens','Broad shoulders and flared ankles pull the eye away from a narrow middle.','Cover the shoes. Does the upper body still look as wide?',49],
 ['Kenzo','mkenzo','Nigo brought the wide pleats of hakama into shorts and crossed a pinstripe jacket like a kimono.','How far can the hem rise before a viewer loses the reference?',132],
 ['Chanel','rchanel','Tweed caftans share the runway with swimwear and blanket-like capes.','Which fabric gives away the house first?',92],
 ['Loewe','mloewe','Crystal surfaces catch the light as the proportions of the body stretch.','Which effects would disappear under a different ceiling?',49],
 ['Louis Vuitton','mlouis-vuitton','Pharrell Williams moved between knits, jacquard suiting and a leather bomber.','Find one motif that changes scale as it crosses materials.',119],
 ['Diesel','rdiesel','Glenn Martens showed shredded denim and areas thinned by devoré in the rain.','Where would ordinary use have worn through the cloth first?',37],
 ['Gucci','rgucci','A striped ribbon sits inside the opening charcoal coat.','Who sees the stripe when the coat is buttoned?',10],
 ['Sacai','rsacai','Slashes at the pockets of a loose jacket expose skin.','Where would your hand go if you reached for your keys?',105],
 ['Y-3','my-3','Yohji Yamamoto and adidas share authorship here. Compare the collection with Yamamoto’s own label in the same season.','Try identifying the sportswear partner without using the stripes.',82],
 ['Issey Miyake','rissey-miyake','Satoshi Kondo uses the movement of hips and shoulders to give fabric volume.','Which folds would vanish if you laid the garment flat?',70],
 ['Balenciaga','rbalenciaga','BFRND scored the show and appeared in its final wedding dress.','How does hearing the wearer’s work change the last look?',145],
 ['Rhude','mrhude','Strawberry, navy, cream and sky blue run through Rhuigi Villaseñor’s palette.','Which leisure activities does that palette suggest to you?',44],
 ['Valentino','mvalentino','Printed words travel across a black suit and the front of jeans.','Does the sentence address the wearer or the person opposite?',81],
 ['Fendi','rfendi','Kim Jones hid visible fastenings on mohair tailoring, including skirts.','How would a viewer reconstruct the act of putting it on?',110]
].map(([name,slug,copy,q,id])=>[name,'Spring 2024','spring-2024-'+(slug[0]==='m'?'menswear/':'ready-to-wear/')+slug.slice(1),copy,q,vocabulary[id-1].word,String(id).padStart(3,'0')]);

collections.push(...spring);

// Only curated catalogue content goes into HTML templates.
// Reader-supplied text is rendered with textContent.
const $ = id=>document.getElementById(id);
const make = (tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const number = n=>String(n).padStart(3,'0');
const termURL = n=>'?page=lexicon#'+number(n);
const termRef = n=>'<a href="'+termURL(n)+'">'+vocabulary[n-1].word+'</a>';
const root = document.querySelector('main');
function saveFile(name,text){
  const a=make('a');
  a.download=name;
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function storage(key,value){
  try{
    if(value!==undefined)localStorage.setItem('posthype-'+key,JSON.stringify(value));
    return JSON.parse(localStorage.getItem('posthype-'+key));
  }catch{return null}
}
function remember(t){
  const ids=storage('recent')||[];
  if(t)storage('recent',[t.id,...ids.filter(id=>id!==t.id)].slice(0,10));
  if($('recent')){
    $('recent').replaceChildren();
    for(const id of storage('recent')||[]){
      const item=vocabulary.find(x=>x.id===id);
      if(item)$('recent').append(Object.assign(make('a',item.word),{href:'#'+id}));
    }
    if(!$('recent').children.length)$('recent').textContent='Open a term to start a list on this device.';
    else {
      const clear=make('button','Clear history');
      clear.onclick=()=>{storage('recent',[]);remember()};
      $('recent').append(clear);
    }
  }
}
// How light a color looks, from 0 (black) to 1 (white). Dark papers get dark form controls.
function brightness(hex){
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  return .2126*r*r+.7152*g*g+.0722*b*b;
}
function applyPalette(i){
  const [name,bg,ink,rule]=palettes[i];
  const doc=document.documentElement;
  doc.classList.toggle('night',brightness(bg)<.3);
  doc.style.setProperty('--paper',bg);
  doc.style.setProperty('--ink',ink);
  doc.style.setProperty('--rule',rule);
  $('theme').value=name;
}
for(const [name] of palettes)$('theme').add(new Option(name,name));
const savedPalette=storage('palette');
applyPalette(palettes[savedPalette]?savedPalette:(storage('dark')?1:0));
$('theme').onchange=()=>{
  const i=$('theme').selectedIndex;
  storage('palette',i);
  applyPalette(i);
};
if($('formats')){
  remember();
  for(const button of $('formats').children)button.onclick=()=>{
    for(const b of $('formats').children)b.setAttribute('aria-pressed',b===button);
    $('entries').className=button.textContent.toLowerCase();
  };
}
function filterFiles(input,selector,counter){
  const records=[...document.querySelectorAll(selector)];
  $(input).oninput=()=>{
    const query=$(input).value.toLowerCase().trim();
    for(const item of records)item.hidden=!item.textContent.toLowerCase().includes(query);
    $(counter).textContent=records.filter(item=>!item.hidden).length+' of '+records.length+' records';
  };
  $(input).oninput();
}
function screen(title,subtitle,html){
  document.title=title+' — POSTHYPE';
  root.innerHTML='<section class="workspace"><div class="label dot">POSTHYPE &nbsp; / &nbsp; '+homepage.issue+'</div><h1>'+title+'</h1><p class="intro">'+subtitle+'</p>'+html+'</section>';
}
function readingRoom(){
  screen('Reading room','Notes on '+books.length+' texts. Dates refer to the original works.','<label>Search by author, title or idea<input type="search" id="shelf"></label><p id="matches" role="status"></p><div id="books"></div>');
  books.forEach(([author,title,date,note,id],i)=>{
    $('books').insertAdjacentHTML('beforeend',`<div id="book-${i}" class="record"><small>${number(i+1)} / ${date}</small><div><h3>${title}</h3><b>${author}</b><p>${note}</p><div class="tools">${termRef(id)}<a href="https://search.worldcat.org/search?q=${encodeURIComponent(author+' '+title)}">Find an edition</a></div></div></div>`);
  });
  filterFiles('shelf','.record','matches');
}
function field(){
  screen('Styles & scenes','','<div class="field-layout"><aside><label>Find a style<input type="search" id="look" placeholder="Ballhog, Gyaru, Punk…"></label><span id="amount" role="status"></span><div id="cases"></div></aside><div id="case" aria-live="polite"></div></div><h3 id="genealogy">Fashion genealogy</h3><p>The notes below distinguish a historical connection from a resemblance.</p><label>Follow a thread<select id="route"></select></label><div id="tree"></div>');
  const links={
    169:[['Ballhog Fashion · Know Your Meme','https://knowyourmeme.com/memes/ballhog-fashion'],['Bradygoo · Instagram','https://www.instagram.com/bradygoo/'],['Protect · Ball Hog For Life','https://ballhogshit.com/']],
    54:[['Nesnad · Ikebukuro, 2009','https://commons.wikimedia.org/wiki/File:Classic-gyaru-ikebukuro2009.jpg']],
    137:[['The Met · PUNK','https://www.metmuseum.org/exhibitions/listings/2013/punk']]
  };
  function select(i){
    const [name,id,title,lead,study,after,a,b]=dossiers[i];
    for(const button of $('cases').children)button.setAttribute('aria-pressed',Number(button.value)===i);
    const series=readership.find(r=>r[0].replaceAll('_',' ').toLowerCase()===name.toLowerCase());
    document.title=name+' / POSTHYPE';
    $('case').innerHTML=`<small>Field note ${number(i+1)} / ${name} / ${vocabulary[id-1].type==='Trend label'?'provisional label':vocabulary[id-1].type.toLowerCase()} / ${vocabulary[id-1].status.toLowerCase()}</small><h3>${title}</h3><p class="intro">${lead}</p><p>${study}</p><p>${after}</p><div class="tools">${termRef(id)}${termRef(a)}${termRef(b)}</div>`;
    if(id===169){
      const note=make('p','“ID on the jeans?” is a request for a name, sometimes a season and, if you’re lucky, a link. In basketball a ball hog won’t pass. Here you can keep the ID to yourself.');
      $('case').querySelector('.intro').after(note);
    }
    if(id===169)$('case').append(Object.assign(make('a','Read the full case study'),{href:'?page=ballhog'}));
    if(links[id]){
      const credits=make('div');credits.className='credits';
      credits.append(make('small','References'));
      for(const [label,url] of links[id])credits.append(Object.assign(make('a',label),{href:url}));
      $('case').append(credits);
    }
    if(series){
      const values=series[2], peak=Math.max(...values);
      const bar=make('figure');bar.className='trace';
      values.forEach((n,m)=>{
        const time=(2024+Math.floor(m/12))+'-'+String(m%12+1).padStart(2,'0');
        const stick=make('button');
        stick.style.height=(n*100/peak)+'%';
        stick.setAttribute('aria-label',time+' · '+n+' views');
        stick.onfocus=stick.onmouseenter=stick.onclick=()=>{caption.textContent=time+' · '+n.toLocaleString('en')+' pageviews'};
        bar.append(stick);
      });
      const caption=make('small','Select a month to see pageviews');
      $('case').append(make('h2','English Wikipedia / Jan 2024 – Dec 2025'),bar,caption,make('p','Each bar is one month, scaled to the highest month for this title. Pageviews measure reader attention. A falling line cannot establish the end of a style.'),Object.assign(make('a','Wikimedia data'),{href:series[1]}));
    }
  }
  const openCase=i=>{
    select(i);
    history.replaceState(null,'','#'+i);
    if(matchMedia('(max-width:760px)').matches)$('case').scrollIntoView({block:'start'});
  };
  const order=dossiers.map(([name],i)=>[name,i]).sort(([a],[b])=>a.localeCompare(b,'en'));
  for(const [name,i] of order){
    const button=make('button',name);
    button.value=i;
    button.onclick=()=>openCase(i);
    $('cases').append(button);
  }
  function filterCases(){
    const clean=s=>s.toLowerCase().replace(/[\s-]/g,'');
    const q=clean($('look').value);
    let n=0;
    for(const item of $('cases').children){
      const row=dossiers[Number(item.value)];
      item.hidden=!clean([row[0],row[2],row[4]].join(' ')).includes(q);
      if(!item.hidden)n++;
    }
    $('amount').textContent=n?n+' of '+dossiers.length:'No match. Try a shorter spelling.';
  }
  $('look').oninput=filterCases;
  $('look').onkeydown=e=>{
    if(e.key==='Enter')$('cases').querySelector('button:not([hidden])')?.click();
  };
  filterCases();
  const initial=location.hash?Number(location.hash.slice(1)):24;
  select(dossiers[initial]?initial:24);
  $('cases').scrollTop=Math.max(0,$('cases').querySelector('[aria-pressed=true]').offsetTop-70);
  connections.forEach(([a,,b],i)=>$('route').add(new Option(a+' / '+b,i)));
  $('route').onchange=()=>{
    const [a,axis,b,question,note,left,right,source]=connections[$('route').value];
    $('tree').innerHTML=`<div class="branch"><a href="${termURL(left)}">${a}</a><span>${axis}</span><a href="${b==='Martine Rose'?source:termURL(right)}">${b}</a></div><p>${question}</p><p>${note}</p><div class="tools">${source?'<a href="'+source+'">Source</a>':''}<a href="?page=archive&term=${number(left)}">Explore the network</a><a href="?page=books">Theory & literature</a></div>`;
  };
  $('route').onchange();
  const branches=[
    ['Music and dance', ['Northern soul',139],['Mod',99],['Shibuya-kei',56],['Visual kei',27]],
    ['Words and power',['Distinction',92],['Gatekeeping',148],['Recuperation',87],['Spectacle',88]],
    ['Literary devices',['Pastiche',91],['Intertextuality',145],['Anachronism',150],['Polysemy',146]]
  ];
  const compass=make('div');
  compass.innerHTML='<h3>Other ways in</h3><p>These branches group questions by discipline. Choose a word to trace its connections in the Atlas.</p>';
  for(const [title,...items] of branches){
    const row=make('div');row.className='fork';
    row.append(make('b',title));
    const children=make('div');
    for(const [word,id] of items)children.append(Object.assign(make('a',word),{href:'?page=archive&term='+number(id)}));
    row.append(children);compass.append(row);
  }
  $('tree').after(compass);
}

function objects(){
  screen('Object files','Six garments from The Metropolitan Museum of Art. Open a photograph for the catalogue record and a closer look at the cloth.','<div class="plates" id="plates"></div><dialog id="plate"><form method="dialog"><button>Close ×</button></form><div id="object"></div></dialog><div id="anatomy"><h3>Inside a shell jacket</h3><p>Construction study / schematic. Select a number to examine a detail.</p><div class="spread"><div id="drawing"></div><div id="part" aria-live="polite"></div></div></div>');
  plates.forEach(([id,name,date,medium,url,src],i)=>{
    const b=make('button');
    b.innerHTML=`<img src="${src}" alt="${name}, ${date}"><small>Plate ${number(i+1)} / ${id}</small><b>${name}</b>`;
    b.onclick=()=>{
      $('object').innerHTML=`<small>Met Open Access / Public domain</small><h3>${name}</h3><img src="${src}" alt="${name}"><p>${date} · ${medium}</p><div class="tools"><a href="https://www.metmuseum.org/art/collection/search/${id}">Met object ${id}</a><a href="${url}">Full photograph</a>${termRef(i?134:31)}</div>`;
      $('plate').showModal();
    };
    $('plates').append(b);
  });
  const i=Number(location.hash.slice(1));
  if(location.hash && plates[i])$('plates').children[i].click();
  $('drawing').innerHTML=`<svg viewBox="0 0 400 400" aria-label="Front view of a hooded jacket" role="img"><g stroke="currentColor" stroke-width="1.6" fill="none">
    <path d="M145 98Q135 72 151 41Q200 -4 249 41Q265 72 255 98L327 129L382 326L337 343L287 207L297 373H103L113 207L63 343L18 326L73 129Z"/>
    <path d="M145 98L200 137L255 98Q238 53 200 50Q162 53 145 98M157 105Q200 85 243 105M145 98L113 207M255 98L287 207M190 131V373M210 131V373M103 358H297M25 305L71 321M375 305L329 321M122 246L172 224V311L122 331ZM278 246L228 224V311L278 331Z"/>
    <path stroke-dasharray="4 4" d="M200 137V373M151 102L118 211M249 102L282 211M122 254L171 232M278 254L229 232M108 365H292"/></g></svg>`;
  [[106,50,45,'The strip covers a line of tiny openings. Check which way the overlap faces.'],[102,33,36,'Trace the diagonal from collar to underarm. Raise your arm and see where tension moves.'],[109,64,69,'Try loading one side. A full pocket pulls the hem off level.'],[107,68,43,'Turn the jacket inside out. Look for lifting at the junction of several seams.'],[104,31,62,'Look for a short, dense line where a hand repeatedly pulls at the mouth of the pocket.']].forEach(([id,x,y,note],i)=>{
    const b=make('button',i+1);
    b.setAttribute('aria-label',vocabulary[id-1].word);
    b.style.left=x+'%';b.style.top=y+'%';
    b.onclick=()=>{
      for(const item of $('drawing').querySelectorAll('button'))item.setAttribute('aria-pressed',item===b);
      $('part').innerHTML='<small>Detail '+number(i+1)+'</small><h3>'+vocabulary[id-1].word+'</h3><p>'+vocabulary[id-1].definition+'</p><p>'+note+'</p>'+termRef(id);
    };
    $('drawing').append(b);
    if(!i)b.click();
  });
}

function lab(){
  screen('Language lab','Compare words in context. Use material you have permission to study. Text stays in this tab.','<label>Experiment<select id="experiment"><option>Semantic drift / earlier and later</option><option>Authenticity / brand and community</option><option>Luxury / two product descriptions</option></select></label><p id="guide"></p><div class="spread"><label><span id="la"></span><textarea maxlength="60000" id="ta"></textarea></label><label><span id="lb"></span><textarea maxlength="60000" id="tb"></textarea></label></div><div class="tools"><button id="fiction">Try fictional texts</button><button id="wipe">Clear</button><button id="report">Download counts</button></div><label>Concordance · enter one word<input type="search" id="keyword" value="archive"></label><p id="total" role="status"></p><div id="contexts"></div><div class="tools" id="claims"></div><h3>Word frequency</h3><p>Exact matches / per 1,000 words. Select any word to see its surrounding text.</p><div id="freq"></div><h3>Neighbors and phrases</h3><label>Phrase length<select id="gram"><option value="2">2 words</option><option value="3">3 words</option></select></label><div id="labExtra" class="scroll"></div><details><summary>Methods and limits</summary><p>We count sequences of letters with optional internal apostrophes, ignoring case. Hyphens separate words. The rate equals matches divided by passage length times 1,000. Contexts show up to six words on either side and retain punctuation. The table shows the 40 most frequent words plus the selected term. The export includes every word. Small samples amplify differences. Variety is compared on the same number of words from each text, because longer texts repeat more. Neighbors are the words within four places of the keyword, counted without removing common words such as “the”. Compare speakers, dates and genres before inferring a change of meaning.</p></details><div class="tools"><a href="?page=archive#study">Mainstreaming hypothesis</a><a href="./#index">Trend longevity</a></div>');
  const experiments=[
    ['Earlier text','Later text','archive','Does “archive” name a room, an activity or something you can buy? Keep the dates in your field notes.'],
    ['Brand copy','Community post','authentic','Check who uses “authentic” sincerely, who quotes another speaker and who rejects the term.'],
    ['Product A','Product B','craft','Choose the same garment type and language. Which description names a worker or a process?']
  ];
  let rows=[];
  function analyze(){
    const parts=['ta','tb'].map(id=>{
      const text=$(id).value;
      const tokens=[...text.matchAll(/\p{L}+(?:['’]\p{L}+)*/gu)];
      const counts=new Map();
      for(const [raw] of tokens){
        const word=raw.toLowerCase();
        counts.set(word,(counts.get(word)||0)+1);
      }
      return {text,tokens,counts};
    });
    const q=$('keyword').value.trim().toLowerCase();
    const terms=new Set(parts.flatMap(p=>[...p.counts.keys()]));
    const hits=(p,w)=>p.counts.get(w)||0;
    const score=w=>hits(parts[0],w)+hits(parts[1],w);
    const sorted=[...terms].sort((a,b)=>score(b)-score(a)||a.localeCompare(b));
    const rate=(p,w)=>p.tokens.length?(hits(p,w)*1000/p.tokens.length).toFixed(2):'';
    rows=sorted.map(w=>[w,...parts.flatMap(p=>[hits(p,w),rate(p,w)])]);
    $('total').textContent='A · '+parts[0].tokens.length+' words / B · '+parts[1].tokens.length+' words / '+score(q)+' matches';
    $('contexts').replaceChildren();
    parts.forEach(({tokens,text},j)=>{
      let seen=0;
      tokens.forEach((token,i)=>{
        if(token[0].toLowerCase()!==q||++seen>40)return;
        const start=tokens[Math.max(0,i-6)].index;
        const end=tokens[Math.min(tokens.length-1,i+6)];
        const line=make('p');
        line.append(make('small',j?'B / ':'A / '),text.slice(start,token.index),make('mark',token[0]),text.slice(token.index+token[0].length,end.index+end[0].length));
        $('contexts').append(line);
      });
      if(seen>40)$('contexts').append(make('small','First 40 shown for '+(j?'B':'A')));
    });
    const table=make('table');
    table.innerHTML='<thead><tr><th>Word</th><th>A</th><th>B</th></tr></thead>';
    const body=table.createTBody();
    rows.forEach(([word,a,ar,b,br],i)=>{
      if(i>=40 && word!==q)return;
      const row=body.insertRow();
      const pick=make('button',word);
      pick.onclick=()=>{$('keyword').value=word;analyze();$('keyword').focus()};
      row.insertCell().append(pick);
      row.insertCell().textContent=ar?a+' / '+ar:'—';
      row.insertCell().textContent=br?b+' / '+br:'—';
    });
    $('freq').replaceChildren(table);
    $('report').disabled=!rows.length;
    labExtras(parts,q);
  }
  $('experiment').onchange=()=>{
    const [a,b,w,g]=experiments[$('experiment').selectedIndex];
    $('la').textContent='A / '+a;$('lb').textContent='B / '+b;
    $('keyword').value=w;$('guide').textContent=g;analyze();
  };
  for(const w of ['authentic','authenticity','original','real','fake','rare','heritage','archive','vintage','craft','exclusive','community','culture','underground','iconic']){
    const b=make('button',w);b.onclick=()=>{$('keyword').value=w;analyze()};$('claims').append(b);
  }
  $('experiment').onchange();
  $('fiction').onclick=()=>{
    if(($('ta').value||$('tb').value)&&!confirm('Replace both passages with invented examples?'))return;
    const [a,b]=[
      ['I spent Friday in the archive, turning over photographs with a pencil beside me.','Selling three archive jackets. One has the wrong zip. Open to trades for archive denim.'],
      ['An authentic terrace classic, reissued in the original colors.','Authentic? My dad had the cheap pair and wore them to every match.'],
      ['Our craft is visible in every stitch.','Two cutters shape each collar. We teach this craft at the workbench.']
    ][$('experiment').selectedIndex];
    $('ta').value=a;$('tb').value=b;$('experiment').onchange();
  };
  $('wipe').onclick=()=>{$('ta').value=$('tb').value='';analyze()};
  for(const id of ['ta','tb','keyword','gram'])$(id).oninput=analyze;
  $('report').onclick=()=>saveFile('word-counts.csv',['word,A,A_per_1000,B,B_per_1000',...rows.map(r=>r.join(','))].join('\n'));
}

applyDisplay();
$('settings').onclick=openDisplay;
$('directoryButton').onclick=()=>$('directory').showModal();
const screens={index:home,books:readingRoom,field,journal,objects,lab,modern,acquire,identify,fit,care:carePage,closet,prices,ballhog,about,review,fieldwork,study:studyPage,brands:brandsPage,map:mapPage,years:yearsPage};
if(Object.hasOwn(screens,view))screens[view]();

const indexRecords=[
 ...vocabulary.map(t=>[t.word,'Lexicon',termURL(t.id),t.category+' '+t.definition]),
 ...collections.map(([name,date,,copy],i)=>[name,'Collection','?page=archive#file-'+i,date+' '+copy]),
 ...books.map(([author,title,,note],i)=>[title+' · '+author,'Reading','?page=books#book-'+i,note]),
 ...issues.flatMap(([title,items],i)=>items.map(([name,prompt],j)=>[name,'Journal outline','?page=journal#'+i+'-'+j,title+' '+prompt])),
 ...dossiers.map(([name,,title],i)=>[name+' / '+title,'Style','?page=field#'+i,dossiers[i][4]]),
 ...plates.map(([id,name,date,medium],i)=>[name+' / '+id,'Object','?page=objects#'+i,date+' '+medium]),
 ...designers.map(d=>[d.name,'Label','?page=modern#label-'+slug(d.name),d.japanese+' '+d.note]),
 ...brands.map(b=>[b.name,'Brand','?page=brands#brand-'+slug(b.name),b.people+' '+b.scene]),
 ...releases.map(r=>[r.text+' · '+r.brand.name,'Piece','?page=brands#brand-'+slug(r.brand.name),String(r.year)]),
 ...collectionsBySeason.map(c=>[c.title+' · '+c.label,'Season','?page=modern#collections',seasonName(c)+' '+c.note]),
 ...garments.map(g=>[g.name+' · '+g.label,'Garment','?page=modern#garments',g.season+' '+g.description]),
 ...marketplaces.map(m=>[m.name,'Marketplace','?page=acquire#where',m.country+' '+m.note]),
 ...japanese.map(t=>[t.word+' · '+t.reading,'Japanese term','?page=acquire#glossary',t.english]),
 ...care.map(c=>[c.name,'Garment care','?page=care',c.note]),
 ...essays.map(e=>[e.title,'Essay','?page=journal#essay-'+slug(e.title),e.author]),
 ['Modern Archive','Section','?page=modern'],['Brands & Pieces','Section','?page=brands','streetwear supreme catalogue catalog archive'],['One Timeline','Tool','?page=years','year chronology history dates'],['Collaboration Map','Tool','?page=map','network partners connections who worked with'],['Costume Institute objects','Section','?page=brands#museum','met museum'],['Acquisition Guide','Section','?page=acquire','proxy japan buying'],['Search builder','Tool','?page=acquire#search','japanese query'],['Landed cost calculator','Tool','?page=acquire#cost','customs shipping currency'],['Identification Desk','Tool','?page=identify','authentic fake checklist'],['Fit Lab','Tool','?page=fit','measurements size centimeters inches'],['Personal Archive','Tool','?page=closet','closet grail tracker wardrobe'],['Price research','Tool','?page=prices','resale median'],['Ballhog case study','Section','?page=ballhog'],['Fieldwork','Tool','?page=fieldwork','interview test photographs'],['Sign-off desk','Tool','?page=review','verify sources'],['Study 01: people or shopping','Study','?page=study','wikipedia commerce community'],['Method','Section','?page=about','sources verification labels'],
 ['Semantic Atlas','Tool','?page=archive'],['Subculture timeline','Tool','?page=archive#timeline'],['Mainstreaming Index','Tool','?page=archive#study'],['Genealogy','Tool','?page=field#genealogy'],['Concordance','Tool','?page=lab','language frequency semantic drift'],['Hype Index','Tool','./#index','pageviews trends']
];
function openSearch(){
  $('finder').showModal();$('query').select();results();
}
function results(){
  const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const q=norm($('query').value);
  const hits=indexRecords.filter(row=>norm([row[0],row[1],row[3]].join(' ')).includes(q)).sort((a,b)=>Number(norm(b[0]).startsWith(q))-Number(norm(a[0]).startsWith(q)));
  $('results').replaceChildren(make('small',hits.length+' results'));
  for(const [title,type,href] of hits){
    const a=make('a',title);
    a.prepend(make('small',type+' / '));
    a.href=href;
    a.onclick=e=>{
      $('finder').close();
      if(a.search===location.search && a.hash && view!=='lexicon'){
        e.preventDefault();
        history.pushState(null,'',a.href);
        location.reload();
      }
      if(href.includes('#file-'))$(href.split('#')[1])?.setAttribute('open','')};
    $('results').append(a);
  }
}
$('find').onclick=openSearch;
$('query').oninput=results;
$('lucky').onclick=()=>{location.href=indexRecords[Math.floor(Math.random()*indexRecords.length)][2]};
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.target.matches('input,textarea,select'))return;
  if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();openSearch()}
});
if(location.hash)requestAnimationFrame(()=>$(location.hash.slice(1))?.scrollIntoView());

if(view==='archive'){
const get = id => document.getElementById(id);
function node(tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function link(label, href) {
  const a = node('a',label);
  a.href = href;
  return a;
}

// Draw a one-step neighborhood with keyboard-accessible HTML buttons.
function drawMap(terms) {
  const term = terms.find(t => t.id === get('focus').value);
  // Breadth-first search finds a shortest chain of editorial connections.
  const queue=[[term]], seen=new Set([term.id]);
  const path=get('path');
  path.textContent='No connected path in this edition.';
  for(const chain of queue){
    const last=chain.at(-1);
    if(last.id===get('to').value){
      path.replaceChildren();
      for(const item of chain){
        if(path.childElementCount)path.append(' → ');
        path.append(link(item.word,'?page=lexicon#'+item.id));
      }
      break;
    }
    for(const t of terms){
      if(!seen.has(t.id)&&(t.related.includes(last.word)||last.related.includes(t.word))){
        seen.add(t.id);queue.push([...chain,t]);
      }
    }
  }
  const neighbors = terms.filter(t => term.related.includes(t.word) || t.related.includes(term.word));
  get('reading').replaceChildren(node('h3',term.word),node('p',term.definition),
    link('Read draft entry','?page=lexicon#'+term.id));
  const map = get('map');
  const limit = 6;
  const extra = get('extra');
  extra.replaceChildren();
  for (const item of neighbors.slice(limit)) {
    const chip = node('button',item.word);
    chip.onclick = () => {get('focus').value=item.id;drawMap(terms)};
    extra.append(chip);
  }
  neighbors.length = Math.min(limit,neighbors.length);
  const lines = document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('aria-hidden','true');
  map.replaceChildren(lines,node('strong',term.word));
  neighbors.forEach((other,i) => {
    const angle = i * Math.PI*2 / neighbors.length - Math.PI/2;
    const x = (50+35*Math.cos(angle))+'%';
    const y = (50+41*Math.sin(angle))+'%';
    const line = document.createElementNS(lines.namespaceURI,'line');
    for (const [attr,value] of Object.entries({x1:'50%',y1:'50%',x2:x,y2:y,stroke:'#858580'})) {
      line.setAttribute(attr,value);
    }
    lines.append(line);
    const button = node('button',other.word);
    button.style.left = x;
    button.style.top = y;
    button.onclick = () => {
      get('focus').value = other.id;
      drawMap(terms);
      get('focus').focus({preventScroll:true});
    };
    map.append(button);
  });
}
function atlas() {
  try {
    const terms = [...vocabulary];
    terms.sort((a,b) => a.word.localeCompare(b.word,'en'));
    for (const t of terms) get('focus').add(new Option(t.word,t.id));
    get('focus').value = new URLSearchParams(location.search).get('term') || '019';
    if (!get('focus').value) get('focus').value='019';
    for (const t of terms) get('to').add(new Option(t.word,t.id));
    get('to').value='086';
    get('to').onchange=()=>drawMap(terms);
    get('focus').onchange = () => drawMap(terms);
    drawMap(terms);
  } catch { get('reading').textContent = 'Atlas unavailable. Refresh to reload vocabulary.'; }
}
atlas();

for (const [name,season,path,detail,question,word,id] of collections) {
  const file = node('details','');
  file.append(node('summary',name+' / '+season),node('p',detail),node('p',question),
    link(word+'','?page=lexicon#'+id),link('Vogue Runway',runway+path));
  file.id='file-'+collections.findIndex(item=>item[0]===name);
  file.open=location.hash==='#'+file.id;
  get('files').append(file);
}

const met = 'https://www.metmuseum.org/exhibitions/listings/';
const punk = met+'2013/punk';
const events = [
  ['1970s','Punk','DIY as a visual language','Rips, hardware and improvised alterations give everyday materials a role in punk dress.',punk],
  ['Fall 2001','Youth and nightlife','Layering and urban youth',collections[1][3],runway+collections[1][2]],
  ['Spring 2009','Experimental dress','An avant-garde house looks back',collections[2][3],runway+collections[2][2]],
  ['2013','Punk','Punk enters the museum','The Met’s PUNK exhibition pairs the movement’s DIY practices with couture responses. What changes when damage becomes a museum object?',punk],
  ['2017','Experimental dress','Rei Kawakubo at the Met','Art of the In-Between examines categories that Kawakubo’s work unsettles, including the boundaries of fashion itself.',met+'2017/rei-kawakubo'],
  ['Fall 2018','Experimental dress','Order and disorder',collections[3][3],runway+collections[3][2]],
  ['Spring 2023','Youth and nightlife','London club culture',collections[5][3],runway+collections[5][2]]
];
function timeline() {
  get('events').replaceChildren();
  for (const [date,thread,title,copy,url] of events) {
    if (get('thread').selectedIndex && thread!==get('thread').value) continue;
    const row = node('div','');
    const body = node('div','');
    body.append(node('b',title),node('p',copy),link(url.startsWith(met)?'The Met':'Vogue Runway',url));
    row.append(node('small',date+' / '+thread),body);
    get('events').append(row);
  }
}
get('thread').onchange = timeline;
timeline();

const words = ['authentic','underground','experimental','niche','basic','trendy','overhyped','dead'];
function compare() {
  const passages = ['before','after'].map(id =>
    get(id).value.toLowerCase().match(/\p{L}+(?:['’]\p{L}+)*/gu) || []);
  const table = node('table','');
  table.createCaption().textContent = 'Matches / per 1,000 words';
  const head = table.createTHead().insertRow();
  for (const label of ['Keyword','A','B']) head.append(node('th',label));
  const body = table.createTBody();
  for (const word of words) {
    const row = body.insertRow();
    row.append(node('th',word));
    for (const tokens of passages) {
      const n = tokens.filter(t => t===word).length;
      row.insertCell().textContent = tokens.length ? n+' / '+(1000*n/tokens.length).toFixed(1) : '—';
    }
  }
  get('totals').textContent = 'Word counts · A '+passages[0].length+' / B '+passages[1].length;
  get('comparison').replaceChildren(table);
}
for (const id of ['before','after']) get(id).oninput = compare;
get('example').onclick = () => {
  if ((get('before').value || get('after').value) && !confirm('Replace both passages with fictional examples?')) return;
  get('before').value = 'This underground label makes experimental jackets for a niche audience.';
  get('after').value = 'Some call the jackets trendy and overhyped. Are they really basic?';
  compare();
};
get('clear').onclick = () => {
  get('before').value = get('after').value = '';
  compare();
};
compare();

filterFiles('house','#files details','found');


}else if(view==='index'||view==='lexicon'){
let visible = [];
let onlySaved = false;
let notes = {};
const key = 'posthype-notebook-v1';
const savedButton = document.querySelector('#saved');
function warnStorage() {
  document.querySelectorAll('.notice').forEach(n => n.textContent = 'Storage unavailable. Export before leaving.');
}
try { notes = JSON.parse(localStorage.getItem(key)) || {}; }
catch { warnStorage(); }

function normalize(text) {
  return text.normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function addNotebook(term, detail) {
  const button = element('button', '');
  const note = element('textarea', '');
  note.placeholder = 'Record a question or source…';
  note.setAttribute('aria-label', 'Research note');
  note.value = notes[term.id] || '';
  const status = element('small', 'Saved locally in this browser', 'notice');
  function refresh() {
    const active = Object.hasOwn(notes, term.id);
    button.textContent = active ? 'Remove from notebook' : 'Save to notebook';
    note.hidden = status.hidden = !active;
  }
  function store() {
    try { localStorage.setItem(key, JSON.stringify(notes)); }
    catch { warnStorage(); }
  }
  button.onclick = () => {
    if (note.hidden) notes[term.id] = '';
    else {
      if (note.value && !confirm('Remove this entry and its note?')) return;
      delete notes[term.id];
      note.value = '';
    }
    refresh();
    store();
    if (search) render();
  };
  note.oninput = () => { notes[term.id] = note.value; store(); };
  detail.append(button,note,status);
  refresh();
}

function updateTools() {
  const size = Object.keys(notes).length;
  savedButton.textContent = 'Saved (' + size + ')';
  savedButton.setAttribute('aria-pressed', onlySaved);
  document.querySelector('#export').disabled = !size;
  document.querySelector('#random').disabled = !visible.length;
}
if (savedButton) {
  savedButton.onclick = () => { onlySaved = !onlySaved; render(); };
  document.querySelector('#random').onclick = () => {
    if (visible.length) location.hash = visible[Math.floor(Math.random()*visible.length)].id;
  };
  document.querySelector('#reset').onclick = () => {
    onlySaved = false;
    search.value = category.value = evidenceFilter.value = typeFilter.value = '';
    sort.value = '1';
    render();
  };
  document.querySelector('#export').onclick = () => {
    const items = terms.filter(t => Object.hasOwn(notes,t.id));
    const text = items.map(t => [t.word+' ('+t.status.toLowerCase()+')', t.definition, notes[t.id]].join('\n')).join('\n\n');
    const link = element('a','');
    link.download = 'posthype-notes.txt';
    link.href = URL.createObjectURL(new Blob([text],{type:'text/plain'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href),2000);
  };
}

const search = document.querySelector('#search');
const category = document.querySelector('#category');
const sort = document.querySelector('#sort');
const evidenceFilter = document.querySelector('#evidence');
const typeFilter = document.querySelector('#termType');
const count = document.querySelector('#result-count');
const entries = document.querySelector('#entries');
const dialog = document.querySelector('#entry');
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
  // The home page shows the entries listed under "words" in data/home.json.
  visible = homepage.words.map(id => terms[Number(id)-1]);
  if (search) {
    const query = normalize(search.value);
    visible = terms.filter(term => {
      const text = [term.word, term.definition, term.category, term.historicalContext].join(' ').toLowerCase();
      return (!onlySaved || Object.hasOwn(notes,term.id)) && (!category.value || term.category === category.value) &&
        (!evidenceFilter.value || term.status === evidenceFilter.value) && (!typeFilter.value || term.type === typeFilter.value) && normalize(text).includes(query);
    });
    visible.sort((a, b) => Number(sort.value) * a.word.localeCompare(b.word, 'en'));
    updateTools();
    count.textContent = visible.length + (visible.length === 1 ? ' entry found' : ' entries found');
  }

  entries.replaceChildren();
  if (!visible.length) entries.textContent = 'No matches. Reset filters or open a term to save it.';
  for (const term of visible) {
    const article = element('article', '');
    const link = termLink(term, '');
    link.append(element('small', term.id + '  /  ' + term.category),
      element('h3', term.word), element('p', term.definition), element('small', term.status));
    article.append(link);
    entries.append(article);
  }
}

const kindLabels = {use:'Word in use', quoted:'Quoted by a later source', account:'Later account of the word'};

// Lists the dated quotations for one entry, oldest first.
function addEvidence(term, detail) {
  const refs = referencesFor(term.id);
  if (refs.length) detail.append(element('small', 'Reference definitions'));
  for (const r of refs) {
    const item = element('div', '', 'evidence');
    const source = element('a', r.work + ', “' + r.title + '”');
    source.href = r.url;
    item.append(element('blockquote', r.quote), source);
    detail.append(item);
  }
  detail.append(element('small', 'Dated evidence'));
  const records = evidenceFor(term.id);
  if (!records.length) {
    detail.append(element('p', refs.length ? 'No dated quotation yet.' : 'No reference or dated quotation yet. Treat this definition as a draft.'));
    return;
  }
  // An account written later tells us about the past, but it is not itself an early example.
  const first = records.find(e => e.kind !== 'account');
  if (first) detail.append(element('p', 'Earliest example collected here: ' + first.date + '. The word may be older.'));
  for (const e of records) {
    const item = element('div', '', 'evidence');
    item.append(element('small', e.date + ' / ' + kindLabels[e.kind]),
      element('blockquote', e.quote),
      element('p', e.author + ', ' + e.title + (/[.?!]$/.test(e.title) ? ' ' : '. ') + e.publication + '.'));
    if (e.note) item.append(element('p', e.note, 'evidence-note'));
    const source = element('a', (e.via ? 'Read via ' + e.via : 'Open source') + '');
    source.href = e.url;
    item.append(source);
    detail.append(item);
  }
}

// Saves every quotation as a spreadsheet file, one row per quotation.
function downloadEvidence() {
  const fields = ['date','kind','quote','author','title','publication','via','url','note'];
  // Quotation marks inside a CSV cell are written twice.
  const cell = value => '"' + String(value).replaceAll('"', '""') + '"';
  // Reference definitions go in the same table, marked 'reference' and without a date.
  const records = [...references.map(r => ({date:'', kind:'reference', quote:r.quote, author:'', title:r.title, publication:r.work, via:'', url:r.url, note:''})
    ).map((r,i) => ({...r, term:references[i].term})), ...evidence];
  const rows = records.map(e => {
    const term = terms.find(t => t.id === e.term);
    return [term.id, term.word, term.status, term.type, ...fields.map(f => e[f])];
  });
  saveFile('posthype-evidence.csv', '\uFEFF' + [['id','word','status','type',...fields], ...rows].map(row => row.map(cell).join(',')).join('\n'));
}

// A URL fragment identifies an entry, so Back and shared links work.
function showEntry() {
  const term = terms.find(item => item.id === location.hash.slice(1));
  if (!term) {
    dialog.close();
    return;
  }
  remember(term);
  const detail = document.querySelector('#detail');
  const title = element('h2', term.word);
  title.id = 'term';
  detail.replaceChildren(element('small', term.id + ' / ' + term.status), title,
    element('small', term.partOfSpeech + ' / ' + term.category + ' / ' + term.type), element('p', term.definition));
  addNotebook(term, detail);
  const atlas = element('a','Map connections');
  atlas.href='?page=archive&term='+term.id;
  detail.append(atlas);
  const fields = [
    ['Pronunciation', term.pronunciation], ['Field note', term.interpretation],
    ['Illustrative usage', term.examples.join(' ')], ['Etymology', term.etymology],
    ['Historical context', term.historicalContext]
  ];
  for (const [label, value] of fields) {
    if (value) detail.append(element('small', label), element('p', value));
  }
  addEvidence(term, detail);
  const review = reviews.find(r => r.term === term.id);
  if (term.status === 'Verified') detail.append(element('p', 'Checked by ' + review.by + ', ' + review.date + '.'));
  if(term.sources.length){
    detail.append(element('small','Further links'));
    for(const url of term.sources){
      const ref=element('a',new URL(url).hostname+'');
      ref.href=url;
      detail.append(ref);
    }
  }
  const i=dossiers.findIndex(([,id])=>id===Number(term.id));
  if(i!==-1){
    const file=element('a','Read the style file');
    file.href='?page=field#'+i;
    detail.append(file);
  }
  detail.append(element('small', 'Related terms'));
  for (const word of term.related) {
    const related = terms.find(item => item.word === word);
    if (related) detail.append(termLink(related, word + ''));
  }
  if (!dialog.open) dialog.showModal();
  title.tabIndex = -1; title.focus();
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  if (terms.some(term => '#' + term.id === location.hash)) {
    history.replaceState(null, '', location.pathname + location.search);
  }
});

function loadLexicon() {
  try {
    terms = [...vocabulary];
    if (!terms.length) throw new Error('Empty catalogue');
    if (search) {
      const categories = new Set(terms.map(term => term.category));
      for (const name of [...categories].sort()) category.add(new Option(name, name));
      search.addEventListener('input', render);
      category.addEventListener('change', render);
      sort.addEventListener('change', render);
      evidenceFilter.addEventListener('change', render);
      for (const name of new Set(terms.map(term => term.type))) typeFilter.add(new Option(name, name));
      typeFilter.addEventListener('change', render);
      const sourced = terms.filter(term => term.status !== 'Draft').length;
      document.querySelector('#evidence-total').textContent = sourced + ' of ' + terms.length + ' entries have at least one source: ' + references.length + ' reference definitions and ' + evidence.length + ' dated quotations. ' + (terms.length - sourced) + ' are still drafts.';
      document.querySelector('#exportEvidence').onclick = downloadEvidence;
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

}
