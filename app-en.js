const names={
  nilo:{name:"Nilo",message:"Hi! I'm Nilo. What shall we discover today?"},
  ari:{name:"Ari",message:"Chirp, chirp! I'm Ari. Let's fly!"},
  lua:{name:"Lúa",message:"Hi! I'm Lúa. I love sharing."},
  pipo:{name:"Pipo",message:"Hi! I'm Pipo. Let's take little steps."},
  tilo:{name:"Tilo",message:"Hi! I'm Tilo. Shall we play together?"},
  mima:{name:"Mima",message:"Hi! I'm Mima. Look how beautiful nature is!"}
};
const greeting=document.getElementById('greeting');
const friendMessage=document.getElementById('friend-message');
let soundOn=false, speechReady='speechSynthesis' in window;
const sound=document.getElementById('sound'),soundLabel=document.getElementById('sound-label');
function speak(message){
  if(!speechReady || !soundOn)return;
  window.speechSynthesis.cancel();
  const speech=new SpeechSynthesisUtterance(message);
  speech.lang="en-US";speech.rate=.93;speech.pitch=1.12;
  const voices=window.speechSynthesis.getVoices();
  speech.voice=voices.find(voice=>voice.lang==="en-US")||voices.find(voice=>voice.lang.startsWith("en"))||null;
  speech.onerror=()=>{soundOn=false;sound.setAttribute('aria-pressed','false');soundLabel.textContent="Play greeting";greeting.textContent="Tap the friends or the sky to play with Ari!";};
  window.speechSynthesis.speak(speech);
}
sound.addEventListener('click',()=>{
  if(!speechReady){greeting.textContent="Hello! Welcome to La pandilla de papel.";soundLabel.textContent="Greeting";return;}
  soundOn=!soundOn;sound.setAttribute('aria-pressed',String(soundOn));
  soundLabel.textContent=soundOn?"Mute greetings":"Play greeting";
  if(soundOn)speak("Hello! Welcome to La pandilla de papel. Colorful stories to grow and learn. Let's play!");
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
  motion.setAttribute('aria-label',paused?"Resume animations":"Pause animations");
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
    greeting.textContent="Chirp, chirp! Here I am!";
    speak("Chirp, chirp! Here I am!");
    guideTimer=window.setTimeout(()=>{
      if(number!==flightNumber||paused)return;
      bird.classList.remove('guided');bird.style.removeProperty('left');bird.style.removeProperty('top');bird.style.removeProperty('bottom');
    },5500);
  };
  if(paused || typeof bird.animate!=='function'){finish();return;}
  greeting.textContent="Ari is flying toward you!";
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
  dibujos:{title:"My First Drawings",image:'../assets/colorear-muestra.png',alt:"A sample animal drawing with simple, clear outlines to color.",caption:"A sample of the drawings in this collection."},
  cometa:{title:"The Six-Color Kite",image:'../assets/cuento-muestra.png',alt:"A color illustration from The Six-Color Kite.",caption:"A peek at the illustrations in this adventure."}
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
