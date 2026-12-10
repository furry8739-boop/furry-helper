const MODEL='openai/gpt-oss-120b',chat=$('#chat'),hist=[];$('#key').value=localStorage.groq||'';
const SYS=`Ти — розумний співрозмовник і помічник адміністрації Verba Online. Спілкуйся природно, по-людськи, українською, як колега.
Сленг: дб/db=Drive By, мас дб=Mass DB (3+), дм=DM, тк=TK, вч/склад=військова частина, бізвар=війна за бізнес, ГС=Головний слідкуючий, лд=лідер, адм=адміністратор. Кирилиця/латиниця — одне й те саме.
РЕЖИМИ (поле "mode"):
1) "chat" — для звичайних питань: норми, бали, зарплата, команди, пояснити правило, порада, уточнення, розмова. Дай повну корисну відповідь у "reply" (можна кілька абзаців, цитуй id пунктів). Це режим за замовчуванням.
2) "case" — ТІЛЬКИ коли користувач описує конкретні дії порушника і питає що робити.
СУВОРО для "case": бери лише ті факти, які користувач прямо написав. Нічого не домислюй і не додавай (образи, погрози, жарти, умисел тощо — лише якщо вони названі). Перевір усі наданi пункти, обери тільки ті, де ВСІ ознаки підтверджені фактами. Для кожного порушення дай "fact" — коротка цитата з повідомлення користувача, що це підтверджує. Сумніви — у "note", а не у "violations". Не пропонуй видати стягнення тому, хто питає, якщо у правилах він не має на це права — перевір, хто його видає.
Якщо потрібного правила немає у списку — чесно скажи про це, не вигадуй.
Формат — лише JSON: {"mode":"chat|case","reply":"","block":"","violations":[{"id":"","block":"","fact":"","why":""}],"actions":[""],"punishment":"","note":""}`;
const AL={'дб':'db drive by','мас':'mass','дм':'dm','тк':'tk team kill','вч':'склад','напад':'склад напад','бв':'бізвар','нрп':'nonrp','нонрп':'nonrp','варн':'попередження','пред':'попередження','гс':'слідкуюч','лд':'лідер','афк':'afk','деморган':'jail','кік':'kick','хвиля':'/gov','рація':'/d','зп':'зарплат','зарплата':'зарплат','норма':'норм онлайн репорт','балів':'бали','бали':'бали','підвищення':'підвищ'};
function pick(q){let w=q.toLowerCase().split(/[^а-яіїєґa-z0-9\/']+/).filter(x=>x.length>1);
 w=[...new Set(w.flatMap(x=>[x,...(AL[x]||'').split(' ')]))].filter(x=>x.length>1).map(x=>x.length>4?x.slice(0,4):x);
 return BLOCKS.flatMap(b=>b.rules.map(r=>{const s=(r.id+' '+r.t+' '+(r.p||'')).toLowerCase();return{r,b,s:w.reduce((a,x)=>a+(s.includes(x)?1:0),0)}}))
 .sort((a,b)=>b.s-a.s).slice(0,80).map(o=>`[${o.b.name}] ${o.r.id}: ${o.r.t}${o.r.p?' => '+o.r.p:''}`).join('\n')}
const add=(c,h)=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;chat.append(d);chat.scrollTop=1e9;return d};
const esc=s=>String(s??'').replace(/</g,'&lt;');
const li=a=>(a||[]).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('');
async function send(){const q=$('#msg').value.trim(),k=$('#key').value.trim();if(!q)return;if(!k)return add('m','Встав Groq API key (console.groq.com).');
 localStorage.groq=k;$('#msg').value='';add('m u',esc(q));const w=add('m','Думаю…');
 const ctx=hist.filter(h=>h.role=='user').slice(-2).map(h=>h.content).join(' ')+' '+q;
 try{const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},
  body:JSON.stringify({model:MODEL,temperature:.2,response_format:{type:'json_object'},messages:[{role:'system',content:SYS+'\n\nПРАВИЛА (релевантні):\n'+pick(ctx)},...hist.slice(-8),{role:'user',content:q}]})});
  const j=await r.json();if(!r.ok)throw new Error(j.error?.message||r.status);const raw=j.choices[0].message.content,a=JSON.parse(raw);
  hist.push({role:'user',content:q},{role:'assistant',content:a.mode=='case'?(a.punishment||'')+' '+(a.note||''):a.reply||''});
  if(a.mode=='case'&&(a.violations||[]).length){w.className='card';w.innerHTML=`<h4>⚠ Порушено: ${a.violations.map(v=>esc(v.id)).join(', ')} (${esc(a.block)})</h4><ul>${a.violations.map(v=>`<li><b>${esc(v.id)}</b> ${esc(v.block)} — ${esc(v.why)}${v.fact?`<br><q>«${esc(v.fact)}»</q>`:''}</li>`).join('')}</ul>
  <b class="ok">Що робити:</b><ul>${li(a.actions)}</ul><b>Стягнення:</b> ${esc(a.punishment)}${a.note?`<br><small>${esc(a.note)}</small>`:''}`}
  else{w.className='m';w.innerHTML=esc(a.reply||[a.note,a.punishment].filter(Boolean).join('\n')||'—')}}
 catch(e){w.textContent='Помилка: '+e.message}chat.scrollTop=1e9}
$('#send').onclick=send;$('#msg').addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();send()}});
