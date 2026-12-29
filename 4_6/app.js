const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const people={
 elias:{name:'Elías',say:'¡Hola! Soy Elías. Me encanta investigar misterios. ¿Buscamos una pista juntos?'},
 elvira:{name:'Elvira',say:'¡Hola! Soy Elvira. Si miramos con atención, podemos descubrir tesoros escondidos.'},
 madrina:{name:'La madrina',say:'¡Hola, pequeños exploradores! Las maravillas están esperando a quienes miran con atención.'},
 nilo:{name:'Nilo',kind:'El zorro curioso',color:'#ffe5c4',say:'¡Soy Nilo! Mi nariz siempre encuentra una pista.'},
 ari:{name:'Ari',kind:'El pájaro soñador',color:'#d9effc',say:'¡Soy Ari! Desde el cielo puedo ver muy lejos. Vamos a intentarlo otra vez.'},
 lua:{name:'Lúa',kind:'La coneja cariñosa',color:'#fce0ef',say:'¡Soy Lúa! Salto de alegría cuando todos disfrutamos de una aventura.'},
 pipo:{name:'Pipo',kind:'El erizo paciente',color:'#f8dfc7',say:'¡Soy Pipo! Podemos resolver cualquier enredo si vamos despacito.'},
 tilo:{name:'Tilo',kind:'El oso alegre',color:'#fff1bc',say:'¡Soy Tilo! Siempre encuentro una manera de ayudar a mis amigos.'},
 mima:{name:'Mima',kind:'La tortuga observadora',color:'#e4f4c9',say:'¡Soy Mima! Me gusta mirar con calma y descubrir pequeños detalles.'}
};
const animalKeys=['nilo','ari','lua','pipo','tilo','mima'];
$('#animal-grid').innerHTML=animalKeys.map(key=>{let p=people[key];return '<button class="friend-animal" style="--card:'+p.color+'" data-person="'+key+'" type="button"><span class="animal '+key+'"></span><strong>'+p.name+'</strong><small>'+p.kind+'</small></button>'}).join('');
let sound=false,lastGreeting='¡Hola! Somos La Pandilla de Papel. ¿Vienes a vivir una aventura con nosotros?';
function speak(message,force=false){if(!('speechSynthesis' in window)||(!sound&&!force))return;try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(message);u.lang='es-ES';u.rate=.88;let voices=speechSynthesis.getVoices();let voice=voices.find(v=>v.lang==='es-ES')||voices.find(v=>v.lang.startsWith('es'));if(voice)u.voice=voice;speechSynthesis.speak(u)}catch(e){}}
$('#sound').addEventListener('click',()=>{sound=!sound;$('#sound').setAttribute('aria-pressed',String(sound));$('#sound-label').textContent=sound?'Silenciar saludos':'Escuchar saludo';if(sound){if(!('speechSynthesis'in window)){$('#greeting').textContent='Tu navegador no admite voz. Puedes leer los saludos.';return} speak(lastGreeting)}else if('speechSynthesis'in window)speechSynthesis.cancel()});
$$('[data-person]').forEach(btn=>btn.addEventListener('click',()=>{let p=people[btn.dataset.person];lastGreeting=p.say;$('#greeting').textContent=p.say;$('#friend-note').textContent=p.say;speak(p.say);if(btn.classList.contains('character')){btn.classList.remove('chosen');void btn.offsetWidth;btn.classList.add('chosen');setTimeout(()=>btn.classList.remove('chosen'),700)}}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let paused=reduced;
function setMotion(){document.body.classList.toggle('paused',paused);$('#motion').setAttribute('aria-pressed',String(paused));$('#motion').setAttribute('aria-label',paused?'Reanudar animaciones':'Pausar animaciones');$('#motion').title=paused?'Reanudar animaciones':'Pausar animaciones';$('#motion').textContent=paused?'▶':'Ⅱ'}setMotion();
$('#motion').addEventListener('click',()=>{paused=!paused;setMotion()});
$('#menu').addEventListener('click',()=>{const open=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',String(open))});$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
const dialogs=$$('dialog');let lastFocus=null;function openDialog(id){lastFocus=document.activeElement;document.querySelectorAll('video').forEach(v=>v.pause());$('#'+id).showModal();document.body.style.overflow='hidden'}
dialogs.forEach(d=>{d.addEventListener('close',()=>{document.body.style.overflow='';if(d.id==='video-dialog')$('#youtube-frame').replaceChildren();if(d.id==='game'&&'speechSynthesis'in window)speechSynthesis.cancel();lastFocus?.focus()})});$$('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).close()));
const books={huellas:{title:'Elías y el misterio de las huellas gigantes',pages:34},lupa:{title:'Elvira, Elías y el secreto de la lupa mágica',pages:33}};
let book='huellas',page=1;
function renderPage(){let n=String(page).padStart(2,'0');$('#reader-title').textContent=books[book].title;$('#page').src='lecturas/'+book+'/p-'+n+'.jpg';$('#page').alt=books[book].title+', página '+page;$('#page-number').textContent='Página '+page+' de '+books[book].pages;$('#prev').disabled=$('#prev2').disabled=page===1;$('#next').disabled=$('#next2').disabled=page===books[book].pages;if(page<books[book].pages){let preload=new Image();preload.src='lecturas/'+book+'/p-'+String(page+1).padStart(2,'0')+'.jpg'}}
function turn(delta){page=Math.min(books[book].pages,Math.max(1,page+delta));renderPage()}
$$('[data-read]').forEach(b=>b.addEventListener('click',()=>{book=b.dataset.read;page=1;renderPage();openDialog('reader')}));['prev','prev2'].forEach(id=>$('#'+id).addEventListener('click',()=>turn(-1)));['next','next2'].forEach(id=>$('#'+id).addEventListener('click',()=>turn(1)));$('#reader').addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();turn(1)}if(e.key==='ArrowLeft'){e.preventDefault();turn(-1)}});
$$('[data-youtube]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.youtube,title=button.dataset.videoTitle;let iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';iframe.title=title;iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;$('#video-title').textContent=title;$('#video-external').href='https://youtu.be/'+id;$('#youtube-frame').replaceChildren(iframe);openDialog('video-dialog')}));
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
function renderGame(){let list=rounds();$('#progress').innerHTML=list.map((_,i)=>'<span class="'+(i<round?'done':i===round?'current':'')+'"></span>').join('');$('#progress').setAttribute('aria-label',round+' de '+list.length+' pistas resueltas');$('#feedback').textContent='';$('#feedback').classList.remove('try');$('#advance').hidden=true;$('#listen-clue').hidden=false;$('#answers').replaceChildren();solved=false;
 if(round>=list.length){finished=true;$('#clue-character').className='clue-character animal ari';$('#clue').textContent=mode==='stones'?'¡El pueblo de los Miniluz brilla de nuevo!':'¡Has descubierto a los seis amigos!';$('#listen-clue').hidden=true;$('#feedback').textContent='¡Lo has conseguido! Gracias por tu ayuda.';$('#advance').textContent='Volver a jugar';$('#advance').hidden=false;speak($('#clue').textContent+' '+$('#feedback').textContent);return}
 finished=false;let r=list[round];$('#clue-character').className=mode==='stones'?'clue-character animal '+r.who:'clue-character animal ari';$('#clue').textContent=r.clue;$('#advance').textContent='Continuar';let opts=mode==='stones'?Object.keys(colors):r.opts;
 opts.forEach(k=>{let b=document.createElement('button');b.type='button';b.className='answer';b.dataset.key=k;b.innerHTML=mode==='stones'?'<span class="gem g-'+k+'"></span><span>'+colors[k]+'</span>':'<span class="animal '+k+'"></span><span>'+people[k].name+'</span>';b.addEventListener('click',()=>answer(k,b));$('#answers').appendChild(b)});speak(r.clue);
}
function answer(key,b){if(solved||finished)return;let r=rounds()[round];$$('.answer').forEach(x=>x.classList.remove('incorrect'));if(key===r.answer){solved=true;b.classList.add('correct');$$('.answer').forEach(x=>x.disabled=true);$('#feedback').classList.remove('try');$('#feedback').textContent=mode==='stones'?'¡Bien hecho! Una piedra recuperada.':'¡Eso es! Es '+people[key].name+'.';$('#advance').hidden=false;speak($('#feedback').textContent);$('#advance').focus()}else{b.classList.add('incorrect');$('#feedback').classList.add('try');$('#feedback').textContent='¡Casi! Mira otra vez la pista y prueba de nuevo.';speak($('#feedback').textContent)}}
$$('[data-game]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.game;round=0;$('#game-title').textContent=mode==='stones'?'Las seis piedras mágicas':'¿Quién es quién?';renderGame();openDialog('game')}));
$('#listen-clue').addEventListener('click',()=>speak($('#clue').textContent,true));$('#advance').addEventListener('click',()=>{if(finished)round=0;else if(solved)round++;renderGame();$('#clue').setAttribute('tabindex','-1');$('#clue').focus()});
