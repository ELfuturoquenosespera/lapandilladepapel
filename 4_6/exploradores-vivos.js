(() => {
 'use strict';
 const q=id=>document.getElementById(id),qa=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Each level is a real navigable maze. Walls cannot be crossed and all three clues are required.
 const levels=[
 {title:'El pasadizo de las tres pistas',intro:'Nilo, Ari y Mima esconden tres pistas. Encuéntralas para abrir la puerta.',rows:['#########','#S..#..A#','#.#.#.#.#','#N#...#.#','#.#.###.#','#...M..E#','#########'],friends:{N:'nilo',A:'ari',M:'mima'}},
 {title:'El jardín de las luces',intro:'Lúa, Pipo y Tilo guardan las luces que necesita el pueblo de los Miniluz.',rows:['#########','#S#..P..#','#.#.###.#','#...#..T#','###.#.#.#','#L....#E#','#########'],friends:{L:'lua',P:'pipo',T:'tilo'}},
 {title:'El túnel bajo el árbol',intro:'Busca a Elvira, la madrina y un Miniluz antes de entrar por la puerta final.',rows:['#########','#S...#..#','###.#.#E#','#V..#...#','#.#.#.###','#D..m...#','#########'],friends:{V:'elvira',D:'madrina',m:'miniluz'}}
 ];
 const heroes={elias:'Elías',elvira:'Elvira',nilo:'Nilo',ari:'Ari',lua:'Lúa',pipo:'Pipo',tilo:'Tilo',mima:'Mima'};
 const titles={...heroes,madrina:'La madrina',miniluz:'Los Miniluz'};
 const discoveries=window.PANDILLA_SECRETOS||{};
 const board=q('maze-board'),progress=q('maze-progress'),feedback=q('maze-feedback'),guide=q('maze-guide-art');
 let hero='elias',level=0,pos={x:1,y:1},found=new Set(),won=false,avatar=null;
 const klass=k=>k==='miniluz'?'maze-mini':(['elias','elvira','madrina'].includes(k)?'human ':'animal ')+k;
 Object.entries(heroes).forEach(([k,name])=>{const b=document.createElement('button');b.type='button';b.dataset.mazeHero=k;b.setAttribute('aria-pressed',String(k===hero));const art=document.createElement('span');art.className=klass(k);const label=document.createElement('b');label.textContent=name;b.append(art,label);b.addEventListener('click',()=>{hero=k;qa('[data-maze-hero]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mazeHero===hero)));avatar.className='maze-avatar '+klass(hero);guide.className='maze-guide-art '+klass(hero)});q('maze-heroes').appendChild(b)});
 function cell(x,y){return levels[level].rows[y]?.[x]||'#'}
 function setAvatar(){avatar.style.setProperty('--mx',pos.x);avatar.style.setProperty('--my',pos.y);avatar.setAttribute('aria-label',titles[hero]+' en el laberinto')}
 function update(){
  progress.textContent=found.size+' de 3 pistas';
  board.classList.toggle('all-clues',found.size===3);
  qa('.maze-cell[data-clue]').forEach(b=>{b.classList.toggle('found',found.has(b.dataset.clue))});
 }
 function start(){
  const m=levels[level];found=new Set();won=false;board.classList.remove('maze-won');board.replaceChildren();let start=null;
  m.rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
   const b=document.createElement('button');b.type='button';b.className='maze-cell '+(ch==='#'?'wall':'path');b.dataset.x=x;b.dataset.y=y;
   b.style.setProperty('--cx',x);b.style.setProperty('--cy',y);
   if(ch==='#'){b.tabIndex=-1;b.disabled=true;b.setAttribute('aria-label','Muro de piedra')}
   else{
    b.setAttribute('aria-label','Camino, fila '+(y+1)+', columna '+(x+1));b.addEventListener('click',()=>walkTo(x,y));
    if(ch==='S'){start={x,y};b.classList.add('start')}
    if(ch==='E'){b.classList.add('exit');b.setAttribute('aria-label','Puerta del pasadizo');const d=document.createElement('span');d.className='maze-exit-door';b.appendChild(d)}
    if(m.friends[ch]){b.dataset.clue=ch;b.classList.add('clue');b.setAttribute('aria-label','Pista de '+titles[m.friends[ch]]);const p=document.createElement('span');p.className='maze-clue-art '+klass(m.friends[ch]);b.appendChild(p);const spark=document.createElement('span');spark.className='maze-clue-spark';spark.textContent='✦';b.appendChild(spark)}
   }
   board.appendChild(b);
  }));
  pos=start||{x:1,y:1};avatar=document.createElement('span');avatar.className='maze-avatar '+klass(hero);avatar.setAttribute('role','img');board.appendChild(avatar);setAvatar();guide.className='maze-guide-art '+klass(hero);
  q('maze-mission-title').textContent=m.title;feedback.textContent=m.intro;update();
 }
 function move(dx,dy){
  if(won)return;const x=pos.x+dx,y=pos.y+dy,ch=cell(x,y);
  if(ch==='#'){feedback.textContent='Por aquí hay un muro. Prueba otro camino.';return}
  pos={x,y};setAvatar();avatar.classList.remove('moving');void avatar.offsetWidth;avatar.classList.add('moving');
  const m=levels[level],f=m.friends[ch];
  if(f&&!found.has(ch)){
   found.add(ch);const info=(discoveries[f]||[])[level%2]||(discoveries[f]||[])[0];
   feedback.textContent='¡Pista de '+titles[f]+'! '+(info?info.answer:'Has encontrado una luz para la puerta.');
   guide.className='maze-guide-art '+klass(f);
   if(found.size===3)feedback.textContent+=' ¡Ya puedes abrir la puerta!';
  }else if(ch==='E'){
   if(found.size===3){won=true;board.classList.add('maze-won');feedback.textContent='¡Lo conseguiste! Las tres pistas abren la puerta secreta. La pandilla te espera al otro lado.'}
   else{feedback.textContent='La puerta aún está cerrada. Busca las '+(3-found.size)+' pistas que faltan.'}
  }else{guide.className='maze-guide-art '+klass(hero)}
  update();
 }
 function walkTo(x,y){
  if(won)return;
  // A tapped cell moves one step only. This preserves the puzzle instead of teleporting through walls.
  const dx=x-pos.x,dy=y-pos.y;
  if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);
  else if(dx===0&&dy===0)return;
  else feedback.textContent='Toca una casilla de al lado para avanzar paso a paso.';
 }
 const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
 qa('[data-move]').forEach(b=>b.addEventListener('click',()=>move(...directions[b.dataset.move])));
 board.addEventListener('keydown',e=>{const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(key){e.preventDefault();move(...directions[key])}});
 q('maze-restart').addEventListener('click',start);q('maze-next').addEventListener('click',()=>{level=(level+1)%levels.length;start()});start();
})();
