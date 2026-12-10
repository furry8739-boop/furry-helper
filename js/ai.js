const MODEL='llama-3.3-70b-versatile',chat=$('#chat');$('#key').value=localStorage.groq||'';
const SYS=`Ти — помічник адміністрації Verba Online. Відповідай ТІЛЬКИ на основі наданих правил, нічого не вигадуй.
Алгоритм: 1) визнач, до якого блоку належить ситуація (адм/НО/Слід/Держ/Сервер); 2) перевір КОЖЕН наданий пункт, а не перший схожий; 3) вибери усі пункти, що реально порушені; 4) вкажи які дії має зробити особа, що питає (виклик на бесіду, видача стягнення тощо) та яке дисциплінарне стягнення передбачене правилами.
Якщо правил недостатньо — скажи це у "note". Відповідь строго JSON українською:
{"block":"...","violations":[{"id":"3.4","block":"...","why":"..."}],"actions":["..."],"punishment":"...","note":"..."}`;
function pick(q){const w=q.toLowerCase().split(/[^а-яіїєґa-z0-9\/]+/).filter(x=>x.length>2).map(x=>x.slice(0,5));
 return BLOCKS.flatMap(b=>b.rules.map(r=>{const s=(r.t+' '+(r.p||'')).toLowerCase();return{r,b,s:w.reduce((a,x)=>a+(s.includes(x)?1:0),0)}}))
 .sort((a,b)=>b.s-a.s).slice(0,45).map(o=>`[${o.b.name}] ${o.r.id}: ${o.r.t}${o.r.p?' => '+o.r.p:''}`).join('\n')}
const add=(c,h)=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;chat.append(d);chat.scrollTop=1e9;return d};
const esc=s=>String(s??'').replace(/</g,'&lt;');
async function send(){const q=$('#msg').value.trim(),k=$('#key').value.trim();if(!q)return;if(!k)return add('m','Встав Groq API key (console.groq.com).');
 localStorage.groq=k;$('#msg').value='';add('m u',esc(q));const w=add('m','Аналізую правила…');
 try{const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},
  body:JSON.stringify({model:MODEL,temperature:.1,response_format:{type:'json_object'},messages:[{role:'system',content:SYS+'\n\nПРАВИЛА:\n'+pick(q)},{role:'user',content:q}]})});
  const j=await r.json();if(!r.ok)throw new Error(j.error?.message||r.status);const a=JSON.parse(j.choices[0].message.content);
  w.className='card';w.innerHTML=`<h4>⚠ Порушено: ${(a.violations||[]).map(v=>esc(v.id)).join(', ')||'—'} (${esc(a.block)})</h4><ul>${(a.violations||[]).map(v=>`<li><b>${esc(v.id)}</b> ${esc(v.block)} — ${esc(v.why)}</li>`).join('')}</ul>
  <b class="ok">Що робити:</b><ul>${(a.actions||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><b>Стягнення:</b> ${esc(a.punishment)}${a.note?`<br><small>${esc(a.note)}</small>`:''}`}
 catch(e){w.textContent='Помилка: '+e.message}}
$('#send').onclick=send;$('#msg').addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();send()}});
