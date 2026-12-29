(() => {
 'use strict';
 const q=id=>document.getElementById(id);
 const items=[
  {id:'hilo',name:'El hilo de Ariadna',kind:'MITO GRIEGO',story:'Ariadna dio a Teseo un ovillo de hilo. En el laberinto del Minotauro, fue desenrollándolo para recordar el camino de vuelta.',power:'Tu poder: recordar el camino.',x:0,y:0},
  {id:'zapatos',name:'Los zapatos de plata',kind:'CUENTO CLÁSICO · 1900',story:'Dorothy tenía unos zapatos de plata mágicos en El maravilloso mago de Oz. Al juntarlos, pudo regresar a casa.',power:'Tu poder imaginario: regresar a casa.',x:33.3333,y:0},
  {id:'lampara',name:'La lámpara de Aladino',kind:'CUENTO TRADICIONAL',story:'Aladino encontró una lámpara encantada. Al frotarla, apareció un genio capaz de conceder deseos. ¡Es magia de cuento!',power:'Tu poder imaginario: pedir ayuda al genio.',x:66.6667,y:0},
  {id:'lira',name:'La lira de Orfeo',kind:'MITO GRIEGO',story:'Orfeo tocaba una lira. Según un mito de la antigua Grecia, su música era tan bella que hasta las fieras se quedaban escuchando.',power:'Tu poder imaginario: calmar con la música.',x:100,y:0},
  {id:'telescopio',name:'El telescopio de Galileo',kind:'HISTORIA REAL · 1610',story:'Galileo miró Júpiter con un telescopio y descubrió cuatro lunas que giraban a su alrededor. ¡Imagínate ver algo que nadie había observado antes!',power:'Tu poder real: mirar muy lejos.',x:0,y:100},
  {id:'fosil',name:'El kit de Mary Anning',kind:'HISTORIA REAL · SIGLO XIX',story:'Mary Anning buscaba fósiles junto al mar. Descubrió restos de animales que vivieron hace millones de años. Su paciencia nos ayudó a conocer el pasado.',power:'Tu poder real: observar y descubrir el pasado.',x:33.3333,y:100},
  {id:'palabras',name:'El mapa de las palabras',kind:'HISTORIA REAL · SIGLO XVI',story:'Malintzin hablaba varias lenguas. Durante la conquista de México, una época de conflictos, interpretó las palabras de personas que no se entendían.',power:'Tu poder real: comprender otras lenguas.',x:66.6667,y:100},
  {id:'botas',name:'Las botas del Gato',kind:'CUENTO CLÁSICO · 1697',story:'El Gato con Botas, del cuento de Perrault, se puso unas botas y tuvo ideas muy ingeniosas. ¡Lo especial era su imaginación!',power:'Tu poder: encontrar una solución ingeniosa.',x:100,y:100}
 ];
 const missions=[
  {id:'maze',title:'El laberinto perdido',text:'El Duende de los Enredos ha cambiado los caminos. Un Miniluz no encuentra la salida. ¿Qué nos ayuda a recordar por dónde vamos?',key:'hilo',success:'¡El hilo nos guía de vuelta! El Miniluz encuentra la salida y el duende aprende que perder a alguien no es un juego.',setting:'forest'},
  {id:'home',title:'De vuelta al hogar',text:'Una ráfaga mágica llevó a un Miniluz lejos de su casa. En esta historia, ¿qué objeto puede devolverle al hogar?',key:'zapatos',success:'¡Los zapatos brillan! En nuestro cuento nos llevan de vuelta al pueblo de los Miniluz.',setting:'village'},
  {id:'cave',title:'La cueva de los deseos',text:'La Sombra Traviesa ha escondido el tesoro en una cueva de cuento. ¿Qué objeto mágico puede pedir ayuda a un genio?',key:'lampara',success:'¡El genio ilumina el camino de nuestra cueva imaginaria y juntos encontramos el tesoro!',setting:'cave'},
  {id:'music',title:'El dragón nervioso',text:'Un dragón de cuento está asustado y no deja pasar a la pandilla. ¿Qué objeto legendario podría calmarlo?',key:'lira',success:'¡La música lo calma! Descubrimos que el dragón necesitaba que alguien lo escuchase.',setting:'forest'},
  {id:'space',title:'Misterio en Júpiter',text:'Ari ha visto cuatro puntitos cerca de Júpiter. ¿Qué herramienta real nos ayuda a verlos mejor?',key:'telescopio',success:'¡Cuatro lunas! Hemos hecho una observación como la de Galileo, con una herramienta científica.',setting:'space'},
  {id:'fossil',title:'Un tesoro de hace millones de años',text:'Nilo encuentra una forma de espiral en una roca. ¿Qué herramienta nos ayuda a observarla con cuidado?',key:'fosil',success:'¡Un fósil! Lo examinamos con paciencia y lo dejamos protegido para que un experto pueda estudiarlo.',setting:'cave'},
  {id:'words',title:'El mensaje secreto',text:'Hemos encontrado un pueblo que habla otra lengua. ¿Qué poder real nos permite comprender lo que quieren decir?',key:'palabras',success:'¡Las palabras nos ayudan a entendernos! La pandilla pregunta, escucha y comparte su mensaje.',setting:'village'},
  {id:'boots',title:'El guardián de las ocurrencias',text:'Un guardián de cuento pide una idea ingeniosa para cruzar un camino embarrado. ¿Qué objeto nos recuerda al gato del cuento?',key:'botas',success:'¡El ingenio nos ayuda! Se nos ocurre poner piedras firmes en el camino para cruzarlo siempre con un adulto.',setting:'forest'}
 ];
 let hero='elvira',outfit='explorer',index=0,selected=null,audio=null,sceneMode='wardrobe';
 const solved=new Set();try{const old=JSON.parse(localStorage.getItem('pandilla-misiones-leyendas-v6')||'[]');if(Array.isArray(old))old.forEach(id=>{if(missions.some(x=>x.id===id))solved.add(id)})}catch(e){}
 const captions={explorer:'¡Listos para explorar!',astronaut:'¡Rumbo a las estrellas!',guardian:'¡A proteger y ayudar!'};
 const actions={hilo:'desenrolla el hilo',zapatos:'se pone los zapatos mágicos',lampara:'frota la lámpara',lira:'toca la lira',telescopio:'mira por el telescopio',fosil:'limpia el fósil con cuidado',palabras:'consulta el mapa de las palabras',botas:'camina con las botas del Gato'};
 function heroName(){return hero==='elias'?'Elías':'Elvira'}
 function paintAction(node,item){const i=items.indexOf(item),col=i%4,row=Math.floor(i/4)+(hero==='elvira'?2:0);node.style.setProperty('--action-x',col*100/3+'%');node.style.setProperty('--action-y',row*100/3+'%');node.setAttribute('aria-label',heroName()+' '+actions[item.id]);}
 function updateAction(){const stage=q('legend-stage'),art=q('legend-action-art');const acting=!!selected&&sceneMode==='action';stage.classList.toggle('has-object',acting);stage.dataset.object=acting?selected.id:'';art.hidden=!acting;if(acting){paintAction(art,selected);q('legend-scene-caption').textContent=heroName()+' '+actions[selected.id]+'.';stage.classList.remove('using-power');void stage.offsetWidth;stage.classList.add('using-power')}else q('legend-scene-caption').textContent=captions[outfit];}
 function showObjectPoster(item){q('legend-poster-kind').textContent=item.kind;q('legend-poster-kind').classList.toggle('real',item.kind.startsWith('HISTORIA'));q('legend-poster-name').textContent=item.name;q('legend-poster-story').textContent=item.story;q('legend-poster-power').textContent=item.power;paintAction(q('legend-poster-art'),item);q('legend-poster-outcome').hidden=true;q('legend-poster-outcome').textContent='';q('legend-poster-use').disabled=false;q('legend-poster-use').textContent='¡Probar en la misión!';openDialog('legend-story-dialog');}
 const progress=()=>{q('legend-mission-progress').textContent=solved.size+' de '+missions.length+' misiones'};
 function selectHero(key){hero=key;q('legend-stage').dataset.hero=key;document.querySelectorAll('[data-legend-hero]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.legendHero===key)));updateAction()}
 function selectOutfit(key){sceneMode='wardrobe';outfit=key;q('legend-stage').dataset.outfit=key;q('legend-scene-caption').textContent=captions[key];document.querySelectorAll('[data-legend-outfit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.legendOutfit===key)));updateAction()}
 function play(){if(!selected)return;const src=(window.PANDILLA_VOCES||{})['leyenda-'+selected.id];if(src){if(audio)audio.pause();audio=new Audio(src);audio.play().catch(()=>{})}}
 function object(item){
  selected=item;sceneMode='action';document.querySelectorAll('[data-legend-item]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.legendItem===item.id)));
  q('legend-kind').textContent=item.kind;q('legend-kind').classList.toggle('real',item.kind.startsWith('HISTORIA'));
  q('legend-object-name').textContent=item.name;q('legend-story').textContent=item.story;q('legend-power').textContent=item.power;
  q('legend-use').disabled=false;q('legend-outcome').textContent='';
  const stage=q('legend-stage-prop');stage.hidden=false;stage.style.setProperty('--obj-x',item.x+'%');stage.style.setProperty('--obj-y',item.y+'%');
  q('legend-listen').hidden=!(window.PANDILLA_VOCES||{})['leyenda-'+item.id];updateAction();showObjectPoster(item);play();
 }
 function mission(){
  const m=missions[index];q('legend-stage').dataset.setting=m.setting;q('legend-mission-title').textContent=m.title;q('legend-mission-text').textContent=m.text;progress();
  q('legend-outcome').textContent=solved.has(m.id)?'Ya resolviste esta misión. Puedes jugar otra vez.':'';
 }
 function use(){
  if(!selected)return;sceneMode='action';updateAction();const m=missions[index];
  if(selected.id===m.key){
   solved.add(m.id);try{localStorage.setItem('pandilla-misiones-leyendas-v6',JSON.stringify([...solved]))}catch(e){}
   q('legend-outcome').textContent=m.success;q('legend-outcome').classList.add('solved');q('legend-stage').classList.remove('celebrate');void q('legend-stage').offsetWidth;q('legend-stage').classList.add('celebrate');progress();
  }else{q('legend-outcome').classList.remove('solved');q('legend-outcome').textContent='¡Ese poder es interesante! Para esta misión, fíjate en la pista del principio y prueba otro objeto.'}
 }
 items.forEach(item=>{const b=document.createElement('button');b.type='button';b.dataset.legendItem=item.id;b.setAttribute('aria-pressed','false');const sprite=document.createElement('span');sprite.className='legend-item-art';sprite.style.setProperty('--obj-x',item.x+'%');sprite.style.setProperty('--obj-y',item.y+'%');sprite.setAttribute('aria-hidden','true');const label=document.createElement('b');label.textContent=item.name;const type=document.createElement('small');type.textContent=item.kind.startsWith('HISTORIA')?'Real':'Leyenda o cuento';b.append(sprite,label,type);b.addEventListener('click',()=>object(item));q('legend-inventory').appendChild(b)});
 document.querySelectorAll('[data-legend-hero]').forEach(b=>b.addEventListener('click',()=>selectHero(b.dataset.legendHero)));
 document.querySelectorAll('[data-legend-outfit]').forEach(b=>b.addEventListener('click',()=>selectOutfit(b.dataset.legendOutfit)));
 q('legend-next').addEventListener('click',()=>{index=(index+1)%missions.length;mission()});
 q('legend-use').addEventListener('click',use);q('legend-listen').addEventListener('click',play);
 q('legend-poster-use').addEventListener('click',()=>{if(!selected)return;use();const result=q('legend-poster-outcome');result.textContent=q('legend-outcome').textContent;result.hidden=false;result.classList.toggle('solved',q('legend-outcome').classList.contains('solved'));q('legend-poster-use').disabled=true;});
 selectHero(hero);selectOutfit(outfit);mission();

 // Catálogo preparado: incorporar la URL real de Amazon y portada cuando cada título esté publicado.
 const catalog=[
  {title:'Colorea a la Pandilla de Papel',description:'Dibujos, secretos y curiosidades de nuestros amigos.',art:'animal lua',amazon:null,cover:null},
  {title:'Construye el mundo de los Miniluz',description:'Puertas, casas y personajes para colorear y recortar.',art:'catalog-mini',amazon:null,cover:null},
  {title:'El cuaderno del pequeño explorador',description:'Laberintos, enigmas, huellas y tesoros.',art:'human elias',amazon:null,cover:null},
  {title:'Crea tus propias aventuras',description:'Escenarios y personajes recortables para imaginar historias.',art:'human elvira',amazon:null,cover:null},
  {title:'Aprende con Elvira y Elías',description:'Observación, lógica, números y vocabulario.',art:'animal ari',amazon:null,cover:null}
 ];
 catalog.forEach(book=>{
  const card=document.createElement('article');card.className='workshop-book';
  const illustration=document.createElement('div');illustration.className='workshop-book-visual';
  if(book.cover){const img=document.createElement('img');img.src=book.cover;img.alt='Portada de '+book.title;illustration.appendChild(img)}else{const art=document.createElement('span');art.className=book.art;art.setAttribute('aria-hidden','true');illustration.appendChild(art)}
  const h=document.createElement('h3');h.textContent=book.title;const d=document.createElement('p');d.textContent=book.description;
  card.append(illustration,h,d);
  if(book.amazon){const a=document.createElement('a');a.className='btn secondary';a.href=book.amazon;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Ver en Amazon';card.appendChild(a)}
  else{const soon=document.createElement('small');soon.className='catalog-soon';soon.textContent='Próximamente';card.appendChild(soon)}
  q('workshop-catalog').appendChild(card);
 });
})();
