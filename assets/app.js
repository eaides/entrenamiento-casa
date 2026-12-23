'use strict';
const view=document.body.dataset.app;
const key='primer-mes-v2-unificado';
const app=document.querySelector('#app');
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const fromISO=s=>new Date(s+'T12:00:00');
const plus=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=new Date(),sunday=plus(today,-today.getDay());
const validStart=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&fromISO(s).getDay()===0;
let storageUnavailable=false;
function load(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const oldForce=load('primer-mes-v1-fuerza'),oldTai=load('primer-mes-v1-taichi');
let state={start:validStart(oldForce?.start)?oldForce.start:validStart(oldTai?.start)?oldTai.start:iso(sunday),two:!!oldForce?.two,tai:false,friday:true,records:{}};
const saved=load(key);
if(saved&&validStart(saved.start))state={...state,...saved,records:saved.records||{}};
else {
  // Import by original absolute date AND activity: a Monday walk never becomes tai chi.
  for(const [old,kind] of [[oldForce,'force'],[oldTai,'tai']]){
    if(!old||!validStart(old.start))continue;
    const indices=new Set([...Object.keys(old.done||{}),...Object.keys(old.checks||{}),...Object.keys(old.notes||{})]);
    for(const index of indices){
      const i=Number(index);if(!Number.isInteger(i)||i<0||i>27)continue;
      const d=i%7,w=Math.floor(i/7),early=w<2||old.two;
      const activity=kind==='tai'?'tai':(early?[0,3]:[0,2,4]).includes(d)||Object.keys(old.checks?.[index]||{}).length?'force':(early?[1,4]:[1]).includes(d)?'walk':null;
      if(!activity)continue;
      const date=iso(plus(fromISO(old.start),i));
      state.records[date]??={};state.records[date][activity]={done:!!old.done?.[index],checks:old.checks?.[index]||{},note:old.notes?.[index]||''};
    }
  }
}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{storageUnavailable=true}}
save();
const dateOf=i=>plus(fromISO(state.start),i);
const dateIndex=()=>Math.max(0,Math.min(27,Math.round((fromISO(iso(today))-fromISO(state.start))/86400000)));
let selected=dateIndex();
const weekdays=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const fmt=d=>new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long'}).format(d);
const title=t=>t[0].toUpperCase()+t.slice(1);
const names={force:'Fuerza',walk:'Caminata',tai:'Tai chi',free:'Descanso'};
const getRecord=(date,type)=>state.records[date]?.[type]||{};
function ensureRecord(date,type){state.records[date]??={};return state.records[date][type]??={done:false,checks:{},note:''}}
const exercises=[
['Sentadillas parciales','8–10 rep.','Baja como si quisieras sentarte, sin levantar los talones. Una pared puede darte estabilidad.',0],
['Flexiones contra la pared','8–10 rep.','Manos a la altura del pecho. Acércate con el cuerpo alineado y empuja.',1],
['Puente de glúteos','10 rep.','Boca arriba, rodillas flexionadas. Eleva la cadera y baja con control.',2],
['Elevaciones en W','8 rep.','Boca abajo, brazos en W. Eleva levemente y junta los omóplatos sin arquear la espalda.',3],
['Elevación de talones','12 rep.','Con apoyo en la pared, sube de puntillas y baja lentamente.',4],
['Bird dog','5 por lado','A cuatro apoyos, extiende brazo y pierna contraria. No arquees la espalda.',5],
['Curl con autorresistencia','8 por brazo','Una mano ofrece resistencia moderada mientras la otra flexiona el codo.',6],
['Plancha con rodillas','15 s','Apoya antebrazos y rodillas. Mantén hombros, caderas y rodillas alineados.',7]
];
const video1='https://www.youtube.com/watch?v=T2SscwGK4oE';
const video2='https://www.youtube.com/watch?v=G2amZq5HvqA';
function plan(i){
 const w=Math.floor(i/7),d=i%7,early=w<2||state.two;
 if((early?[0,3]:[0,2,4]).includes(d))return {type:'force',label:'Fuerza',desc:'Movimientos lentos y cómodos. Sin llegar al agotamiento.',minutes:w===3&&!state.two?'15–25 min':'12–18 min'};
 if((early?[1,4]:[1]).includes(d))return {type:'walk',label:'Paseo',desc:'Caminata tranquila, a un ritmo que te permita hablar con comodidad. Es opcional.',minutes:w===0?'10 min':'10–20 min'};
 if(state.tai&&(d===(early?2:3)||(d===5&&state.friday)))return {type:'tai',label:'Tai chi',desc:'Complemento suave y opcional. Puedes descansar si lo prefieres.',minutes:w===0?'5 min':'7 min'};
 return {type:'free',label:d>=5?'Libre':'Descanso',desc:'Hoy puedes descansar. No tienes que recuperar ninguna sesión pendiente.'};
}
if(view==='fuerza'||view==='taichi'){
 const type=view==='fuerza'?'force':'tai';
 const next=Array.from({length:28},(_,i)=>i).find(i=>i>=selected&&plan(i).type===type);
 if(next!==undefined)selected=next;
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 const p=plan(selected),w=Math.floor(selected/7),all=Array.from({length:28},(_,i)=>plan(i));
 const target=all.filter(q=>q.type==='force').length;
 const countDone=type=>all.filter((q,i)=>q.type===type&&getRecord(iso(dateOf(i)),type).done).length;
 const doneCount=countDone('force'),date=iso(dateOf(selected)),record=getRecord(date,p.type),isDone=!!record.done,checks=record.checks||{},dateToday=iso(today)===date;
let routine='';
if(p.type==='force'){
const count=8;let rounds=w===3&&!state.two?2:1;routine='<div class="notice">Calentamiento: 3 minutos de marcha suave y movilidad. Descansa 45–90 segundos entre ejercicios. '+(rounds===2?'Una vuelta es suficiente; si te sientes cómodo, repite una segunda.':'Haz una sola vuelta.')+'</div><div class="exercise-list">'+exercises.map((e,i)=>{const x=e[3]%4*100/3,y=e[3]<4?0:100;return '<article class="exercise"><button type="button" class="photo" data-photo="'+i+'" aria-label="Ampliar foto: '+esc(e[0])+'" style="background-position:'+x+'% '+y+'%"></button><div><h3>'+e[0]+'</h3><p class="reps">'+e[1]+'</p><p>'+e[2]+'</p></div><input type="checkbox" data-ex="'+i+'" aria-label="Marcar '+esc(e[0])+'" '+(checks[i]?'checked':'')+'></article>'}).join('')+'</div><p class="muted">'+Object.values(checks).filter(Boolean).length+' de '+count+' ejercicios marcados · Puedes terminar antes si lo necesitas.</p><p class="muted">Fotografías ilustrativas generadas por IA. Sigue las instrucciones escritas; consulta la <a href="https://www.nhs.uk/live-well/exercise/strength-exercises/" target="_blank" rel="noopener">guía visual del NHS</a> para movimientos de pie.</p>';
}else if(p.type==='tai'){
routine='<div class="notice">Usa una silla estable, sin ruedas. Pies apoyados, espalda cómoda, respiración natural. Evita forzar el rango de movimiento.</div><div class="video"><h3>Sesión guiada · Shibashi en silla</h3><p>Vídeo de 7 minutos sin narración. '+(w===0?'Hoy basta con hacer los primeros 5 minutos.':'Puedes seguir el vídeo completo o parar antes.')+'</p><a class="action" href="'+video1+'" target="_blank" rel="noopener">Ver vídeo en YouTube ↗</a></div><details><summary>Otra sesión gratuita (opcional)</summary><div class="video"><h3>Tai chi sentado para principiantes</h3><p>Instrucciones en inglés. Sigue solo los primeros 5–7 minutos si lo prefieres.</p><a class="action" href="'+video2+'" target="_blank" rel="noopener">Ver vídeo alternativo ↗</a></div></details>';
}
const mark=p.type!=='free'?'<div class="notes"><label for="note" class="muted">Nota opcional</label><textarea id="note" placeholder="¿Cómo te sentiste?">'+esc(record.note||'')+'</textarea></div><button class="primary" id="mark">'+(isDone?'✓ Sesión registrada · desmarcar':'Marcar sesión realizada')+'</button>':'';
 const oldRecords=Object.entries(state.records[date]||{}).filter(([type,r])=>type!==p.type&&(r.done||r.note||Object.values(r.checks||{}).some(Boolean)));
 const oldHtml=oldRecords.length?'<details class="notice"><summary>Registros anteriores de este día</summary>'+oldRecords.map(([type,r])=>'<p>'+esc(names[type])+' · '+(r.done?'Realizada':'Registro parcial')+(r.note?' · '+esc(r.note):'')+'</p>').join('')+'</details>':'';
 const history=Object.entries(state.records).sort(([a],[b])=>b.localeCompare(a)).flatMap(([date,activities])=>Object.entries(activities).filter(([,r])=>r.done||r.note||Object.values(r.checks||{}).some(Boolean)).map(([type,r])=>'<div class="history-row"><div><strong>'+esc(names[type]||type)+'</strong><p class="muted">'+esc(title(fmt(fromISO(date))))+(r.note?' · '+esc(r.note):'')+'</p></div><span class="tag">'+(r.done?'Realizada':'Parcial')+'</span></div>')).join('');
 const prefs='<details id="settings" class="settings" '+(view==='taichi'&&!state.tai?'open':'')+'><summary>Actividades y frecuencia</summary><div class="setting-list"><label><input type="checkbox" id="two" '+(state.two?'checked':'')+'>Mantener dos días de fuerza todas las semanas</label><label><input type="checkbox" id="tai" '+(state.tai?'checked':'')+'>Activar tai chi opcional</label><label class="indented"><input type="checkbox" id="friday" '+(state.friday?'checked':'')+' '+(!state.tai?'disabled':'')+'>Incluir tai chi los viernes</label><p class="muted">El tai chi se programa en el día libre entre semana y, si quieres, también el viernes. Nunca coincide con fuerza o caminatas.</p></div></details>';
 const cal=weekdays.map(d=>'<div class="weekday">'+d+'</div>').join('')+all.map((q,i)=>{const d=iso(dateOf(i)),complete=getRecord(d,q.type).done;return '<button class="day '+q.type+(selected===i?' selected':'')+(complete?' done':'')+(d===iso(today)?' today':'')+'" data-day="'+i+'" aria-label="'+esc(fmt(dateOf(i))+', '+q.label+(complete?', realizado':''))+'" aria-pressed="'+(selected===i)+'"><b>'+dateOf(i).getDate()+'</b><small>'+(complete?'✓ ':'')+q.label+'</small></button>'}).join('');
 app.innerHTML='<div class="intro"><h1>Entrenamiento</h1><p>Fuerza primero. El resto, a tu ritmo.</p></div><section class="panel"><div class="spread"><div><div class="label">Primer mes</div><h2>'+doneCount+' de '+target+' sesiones de fuerza</h2></div><button class="secondary" id="today">Hoy</button></div><div class="progress" role="progressbar" aria-label="Progreso de fuerza" aria-valuenow="'+doneCount+'" aria-valuemax="'+target+'" aria-valuemin="0"><div class="fill" style="width:'+100*doneCount/target+'%"></div></div><div class="activity-counts"><span>Caminatas: '+countDone('walk')+'</span><span>Tai chi: '+(state.tai?countDone('tai')+' de '+all.filter(q=>q.type==='tai').length:'desactivado')+'</span></div><div class="date-row"><label for="start" class="muted">Domingo de inicio</label><input type="date" id="start" value="'+state.start+'"></div><div class="calendar">'+cal+'</div>'+prefs+'</section><section class="panel" id="routine"><div class="spread"><div><div class="label">Semana '+(w+1)+' · Día '+(selected+1)+(dateToday?' · Hoy':'')+'</div><h2>'+title(fmt(dateOf(selected)))+'</h2></div><div class="nav"><button id="prev" aria-label="Día anterior" '+(selected===0?'disabled':'')+'>‹</button><button id="next" aria-label="Día siguiente" '+(selected===27?'disabled':'')+'>›</button></div></div><h2 class="session-title">'+p.label+(p.minutes?' · '+p.minutes:'')+'</h2><p>'+p.desc+'</p>'+routine+mark+oldHtml+'</section><details class="panel"><summary>Historial de actividades</summary>'+(history||'<p>Aún no hay actividades registradas.</p>')+'</details><details class="panel"><summary>Seguridad y fuentes</summary><p>Rutina inicial para retomar la actividad. Si tienes enfermedad cardíaca, diabetes o enfermedad renal, consulta antes con tu médico. Detente ante dolor en el pecho, mareo, falta de aire anormal o dolor agudo. No fuerces movimientos ni contengas la respiración.</p><p>Consulta las <a href="https://www.nhs.uk/live-well/exercise/strength-exercises/" target="_blank" rel="noopener">demostraciones de fuerza del NHS</a>. Tras adelgazar con medicación, prioriza comer lo suficiente, entrenar fuerza y seguir en contacto con tu médico.</p><p>El tai chi sentado es opcional y su evidencia es limitada: <a href="https://pubmed.ncbi.nlm.nih.gov/33751992/" target="_blank" rel="noopener">revisión sistemática</a> · <a href="https://www.nccih.nih.gov/health/tai-chi-what-you-need-to-know" target="_blank" rel="noopener">NCCIH</a>.</p></details>'+(storageUnavailable?'<p role="alert">El navegador no permite guardar el progreso.</p>':'');
document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{const e=exercises[+b.dataset.photo];const dlg=document.createElement('dialog');dlg.className='photo-dialog';const x=e[3]%4*100/3,y=e[3]<4?0:100;dlg.innerHTML='<div class="spread"><h2>'+esc(e[0])+'</h2><button class="secondary" aria-label="Cerrar">×</button></div><div class="photo" role="img" aria-label="'+esc(e[0])+'" style="background-position:'+x+'% '+y+'%"></div><p>'+esc(e[2])+'</p>';document.body.append(dlg);dlg.querySelector('button').onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove());dlg.showModal()});
document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{selected=+b.dataset.day;render();document.querySelector('#routine').scrollIntoView({behavior:'smooth',block:'start'})});
document.querySelector('#today').onclick=()=>{selected=dateIndex();render()};
document.querySelector('#prev').onclick=()=>{if(selected>0){selected--;render()}};
document.querySelector('#next').onclick=()=>{if(selected<27){selected++;render()}};
document.querySelector('#start').onchange=e=>{const val=e.target.value;if(!validStart(val)){alert('Selecciona un domingo.');e.target.value=state.start;return}state.start=val;selected=dateIndex();save();render()};
for(const name of ['two','tai','friday'])document.querySelector('#'+name).onchange=e=>{state[name]=e.target.checked;save();render();document.querySelector('#settings').open=true};
document.querySelectorAll('[data-ex]').forEach(c=>c.onchange=()=>{const r=ensureRecord(date,'force');r.checks??={};r.checks[c.dataset.ex]=c.checked;save();const msg=document.querySelector('.exercise-list + .muted');if(msg)msg.textContent=Object.values(r.checks).filter(Boolean).length+' de 8 ejercicios marcados · Puedes terminar antes si lo necesitas.'});
const note=document.querySelector('#note');if(note)note.oninput=()=>{ensureRecord(date,p.type).note=note.value;save()};
const markButton=document.querySelector('#mark');if(markButton)markButton.onclick=()=>{ensureRecord(date,p.type).done=!isDone;save();render()};
}
render();
