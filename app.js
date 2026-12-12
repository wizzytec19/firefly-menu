const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
const PH="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 4 3%22%3E%3Ccircle cx=%222%22 cy=%221.5%22 r=%22.55%22 fill=%22%23c98a3a%22 opacity=%22.35%22/%3E%3C/svg%3E";
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.src!==PH)e.target.src=PH},true);

// Categories listed here appear under the "Drinks" tab. Everything else is "Food".
// If you add a new drinks category in the admin, add its name here (lowercase).
const DRINKS=new Set(['cocktails','mocktails','smoothies','milkshakes','mixers','fresh juice','shots','whiskeys','champagne','cognac','tequila','vodka','wines','smoker corner','tea','coffee']);
const typeOf=c=>DRINKS.has(c.name.trim().toLowerCase())?'drinks':'food';
const LABEL={food:'Food',drinks:'Drinks'};

let saved='list';try{saved=localStorage.getItem('menuView')||'list'}catch(e){}
const S={cats:[],items:[],type:'food',cat:'all',q:'',view:saved==='grid'?'grid':'list'};

const img=i=>`<img src="${esc(i.image_url||PH)}" alt="${esc(i.name)}" loading="lazy" decoding="async">`;
const card=i=>`<button class="card${i.is_available?'':' off'}" data-id="${i.id}"><div class="ph">${img(i)}${i.is_available?'':'<span class="tag grey">Unavailable</span>'}</div><div class="cb"><h4>${esc(i.name)}</h4><p>${esc(i.description)}</p><span class="price">${money(i.price)}</span></div></button>`;

function types(){
 $('#types').innerHTML=['food','drinks'].map(t=>`<button aria-pressed="${t===S.type}" data-type="${t}">${LABEL[t]}</button>`).join('');
}
function nav(){
 const cats=S.cats.filter(c=>typeOf(c)===S.type);
 $('#cats').innerHTML=[{id:'all',name:'All '+LABEL[S.type]},...cats].map(c=>`<button aria-pressed="${c.id===S.cat}" data-cat="${c.id}">${esc(c.name)}</button>`).join('');
}
function views(){
 $('#menu').className=S.view==='list'?'list':'gridv';
 $('#vlist').setAttribute('aria-pressed',S.view==='list');
 $('#vgrid').setAttribute('aria-pressed',S.view==='grid');
}
function render(){
 const q=S.q.trim().toLowerCase(),m=$('#menu');
 // Searching looks through the whole menu; otherwise show the chosen tab and category.
 const cats=q?S.cats:S.cats.filter(c=>typeOf(c)===S.type&&(S.cat==='all'||c.id===S.cat));
 const ids=new Set(cats.map(c=>c.id));
 const list=S.items.filter(i=>ids.has(i.category_id)&&(!q||i.name.toLowerCase().includes(q)||(i.description||'').toLowerCase().includes(q)));
 const cur=S.cats.find(c=>c.id===S.cat);
 $('#title').textContent=q?'Search results':(S.cat==='all'||!cur?'All '+LABEL[S.type]:cur.name);
 if(!list.length){m.innerHTML=`<div class="empty"><b>${q?`No results for “${esc(S.q)}”`:'Nothing here yet'}</b>Try a different search or category.</div>`;return}
 const showHeads=q||S.cat==='all';
 const g=cats.map(c=>[c,list.filter(i=>i.category_id===c.id)]).filter(x=>x[1].length);
 m.innerHTML=g.map(([c,l])=>`<section>${showHeads?`<h3>${esc(c.name)}</h3>`:''}${c.note?`<p class="note">${esc(c.note)}</p>`:''}<div class="grid">${l.map(card).join('')}</div></section>`).join('');
}
async function init(){
 $('#menu').innerHTML='<div class="grid">'+'<div class="sk"></div>'.repeat(6)+'</div>';
 try{Object.assign(S,await DB.publicMenu().then(d=>({cats:d.cats,items:d.items})));types();nav();views();render()}
 catch(e){console.error(e);$('#menu').innerHTML='<div class="empty"><b>We couldn’t load the menu</b>Check your connection and try again.<br><button id="retry">Try again</button></div>';$('#retry').onclick=init}
}
$('#types').onclick=e=>{const b=e.target.closest('[data-type]');if(!b)return;S.type=b.dataset.type;S.cat='all';S.q='';$('#q').value='';types();nav();render();$('#cats').scrollLeft=0};
$('#cats').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;S.cat=b.dataset.cat;S.q='';$('#q').value='';nav();render();$('#cats [aria-pressed=true]').scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};
$('#q').oninput=e=>{S.q=e.target.value;render()};
const setView=v=>{S.view=v;try{localStorage.setItem('menuView',v)}catch(e){}views()};
$('#vlist').onclick=()=>setView('list');$('#vgrid').onclick=()=>setView('grid');
$('#menu').onclick=e=>{const c=e.target.closest('.card');if(!c)return;const i=S.items.find(x=>x.id===c.dataset.id),d=$('#dlg');
 d.innerHTML=`<div class="m"><button class="x" aria-label="Close" onclick="this.closest('dialog').close()">×</button><img src="${esc(i.image_url||PH)}" alt="${esc(i.name)}"><div class="mb"><h2>${esc(i.name)}</h2><p>${esc(i.description||'')}</p><span class="price">${money(i.price)}</span>${i.is_available?'':'<p>Currently unavailable</p>'}</div></div>`;d.showModal()};
$('#dlg').onclick=e=>{if(e.target.id==='dlg')e.target.close()};
const setTheme=t=>{document.documentElement.dataset.theme=t;try{localStorage.setItem('menuTheme',t)}catch(e){}
 $('#theme').setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode');
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#0a0807':'#fffdf8'};
$('#theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
setTheme(document.documentElement.dataset.theme==='light'?'light':'dark');
init();
