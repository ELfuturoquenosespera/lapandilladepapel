(() => {
 'use strict';
 const q=id=>document.getElementById(id),qa=s=>[...document.querySelectorAll(s)];
 const stage=q('live-village'),status=q('v-live-status');
 if(!stage)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const actors=Object.fromEntries(qa('[data-actor]').map(a=>[a.dataset.actor,a]));
 const timers=new Map();
 function report(s,c=''){status.textContent=s;q('v-live-counter').textContent=c}
 function later(a,fn,ms){clearTimeout(timers.get(a));if(reduced){fn();return}timers.set(a,setTimeout(fn,ms))}
 function position(a,x,y){a.style.setProperty('--ax',x+'%');a.style.setProperty('--ay',y+'%')}
 function walk(a,x,y,done){clearTimeout(timers.get(a));a.classList.add('walking');position(a,x,y);later(a,()=>{a.classList.remove('walking');if(done)done()},2450)}
 const houses={rosa:{actor:'violeta',door:[21,20],exit:[30,31],name:'violeta'},azul:{actor:'amarillo',door:[53.5,24],exit:[55,38],name:'amarillo'},verde:{actor:'rosa',door:[24.6,68],exit:[32,63],name:'rosa'},grande:{actor:'turq',door:[13,85],exit:[25,85],name:'turquesa'}};
 qa('[data-house]').forEach(b=>b.addEventListener('click',()=>{
  const h=houses[b.dataset.house],a=actors[h.actor];clearTimeout(timers.get(a));
  b.classList.add('open');b.setAttribute('aria-pressed','true');a.classList.add('spawning');a.classList.remove('walking');position(a,...h.door);void a.offsetWidth;
  report('¡Se abre la puerta! El Miniluz '+h.name+' sale a saludar.');
  later(a,()=>{a.classList.remove('spawning');walk(a,...h.exit,()=>{b.classList.remove('open');b.setAttribute('aria-pressed','false');report('¡Hola, Miniluz '+h.name+'! Toca una flor, un taller o el puente para acompañarlo.')} )},650);
 }));
 qa('[data-actor]').forEach(a=>a.addEventListener('click',()=>{
  const spots={turq:[42,59],rosa:[33,48],amarillo:[76,46],violeta:[23,35]};
  walk(a,...spots[a.dataset.actor]);report('¡Un Miniluz te saluda! Vamos a descubrir juntos el pueblo.');
 }));
 // Each pin now opens the place itself rather than a quiz or a second tiny icon.
 let active=null,night=false;
 const dialog=q('v-place-dialog'),scene=q('v-place-scene'),art=q('v-place-art'),actions=q('v-place-actions'),controls=q('v-place-controls'),effect=q('v-place-effect'),placeFeedback=q('v-place-feedback'),placeCount=q('v-place-count');
 const places={
  huerto:{title:'El huerto de los Miniluz',instruction:'¡Qué buena cosecha! Toca las zanahorias y los tomates.',alt:'Un Miniluz en su huerto, con zanahorias naranjas en la tierra y tomates rojos en las plantas.',items:[{id:'carrots',label:'Zanahorias',x:26,y:68,icon:'🥕',message:'¡Zanahorias! La parte naranja crece debajo de la tierra.'},{id:'tomatoes',label:'Tomates',x:72,y:60,icon:'🍅',message:'¡Tomates! Estos frutos crecen en la planta.'}],complete:'¡Has recogido zanahorias y tomates! La cesta está preparada.'},
  taller:{title:'El taller del carpintero',instruction:'Mira al Miniluz carpintero. ¡Ayúdale a terminar su casita de madera!',alt:'Un Miniluz amarillo carpintero con delantal trabaja en un banco de madera y construye una casita.',items:[{id:'carpenter',label:'Ayudar al carpintero',x:51,y:64,icon:'✦',message:'El carpintero da forma a la madera y construye cosas útiles.'}],complete:'¡La casita de madera está lista! El carpintero te da las gracias.'},
  ramas:{title:'El mirador de las estrellas',instruction:'¡Ha salido el cielo estrellado! Toca las tres estrellas grandes para encenderlas.',alt:'Un cielo nocturno con la Luna y muchas estrellas sobre el pueblo.',items:[{id:'star1',label:'Primera estrella',x:23,y:64,icon:'★',message:'¡Una estrella brilla!'},{id:'star2',label:'Segunda estrella',x:50,y:26,icon:'★',message:'¡Dos estrellas brillan!'},{id:'star3',label:'Tercera estrella',x:77,y:62,icon:'★',message:'¡Tres estrellas brillan!'}],complete:'¡Las tres estrellas se han unido! Has descubierto una pequeña constelación imaginaria.'}
 };
 const collected={huerto:new Set(),taller:new Set(),ramas:new Set()};
 const key='pandilla-exploradores-v4';let completed=new Set();
 try{const saved=JSON.parse(localStorage.getItem(key)||'{}');completed=new Set((saved.villages||[]).filter(k=>Object.prototype.hasOwnProperty.call(places,k)))}catch(_){}
 function updateProgress(){qa('[data-village]').forEach(b=>b.classList.toggle('complete',completed.has(b.dataset.village)));q('village-progress').textContent=completed.size===3?'¡Has descubierto los tres lugares!':completed.size+' de 3 lugares descubiertos'}
 function savePlace(k){completed.add(k);try{const saved=JSON.parse(localStorage.getItem(key)||'{}');localStorage.setItem(key,JSON.stringify({...saved,villages:[...completed]}))}catch(_){}updateProgress()}
 function updateCount(){const p=places[active],done=collected[active];placeCount.textContent=done.size+' de '+p.items.length+' '+(active==='ramas'?'estrellas':active==='huerto'?'verduras':'tarea');if(done.size===p.items.length)savePlace(active)}
 function buttonFor(item,onScene){const b=document.createElement('button');b.type='button';b.dataset.placeItem=item.id;b.className=onScene?'v-place-hotspot':'v-place-choice';b.setAttribute('aria-label',item.label);b.setAttribute('aria-pressed','false');b.textContent=active==='ramas'&&onScene?'★':item.label;if(onScene){b.style.setProperty('--px',item.x+'%');b.style.setProperty('--py',item.y+'%')}b.addEventListener('click',()=>collect(item));return b}
 function renderSky(){
  art.replaceChildren();
  if(active!=='ramas')return;
  for(let i=0;i<30;i++){const dot=document.createElement('i');dot.className='v-sky-dot';dot.style.setProperty('--sx',((i*37+9)%91+4)+'%');dot.style.setProperty('--sy',((i*23+11)%88+4)+'%');dot.style.setProperty('--sd',(i%7)*.33+'s');art.appendChild(dot)}
  const moon=document.createElement('span');moon.className='v-place-moon';moon.textContent='☾';art.appendChild(moon);
  const pts=places.ramas.items;for(let i=0;i<3;i++){const a=pts[i],b=pts[(i+1)%3],dx=b.x-a.x,dy=b.y-a.y;const line=document.createElement('i');line.className='v-place-constellation';line.style.setProperty('--lx',a.x+'%');line.style.setProperty('--ly',a.y+'%');line.style.setProperty('--ll',Math.hypot(dx,dy)+'%');line.style.setProperty('--la',Math.atan2(dy,dx)+'rad');art.appendChild(line)}
 }
 function collect(item){
  if(!active)return;const p=places[active],done=collected[active];done.add(item.id);
  qa('[data-place-item]').forEach(b=>{if(b.dataset.placeItem===item.id){b.setAttribute('aria-pressed','true');b.classList.add('done')}});
  effect.textContent=item.icon;effect.hidden=false;effect.style.setProperty('--ex',item.x+'%');effect.style.setProperty('--ey',item.y+'%');effect.classList.remove('pop');void effect.offsetWidth;effect.classList.add('pop');
  placeFeedback.textContent=done.size===p.items.length?p.complete:item.message;
  scene.classList.toggle('complete',done.size===p.items.length);updateCount();
 }
 function showPlace(k){
  if(!Object.prototype.hasOwnProperty.call(places,k))return;active=k;const p=places[k];collected[k].clear();scene.dataset.place=k;scene.classList.remove('complete');
  q('v-place-title').textContent=p.title;q('v-place-instruction').textContent=p.instruction;art.setAttribute('aria-label',p.alt);actions.replaceChildren();controls.replaceChildren();effect.hidden=true;placeFeedback.textContent='';renderSky();
  p.items.forEach(item=>{actions.appendChild(buttonFor(item,true));controls.appendChild(buttonFor(item,false))});
  qa('[data-village]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.village===k)));qa('[data-place-shortcut]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.placeShortcut===k)));
  updateCount();report('¡Has entrado en '+p.title.toLowerCase()+'!');
  openDialog('v-place-dialog');
 }
 qa('[data-village]').forEach(b=>b.addEventListener('click',()=>showPlace(b.dataset.village)));
 qa('[data-place-shortcut]').forEach(b=>b.addEventListener('click',()=>showPlace(b.dataset.placeShortcut)));
 dialog.addEventListener('close',()=>{if(active){const p=places[active];report(completed.has(active)?'¡Qué bien! Has descubierto '+p.title.toLowerCase()+'. Toca otro lugar.':'Puedes volver al lugar o explorar el pueblo.') }});
 function bridge(){
  q('v-bridge').classList.add('crossed');const a=actors.turq;report('¡Acompaña al Miniluz por el puente! Mira cómo cruza el río.');
  walk(a,37,77,()=>walk(a,53,71,()=>walk(a,65,75,()=>{report('¡Llegó al otro lado! La pasarela une los caminos del pueblo.')})));
 }
 q('v-bridge').addEventListener('click',bridge);q('v-bridge-shortcut').addEventListener('click',bridge);
 q('v-night').addEventListener('click',()=>{night=!night;stage.classList.toggle('night',night);q('v-night').setAttribute('aria-pressed',String(night));q('v-night').textContent=night?'☀ Día':'☾ Noche';report(night?'¡Se hace de noche! Busca las luces y las luciérnagas.':'¡Ha salido el sol en el pueblo!')});
 if(!reduced){let i=0;const route={turq:[[44,49],[42,59],[38,54]],rosa:[[52,57],[56,47],[51,51]],amarillo:[[73,33],[78,44],[70,39]],violeta:[[19,31],[29,34],[26,47]]};const steps={turq:0,rosa:0,amarillo:0,violeta:0};function patrol(){if(dialog.open||document.hidden||document.body.classList.contains('paused'))return;const key=['turq','rosa','amarillo','violeta'][i++%4],a=actors[key];if(a.classList.contains('spawning')||a.classList.contains('walking'))return;steps[key]=(steps[key]+1)%route[key].length;walk(a,...route[key][steps[key]])}setTimeout(patrol,950);setInterval(patrol,3900)}
 updateProgress();
})();
