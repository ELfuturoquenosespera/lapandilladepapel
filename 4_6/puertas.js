(() => {
  'use strict';
  const q = id => document.getElementById(id);
  const scene=q('craft-preview'), door=q('craft-door'), openButton=q('craft-open'), download=q('craft-download'), status=q('craft-status'), file=q('craft-file');
  if(!scene||!door||!openButton||!download||!status||!file)return;
  const colors=[...document.querySelectorAll('[data-color]')], decorations=[...document.querySelectorAll('[data-decoration]')];
  let color='#208fc4', decoration='★', opened=false, savedUrl='';
  const setOpen=value=>{
    opened=value; scene.classList.toggle('door-open',opened);
    door.setAttribute('aria-expanded',String(opened));openButton.setAttribute('aria-expanded',String(opened));
    const label=opened?'Cerrar mi puerta':'Abrir mi puerta';door.setAttribute('aria-label',label);openButton.textContent=label;
    status.textContent=opened?'¡Han salido los Miniluz!':'¿Quién estará detrás?';
  };
  const invalidate=()=>{if(savedUrl&&savedUrl.startsWith('blob:'))URL.revokeObjectURL(savedUrl);savedUrl='';file.hidden=true;file.removeAttribute('href')};
  colors.forEach(b=>b.addEventListener('click',()=>{
    color=b.dataset.color;door.style.setProperty('--door-color',color);colors.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));invalidate();if(opened)setOpen(false);status.textContent='¡Tu puerta ha cambiado de color!';
  }));
  decorations.forEach(b=>b.addEventListener('click',()=>{
    decoration=b.dataset.decoration;q('craft-decoration').textContent=decoration;decorations.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));invalidate();if(opened)setOpen(false);status.textContent='¡Has puesto un símbolo secreto en tu puerta!';
  }));
  door.addEventListener('click',()=>setOpen(!opened));openButton.addEventListener('click',()=>setOpen(!opened));
  function outline(g){g.beginPath();g.moveTo(160,840);g.lineTo(160,420);g.bezierCurveTo(160,110,640,110,640,420);g.lineTo(640,840);g.closePath()}
  download.addEventListener('click',()=>{
    try{
      invalidate();const canvas=document.createElement('canvas');canvas.width=800;canvas.height=1000;const g=canvas.getContext('2d');if(!g)throw Error('Canvas no disponible');
      g.fillStyle='#fffcf0';g.fillRect(0,0,800,1000);g.fillStyle='#d5edbb';g.fillRect(0,860,800,140);g.textAlign='center';g.fillStyle='#2a6b55';g.font='bold 46px sans-serif';g.fillText('Mi puerta de los Miniluz',400,88);
      outline(g);g.fillStyle=color;g.fill();g.save();g.clip();g.strokeStyle='#00000025';g.lineWidth=3;for(let x=215;x<620;x+=70){g.beginPath();g.moveTo(x,138);g.lineTo(x,840);g.stroke()}g.restore();outline(g);g.strokeStyle='#8c5f33';g.lineWidth=13;g.stroke();
      g.font='bold 120px sans-serif';g.fillStyle='#ffdf75';g.strokeStyle='#85541e';g.lineWidth=3;g.strokeText(decoration,400,445);g.fillText(decoration,400,445);g.beginPath();g.arc(575,575,18,0,Math.PI*2);g.fillStyle='#ffd451';g.fill();g.strokeStyle='#af792b';g.lineWidth=4;g.stroke();g.font='30px sans-serif';g.fillStyle='#376a53';g.fillText('La Pandilla de Papel',400,948);
      // A persistent, visible link also works on phones that block automatic downloads.
      savedUrl=canvas.toDataURL('image/png');file.href=savedUrl;file.hidden=false;status.textContent='¡Tu dibujo está listo! Si no se descarga, toca «Ver o guardar mi dibujo».';file.click();
    }catch(error){status.textContent='Este navegador no ha podido generar el dibujo. Puedes hacer una captura de tu puerta.'}
  });
  setOpen(false);
})();
