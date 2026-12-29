/* Actividades originales, sin temporizadores competitivos ni recogida de datos personales. */
(()=>{
'use strict';
const q=s=>document.querySelector(s), qa=s=>Array.from(document.querySelectorAll(s));
const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt!==undefined)a.textContent=txt;return a};
const storageKey='pandilla-exploradores-v4';
let saved={mission:false,villages:[]};try{const p=JSON.parse(localStorage.getItem(storageKey)||'{}');saved.mission=p.mission===true;saved.villages=Array.isArray(p.villages)?p.villages.filter(k=>['huerto','taller','ramas'].includes(k)):[]}catch(e){}
function storeProgress(){try{const latest=JSON.parse(localStorage.getItem(storageKey)||'{}');localStorage.setItem(storageKey,JSON.stringify({...latest,mission:saved.mission,villages:Array.isArray(latest.villages)?latest.villages:saved.villages}))}catch(e){}}
const ms=q('#mission-stage'),search=q('#mission-search'),lens=q('#mission-lens'),choices=q('#mission-choices'),door=q('#mission-door'),next=q('#mission-next'),feedback=q('#mission-feedback'),prompt=q('#mission-prompt');
const celebration=q('#mission-celebration'),sparkles=celebration.querySelector('.mission-sparkles');
for(let i=0;i<12;i++){const spark=el('i','mission-spark','✦'),angle=i*Math.PI/6; spark.style.setProperty('--dx',Math.cos(angle)*100+'px');spark.style.setProperty('--dy',Math.sin(angle)*88+'px');spark.style.setProperty('--delay',(i%3)*.06+'s');sparkles.appendChild(spark)}
const view=q('#mission-lens-view'),pickup=q('#mission-pickup-hint'),hiddenStar=q('#mission-hidden-star'),trail=q('#mission-trail'),tracks=qa('[data-track]'),hero=q('.mission-hero');
const chapters=['search','tracks','friend','pattern','door','success'], titles=['Encuentra la estrella','Sigue las huellas','Busca ayuda en el árbol','Abre la puerta con la clave','Devuelve la estrella','¡El pueblo vuelve a brillar!'];
let step=0,solved=false,patternIndex=0,searchFound=false,picked=false,dragId=null,trailId=null,lensX=.28,lensY=.65,dragDX=0,dragDY=0,travel=0,lastTrackPoint=null;const reached=new Set();
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function updateDots(){q('#mission-dots').replaceChildren();chapters.slice(0,5).forEach((_,i)=>{const dot=el('i',i<step?'done':i===step?'current':'',i<step?'✓':String(i+1));dot.setAttribute('aria-hidden','true');q('#mission-dots').appendChild(dot)});q('#mission-dots').setAttribute('aria-label',Math.min(step,5)+' de 5 pasos completados')}
function updateGoal(){const star=q('#mission-goal-star');star.textContent=searchFound?'★':'☆';star.classList.toggle('collected',searchFound);star.classList.toggle('delivered',step===5);q('#mission-inventory').textContent=step===5?'Estrella devuelta':searchFound?'¡Estrella encontrada!':'Estrella perdida';q('#mission-inventory').parentElement.querySelector('small').textContent=step===5?'Misión cumplida':searchFound?'Llévala al pueblo':'Encuéntrala';q('.mission-goal-destination').classList.toggle('lit',step===5);q('#mission-village-state').textContent=step===5?'¡El pueblo tiene luz!':'Ayúdalos a recuperar su luz'}
function revealNext(text){next.textContent=text;next.hidden=false;next.classList.add('ready')}
function showTaskIcon(icon){const target=q('#mission-task-icon');target.replaceChildren();if(icon==='lens')target.appendChild(el('i','mission-mini-lens'));else target.appendChild(el('span','task-symbol',icon))}
function patternVisual(){const target=q('#mission-visual-clue');target.replaceChildren();target.hidden=false;[1,2,3].forEach((n,i)=>{const slot=el('span','mission-sequence-slot'+(i<patternIndex?' done':i===patternIndex?' current':''));for(let j=0;j<n;j++)slot.appendChild(el('i'));target.appendChild(slot)})}
function setStep(n){
 celebration.hidden=true;celebration.classList.remove('jump');step=n;solved=false;patternIndex=0;dragId=null;trailId=null;ms.dataset.chapter=chapters[n];q('#mission-step-title').textContent=titles[n];q('#mission-step-count').textContent=n===5?'MISIÓN CUMPLIDA':'PASO '+(n+1)+' DE 5';updateDots();search.hidden=n!==0;trail.hidden=n!==0&&n!==1;choices.hidden=![2,3].includes(n);door.hidden=n<4;q('.mission-miniluz').hidden=n!==5;next.hidden=true;next.classList.remove('ready');feedback.textContent='';choices.replaceChildren();const visual=q('#mission-visual-clue');visual.hidden=true;visual.replaceChildren();
 if(n===0){searchFound=false;ms.dataset.found='false';resetTrail();resetLens();showTaskIcon('lens');prompt.textContent='Toca el jardín o arrastra la lupa. ¡Busca la estrella escondida!';feedback.textContent='Nilo: Explora entre las flores, las hojas y las piedras.'}
 if(n===1){resetTrail();showTaskIcon('✦');prompt.textContent='Sigue las seis huellas hasta el árbol. Tócalas o recórrelas con el dedo.';feedback.textContent='Toca la huella que brilla. ¡0 de 6!'}
 if(n===2){showTaskIcon('✦');prompt.textContent='Hay un mensaje en una rama alta. ¿Quién puede volar hasta allí?';feedback.textContent='Toca al amigo que tiene alas.';addOptions([{k:'mima',name:'Mima',animal:'mima'},{k:'ari',name:'Ari',animal:'ari'},{k:'tilo',name:'Tilo',animal:'tilo'}],k=>selectAnswer(k,'ari','¡Ari ha encontrado la clave para abrir la puerta!','Busca al amigo que tiene alas.'))}
 if(n===3){showTaskIcon('✦');prompt.textContent='Toca las piedras en orden: una, dos y tres.';feedback.textContent='Empieza por el grupo de una piedra.';patternVisual();addOptions([{k:'3',name:'3',num:3},{k:'1',name:'1',num:1},{k:'2',name:'2',num:2}],k=>{if(solved)return;const b=choices.querySelector('[data-choice="'+k+'"]');if(+k!==patternIndex+1){b.classList.add('try-again');feedback.textContent='Mira el grupo marcado arriba. Busca '+(patternIndex+1)+(patternIndex===0?' piedra.':' piedras.');return}b.classList.add('correct');b.classList.remove('try-again');b.disabled=true;patternIndex++;patternVisual();if(patternIndex===3){winStep('¡La clave está completa! La puerta ya se puede abrir.')}else{feedback.textContent='¡Muy bien! Ahora busca '+(patternIndex+1)+' piedras.'}})}
 if(n===4){showTaskIcon('★');prompt.textContent='Toca la puerta azul y lleva la estrella a los Miniluz.';feedback.textContent='¡Ya estás en la entrada del pueblo!';q('#mission-open-door').disabled=false;revealNext('Abrir la puerta')}
 if(n===5){showTaskIcon('★');prompt.textContent='¡Lo has conseguido! La estrella vuelve a iluminar a los Miniluz.';feedback.textContent='¡Gracias por devolvernos la luz! Ahora puedes visitar nuestro pueblo.';saved.mission=true;storeProgress();q('#mission-open-door').disabled=true;revealNext('Visitar el pueblo')}
 updateGoal();
}
function winStep(msg){solved=true;feedback.textContent=msg;const action=({1:'Ir al árbol',2:'Usar la clave',3:'Ir a la puerta'})[step]||'Continuar';prompt.textContent='¡Muy bien! '+({1:'Ya puedes ir al árbol.',2:'Ya tienes la clave de la puerta.',3:'Lleva la estrella hasta la puerta.'})[step];revealNext(action);qa('#mission-choices button').forEach(b=>b.disabled=true)}
function selectAnswer(k,correct,yes,no){if(solved)return;qa('#mission-choices button').forEach(b=>b.classList.remove('try-again'));const b=choices.querySelector('[data-choice="'+k+'"]');if(k===correct){b.classList.add('correct');winStep(yes)}else{b.classList.add('try-again');feedback.textContent=no}}
function dotArt(n){const a=el('span','number-dots');a.setAttribute('aria-hidden','true');for(let i=0;i<n;i++)a.appendChild(el('i'));return a}
function addOptions(opts,cb){opts.forEach(o=>{const b=el('button','mission-choice');b.type='button';b.dataset.choice=o.k;let art=o.animal?el('span','animal '+o.animal):dotArt(o.num);art.setAttribute('aria-hidden','true');b.append(art,el('span','',o.name));b.addEventListener('click',()=>cb(o.k));choices.appendChild(b)})}

/* La lupa sigue el dedo, amplía el mismo jardín y revela únicamente lo que hay bajo el cristal. */
const starLocation={x:.775,y:.60}, zoom=2.35;
const zoomTracks=tracks.map((b)=>{const a=el('span','lens-track');a.setAttribute('aria-hidden','true');view.appendChild(a);return a});
function paintMagnifiedTracks(r,glass){
 tracks.forEach((b,i)=>{
  const t=b.getBoundingClientRect(),a=zoomTracks[i],sx=glass/2+(t.left+t.width/2-r.left-lensX*r.width)*zoom,sy=glass/2+(t.top+t.height/2-r.top-lensY*r.height)*zoom;
  a.style.left=sx+'px';a.style.top=sy+'px';a.style.width=t.width*.70*zoom+'px';a.style.height=t.height*.78*zoom+'px';a.style.setProperty('--rot',b.style.getPropertyValue('--rot'));a.hidden=step!==0||Math.hypot(sx-glass/2,sy-glass/2)>glass*.5+t.width*.5*zoom;
 });
}
function surface(){return search.getBoundingClientRect()}
function positionLens(x,y,check=true){
 const r=surface();if(!r.width||!r.height)return;
 // Keep the entire magnifier in the garden, sampling from exactly the same background.
 const outer=lens.getBoundingClientRect().width||140,glass=view.getBoundingClientRect().width||Math.max(90,outer-16);
 const rx=Math.min(.46,outer/2/r.width),ry=Math.min(.46,outer/2/r.height);
 lensX=clamp(x,rx,1-rx);lensY=clamp(y,ry,1-ry);
 lens.style.left=lensX*100+'%';lens.style.top=lensY*100+'%';
 view.style.backgroundSize=(r.width*zoom)+'px '+(r.height*zoom)+'px';
 view.style.backgroundPosition=(glass/2-lensX*r.width*zoom)+'px '+(glass/2-lensY*r.height*zoom)+'px';
 paintMagnifiedTracks(r,glass);
 const sx=50+(starLocation.x-lensX)*r.width*zoom/glass*100;
 const sy=50+(starLocation.y-lensY)*r.height*zoom/glass*100;
 // The whole prominent rock cluster is a forgiving hit area. No pixel-perfect drag.
 const rockArea=x>=.53&&x<=.89&&y>=.49&&y<=.81;
 if(check&&picked&&!searchFound&&(rockArea||Math.hypot(sx-50,sy-50)<52)){discoverStar();return}
 hiddenStar.hidden=!searchFound;
 if(searchFound){hiddenStar.style.setProperty('--star-x','50%');hiddenStar.style.setProperty('--star-y','50%')}
}
function resetLens(){
 picked=false;dragId=null;travel=0;search.classList.remove('is-picked','is-found');lens.classList.remove('found','is-dragging');pickup.hidden=false;hiddenStar.hidden=true;
 const r=surface(),h=hero.getBoundingClientRect();
 const x=r.width&&h.width?(h.left-r.left+h.width*1.11)/r.width:.38;
 const half=(lens.getBoundingClientRect().width||140)/2;
 const y=r.height&&h.height?Math.min(h.top-r.top+h.height*.71,r.height-half-5)/r.height:.74;
 positionLens(x,y,false);
}
function pickUp(){if(picked||searchFound)return;picked=true;search.classList.add('is-picked');pickup.hidden=true;feedback.textContent='¡Mira cómo se amplía el jardín!'}
function discoverStar(){
 if(searchFound)return;searchFound=true;ms.dataset.found='true';search.classList.add('is-found');lens.classList.add('found');lens.classList.remove('is-dragging');
 // Freeze on the discovered star. It never disappears if a child moves the pointer again.
 positionLens(starLocation.x,starLocation.y,false);pickup.hidden=true;hiddenStar.hidden=false;
 celebration.style.left=lensX*100+'%';celebration.style.top=lensY*100+'%';celebration.hidden=false;celebration.classList.remove('jump');void celebration.offsetWidth;celebration.classList.add('jump');
 prompt.textContent='¡Encontraste la estrella! Ahora sigue las huellas del suelo.';feedback.textContent='¡Estaba escondida detrás de las piedras!';updateGoal();resetTrail();trail.hidden=false;revealNext('Seguir las huellas');
}
function moveAt(clientX,clientY,offsetX=0,offsetY=0){
 if(step!==0||searchFound)return;
 const r=surface();if(!r.width||!r.height)return;
 const x=(clientX-r.left-offsetX)/r.width,y=(clientY-r.top-offsetY)/r.height;
 travel+=Math.hypot(x-lensX,y-lensY);positionLens(x,y);
 if(!searchFound&&travel>.23)feedback.textContent='Nilo: Prueba con la lupa alrededor de las piedras grandes.';
}
search.addEventListener('pointerdown',e=>{
 if(step!==0||searchFound||dragId!==null||(e.button!==undefined&&e.button!==0))return;
 e.preventDefault();const r=surface(),held=lens.contains(e.target);pickUp();dragId=e.pointerId;
 // The stationary stage owns capture, even while the magnifier travels under the pointer.
 dragDX=held?e.clientX-r.left-lensX*r.width:0;dragDY=held?e.clientY-r.top-lensY*r.height:0;
 lens.classList.add('is-dragging');try{search.setPointerCapture(e.pointerId)}catch(_){}
 if(!held)moveAt(e.clientX,e.clientY);
});
search.addEventListener('pointermove',e=>{
 if(step!==0||searchFound||!picked)return;
 if(dragId===e.pointerId)moveAt(e.clientX,e.clientY,dragDX,dragDY);
 else if(dragId===null&&e.pointerType==='mouse')moveAt(e.clientX,e.clientY);
});
function endLensDrag(e){if(dragId===e.pointerId){dragId=null;lens.classList.remove('is-dragging');try{search.releasePointerCapture(e.pointerId)}catch(_){}}}
search.addEventListener('pointerup',endLensDrag);search.addEventListener('pointercancel',endLensDrag);search.addEventListener('lostpointercapture',endLensDrag);
lens.addEventListener('click',()=>{if(step===0&&!searchFound)pickUp()});
lens.addEventListener('keydown',e=>{if(step!==0||searchFound)return;const d={ArrowLeft:[-.075,0],ArrowRight:[.075,0],ArrowUp:[0,-.075],ArrowDown:[0,.075]}[e.key];if(!d)return;e.preventDefault();pickUp();positionLens(lensX+d[0],lensY+d[1])});
function onResize(){if(step!==0)return;if(picked||searchFound){positionLens(searchFound?starLocation.x:lensX,searchFound?starLocation.y:lensY,false);if(searchFound){celebration.style.left=lensX*100+'%';celebration.style.top=lensY*100+'%'}}else resetLens()}
window.addEventListener('resize',onResize);
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(onResize);observer.observe(ms)}
/* All six real footprints count; children can tap them in any order or trace the path. */
function resetTrail(){reached.clear();lastTrackPoint=null;tracks.forEach((b,i)=>{b.classList.toggle('current',i===0);b.classList.remove('done');b.setAttribute('aria-pressed','false');b.disabled=step===0&&!searchFound})}
function advanceTrack(i){
 if(step===0&&searchFound)setStep(1);
 if(step!==1||solved||i<0||i>=tracks.length||reached.has(i))return;
 reached.add(i);const b=tracks[i];b.classList.remove('current');b.classList.add('done');b.setAttribute('aria-pressed','true');
 tracks.forEach((x,j)=>x.classList.toggle('current',!reached.has(j)&&j===tracks.findIndex((_,k)=>!reached.has(k))));
 if(reached.size>=tracks.length){winStep('¡Las seis huellas nos han llevado al árbol de los Miniluz!');return}
 feedback.textContent='¡Bien! '+reached.size+' de '+tracks.length+' huellas. Sigue el camino.';
}
function distanceToSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy,t=d?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/d,0,1):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
function traceTracks(p){const a=lastTrackPoint||p;tracks.forEach((b,i)=>{if(reached.has(i))return;const r=b.getBoundingClientRect();const target={x:r.left+r.width/2,y:r.top+r.height/2};if(distanceToSegment(target,a,p)<=Math.max(25,r.width*.60))advanceTrack(i)});lastTrackPoint=p}
tracks.forEach((b,i)=>b.addEventListener('click',()=>advanceTrack(i)));
trail.addEventListener('pointerdown',e=>{if(step!==1&&!(step===0&&searchFound))return;const b=e.target.closest('[data-track]');if(!b)return;e.preventDefault();advanceTrack(Number(b.dataset.track));if(step!==1||solved)return;trailId=e.pointerId;lastTrackPoint={x:e.clientX,y:e.clientY};try{trail.setPointerCapture(e.pointerId)}catch(_){}});
trail.addEventListener('pointermove',e=>{if(step===1&&!solved&&trailId===e.pointerId)traceTracks({x:e.clientX,y:e.clientY})});
function endTrail(e){if(trailId===e.pointerId){trailId=null;lastTrackPoint=null;try{trail.releasePointerCapture(e.pointerId)}catch(_){}}}
trail.addEventListener('pointerup',endTrail);trail.addEventListener('pointercancel',endTrail);trail.addEventListener('lostpointercapture',endTrail);
next.addEventListener('click',()=>{if(step===5){q('#miniluz').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});q('[data-village="huerto"]').focus({preventScroll:true});return}if(step===4){setStep(5);return}if(step===0&&!searchFound)return;if(step>0&&!solved)return;setStep(step+1);q('#mission-step-title').scrollIntoView({block:'nearest',behavior:'auto'})});
q('#mission-open-door').addEventListener('click',()=>{if(step===4)setStep(5)});
q('#mission-restart').addEventListener('click',()=>setStep(0));
setStep(0);


})();
