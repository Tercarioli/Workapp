import {key,date,add,dow,mon,now,names,seq,build,all,done,full,score,validDate,fresh,plan,validate} from './model.mjs';

const $=s=>document.querySelector(s), main=$('#main'), nav=$('#nav'), warning=$('#storage-warning');
const STORAGE='ritmo', PREVIOUS='ritmo.previous', pages=['rutina','calendario','progreso'];
const fmt=(t,options)=>date(t).toLocaleDateString('es-PY',options);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db=fresh(), raw=null, locked=false, toastTimer, metric='Dominadas', s=now(), page='rutina';

function showWarning(message){warning.textContent=message;warning.hidden=false}
try{
  raw=localStorage.getItem(STORAGE);
  if(raw!==null)db=validate(JSON.parse(raw));
  else localStorage.setItem(STORAGE,JSON.stringify(db));
}catch{
  locked=true;
  showWarning('No se pudieron leer tus datos. No se modificarán. Exportá la copia original desde Progreso o restaurá una copia válida.');
}
function save(){
  if(locked){showWarning('Datos protegidos: restaurá una copia válida antes de registrar nuevas series.');return false}
  try{
    localStorage.setItem(STORAGE,JSON.stringify(db));
    warning.hidden=true;return true;
  }catch{
    showWarning('No se pudo guardar en este dispositivo. Exportá una copia desde Progreso antes de cerrar la app.');return false;
  }
}
function notify(message){
  const toast=$('#toast');clearTimeout(toastTimer);toast.textContent=message;toast.classList.add('show');
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2700);
}
const href=(p,t=s)=>'#'+p+'?fecha='+t;
function route(){
  if(location.hash==='#main'){main.focus();return}
  const [p,q]=(location.hash.slice(1)||'rutina').split('?');
  page=pages.includes(p)?p:'rutina';
  const t=new URLSearchParams(q).get('fecha');
  s=validDate(t)?t:now();
  draw();scrollTo(0,0);
}
window.addEventListener('hashchange',route);
function selectDay(t){location.hash=href('rutina',t)}
const day=t=>plan(db,t), activeDates=()=>Object.keys(db.days).filter(t=>done(db.days[t]).length).sort().reverse();
const previous=()=>{try{return localStorage.getItem(PREVIOUS)}catch{return null}};
const status=(t,d)=>full(d)?['#d0ff55','Completo']:done(d).length?['#91c8ff','Parcial']:d.k===4?['transparent','Descanso']:t<now()?['#ffae95','Sin registro']:['#92988e','Previsto'];
const opts=(items,value)=>items.map((x,i)=>`<option value="${i}" ${i===value?'selected':''}>${escape(x)}</option>`).join('');
const icons=['▤','▦','↗'];
function drawNav(points){
  $('#level').innerHTML=`<span class="level-mark" aria-hidden="true">${1+Math.floor(points/250)}</span><span><strong>Nivel ${1+Math.floor(points/250)}</strong><br>${points} XP</span>`;
  nav.innerHTML=['Rutina','Calendario','Progreso'].map((label,i)=>`<a href="${href(pages[i])}" ${page===pages[i]?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${icons[i]}</span>${label}</a>`).join('');
}
function period(prev,next,label){
  return `<div class="period-controls"><a href="${href(page,prev)}" aria-label="Período anterior">‹</a><strong>${label}</strong><a href="${href(page,next)}" aria-label="Período siguiente">›</a></div>`;
}
function cell(t,week=false){
  const d=day(t),[color,state]=status(t,d);
  return `<a class="day ${d.k===4?'rest':''} ${t===now()?'today':''}" href="${href('rutina',t)}" style="--status:${color}" ${t===s?'aria-current="date"':''} aria-label="${fmt(t,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}, ${names[d.k]}, ${state}">${week?`<small>${'LMXJVSD'[dow(t)]}</small>`:''}<b>${Number(t.slice(-2))}</b><span class="dot" aria-hidden="true"></span></a>`;
}
function dateHeader(title,subtitle){
  return `<div class="date-heading"><div><p class="kicker">${subtitle}</p><h1>${title}</h1></div><a class="today-link" href="${href(page,now())}">Hoy</a></div>`;
}
function routine(){
  const d=day(s),a=all(d),b=done(d),n=a.length,completed=b.length,future=s>now(),disabled=future||locked?'disabled':'',week=mon(s);
  const place=['Parque','Casa','Parque','10–15 min','Recuperación','Parque'][d.k];
  let html=dateHeader(s===now()?'Hoy':cap(fmt(s,{weekday:'long'})),cap(fmt(s,s===now()?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'})));
  html+=period(add(s,-7),add(s,7),fmt(s,{month:'long',year:'numeric'}))+`<div class="days">${Array.from({length:7},(_,i)=>cell(add(week,i),true)).join('')}</div>`;
  if(!n){
    let next=add(s,1);while(day(next).k===4 && next<add(s,14))next=add(next,1);
    html+=`<section class="hero rest-hero"><div class="hero-top"><div><div class="meta">Recuperación · Semana ${d.w+1}</div><h2>Descanso</h2><p class="hero-caption">Día libre en tu plan.</p></div><span class="rest-symbol" aria-hidden="true">Ⅱ</span></div><a class="primary" href="${href('rutina',next)}"><span>Próxima sesión · ${names[day(next).k]}</span><span aria-hidden="true">›</span></a></section>`;
  }else{
    const pct=Math.round(100*completed/n),blocks=Math.min(n,24),filled=Math.round(completed/n*blocks);
    html+=`<section class="hero"><div class="hero-top"><div><div class="meta">${place} · Semana ${d.w+1}</div><h2>${names[d.k]}</h2>${full(d)?'<p class="hero-caption">¡Sesión completa! +25 XP</p>':future?'<p class="hero-caption">Vista previa de sesión</p>':''}</div></div><div class="hero-bottom"><div class="hero-count">${completed}<small> / ${n}</small></div><div class="micro">${pct}% completado</div></div><div class="track" role="progressbar" aria-label="Series completas" aria-valuenow="${completed}" aria-valuemin="0" aria-valuemax="${n}">${Array.from({length:blocks},(_,i)=>`<span class="${i<filled?'filled':''}"></span>`).join('')}</div></section>`;
  }
  html+=`<div class="settings"><label>Rutina<select id="routine" name="routine" ${locked?'disabled':''}>${opts(names,d.k)}</select></label>`;
  if(d.k===0)html+=`<label>Progresión<select id="week" name="week" ${locked?'disabled':''}>${opts(seq.map((x,i)=>'Sem. '+(i+1)+' · '+x.reduce((a,b)=>a+b)+' reps'),d.w)}</select></label>`;
  if(d.k===1||d.k===3)html+=`<label>Rondas<select id="rounds" name="rounds" ${locked?'disabled':''}>${opts(['3 rondas','4 rondas','5 rondas'].slice(0,d.k===1?2:3),d.r-3)}</select></label>`;
  html+='</div><p class="hint">'+['Caminata al parque · Barra '+seq[d.w].join(' / '),'Descansá 60–90 s entre rondas de Flow.','Barra · 1–2 por serie. EMOM · Un ejercicio por minuto en orden.','Completá de 3 a 5 rondas.','Podés elegir otra rutina o consultar la próxima sesión.','Registrá tu serie real.'][d.k]+'</p>';
  if(!n)return html;
  html+=`<div class="section-title"><h2>Entrenamiento</h2><span>${d.groups.length} bloques</span></div>`;
  let i=0;
  const first=d.groups.findIndex(g=>g[1].some(e=>!e[3]));
  html+=d.groups.map(([title,rows],g)=>{
    const count=rows.filter(e=>e[3]).length;
    return `<details class="group ${count===rows.length?'complete':''}" data-group="${g}" ${g===first?'open':''}><summary><span class="group-no">${String(g+1).padStart(2,'0')}</span><span class="group-title">${title}</span><span class="group-tally">${count}/${rows.length}</span><span class="chevron" aria-hidden="true">›</span></summary>${rows.map(([e,t,v,y],l)=>{
      let z=i++, label=e==='Dominadas'?'Serie '+(l+1):e;
      return `<div class="series ${y?'completed':''}"><div class="exercise">${label}<small>${d.k===5?'Test':d.k===2&&e==='Dominadas'?'1–2':t}</small></div><input id="v${z}" name="serie-${z}" autocomplete="off" aria-label="Valor real, ${e}, serie ${l+1}" inputmode="numeric" type="number" min="1" max="999" value="${v}" data-value="${z}" ${disabled}><button id="check${z}" class="check" type="button" data-check="${z}" aria-label="${y?'Desmarcar':'Registrar'} ${e}, serie ${l+1}" aria-pressed="${y}" ${disabled}>${y?'✓':'○'}</button></div>`;
    }).join('')}</details>`;
  }).join('');
  return html+`<p class="footnote">${future?'Vista previa. Podés registrar las series a partir del día de la sesión.':'Ajustá el número real y marcá cada serie. Cada check suma 5 XP.'}</p>`;
}
function calendar(){
  const first=s.slice(0,8)+'01',next=add(first,32).slice(0,8)+'01';
  let grid=[...'LMXJVSD'].map(x=>`<span class="weekday">${x}</span>`).join('')+'<div></div>'.repeat(dow(first));
  for(let t=first;t<next;t=add(t,1))grid+=cell(t);
  const history=activeDates();
  return dateHeader('Calendario','Registro de actividad')+period(add(first,-1),next,fmt(s,{month:'long',year:'numeric'}))+`<div class="days month">${grid}</div><div class="legend">${[['#d0ff55','Completo'],['#91c8ff','Parcial'],['#ffae95','Sin registro'],['#92988e','Previsto'],['transparent','Sin punto: descanso']].map(([c,l])=>`<span style="--status:${c}">${l}</span>`).join('')}</div><div class="section-title"><h2>Historial</h2><span>${history.length} días activos</span></div>`+(history.length?history.map(t=>`<a class="history-item" href="${href('rutina',t)}"><span><strong>${names[day(t).k]}</strong><small>${cap(fmt(t,{weekday:'long',day:'numeric',month:'short',year:'numeric'}))}</small></span><b>${done(day(t)).length}/${all(day(t)).length} ${full(day(t))?'✓':''}</b></a>`).join(''):'<div class="empty">Tus sesiones aparecerán aquí cuando registres tu primera serie.</div>');
}
function progress(points){
  const dates=activeDates(),complete=dates.filter(t=>full(day(t))).length, list=dates.map(t=>[t,done(day(t)).filter(a=>a[0]===metric).map(a=>a[2])]).filter(x=>x[1].length),max=Math.max(0,...list.flatMap(x=>x[1]));
  const metrics=[...new Set(['Dominadas','Flexiones','Flexiones tempo',...dates.flatMap(t=>done(day(t)).map(x=>x[0]))])];
  return `<p class="kicker">Home &amp; Park · ${dates.length} días activos</p><h1>Progreso</h1><section class="progress-hero"><div class="top"><span class="kicker">Nivel ${1+Math.floor(points/250)}</span><b>${complete} sesiones completas</b></div><div class="big">${points}<small> XP</small></div><div class="bar" role="progressbar" aria-label="Progreso al siguiente nivel" aria-valuemin="0" aria-valuemax="250" aria-valuenow="${points%250}"><span style="width:${points%250/2.5}%"></span></div><p>${250-points%250} XP para el próximo nivel</p></section><h2>Logros</h2><div class="milestones">${[1,5,10,25].map(x=>`<div class="milestone ${complete>=x?'earned':''}"><div class="medal" aria-label="${complete>=x?'Desbloqueado':'Pendiente'}">${complete>=x?'✓':'◇'}</div>${x} ${x===1?'sesión':'sesiones'}</div>`).join('')}</div><div class="section-title"><h2>Mejor serie</h2><strong class="metric-result">${max||'—'}</strong></div><select name="metric" id="metric" aria-label="Ejercicio a consultar">${metrics.map(e=>`<option ${metric===e?'selected':''}>${escape(e)}</option>`).join('')}</select>`+(list.length?list.map(([t,v])=>`<div class="chart-row"><div class="top"><span>${fmt(t,{day:'numeric',month:'short',year:'numeric'})}</span><strong>Total ${v.reduce((a,b)=>a+b)}</strong></div><div class="bar"><span style="width:${100*Math.max(...v)/max}%"></span></div><div class="series-values">${v.join(' + ')}</div></div>`).join(''):'<div class="empty">Tu primera serie marcada de este ejercicio aparecerá aquí.</div>')+`<div class="section-title"><h2>Camino a la barra</h2></div><div class="roadmap">${seq.map((x,i)=>`<div class="roadmap-row"><span>Semana ${i+1}</span><b>${x.join(' · ')}</b></div>`).join('')}</div><p>Después de la cuarta semana, elegí Test de barra tras 48–72 h de descanso.</p><div class="section-title"><h2>Plan y datos</h2></div><div class="data-box"><label>Inicio de semana 1<input type="date" id="start" name="start" value="${db.start}" ${locked?'disabled':''}></label><p>Datos locales de este dispositivo. Exportá una copia antes de cambiar de dispositivo o de borrar datos de Safari.</p><div class="data-actions"><button data-action="backup">Exportar copia</button><button data-action="restore">Restaurar copia</button><input type="file" id="restore" accept=".json,application/json" hidden aria-label="Archivo de respaldo"></div>${locked&&raw!==null?'<button data-action="raw">Exportar original</button>':''}${previous()!==null?'<button data-action="previous">Exportar copia anterior</button>':''}</div>`;
}
function draw(){
  const points=score(db);drawNav(points);
  main.innerHTML=page==='rutina'?routine():page==='calendario'?calendar():progress(points);
}
function change(k,w=day(s).w,r=3){
  if(locked)return;
  const existing=day(s);
  if(done(existing).length && !confirm('¿Reemplazar el registro de este día? Se perderán las series registradas de esta sesión.')){draw();return}
  db.days[s]=build(k,w,r);save();draw();
}
function edit(i){
  if(locked||s>now())return;
  const d=day(s),a=all(d)[i];if(!a)return;
  const before=score(db),wasFull=full(d),completeBefore=activeDates().filter(t=>full(day(t))).length;
  const open=[...main.querySelectorAll('details[open]')].map(e=>e.dataset.group);
  a[3]=!a[3];db.days[s]=d;const persisted=save();draw();
  main.querySelectorAll('details').forEach(e=>{if(open.includes(e.dataset.group))e.open=true});
  const btn=$('#check'+i);if(btn){btn.focus({preventScroll:true});if(a[3])btn.classList.add('pop')}
  if(!persisted)return;
  if(a[3]){
    const current=score(db),completed=activeDates().filter(t=>full(day(t))).length;
    if(Math.floor(current/250)>Math.floor(before/250))notify('¡Nuevo nivel! Nivel '+(1+Math.floor(current/250)));
    else if(!wasFull&&full(d)&&[1,5,10,25].includes(completed)&&completed>completeBefore)notify('¡Logro desbloqueado! '+completed+' '+(completed===1?'sesión':'sesiones'));
    else if(!wasFull&&full(d))notify('¡Sesión completa! +30 XP');
    else notify('Serie registrada · +5 XP');
  }else notify('Serie desmarcada');
}
function download(content,name){
  const url=URL.createObjectURL(new Blob([content],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function restore(file){
  if(!file)return;
  try{
    const candidate=validate(JSON.parse(await file.text()));
    if(!confirm('¿Reemplazar los datos locales con esta copia? Se conservará una copia de seguridad del estado anterior en este dispositivo.'))return;
    const current=localStorage.getItem(STORAGE);
    if(current!==null)localStorage.setItem(PREVIOUS,current);
    localStorage.setItem(STORAGE,JSON.stringify(candidate));
    db=candidate;locked=false;raw=null;warning.hidden=true;draw();notify('Copia restaurada');
  }catch{notify('Copia inválida o sin espacio. No se reemplazaron tus datos.')}
}
main.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.check!==undefined)edit(Number(btn.dataset.check));
  if(btn.dataset.action==='backup')download(JSON.stringify(db),'ritmo-'+now()+'.json');
  if(btn.dataset.action==='raw'&&raw!==null)download(raw,'ritmo-original.json');
  if(btn.dataset.action==='previous'&&previous()!==null)download(previous(),'ritmo-anterior.json');
  if(btn.dataset.action==='restore')$('#restore').click();
});
main.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.value!==undefined){
    if(locked||s>now())return;
    const d=day(s),a=all(d)[Number(el.dataset.value)];
    a[2]=Math.min(999,Math.max(1,Math.floor(+el.value)||1));el.value=a[2];db.days[s]=d;save();
  }else if(el.id==='routine')change(+el.value);
  else if(el.id==='week')change(0,+el.value);
  else if(el.id==='rounds')change(day(s).k,day(s).w,+el.value+3);
  else if(el.id==='metric'){metric=el.value;draw();$('#metric').focus({preventScroll:true})}
  else if(el.id==='start'&&!locked&&validDate(el.value)){db.start=mon(el.value);save();draw()}
  else if(el.id==='restore'){restore(el.files[0]);el.value=''}
});
route();
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>showWarning('El modo offline no está disponible todavía. Volvé a abrir con conexión.'));
