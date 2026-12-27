(()=>{'use strict';
 const cfg=window.PANDILLA_CONFIG||{};
 const labels=JSON.parse(document.getElementById('privacy-strings').textContent);
 const id=typeof cfg.measurementId==='string'&&/^G-[A-Z0-9]{6,20}$/.test(cfg.measurementId)?cfg.measurementId:'';
 const details=cfg.legal||{};
 const enabled=cfg.analyticsEnabled===true&&!!id&&!!details.operator&&!!details.address&&!!details.email&&!!details.hosting;
 const legalUrl='legal.html#cookies';
 const identity=document.querySelector('[data-legal-identity]');
 if(identity){
   const info=cfg.legal||{}, lang=document.documentElement.lang.split('-')[0];
   const tokens={
     es:['[COMPLETAR TITULAR LEGAL]','[COMPLETAR SI PROCEDE]','[COMPLETAR DOMICILIO]','[COMPLETAR CORREO]','[COMPLETAR PROVEEDOR]'],
     en:['[COMPLETE LEGAL NAME]','[COMPLETE IF APPLICABLE]','[COMPLETE ADDRESS]','[COMPLETE EMAIL]','[COMPLETE PROVIDER]'],
     fr:['[INDIQUER LE TITULAIRE]','[SI APPLICABLE]',"[INDIQUER L'ADRESSE]","[INDIQUER L'E-MAIL]",'[INDIQUER LE PRESTATAIRE]'],
     zh:['[填写法定名称]','[如适用请填写]','[填写地址]','[填写邮箱]','[填写服务商]']
   }[lang];
   if(tokens){
      let text=identity.textContent;
      ['operator','taxId','address','email','hosting'].forEach((key,i)=>{if(info[key])text=text.replace(tokens[i],String(info[key]));});
      identity.textContent=text;
   }
 }
 
 let analyticsLoaded=false;
 // No remote calls, even consent-mode pings, until an adult explicitly consents.
 // Positive consent is limited to this page; no identifying account, ads, or user ID.
 if(id)window['ga-disable-'+id]=true;
 function startAnalytics(){
  if(!enabled||analyticsLoaded)return;
  analyticsLoaded=true;window['ga-disable-'+id]=false;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('js',new Date());
  window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:Math.min(Number(cfg.cookieMaxAgeSeconds)||2592000,2592000),cookie_update:false,restricted_data_processing:true});
  window.gtag('event','page_view',{page_location:location.origin+location.pathname,page_title:document.title,page_referrer:''});
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(script);
 }
 function clearAnalytics(){
  if(id)window['ga-disable-'+id]=true;
  if(window.gtag)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  let domains=['',location.hostname,'.'+location.hostname];
  const parts=location.hostname.split('.');
  if(parts.length>2)domains.push('.'+parts.slice(-2).join('.'));
  document.cookie.split(';').map(x=>x.split('=')[0].trim()).filter(n=>/^_ga(?:_|$)/.test(n)).forEach(n=>{
   for(const domain of domains)document.cookie=n+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
  });
  const reload=analyticsLoaded;analyticsLoaded=false;
  if(reload)location.reload();
 }
 function el(tag,text,attrs={}){const item=document.createElement(tag);if(text)item.textContent=text;for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);return item;}
 function show(title,description){
  const dialog=el('dialog','',{class:'privacy-dialog','aria-label':title});
  dialog.append(el('h2',title),el('p',description));
  const buttons=el('div','',{class:'privacy-actions'});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.addEventListener('cancel',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.append(buttons);dialog.showModal();
  return {dialog,buttons};
 }
 function button(label,fn,disabled=false){const b=el('button',label,{type:'button'});b.disabled=disabled;b.addEventListener('click',fn);return b;}
 function preferences(){
  const {dialog,buttons}=show(labels.prefs,enabled?labels.analyticsInfo:labels.analyticsDisabled);
  const a=el('a',labels.cookies,{href:legalUrl});dialog.insertBefore(a,buttons);
  if(!enabled){buttons.append(button(labels.close,()=>dialog.close()));return;}
  const check=el('input','',{type:'checkbox'}),label=el('label','',{class:'adult-check'});
  label.append(check,document.createTextNode(labels.adult));dialog.insertBefore(label,buttons);
  const reject=button(labels.deny,()=>{dialog.close();clearAnalytics();try{sessionStorage.setItem('paper-analytics-rejected','1');}catch{}});
  const accept=button(labels.allowAnalytics,()=>{if(!check.checked)return;dialog.close();startAnalytics();},true);
  check.addEventListener('change',()=>accept.disabled=!check.checked);
  buttons.append(reject,accept);
 }
 document.querySelectorAll('[data-privacy-open]').forEach(b=>b.addEventListener('click',preferences));
 // For the children's site analytics are opt-in through the adult-oriented settings, not a blocking banner.
 // Before embedding, the visitor gets an explicit opportunity to decline the external connection.
 window.PandillaPrivacy={requestVideo(play){
  const {dialog,buttons}=show(labels.mediaTitle,labels.media);
  const link=el('a',labels.privacy,{href:'legal.html#privacidad'});dialog.insertBefore(link,buttons);
  const check=el('input','',{type:'checkbox'}),label=el('label','',{class:'adult-check'});
  const adult={es:'Soy una persona adulta o estoy acompañado por una.',en:'I am an adult or I am with an adult.',fr:'Je suis adulte ou accompagné d’un adulte.',zh:'我是成年人，或有成年人陪同。'}[document.documentElement.lang.split('-')[0]]||'';
  label.append(check,document.createTextNode(adult));dialog.insertBefore(label,buttons);
  const load=button(labels.videoAllow,()=>{if(!check.checked)return;dialog.close();play();},true);
  check.addEventListener('change',()=>load.disabled=!check.checked);
  buttons.append(button(labels.cancel,()=>dialog.close()),load);
 }};
})();
