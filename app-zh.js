const names={
  nilo:{name:"尼洛",message:"你好！我是尼洛。今天我们会发现什么呢？"},
  ari:{name:"阿里",message:"叽叽喳喳！我是阿里。一起飞吧！"},
  lua:{name:"卢娅",message:"你好！我是卢娅。我喜欢分享。"},
  pipo:{name:"皮波",message:"你好！我是皮波。我们一步一步慢慢来。"},
  tilo:{name:"蒂洛",message:"你好！我是蒂洛。一起玩好吗？"},
  mima:{name:"米玛",message:"你好！我是米玛。看，大自然多美呀！"}
};
const greeting=document.getElementById('greeting');
const friendMessage=document.getElementById('friend-message');
let soundOn=false, speechReady='speechSynthesis' in window;
const sound=document.getElementById('sound'),soundLabel=document.getElementById('sound-label');
function speak(message){
  if(!speechReady || !soundOn)return;
  window.speechSynthesis.cancel();
  const speech=new SpeechSynthesisUtterance(message);
  speech.lang="zh-CN";speech.rate=.93;speech.pitch=1.12;
  const voices=window.speechSynthesis.getVoices();
  speech.voice=voices.find(voice=>voice.lang==="zh-CN")||voices.find(voice=>voice.lang.startsWith("zh"))||null;
  speech.onerror=()=>{soundOn=false;sound.setAttribute('aria-pressed','false');soundLabel.textContent="播放问候";greeting.textContent="点击小伙伴，或点击天空和阿里一起玩！";};
  window.speechSynthesis.speak(speech);
}
sound.addEventListener('click',()=>{
  if(!speechReady){greeting.textContent="你好！欢迎来到纸上小伙伴的世界。";soundLabel.textContent="问候";return;}
  soundOn=!soundOn;sound.setAttribute('aria-pressed',String(soundOn));
  soundLabel.textContent=soundOn?"关闭问候语":"播放问候";
  if(soundOn)speak("你好！欢迎来到纸上小伙伴的世界。在彩色故事中成长与学习。一起玩吧！");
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
  motion.setAttribute('aria-label',paused?"继续动画":"暂停动画");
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
    greeting.textContent="叽叽喳喳！我在这里！";
    speak("叽叽喳喳！我在这里！");
    guideTimer=window.setTimeout(()=>{
      if(number!==flightNumber||paused)return;
      bird.classList.remove('guided');bird.style.removeProperty('left');bird.style.removeProperty('top');bird.style.removeProperty('bottom');
    },5500);
  };
  if(paused || typeof bird.animate!=='function'){finish();return;}
  greeting.textContent="阿里正朝你飞来！";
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
  dibujos:{title:"我的第一本涂色书",image:'../assets/colorear-muestra.png',alt:"轮廓简单清晰的小动物涂色示例。",caption:"系列涂色图画示例。"},
  cometa:{title:"六色风筝",image:'../assets/cuento-muestra.png',alt:"《六色风筝》的彩色插图示例。",caption:"看看这个冒险故事里的插图。"}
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
