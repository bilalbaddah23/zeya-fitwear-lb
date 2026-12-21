'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),byId=id=>site.ps.find(p=>p.id===id);
const key='wb-collection-v1-'+site.slug;
let state={bag:[],saved:[]},timer;
try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.bag)&&Array.isArray(data.saved)){state.bag=data.bag.filter(r=>r&&byId(r.id)&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=999);state.saved=data.saved.filter(byId)}}catch{}
function notify(text){let t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2300)}
function sync(write=false){
 if(write)try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('Storage is unavailable. Use the local preview server.')}
 $('#count').textContent=state.bag.length;$('#saved').textContent=state.saved.length||'';
 all('[data-save]').forEach(b=>{const saved=state.saved.includes(b.dataset.save);b.setAttribute('aria-pressed',saved);b.setAttribute('aria-label',(saved?'Unsave ':'Save ')+byId(b.dataset.save).title);if($('#favorites'))b.closest('article').hidden=!saved});
 if($('#empty'))$('#empty').hidden=!!state.saved.length;
}
all('[data-save]').forEach(b=>{b.type='button';b.onclick=()=>{const id=b.dataset.save,yes=state.saved.includes(id);if(yes)state.saved=state.saved.filter(x=>x!==id);else state.saved.push(id);notify(yes?'Removed from saved items':'Saved for later');sync(true)}});
if($('#search')){
 const q=$('#search'),filters=all('[data-group]');let cat=new URLSearchParams(location.search).get('category');
 if(!filters.some(f=>f.dataset.group===cat))cat='All';
 function render(){let n=0;for(let a of all('article')){a.hidden=!(cat==='All'||a.dataset.cat===cat)||!(a.dataset.index+' '+a.dataset.cat.toLowerCase()).includes(q.value.toLowerCase().trim());if(!a.hidden)n++}
 $('#none').hidden=!!n;$('#results').textContent=n+(n===1?' item':' items');filters.forEach(f=>f.setAttribute('aria-pressed',cat===f.dataset.group))}
 filters.forEach(b=>b.onclick=()=>{cat=b.dataset.group;render()});q.oninput=render;render();if(location.hash==='#search')q.focus()
}
let form=$('[data-add]');
if(form)form.onsubmit=ev=>{
 ev.preventDefault();const f=new FormData(form),id=form.dataset.add,spec=String(f.get('spec')||'').trim(),mode=f.get('mode')||'',qty=Number(f.get('qty')||1);
 let prior=state.bag.find(x=>x.id===id&&x.spec===spec&&x.mode===mode);
 if(prior)prior.qty=site.i===5?1:Math.min(999,prior.qty+qty);else state.bag.push({id,spec,qty,mode});
 sync(true);location.href='bag.html'
};
function el(tag,parent,txt,cl){let n=document.createElement(tag);if(txt)n.textContent=txt;if(cl)n.className=cl;parent.append(n);return n}
function bag(){
 const list=$('#lines');list.replaceChildren();$('#summary').hidden=!state.bag.length;
 if(!state.bag.length){el('p',list,'Your request bag is empty.');el('a',list,'Browse collection →','cta').href='collection.html';return}
 let lines=[];
 state.bag.forEach((r,index)=>{
 const p=byId(r.id),row=el('div',list,null,'line'),link=el('a',row),img=el('img',link),d=el('div',row);link.href=p.id+'.html';img.alt=p.title;img.src=p.img;
 el('a',d,p.title).href=link.href;let details=[r.mode,r.spec].filter(Boolean).join(' · ');el('p',d,details);
 if(site.i!==5){let label=el('label',d,'Quantity '),qty=el('input',label);qty.type='number';qty.min=1;qty.max=999;qty.value=r.qty;qty.onchange=()=>{r.qty=Math.min(999,Math.max(1,Math.floor(Number(qty.value)||1)));sync(true);bag()}}
 el('button',row,'Remove','under').onclick=()=>{state.bag.splice(index,1);sync(true);bag()};
 lines.push(r.qty+' × '+p.title+(details?' — '+details:'')+'\n'+p.src)
 });
 let text='Hello '+site.name+'! Could you confirm the price and availability of the following?\n\n'+lines.join('\n\n');
 $('#message').value=text;$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(text);notify('Message copied')}catch{$('#message').select();notify('Select Copy or press Ctrl+C')}};
 const send=$('#send');send.replaceChildren();let phone=site.phones.find(n=>n.wa);
 function target(t,url){let a=el('a',send,t,'cta');a.href=url;a.target='_blank';a.rel='noopener noreferrer'}
 if(site.direct)target('Open WhatsApp ↗',site.direct);
 if(phone)target('Review in WhatsApp ↗','https://wa.me/'+phone.number+'?text='+encodeURIComponent(text));
 target('Open Instagram chat ↗','https://ig.me/m/'+site.handle);if(!phone&&!site.direct&&site.phones.length){let call=el('a',send,'Call '+site.phones[0].phone,'under');call.href='tel:+'+site.phones[0].number}
}
sync();if($('#request'))bag();
window.addEventListener('pageshow',evt=>{if(evt.persisted)location.reload()});
