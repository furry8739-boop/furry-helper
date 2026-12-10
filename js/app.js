const BLOCKS=[window.R_SV,window.R_LD,window.R_ADM,window.R_MEMO,window.R_REP,window.R_NO,window.R_GOV,window.R_SRV];
const $=s=>document.querySelector(s);let cur=BLOCKS[0].id,pun='';
const cls=p=>/догана|ban|бан|блок|видален|зняття|чс/i.test(p)?'d':/попередж/i.test(p)?'w':/jail/i.test(p)?'j':/мут|mute/i.test(p)?'s':'';
const HINT={d:'Серйозне стягнення — фіксується, блокує підвищення, потребує доказів і рішення відповідної адміністрації.',w:'Попередження: 2 активні автоматично дають Догану. Анулюється при безпомилковій роботі.',j:'Видається гравцю як ігровий Jail на вказаний термін.',s:'Блокування відповідного чату на вказаний термін.'};
function explain(r,bn){return `<div class="det">${r.p?`<p><b>Що видається:</b> <span class="tag ${cls(r.p)}">${r.p}</span></p>${HINT[cls(r.p)]?`<p>${HINT[cls(r.p)]}</p>`:''}`:'<p><b>Стягнення:</b> у правилі не вказано — дивись суміжні пункти або питай у Ask.</p>'}
<p><b>Розділ:</b> ${bn}${r.sec?' · '+r.sec:''} · пункт ${r.id}</p>${r.n?`<p>${r.n}</p>`:''}
<div class="btns"><button data-copy>📋 Копіювати</button><button data-ask="${r.id}">🤖 Спитати ШІ</button></div></div>`}
function nav(){$('#nav').innerHTML=BLOCKS.map(b=>`<button data-b="${b.id}" class="${b.id==cur?'on':''}">${b.icon} ${b.name}<small>${b.rules.length}</small></button>`).join('')}
function hl(t,q){return q?t.replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>'):t}
function render(){if(cur=='ask'||cur=='tpl')return;$('#ask').hidden=true;$('#tpl').hidden=true;$('#rules').hidden=false;const q=$('#q').value.trim();
 let list=q?BLOCKS.flatMap(b=>{let s='';return b.rules.map(r=>{s=r.sec||s;return{...r,sec:s,bn:b.name}})}):(()=>{let s='';return BLOCKS.find(b=>b.id==cur).rules.map(r=>{s=r.sec||s;return{...r,sec:s,bn:BLOCKS.find(b=>b.id==cur).name,head:r.sec}})})();
 if(q)list=list.filter(r=>(r.id+' '+r.t+' '+(r.p||'')).toLowerCase().includes(q.toLowerCase()));
 if(pun)list=list.filter(r=>cls(r.p||'')==pun);
 let h=`<div class="chips">${[['','Всі'],['w','Попередження'],['d','Догана/Бан/Зняття'],['j','Jail'],['s','Мут']].map(([k,n])=>`<span data-p="${k}" class="${pun==k?'on':''}">${n}</span>`).join('')}</div>`,last='';
 list.forEach(r=>{const g=q?r.bn:r.head;if(g&&g!=last){h+=`<div class="sec">${g}</div>`;last=g}
  h+=`<div class="rule" data-c="${r.id} ${r.t}"><div class="rh"><span class="id">${r.id}</span><div class="rt">${hl(r.t,q)}${r.p?`<br><span class="tag ${cls(r.p)}">${r.p}</span>`:''}</div><i>›</i></div><div class="rb"><div>${explain(r,r.bn)}</div></div></div>`});
 $('#rules').innerHTML=h||'<p>Нічого не знайдено</p>';$('#cnt').textContent=list.length+' правил'}
function go(id){cur=id;document.querySelectorAll('.nav-ask').forEach(x=>x.classList.toggle('on',x.dataset.b==cur));nav();
 if(cur=='ask'||cur=='tpl'){$('#rules').hidden=true;$('#ask').hidden=cur!='ask';$('#tpl').hidden=cur!='tpl'}else{$('#q').value='';render()}}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-ask]');if(a){go('ask');$('#msg').value='Поясни правило '+a.dataset.ask+' простими словами і скажи, коли воно застосовується.';$('#msg').focus();return}
 if(e.target.closest('[data-copy]')){const r=e.target.closest('.rule');navigator.clipboard.writeText(r.dataset.c);e.target.textContent='✔ Скопійовано';return}
 const b=e.target.closest('[data-b]');if(b){go(b.dataset.b);return}
 const p=e.target.closest('[data-p]');if(p){pun=p.dataset.p;render();return}
 const h=e.target.closest('.rh');if(h)h.parentElement.classList.toggle('open')});
$('#q').addEventListener('input',()=>{if(cur=='ask'||cur=='tpl')cur=BLOCKS[0].id;nav();render()});
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key=='k'){e.preventDefault();$('#q').focus()}});
nav();render();

document.addEventListener('click',e=>{if(e.target.closest('#burger'))document.body.classList.toggle('nav');else if(e.target.closest('[data-b]')||e.target.id=='scrim')document.body.classList.remove('nav')});
