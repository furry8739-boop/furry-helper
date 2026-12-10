let TPL=JSON.parse(localStorage.tpl||'null')||structuredClone(window.TPL_DEFAULT);
const sv=()=>localStorage.tpl=JSON.stringify(TPL);
function rTpl(edit=-1){$('#tpl').innerHTML=`<div class="chips"><span data-tadd>＋ Новий шаблон</span><span data-treset>↺ Скинути до стандартних</span></div><div class="tgrid">${TPL.map((o,i)=>`<div class="tc ${i==edit?'ed':''}" data-i="${i}">
 ${i==edit?`<input value="${o.t.replace(/"/g,'&quot;')}"><textarea>${o.x}</textarea><div class="btns"><button data-tsave>✔ Зберегти</button><button data-tdel>🗑</button></div>`:
 `<b>${o.t}</b><p>${o.x}</p><div class="btns"><button data-tcopy>📋 Копіювати</button><button data-tedit>✎</button></div>`}</div>`).join('')}</div>`}
document.addEventListener('click',e=>{const c=e.target.closest('.tc'),i=c&&+c.dataset.i;
 if(e.target.closest('[data-tadd]')){TPL.push({t:'Новий шаблон',x:''});sv();rTpl(TPL.length-1)}
 else if(e.target.closest('[data-treset]')){if(confirm('Скинути всі шаблони?')){TPL=structuredClone(window.TPL_DEFAULT);sv();rTpl()}}
 else if(e.target.closest('[data-tedit]'))rTpl(i);
 else if(e.target.closest('[data-tsave]')){TPL[i]={t:c.querySelector('input').value,x:c.querySelector('textarea').value};sv();rTpl()}
 else if(e.target.closest('[data-tdel]')){TPL.splice(i,1);sv();rTpl()}
 else if(e.target.closest('[data-tcopy]')||(c&&!c.classList.contains('ed')&&!e.target.closest('button'))){navigator.clipboard.writeText(TPL[i].x);c.classList.add('copied');setTimeout(()=>c.classList.remove('copied'),700)}});
rTpl();
