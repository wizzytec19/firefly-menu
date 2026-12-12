const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(n);
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const PH="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 4 3%22%3E%3Crect width=%224%22 height=%223%22 fill=%22%23eaf0ff%22/%3E%3C/svg%3E";
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&e.target.src!==PH)e.target.src=PH},true);
let cats=[],items=[],view='overview',filter='';
const catName=id=>(cats.find(c=>c.id===id)||{}).name||'Unassigned';
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='show'+(bad?' err':'');clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',3200)}
async function load(){[cats,items]=await Promise.all([DB.cats(),DB.items()])}
async function run(fn,ok){try{await fn();ok&&toast(ok);await load();render()}catch(e){toast(e.message||'Something went wrong',1)}}
function dialog(html,onSubmit,label='Save changes'){const d=$('#dlg'),f=d.querySelector('form');
 f.innerHTML=html+`<div class="row end"><button type="button" class="btn ghost" data-x>Cancel</button><button class="btn">${label}</button></div>`;
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('.btn:not(.ghost)');b.disabled=true;try{await onSubmit(new FormData(f));d.close();await load();render()}catch(err){toast(err.message||'Failed',1)}b.disabled=false};
 f.querySelector('[data-x]').onclick=()=>d.close();d.showModal()}
async function toWebp(file){const b=await createImageBitmap(file),s=Math.min(1,1000/b.width),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,'image/webp',.82))}
async function reorder(t,list,id,d){const i=list.findIndex(x=>x.id===id),j=i+d;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];
 run(()=>Promise.all(list.map((x,k)=>x.display_order!==k?DB.save(t,{id:x.id,display_order:k}):0)))}
function itemForm(it={}){
 if(!cats.length)return toast('Create a category first',1);
 dialog(`<h2>${it.id?'Edit':'Add'} item</h2>
 <label>Name<input name="name" required maxlength="80" value="${esc(it.name)}"></label>
 <label>Category<select name="category_id" required>${cats.map(c=>`<option value="${c.id}" ${c.id===it.category_id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>
 <label>Price (₦)<input name="price" type="number" min="0" step="any" required value="${it.price??''}"></label>
 <label>Description<textarea name="description" rows="3" maxlength="300">${esc(it.description)}</textarea></label>
 <label>Photo<input name="file" type="file" accept="image/*"></label>
 <img id="pv" class="pv" alt="Photo preview" ${it.image_url?`src="${esc(it.image_url)}"`:'hidden'}>
 ${it.image_url?'<label class="chk"><input type="checkbox" name="rm"> Remove current photo</label>':''}
 <label class="chk"><input type="checkbox" name="is_available" ${(it.is_available??true)?'checked':''}> Available</label>
 <label class="chk"><input type="checkbox" name="is_featured" ${it.is_featured?'checked':''}> Featured</label>`,async fd=>{
  let url=it.image_url||null;const f=fd.get('file');
  if(f&&f.size){url=await DB.upload(await toWebp(f));await DB.rmImg(it.image_url)}
  else if(fd.get('rm')){await DB.rmImg(it.image_url);url=null}
  const price=parseFloat(fd.get('price'));if(!(price>=0))throw Error('Enter a valid price');
  const row={name:fd.get('name').trim(),category_id:fd.get('category_id'),price,description:fd.get('description').trim()||null,image_url:url,is_available:fd.has('is_available'),is_featured:fd.has('is_featured')};
  if(it.id)row.id=it.id;else row.display_order=Math.max(-1,...items.filter(i=>i.category_id===row.category_id).map(i=>i.display_order))+1;
  await DB.save('menu_items',row);toast('Item saved')});
 $('#dlg [name=file]').onchange=e=>{const f=e.target.files[0];if(f){$('#pv').src=URL.createObjectURL(f);$('#pv').hidden=false}}}
function catForm(c={}){dialog(`<h2>${c.id?'Rename':'New'} category</h2><label>Name<input name="name" required maxlength="40" value="${esc(c.name)}"></label><label>Note shown under the heading (optional)<input name="note" maxlength="100" value="${esc(c.note)}"></label>`,async fd=>{
 const name=fd.get('name').trim(),row={name,note:fd.get('note').trim()||null};if(c.id)row.id=c.id;else{row.slug=slug(name)||'category';row.display_order=Math.max(-1,...cats.map(x=>x.display_order))+1}
 try{await DB.save('menu_categories',row)}catch(e){throw e.code==='23505'?Error('A category with that name already exists'):e}toast('Category saved')})}
function delCat(c){const n=items.filter(i=>i.category_id===c.id).length;
 if(!n){if(confirm(`Delete "${c.name}"? This cannot be undone.`))run(()=>DB.del('menu_categories',c.id),'Category deleted');return}
 const o=cats.filter(x=>x.id!==c.id);if(!o.length)return toast('Create another category first so its items have somewhere to go',1);
 dialog(`<h2>Delete "${esc(c.name)}"</h2><p>${n} item(s) will be moved to:</p><select name="to">${o.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select>`,
  async fd=>{await DB.moveItems(c.id,fd.get('to'));await DB.del('menu_categories',c.id);toast('Category deleted')},'Move items and delete')}
function render(){
 document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
 const m=$('#main');
 if(view==='overview'){const a=items.filter(i=>i.is_available).length,rec=[...items].sort((x,y)=>y.updated_at.localeCompare(x.updated_at)).slice(0,6);
  m.innerHTML=`<div class="stats"><div class="stat"><b>${items.length}</b><span>Menu items</span></div><div class="stat"><b>${cats.length}</b><span>Categories</span></div><div class="stat"><b>${a}</b><span>Available</span></div><div class="stat"><b>${items.length-a}</b><span>Unavailable</span></div></div><h2>Recently updated</h2>${rec.map(i=>`<div class="row"><img src="${esc(i.image_url||PH)}" alt=""><div class="grow"><b>${esc(i.name)}</b><small>${esc(catName(i.category_id))} · ${new Date(i.updated_at).toLocaleString()}</small></div></div>`).join('')||'<p>No items yet.</p>'}`}
 if(view==='items'){const l=items.filter(i=>!filter||i.category_id===filter);
  m.innerHTML=`<div class="bar"><select id="flt" aria-label="Filter by category"><option value="">All categories</option>${cats.map(c=>`<option value="${c.id}" ${c.id===filter?'selected':''}>${esc(c.name)}</option>`).join('')}</select><button class="btn" data-act="add">Add item</button></div>`+
  (l.map(i=>`<div class="row"><img src="${esc(i.image_url||PH)}" alt=""><div class="grow"><b>${esc(i.name)}</b><small>${esc(catName(i.category_id))} · ${money(i.price)}</small></div><div class="acts">
  <button class="btn sm ${i.is_available?'':'off'}" data-act="avail" data-id="${i.id}">${i.is_available?'Available':'Unavailable'}</button>
  <button class="btn sm ${i.is_featured?'':'off'}" data-act="feat" data-id="${i.id}">${i.is_featured?'Featured':'Not featured'}</button>
  <button class="btn sm ghost" data-act="up" data-id="${i.id}" aria-label="Move up">↑</button><button class="btn sm ghost" data-act="down" data-id="${i.id}" aria-label="Move down">↓</button>
  <button class="btn sm ghost" data-act="edit" data-id="${i.id}">Edit</button><button class="btn sm" data-act="del" data-id="${i.id}">Delete</button></div></div>`).join('')||'<p>No items here yet. Add your first one.</p>');
  $('#flt').onchange=e=>{filter=e.target.value;render()}}
 if(view==='cats')m.innerHTML=`<div class="bar"><h2>Categories</h2><button class="btn" data-act="addcat">New category</button></div>`+
  (cats.map(c=>`<div class="row"><div class="grow"><b>${esc(c.name)}</b><small>${items.filter(i=>i.category_id===c.id).length} items</small></div><div class="acts">
  <button class="btn sm ${c.is_active?'':'off'}" data-act="vis" data-id="${c.id}">${c.is_active?'Visible':'Hidden'}</button>
  <button class="btn sm ghost" data-act="cup" data-id="${c.id}" aria-label="Move up">↑</button><button class="btn sm ghost" data-act="cdown" data-id="${c.id}" aria-label="Move down">↓</button>
  <button class="btn sm ghost" data-act="ren" data-id="${c.id}">Rename</button><button class="btn sm" data-act="cdel" data-id="${c.id}">Delete</button></div></div>`).join('')||'<p>No categories yet.</p>')}
$('#main').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,it=items.find(x=>x.id===id),c=cats.find(x=>x.id===id);
 const same=()=>items.filter(x=>x.category_id===it.category_id);
 ({add:()=>itemForm(),edit:()=>itemForm(it),
 avail:()=>run(()=>DB.save('menu_items',{id,is_available:!it.is_available})),feat:()=>run(()=>DB.save('menu_items',{id,is_featured:!it.is_featured})),
 up:()=>reorder('menu_items',same(),id,-1),down:()=>reorder('menu_items',same(),id,1),
 del:()=>confirm(`Delete "${it.name}"? This cannot be undone.`)&&run(async()=>{await DB.del('menu_items',id);await DB.rmImg(it.image_url)},'Item deleted'),
 addcat:()=>catForm(),ren:()=>catForm(c),vis:()=>run(()=>DB.save('menu_categories',{id,is_active:!c.is_active})),
 cup:()=>reorder('menu_categories',[...cats],id,-1),cdown:()=>reorder('menu_categories',[...cats],id,1),cdel:()=>delCat(c)})[a]()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
const gate=on=>{$('#gate').hidden=!on;$('#app').hidden=on};
async function boot(){const{data}=await sb.rpc('is_admin');if(!data){await sb.auth.signOut();gate(true);return toast('This account is not authorised for management',1)}
 try{await load()}catch(e){return toast(e.message,1)}gate(false);render()}
$('#login').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.signInWithPassword({email:$('#em').value,password:$('#pw').value});if(error)return toast(error.message,1);boot()};
$('#out').onclick=async()=>{await sb.auth.signOut();gate(true)};
sb.auth.getSession().then(({data})=>data.session?boot():gate(true));
