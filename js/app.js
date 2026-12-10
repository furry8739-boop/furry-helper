const BLOCKS=[window.R_ADM,window.R_MEMO,window.R_REP,window.R_NO,window.R_GOV,window.R_SRV];
const $=s=>document.querySelector(s);let cur=BLOCKS[0].id,pun='';
const cls=p=>/догана|ban|бан|блок|видален|зняття|чс/i.test(p)?'d':/попередж/i.test(p)?'w':/jail/i.test(p)?'j':/мут|mute/i.test(p)?'s':'';
function nav(){$('#nav').innerHTML=BLOCKS.map(b=>`<button data-b="${b.id}" class="${b.id==cur?'on':''}">${b.icon} ${b.name}<small>${b.rules.length}</small></button>`).join('')}
function hl(t,q){return q?t.replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>'):t}
function render(){if(cur=='ask')return;$('#ask').hidden=true;$('#rules').hidden=false;const q=$('#q').value.trim();
 let list=q?BLOCKS.flatMap(b=>b.rules.map(r=>({...r,bn:b.name}))):BLOCKS.find(b=>b.id==cur).rules.map(r=>({...r}));
 if(q)list=list.filter(r=>(r.id+' '+r.t+' '+(r.p||'')).toLowerCase().includes(q.toLowerCase()));
 if(pun)list=list.filter(r=>cls(r.p||'')==pun);
 let h=`<div class="chips">${[['','Всі'],['w','Попередження'],['d','Догана/Бан/Зняття'],['j','Jail'],['s','Мут']].map(([k,n])=>`<span data-p="${k}" class="${pun==k?'on':''}">${n}</span>`).join('')}</div>`,last='';
 list.forEach(r=>{const g=q?r.bn:r.sec;if(g&&g!=last){h+=`<div class="sec">${g}</div>`;last=g}
  h+=`<div class="rule" data-c="${r.id} ${r.t}"><span class="id">${r.id}</span><div>${hl(r.t,q)}${r.p?`<br><span class="tag ${cls(r.p)}">${r.p}</span>`:''}</div></div>`});
 $('#rules').innerHTML=h||'<p>Нічого не знайдено</p>';$('#cnt').textContent=list.length+' правил'}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-b]');if(b){cur=b.dataset.b;document.querySelectorAll('.nav-ask').forEach(x=>x.classList.toggle('on',cur=='ask'));nav();
  if(cur=='ask'){$('#rules').hidden=true;$('#ask').hidden=false}else{$('#q').value='';render()}return}
 const p=e.target.closest('[data-p]');if(p){pun=p.dataset.p;render();return}
 const r=e.target.closest('.rule');if(r){navigator.clipboard.writeText(r.dataset.c);r.classList.add('copied');setTimeout(()=>r.classList.remove('copied'),700)}});
$('#q').addEventListener('input',()=>{if(cur=='ask')cur=BLOCKS[0].id;nav();render()});
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key=='k'){e.preventDefault();$('#q').focus()}});
nav();render();
