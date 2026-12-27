const names={
  nilo:{name:"Nilo",message:"Salut ! Je suis Nilo. Que va-t-on découvrir aujourd'hui ?"},
  ari:{name:"Ari",message:"Cui-cui ! Je suis Ari. Envolons-nous !"},
  lua:{name:"Lúa",message:"Salut ! Je suis Lúa. J'adore partager."},
  pipo:{name:"Pipo",message:"Salut ! Je suis Pipo. Allons doucement, petit à petit."},
  tilo:{name:"Tilo",message:"Salut ! Je suis Tilo. On joue ensemble ?"},
  mima:{name:"Mima",message:"Salut ! Je suis Mima. Regarde comme la nature est belle !"}
};
const greeting=document.getElementById('greeting');
const friendMessage=document.getElementById('friend-message');
let soundOn=false, speechReady='speechSynthesis' in window;
const sound=document.getElementById('sound'),soundLabel=document.getElementById('sound-label');
function speak(message){
  if(!speechReady || !soundOn)return;
  window.speechSynthesis.cancel();
  const speech=new SpeechSynthesisUtterance(message);
  speech.lang="fr-FR";speech.rate=.93;speech.pitch=1.12;
  const voices=window.speechSynthesis.getVoices();
  speech.voice=voices.find(voice=>voice.lang==="fr-FR")||voices.find(voice=>voice.lang.startsWith("fr"))||null;
  speech.onerror=()=>{soundOn=false;sound.setAttribute('aria-pressed','false');soundLabel.textContent="Écouter le message";greeting.textContent="Touche les amis ou le ciel pour jouer avec Ari !";};
  window.speechSynthesis.speak(speech);
}
sound.addEventListener('click',()=>{
  if(!speechReady){greeting.textContent="Bonjour ! Bienvenue dans La pandilla de papel.";soundLabel.textContent="Message";return;}
  soundOn=!soundOn;sound.setAttribute('aria-pressed',String(soundOn));
  soundLabel.textContent=soundOn?"Couper les salutations":"Écouter le message";
  if(soundOn)speak("Bonjour ! Bienvenue dans La pandilla de papel. Des histoires en couleurs pour grandir et apprendre. On va jouer !");
  else window.speechSynthesis.cancel();
});
document.querySelectorAll('[data-friend]').forEach(button=>{
  button.addEventListener('click',()=>{
    const friend=names[button.dataset.friend];
    if(!friend)return;
    document.querySelectorAll('.friend-card').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.friend===button.dataset.friend)));
    greeting.textContent=friend.message;
    friendMessage.textContent=friend.message;
    const matches=document.querySelectorAll('[data-friend="'+button.dataset.friend+'"]');
    matches.forEach(el=>{el.classList.remove('jump');void el.offsetWidth;el.classList.add('jump');window.setTimeout(()=>el.classList.remove('jump'),700);});
    speak(friend.message);
  });
});
const motion=document.getElementById('motion');
let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function applyMotion(){
  document.body.classList.toggle('motion-paused',paused);
  motion.setAttribute('aria-pressed',String(paused));
  motion.setAttribute('aria-label',paused?"Reprendre les animations":"Mettre les animations en pause");
  motion.querySelector('span').textContent=paused?'▶':'Ⅱ';
}
applyMotion();
motion.addEventListener('click',()=>{paused=!paused;applyMotion();});
const menu=document.querySelector('.menu-button'),nav=document.getElementById('nav');
menu.addEventListener('click',()=>{let open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open');}));
// Each video is loaded only when selected. Starting the other restores the
// previous poster so two videos cannot play over one another.
let activePlayer=null,activePoster=null;
document.querySelectorAll('[data-video]').forEach(button=>{
  button.addEventListener('click',()=>window.PandillaPrivacy.requestVideo(()=>{
    if(speechReady)window.speechSynthesis.cancel();
    if(activePlayer&&activePoster)activePlayer.replaceChildren(activePoster);
    const player=button.closest('.video-player');
    const iframe=document.createElement('iframe');
    iframe.src='https://www.youtube-nocookie.com/embed/'+button.dataset.video+'?autoplay=1&rel=0';
    iframe.title=button.dataset.videoTitle+' · YouTube';
    iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;
    activePlayer=player;activePoster=button;player.replaceChildren(iframe);
  }));
});

// Children can direct Ari's flight by touching an empty spot in the landscape.
const stage=document.querySelector('.world-hero .stage');
const bird=stage.querySelector('.puppet.ari');
let guideAnimation=null,guideTimer=null,flightNumber=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function guideBird(x,y){
  clearTimeout(guideTimer);
  const number=++flightNumber;
  const bounds=stage.getBoundingClientRect();
  const current=bird.getBoundingClientRect();
  if(guideAnimation){guideAnimation.cancel();guideAnimation=null;}
  const startX=current.left-bounds.left,startY=current.top-bounds.top;
  const endX=clamp(x-bird.offsetWidth/2,4,Math.max(4,bounds.width-bird.offsetWidth-4));
  const endY=clamp(y-bird.offsetHeight/2,4,Math.max(4,bounds.height-bird.offsetHeight-65));
  bird.classList.add('guided');
  bird.style.left=startX+'px';bird.style.top=startY+'px';bird.style.bottom='auto';
  const finish=()=>{
    if(number!==flightNumber)return;
    bird.style.left=endX+'px';bird.style.top=endY+'px';
    if(guideAnimation){guideAnimation.cancel();guideAnimation=null;}
    greeting.textContent="Cui-cui ! Me voici !";
    speak("Cui-cui ! Me voici !");
    guideTimer=window.setTimeout(()=>{
      if(number!==flightNumber||paused)return;
      bird.classList.remove('guided');bird.style.removeProperty('left');bird.style.removeProperty('top');bird.style.removeProperty('bottom');
    },5500);
  };
  if(paused || typeof bird.animate!=='function'){finish();return;}
  greeting.textContent="Ari vole vers toi !";
  const duration=clamp(Math.hypot(endX-startX,endY-startY)*2.1,600,1600);
  guideAnimation=bird.animate([
    {left:startX+'px',top:startY+'px',transform:'rotate(-4deg)'},
    {left:((startX+endX)/2)+'px',top:Math.max(0,((startY+endY)/2)-35)+'px',transform:'rotate(-12deg)'},
    {left:endX+'px',top:endY+'px',transform:'rotate(0deg)'}
  ],{duration,easing:'ease-in-out',fill:'forwards'});
  guideAnimation.finished.then(finish).catch(()=>{});
}
stage.addEventListener('click',event=>{
  if(event.target.closest('button,a'))return;
  const bounds=stage.getBoundingClientRect();
  guideBird(event.clientX-bounds.left,event.clientY-bounds.top);
});
motion.addEventListener('click',()=>{
  if(guideAnimation){if(paused)guideAnimation.pause();else guideAnimation.play();}
  if(!paused&&bird.classList.contains('guided')&&!guideAnimation){
    bird.classList.remove('guided');bird.style.removeProperty('left');bird.style.removeProperty('top');bird.style.removeProperty('bottom');
  }
});
window.addEventListener('resize',()=>{
  if(!bird.classList.contains('guided'))return;
  clearTimeout(guideTimer);flightNumber++;
  if(guideAnimation){guideAnimation.cancel();guideAnimation=null;}
  bird.classList.remove('guided');bird.style.removeProperty('left');bird.style.removeProperty('top');bird.style.removeProperty('bottom');
});
const previews={
  dibujos:{title:"Mes premiers dessins",image:'../assets/colorear-muestra.png',alt:"Exemple d'animal à colorier aux contours simples et nets.",caption:"Un aperçu des dessins de la collection."},
  cometa:{title:"Le cerf-volant aux six couleurs",image:'../assets/cuento-muestra.png',alt:"Exemple d'illustration en couleurs du Cerf-volant aux six couleurs.",caption:"Un aperçu des illustrations de cette aventure."}
};
const dialog=document.getElementById('preview-dialog');
document.querySelectorAll('[data-preview]').forEach(b=>b.addEventListener('click',()=>{
  const p=previews[b.dataset.preview];
  document.getElementById('preview-title').textContent=p.title;
  document.getElementById('preview-img').src=p.image;
  document.getElementById('preview-img').alt=p.alt;
  document.getElementById('preview-caption').textContent=p.caption;
  dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});
