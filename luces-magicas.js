/* Six light discoveries, local to the illustrated Miniluz village. */
(() => {
  'use strict';
  const q = id => document.getElementById(id);
  const stage=q('live-village'), layer=q('magic-light-layer'), effects=q('magic-light-effects'), message=q('magic-light-message'), count=q('magic-light-count'), collection=q('magic-light-collection'), shortcuts=q('magic-light-shortcuts');
  if(!stage||!layer||!effects||!message||!count||!collection||!shortcuts)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const lights=[
    {id:'espiral',name:'Luz de las ramas',x:31.94,y:7.76,tx:40,ty:47,color:'#83ffed',symbol:'↻',title:'¡Una espiral de luz!',clue:'Mira cómo da vueltas alrededor del centro.',actor:'violeta'},
    {id:'estrella',name:'Ventana grande',x:68.48,y:15.94,tx:52,ty:43,color:'#ffdb65',symbol:'★',title:'¡Una estrella fugaz!',clue:'Ha salido disparada dejando una estela de luz.',actor:'amarillo'},
    {id:'mariposa',name:'Ventana de la izquierda',x:4.55,y:57.70,tx:43,ty:49,color:'#ff9cdb',symbol:'✿',title:'¡Una mariposa luminosa!',clue:'Sus dos alas tienen casi la misma forma.',actor:'rosa'},
    {id:'corazon',name:'Ventana de abajo',x:8.13,y:82.89,tx:45,ty:47,color:'#ff93bc',symbol:'♥',title:'¡Un corazón de luz!',clue:'Los Miniluz celebran que hayas encontrado su secreto.',actor:'turq'},
    {id:'flor',name:'Farol del puente',x:53.65,y:62.27,tx:51,ty:45,color:'#d8ff87',symbol:'✽',title:'¡Una flor de seis pétalos!',clue:'¿Puedes contar sus seis pétalos luminosos?',actor:'turq'},
    {id:'constelacion',name:'Farol del mirador',x:67.40,y:67.06,tx:59,ty:49,color:'#b3c9ff',symbol:'✦',title:'¡Una constelación!',clue:'Las pequeñas luces se han unido para dibujar un rombo en el cielo.',actor:'amarillo'}
  ];
  const found=new Set();const buttons=new Map();const actors=[...stage.querySelectorAll('[data-actor]')];
  let finishTimer, actorTimer, generation=0;
  const el=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt!==undefined)a.textContent=txt;return a};
  const css=(node,props)=>Object.entries(props).forEach(([key,value])=>node.style.setProperty(key,String(value)));
  const polar=(r,a)=>[50+r*Math.cos(a),50+r*Math.sin(a)];
  const point=(group,x,y,i,color,large=false)=>{const p=el('i','magic-point'+(large?' major':''));css(p,{'--px':x+'%','--py':y+'%','--spark':color,'--delay':(i*.035).toFixed(3)+'s'});group.appendChild(p);return p};
  function line(group,a,b,i,color){const dx=b[0]-a[0],dy=b[1]-a[1];const p=el('i','magic-line');css(p,{'--px':a[0]+'%','--py':a[1]+'%','--length':Math.hypot(dx,dy)+'%','--angle':Math.atan2(dy,dx)+'rad','--spark':color,'--delay':(.17+i*.12)+'s'});group.appendChild(p)}
  function renderShape(light,group){
    if(light.id==='espiral'){
      for(let i=0;i<42;i++){const t=i/41,[x,y]=polar(4+t*39,-Math.PI/2+t*4.4*Math.PI);point(group,x,y,i,i%4===0?'#fff5b4':light.color,i%7===0)}
    }else if(light.id==='estrella'){
      group.appendChild(el('span','magic-big-star','★'));
      for(let i=0;i<15;i++){const [x,y]=polar(38,i/15*2*Math.PI);point(group,x,y,i,'#fff2a1',i%3===0)}
    }else if(light.id==='mariposa'){
      for(let i=0;i<56;i++){const t=i/56*2*Math.PI;const r=Math.exp(Math.cos(t))-2*Math.cos(4*t)+Math.pow(Math.sin(t/12),5);point(group,50+9.4*Math.sin(t)*r,50-9.4*Math.cos(t)*r,i, i%3===0?'#fce5ff':light.color,i%9===0)}
      for(let i=0;i<5;i++)point(group,50,37+i*6,0,'#fff5c3',i===2);
    }else if(light.id==='corazon'){
      for(let i=0;i<36;i++){const a=i/36*2*Math.PI;point(group,50+2.35*16*Math.sin(a)**3,49-2.35*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),i,light.color,i%5===0)}
    }else if(light.id==='flor'){
      for(let i=0;i<54;i++){const a=i/54*2*Math.PI;const [x,y]=polar(25+17*Math.cos(6*a),a);point(group,x,y,i, i%3?'#f9ffab':'#b9ff9d',i%9===0)}point(group,50,50,0,'#fff4a8',true);
    }else{
      const a=[[50,8],[82,46],[50,88],[18,46],[50,8]];
      for(let i=0;i<4;i++){line(group,a[i],a[i+1],i,light.color);point(group,...a[i],i*4,'#e1ebff',true)}point(group,50,47,19,'#fff8c7',true);
    }
  }
  function streak(light){
    const trail=el('div','magic-trail');const star=el('span','magic-flying-star',light.id==='estrella'?'★':'✦');
    css(trail,{'--x0':light.x+'%','--y0':light.y+'%','--x1':light.tx+'%','--y1':light.ty+'%','--spark':light.color});
    for(let i=0;i<7;i++){const p=el('i');css(p,{'--lag':(i*.065).toFixed(3)+'s','--trail-size':(11-i)+'px'});trail.appendChild(p)}trail.appendChild(star);effects.appendChild(trail);
  }
  function show(light,complete){
    const id=++generation;clearTimeout(finishTimer);clearTimeout(actorTimer);effects.replaceChildren();stage.classList.remove('magic-complete');actors.forEach(a=>a.classList.remove('magic-delight'));
    const reduced=motion.matches||document.body.classList.contains('paused');
    if(!reduced)streak(light);
    const bloom=el('div','magic-shape magic-'+light.id);css(bloom,{'--fx':light.tx+'%','--fy':light.ty+'%','--bloom':light.color});renderShape(light,bloom);effects.appendChild(bloom);
    const guide=actors.find(a=>a.dataset.actor===light.actor);if(guide)guide.classList.add('magic-delight');
    if(complete){stage.classList.add('magic-complete');actors.forEach(a=>a.classList.add('magic-delight'));const crown=el('div','magic-discovery-crown');for(let i=0;i<lights.length;i++){const p=el('span','',lights[i].symbol);css(p,{'--spark':lights[i].color,'--delay':(.12*i)+'s'});crown.appendChild(p)}effects.appendChild(crown)}
    if(!reduced){actorTimer=setTimeout(()=>actors.forEach(a=>a.classList.remove('magic-delight')),2250);finishTimer=setTimeout(()=>{if(id===generation)effects.replaceChildren();stage.classList.remove('magic-complete')},complete?6500:4800)}
  }
  function update(){
    lights.forEach(light=>{const state=found.has(light.id),entry=buttons.get(light.id);entry.b.classList.toggle('discovered',state);entry.b.setAttribute('aria-label',light.name+(state?', descubierta. Volver a descubrir':', tocar para descubrir'));entry.short.classList.toggle('discovered',state);entry.short.setAttribute('aria-label',light.name+(state?', descubierta. Volver a descubrir':', tocar para descubrir'));entry.token.classList.toggle('discovered',state);entry.token.textContent=state?light.symbol:'✧';entry.token.style.setProperty('--token-color',light.color)});
    count.textContent=found.size+' de '+lights.length+' descubiertas';
  }
  function activate(light){
    const was=found.size===lights.length;found.add(light.id);update();const complete=!was&&found.size===lights.length;
    message.textContent=complete?light.title+' ¡Has descubierto las seis luces mágicas! Mira cómo celebran los Miniluz.':light.title+' '+light.clue;
    show(light,complete);
  }
  lights.forEach((light,i)=>{
    const b=el('button','magic-light');b.type='button';b.dataset.magicLight=light.id;css(b,{'--lx':light.x+'%','--ly':light.y+'%','--phase':(i*.51).toFixed(2)+'s','--lamp-color':light.color});b.appendChild(el('i','magic-halo'));b.appendChild(el('span','magic-core'));b.appendChild(el('span','magic-twinkle','✦'));b.addEventListener('click',()=>activate(light));layer.appendChild(b);
    const token=el('span','magic-token','✧');collection.appendChild(token);
    const short=el('button','magic-shortcut');short.type='button';short.dataset.magicShortcut=light.id;short.appendChild(el('i',''));short.appendChild(el('span','',light.name));short.addEventListener('click',()=>{activate(light);stage.scrollIntoView({block:'nearest',behavior:'auto'})});shortcuts.appendChild(short);buttons.set(light.id,{b,token,short});
  });
  update();
})();
