const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const people={
 elias:{name:'Elías',say:'¡Hola! Soy Elías. ¡Tengo una misión! Una pista diminuta puede resolver un misterio gigante.'},
 elvira:{name:'Elvira',say:'¡Soy Elvira! Dos pares de ojos ven más que uno. ¿Me ayudas a buscar lo que nadie ha visto?'},
 madrina:{name:'La madrina',say:'Las preguntas son llaves: abren puertas que antes no veíamos. ¿Qué te gustaría descubrir?'},
 nilo:{name:'Nilo',kind:'El zorro curioso',color:'#ffe5c4',say:'¡Soy Nilo! Las huellas son mensajes que no necesitan palabras. ¿Quién pasó por aquí?'},
 ari:{name:'Ari',kind:'El pájaro soñador',color:'#d9effc',say:'¡Soy Ari! Desde el cielo el mismo camino parece otro. ¡A veces hay que mirar desde otro lugar!'},
 lua:{name:'Lúa',kind:'La coneja cariñosa',color:'#fce0ef',say:'¡Soy Lúa! Si compartimos lo que encontramos, descubrimos más cosas juntos.'},
 pipo:{name:'Pipo',kind:'El erizo paciente',color:'#f8dfc7',say:'¡Soy Pipo! Si algo se enreda, tirar más fuerte no siempre lo arregla. Probemos otra idea.'},
 tilo:{name:'Tilo',kind:'El oso alegre',color:'#fff1bc',say:'¡Soy Tilo! Un gesto pequeño puede ayudar muchísimo a un amigo. ¡Hasta tú puedes hacerlo!'},
 mima:{name:'Mima',kind:'La tortuga observadora',color:'#e4f4c9',say:'¡Soy Mima! Si vamos despacio, vemos cosas que otros pasan de largo.'},
 miniluz:{name:'Los Miniluz',say:'¡Hola! Somos los Miniluz. Vivimos en un mundo diminuto. Y solo algunas veces salimos a vuestro mundo.'}
};
const animalKeys=['nilo','ari','lua','pipo','tilo','mima'];
const voices=window.PANDILLA_VOCES||{};
// The six animal buttons are in the HTML, ready before the script loads.
// Audio real: una voz por personaje. No se hacen pasar voces automáticas por las grabaciones originales.
let greetingAudio=null,speakingBtn=null,greetingTimer=null,sleepMode='idle',userActivated=false,lastPlayed=null;
function stopGreeting(){const wave=$('#voice-wave');if(wave)wave.hidden=true;if(greetingAudio){greetingAudio.pause();greetingAudio.onended=null;greetingAudio.onerror=null;greetingAudio=null}if(speakingBtn){speakingBtn.classList.remove('is-speaking');speakingBtn=null}lastPlayed=null}
function sayVoice(btn,explicit=false){
 const key=btn.dataset.person,src=voices[key];
 if(!src){btn.classList.add('presenting');return false}
 if(!explicit&&!userActivated)return false;
 if(greetingAudio&&lastPlayed===key&&!greetingAudio.paused)return true;
 stopGreeting();
 if(sleepMode!=='idle')stopSleep();
 $$('video').forEach(v=>v.pause());
 const a=new Audio(src);greetingAudio=a;speakingBtn=btn;lastPlayed=key;a.preload='auto';
 a.addEventListener('playing',()=>{if(greetingAudio===a){btn.classList.add('is-speaking','presenting');const wave=$('#voice-wave');if(wave)wave.hidden=false}});
 function end(){if(greetingAudio!==a)return;stopGreeting();const wave=$('#voice-wave');if(wave)wave.hidden=true}
 a.onended=end;a.onerror=end;
 a.play().catch(end);
 return true
}
function speak(){/* Los juegos se explican con instrucciones visuales hasta disponer de audios grabados. */}
const voiceCount=Object.keys(voices).filter(k=>k!=='buenas-noches'&&typeof voices[k]==='string').length;
document.body.classList.toggle('voice-unavailable',voiceCount===0);
$$('[data-person]').forEach(btn=>{if(voices[btn.dataset.person]){btn.setAttribute('aria-label','Escuchar a '+people[btn.dataset.person].name);btn.dataset.voiceReady='true'}else{btn.setAttribute('aria-label','Saludar a '+people[btn.dataset.person].name);btn.classList.add('no-recording')}});
document.addEventListener('pointerdown',()=>{userActivated=true},{once:true,passive:true});
document.addEventListener('keydown',()=>{userActivated=true},{once:true});
const garden=$('.garden'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=reduced,introIndex=0,introTimer=null,manualUntil=0;
const intro=[
 {who:'nilo',phase:'dig',time:1900},
 {who:'elias',phase:'inspect',time:1800},
 {who:'ari',phase:'fly',time:1800},
 {who:'elvira',phase:'door',time:1700},
 {who:'miniluz',phase:'reveal',time:5600},
 {who:'madrina',phase:'together',time:4500},
 {who:'elvira',phase:'finish',time:0}
];
function caption(name){$('#greeting-name').textContent=name;$('#greeting-text').textContent='';}
function highlight(who){$$('.garden [data-person]').forEach(b=>b.classList.toggle('story-speaking',b.dataset.person===who))}
function setIntro(i){
 clearTimeout(introTimer);
 introIndex=Math.max(0,Math.min(i,intro.length-1));manualUntil=0;
 const scene=intro[introIndex];
 garden.dataset.story=scene.phase;
 garden.dataset.step=String(introIndex);
 const opened=introIndex>=4, hatch=$('#intro-door'), wasOpened=hatch.getAttribute('aria-expanded')==='true';
 // Keep the exit animation intact through the subsequent scenes; manual opening
 // while motion is paused still reveals the four Miniluz immediately.
 if(!opened)garden.classList.remove('instant-hatch');
 else if(!wasOpened)garden.classList.toggle('instant-hatch',paused);
 hatch.setAttribute('aria-expanded',String(opened));
 hatch.setAttribute('aria-label',opened?'Trampilla abierta: los Miniluz han salido':'Abrir la trampilla del césped');
 $('.intro-miniluz').hidden=!opened;
 caption('El jardín de la Pandilla');highlight(scene.who);
 $('#intro-next').textContent=introIndex===intro.length-1?'¡Otra vez!':'Siguiente escena';
 scheduleIntro(scene.time);
}
function scheduleIntro(delay){
 clearTimeout(introTimer);
 if(paused||!delay||introIndex===intro.length-1)return;
 introTimer=setTimeout(()=>{if(paused)return;if(Date.now()<manualUntil){scheduleIntro(Math.max(1000,manualUntil-Date.now()));return}setIntro(introIndex+1)},delay);
}
function setMotion(){
 document.body.classList.toggle('paused',paused);
 $('#motion').setAttribute('aria-pressed',String(paused));
 $('#motion').setAttribute('aria-label',paused?'Reanudar historia':'Pausar historia');
 $('#motion').title=paused?'Reanudar historia':'Pausar historia';
 $('#motion').textContent=paused?'▶':'Ⅱ';
 if(paused)clearTimeout(introTimer);else scheduleIntro(intro[introIndex].time);
}
const profileInfo={
 elias:{kind:'El pequeño explorador',hello:'¡Hola, soy Elías!',color:'#d7f0ff'},
 elvira:{kind:'La exploradora de los secretos',hello:'¡Hola, soy Elvira!',color:'#fce0e7'},
 madrina:{kind:'La madrina que despierta la curiosidad',hello:'¡Hola, soy la madrina!',color:'#fdf0be'},
 nilo:{hello:'¡Hola, soy Nilo, el zorro curioso!'},
 ari:{hello:'¡Hola, soy Ari, el pájaro soñador!'},
 lua:{hello:'¡Hola, soy Lúa, la coneja cariñosa!'},
 pipo:{hello:'¡Hola, soy Pipo, el erizo paciente!'},
 tilo:{hello:'¡Hola, soy Tilo, el oso alegre!'},
 mima:{hello:'¡Hola, soy Mima, la tortuga observadora!'},
 miniluz:{kind:'Los habitantes del mundo diminuto',hello:'¡Hola, somos los Miniluz!',color:'#ddf5d0'}
};
let profileTrigger=null;
function profileBody(key){
 // Preserve the character's original introduction and personality, only moving their greeting into the large welcome line.
 const p=people[key];
 let line=p.say;
 if(key==='elias'||key==='miniluz')line=line.replace(/^¡Hola! (?:Soy Elías|Somos los Miniluz)\.\s*/,'');
 else if(key!=='madrina')line=line.replace(/^¡Soy [^!]+!\s*/,'');
 if(key==='miniluz')line+=' Nos hemos hecho amigos de Elvira, de Elías y de la pandilla de papel.';
 return line;
}
const gestureKeys=new Set(['elias','elvira','nilo','lua','tilo','pipo','mima']);
function articulateGreeting(art,key){
 if(!gestureKeys.has(key))return;
 const human=['elias','elvira'].includes(key),klass=human?'human':'animal';
 art.classList.add('gesture-art','gesture-'+key);
 const body=document.createElement('span'),limb=document.createElement('span');
 body.className='gesture-base '+klass+' '+key;
 limb.className='gesture-limb '+klass+' '+key;
 art.append(body,limb);
}
let greetingAnimation=null;
function greetCharacter(btn){
 clearTimeout(greetingAnimation);
 $$('[data-person].greet-now').forEach(x=>x.classList.remove('greet-now'));
 btn.classList.remove('greet-now');void btn.offsetWidth;btn.classList.add('greet-now');
 const key=btn.dataset.person;
 if(garden.contains(btn)){caption(people[key].name);$('#greeting-text').textContent=key==='miniluz'?'¡Hola!':'¡Hola!';}
 if(reduced){showCharacterProfile(btn);return}
 greetingAnimation=setTimeout(()=>{if(btn.isConnected!==false){btn.classList.remove('greet-now');showCharacterProfile(btn)}},520);
}
function showCharacterProfile(btn){
 const key=btn.dataset.person,p=people[key],info=profileInfo[key];if(!p||!info)return;
 profileTrigger=btn;
 const dialog=$('#character-profile'), art=$('#profile-art');
 $('#profile-name').textContent=p.name;$('#profile-kind').textContent=info.kind||p.kind;
 $('#profile-hello').textContent=info.hello;$('#profile-story').textContent=profileBody(key);
 dialog.style.setProperty('--profile-color',info.color||p.color||'#fff3cb');
 dialog.dataset.character=key;art.replaceChildren();
 if(key==='miniluz'){
  const im=document.createElement('img');im.src='assets/miniluz.png';im.alt='';art.append(im);art.className='profile-character-art profile-minis';
 }else if(['elias','elvira','madrina'].includes(key)){
  art.className='profile-character-art profile-human human '+key;
 }else if(key==='ari'){
  art.className='profile-character-art profile-animal animal ari articulated-bird';
  for(const name of ['bird-wing bird-wing-left','bird-wing bird-wing-right','bird-body']){const part=document.createElement('span');part.className=name;art.append(part)}
 }else art.className='profile-character-art profile-animal animal '+key;
 articulateGreeting(art,key);
 $('#profile-replay').hidden=!voices[key];
 if(dialog.open)return;
 openDialog('character-profile');
 if(voices[key])sayVoice(btn,true);
}
$('#profile-replay').addEventListener('click',()=>{if(profileTrigger)sayVoice(profileTrigger,true)});
$('#character-profile').addEventListener('close',()=>{stopGreeting();profileTrigger=null});
function present(btn,play=false,explicit=false){
 const p=people[btn.dataset.person];if(!p)return;
 $$('[data-person].presenting').forEach(b=>{if(b!==speakingBtn)b.classList.remove('presenting')});
 btn.classList.add('presenting');

 if(garden.contains(btn)){caption(p.name);highlight(btn.dataset.person);if(introIndex>=4&&play){manualUntil=Date.now()+10000;if(!paused&&introIndex<intro.length-1)scheduleIntro(10000)}}
 if(play)sayVoice(btn,explicit)
}
$$('[data-person]').forEach(btn=>{
 const opensProfile=garden.contains(btn)||!!btn.closest('#amigos');
 if(opensProfile){btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-label','Conocer a '+people[btn.dataset.person].name)}
 btn.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;present(btn);if(!opensProfile){clearTimeout(greetingTimer);greetingTimer=setTimeout(()=>{if(btn.matches(':hover'))sayVoice(btn,false)},350)}});
 btn.addEventListener('pointerleave',()=>{clearTimeout(greetingTimer);if(btn!==speakingBtn)btn.classList.remove('presenting')});
 btn.addEventListener('focus',()=>present(btn));
 btn.addEventListener('blur',()=>{if(btn!==speakingBtn)btn.classList.remove('presenting')});
 btn.addEventListener('click',()=>{clearTimeout(greetingTimer);userActivated=true;present(btn,false,true);if(opensProfile)greetCharacter(btn);else sayVoice(btn,true)});
});
$('#intro-next').addEventListener('click',()=>setIntro(introIndex===intro.length-1?0:introIndex+1));
$('#intro-restart').addEventListener('click',()=>{setIntro(0);if(!reduced){paused=false;setMotion()}});
$('#intro-door').addEventListener('click',()=>{userActivated=true;if(introIndex<4)setIntro(4);});
$('#motion').addEventListener('click',()=>{paused=!paused;setMotion()});
setIntro(0);setMotion();
$('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open))});$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
const dialogs=$$('dialog');let lastFocus=null;
for(const d of dialogs){if(typeof d.showModal!=='function'){d.showModal=function(){this.setAttribute('open','');this.classList.add('dialog-fallback');document.body.classList.add('dialog-fallback-open')};d.close=function(){this.removeAttribute('open');this.classList.remove('dialog-fallback');document.body.classList.remove('dialog-fallback-open');this.dispatchEvent(new Event('close'))}}}
function openDialog(id){const d=$('#'+id);if(!d)return false;stopGreeting();lastFocus=document.activeElement;if(sleepMode!=='idle')stopSleep('Lectura detenida.');document.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(_){}});try{if(!d.open)d.showModal();document.body.style.overflow='hidden';return true}catch(_){d.setAttribute('open','');d.classList.add('dialog-fallback');document.body.classList.add('dialog-fallback-open');return true}}
dialogs.forEach(d=>{d.addEventListener('close',()=>{document.body.style.overflow='';document.body.classList.remove('dialog-fallback-open');d.classList.remove('dialog-fallback');if(d.id==='video-dialog')$('#youtube-frame').replaceChildren();lastFocus?.focus()})});$$('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
const books={huellas:{title:'Elías y el misterio de las huellas gigantes',pages:6,amazon:'https://www.amazon.es/s?k=El%C3%ADas+y+el+misterio+de+las+huellas+gigantes+Liza+Mars',direct:false},lupa:{title:'Elvira, Elías y el secreto de la lupa mágica',pages:6,amazon:'https://www.amazon.es/s?k=Elvira+El%C3%ADas+y+el+secreto+de+la+lupa+m%C3%A1gica+Liza+Mars',direct:false}};
$$('[data-book-amazon]').forEach(a=>{const b=books[a.dataset.bookAmazon];if(b){a.href=b.amazon;a.setAttribute('aria-label','Ver '+b.title+' en Amazon')}});
let book='huellas',page=1;
function renderPage(){let n=String(page).padStart(2,'0');$('#reader-title').textContent=books[book].title;$('#page').src='lecturas/'+book+'/p-'+n+'.jpg';$('#page').alt=books[book].title+', página '+page;$('#page-number').textContent='Página '+page+' de '+books[book].pages;$('#prev').disabled=$('#prev2').disabled=page===1;$('#next').disabled=$('#next2').disabled=page===books[book].pages;const finalPage=page===books[book].pages;$('#reader-buy').hidden=!finalPage;$('#reader').classList.toggle('final-page',finalPage);$('#reader-amazon').href=books[book].amazon;$('#reader-amazon-quick').href=books[book].amazon;$('#reader-amazon-quick').setAttribute('aria-label','Ver '+books[book].title+' en Amazon');$('#reader-amazon').textContent=books[book].direct?'Comprar el libro en Amazon':'Buscar este libro en Amazon';if(page<books[book].pages){let preload=new Image();preload.src='lecturas/'+book+'/p-'+String(page+1).padStart(2,'0')+'.jpg'}}
function turn(delta){page=Math.min(books[book].pages,Math.max(1,page+delta));renderPage()}
$$('[data-read]').forEach(b=>b.addEventListener('click',()=>{book=b.dataset.read;page=1;renderPage();openDialog('reader')}));['prev','prev2'].forEach(id=>$('#'+id).addEventListener('click',()=>turn(-1)));['next','next2'].forEach(id=>$('#'+id).addEventListener('click',()=>turn(1)));$('#reader').addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();turn(1)}if(e.key==='ArrowLeft'){e.preventDefault();turn(-1)}});
$$('[data-youtube]').forEach(b=>b.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||window.location?.protocol==='file:')return;
 const id=b.dataset.youtube,iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';iframe.title=b.dataset.title;iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;$('#video-title').textContent=b.dataset.title;$('#video-link').href='https://www.youtube.com/watch?v='+id;$('#youtube-frame').replaceChildren(iframe);if(openDialog('video-dialog'))e.preventDefault();
}));
const colors={red:'Roja',pink:'Rosa',yellow:'Amarilla',green:'Verde',blue:'Azul',purple:'Violeta'};
const stones=[
 {who:'nilo',clue:'Nilo encontró una piedra del color de una fresa. ¿Cuál es?',answer:'red'},
 {who:'lua',clue:'Lúa rescató una piedra del color de su pelaje. ¿Cuál es?',answer:'pink'},
 {who:'ari',clue:'Ari voló hasta una piedra del color del sol. ¿Cuál es?',answer:'yellow'},
 {who:'mima',clue:'Mima vio una piedra del color de las hojas. ¿Cuál es?',answer:'green'},
 {who:'tilo',clue:'Tilo construyó un puente para llegar a una piedra del color del cielo. ¿Cuál es?',answer:'blue'},
 {who:'pipo',clue:'Pipo desenredó el ovillo y encontró una piedra violeta. ¿Cuál es?',answer:'purple'}
];
const guesses=[
 {clue:'Tengo unas orejas muy grandes y me encanta saltar. ¿Quién soy?',answer:'lua',opts:['nilo','lua','mima']},
 {clue:'Llevo un caparazón en la espalda y camino sin prisas. ¿Quién soy?',answer:'mima',opts:['mima','pipo','ari']},
 {clue:'Puedo volar por encima de los árboles. ¿Quién soy?',answer:'ari',opts:['tilo','ari','lua']},
 {clue:'Tengo púas por todo el cuerpo y resuelvo enredos con paciencia. ¿Quién soy?',answer:'pipo',opts:['nilo','mima','pipo']},
 {clue:'Soy amarillo, llevo un peto azul y me gusta ayudar. ¿Quién soy?',answer:'tilo',opts:['ari','tilo','nilo']},
 {clue:'Tengo una cola larga y peluda, y una nariz que descubre pistas. ¿Quién soy?',answer:'nilo',opts:['lua','pipo','nilo']}
];
let mode='stones',round=0,solved=false,finished=false;
function rounds(){return mode==='stones'?stones:guesses}
function renderGame(){let list=rounds();$('#progress').innerHTML=list.map((_,i)=>'<span class="'+(i<round?'done':i===round?'current':'')+'"></span>').join('');$('#progress').setAttribute('aria-label',round+' de '+list.length+' pistas resueltas');$('#feedback').textContent='';$('#feedback').classList.remove('try');$('#advance').hidden=true;$('#listen-clue').hidden=true;$('#answers').replaceChildren();solved=false;
 if(round>=list.length){finished=true;$('#clue-character').className='clue-character animal ari';$('#clue').textContent=mode==='stones'?'¡El pueblo de los Miniluz brilla de nuevo!':'¡Has descubierto a los seis amigos!';$('#listen-clue').hidden=true;$('#feedback').textContent='¡Lo has conseguido! Gracias por tu ayuda.';$('#advance').textContent='Volver a jugar';$('#advance').hidden=false;speak($('#clue').textContent+' '+$('#feedback').textContent);return}
 finished=false;let r=list[round];$('#clue-character').className=mode==='stones'?'clue-character animal '+r.who:'clue-character animal ari';$('#clue').textContent=r.clue;$('#advance').textContent='Continuar';let opts=mode==='stones'?Object.keys(colors):r.opts;
 opts.forEach(k=>{let b=document.createElement('button');b.type='button';b.className='answer';b.dataset.key=k;b.innerHTML=mode==='stones'?'<span class="gem g-'+k+'"></span><span>'+colors[k]+'</span>':'<span class="animal '+k+'"></span><span>'+people[k].name+'</span>';b.addEventListener('click',()=>answer(k,b));$('#answers').appendChild(b)});speak(r.clue);
}
function answer(key,b){if(solved||finished)return;let r=rounds()[round];$$('.answer').forEach(x=>x.classList.remove('incorrect'));if(key===r.answer){solved=true;b.classList.add('correct');$$('.answer').forEach(x=>x.disabled=true);$('#feedback').classList.remove('try');$('#feedback').textContent=mode==='stones'?'¡Bien hecho! Una piedra recuperada.':'¡Eso es! Es '+people[key].name+'.';$('#advance').hidden=false;speak($('#feedback').textContent);$('#advance').focus()}else{b.classList.add('incorrect');$('#feedback').classList.add('try');$('#feedback').textContent='¡Casi! Mira otra vez la pista y prueba de nuevo.';speak($('#feedback').textContent)}}
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.game;round=0;$('#game-title').textContent=mode==='stones'?'Las seis piedras mágicas':'¿Quién es quién?';renderGame();openDialog('game')}));
$('#listen-clue').addEventListener('click',()=>speak($('#clue').textContent,true));$('#advance').addEventListener('click',()=>{if(finished)round=0;else if(solved)round++;renderGame();$('#clue').setAttribute('tabindex','-1');$('#clue').focus()});

// Cuento de buenas noches en audio local, preparado para reproducción con la pantalla apagada.
const sleepRecording=voices['buenas-noches'];
let nightAudio=null;
function stopSleep(status='Cuento detenido.'){if(nightAudio){nightAudio.pause();nightAudio.currentTime=0}sleepMode='idle';$('#sleep-play').textContent='Escuchar cuento';$('#sleep-stop').disabled=true;$('#sleep-status').textContent=status}
if(sleepRecording){
 nightAudio=new Audio(sleepRecording);nightAudio.preload='metadata';
 $('#sleep-player').hidden=false;$('#sleep-status').textContent='Escucha el cuento a tu ritmo, incluso con la pantalla apagada.';
 $('#sleep-play').addEventListener('click',()=>{if(sleepMode==='playing'){nightAudio.pause();sleepMode='paused';$('#sleep-play').textContent='Continuar cuento';return}stopGreeting();$$('video').forEach(v=>v.pause());nightAudio.play().then(()=>{sleepMode='playing';$('#sleep-play').textContent='Pausar cuento';$('#sleep-stop').disabled=false}).catch(()=>stopSleep('No se pudo reproducir el audio.'))});
 $('#sleep-stop').addEventListener('click',()=>stopSleep());nightAudio.onended=()=>stopSleep('Buenas noches, exploradores.');nightAudio.onerror=()=>stopSleep('No se pudo reproducir el audio.');
}else{$('#sleep-player').hidden=true}
$$('video').forEach(v=>v.addEventListener('play',()=>{stopGreeting();if(sleepMode!=='idle')stopSleep()}));
window.addEventListener('pagehide',()=>{stopGreeting();if(sleepMode!=='idle')stopSleep()});
