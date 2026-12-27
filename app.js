const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],v=q('video[data-ep]'),dialog=q('dialog'),content=q('dialog div'),labels=['Nakopya','Copied','Copiado','Copié'],idx=['fil','en','es','fr'].indexOf(document.documentElement.lang)
q('#menu').onclick=e=>e.target.setAttribute('aria-expanded',q('.links').classList.toggle('open'))
q('#lang').onchange=e=>{if(v)sessionStorage.setItem('switch',JSON.stringify([v.dataset.ep,v.currentTime,!v.paused]));location.assign(e.target.value)}
const save=()=>{if(v&&v.currentTime>0)localStorage.setItem('ang',JSON.stringify([v.dataset.ep,v.currentTime]))}
if(v){
let [episode,time,playing]=JSON.parse(sessionStorage.getItem('switch')||localStorage.getItem('ang')||'[]')
sessionStorage.removeItem('switch')
if(episode===v.dataset.ep){v.currentTime=time;if(playing)v.play().catch(()=>{})}
v.ontimeupdate=save
v.onended=()=>{let n=Number(v.dataset.ep);if(n<4)localStorage.setItem('ang',JSON.stringify([n+1,0]));else localStorage.removeItem('ang')}
q('#share').onclick=async()=>{let url=location.origin+location.pathname+'?utm_source=viewer&utm_medium=referral&utm_campaign=ang_tagapagmana&utm_content=episode_'+v.dataset.ep;try{if(navigator.share)await navigator.share({url,title:document.title,text:document.title+' #AngTagapagmana #TaglishDrama'});else{await navigator.clipboard.writeText(url);q('#status').innerText=labels[idx]}}catch(err){if(err.name!=='AbortError')q('#status').innerText=url}}
}
let r=q('#resume'),last=JSON.parse(localStorage.getItem('ang')||'[]')[0]
if(r&&last){r.href=r.dataset.prefix+last+'/';r.innerText=r.dataset.label+' · 0'+last;r.hidden=false}
all('[data-video],[data-zoom]').forEach(b=>b.onclick=e=>{e.preventDefault();content.innerHTML=b.dataset.video?'<video controls playsinline autoplay src="/a/promo.mp4"></video>':'<img src="'+b.href+'" alt="'+b.querySelector('img').alt+'">';dialog.showModal()})
q('dialog button').onclick=()=>dialog.close()
dialog.onclose=()=>content.replaceChildren()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
let filter=''
function search(){all('[data-kind]').forEach(a=>a.hidden=!!((filter&&a.dataset.kind!==filter)||!a.textContent.toLowerCase().includes(q('#search').value.toLowerCase())))}
if(q('#search'))q('#search').oninput=search

all('form:not([action])').forEach(f=>f.onsubmit=e=>{e.preventDefault();content.textContent=f.dataset.preview;dialog.showModal()})
const film=q('video:not([data-ep])')
if(film){
const key='film:'+film.getAttribute('src')
const saved=Number(sessionStorage.getItem(key))
if(saved>0)film.currentTime=saved
film.ontimeupdate=()=>sessionStorage.setItem(key,film.currentTime)
film.onended=()=>sessionStorage.removeItem(key)
}
if(film&&q('#subs')){
 const chooser=q('#subs')
 const apply=()=>Array.from(film.textTracks).forEach((t,n)=>t.mode=n===Number(chooser.value)?'showing':'disabled')
 apply()
 chooser.onchange=apply
 film.textTracks.onchange=()=>{chooser.value=String(Array.from(film.textTracks).findIndex(t=>t.mode==='showing'))}
}

;(function(){
const id='G-R1F8PZ9Z5N',key='gf-measure-v1',lang=document.documentElement.lang
if(location.hostname!=='www.gatofiero.com')return
const t=(fil,en,es,fr)=>({fil,en,es,fr})[lang]||en
let active=false,choice
try{choice=localStorage.getItem(key)}catch{}
const prompt=document.createElement('aside'),manage=document.createElement('button')
manage.textContent=t('Mga cookie','Cookie settings','Cookies','Cookies')
document.querySelector('footer').append(manage)
prompt.className='gf-consent'
prompt.innerHTML='<div>'+t('Puwede ba kaming gumamit ng Google Analytics cookies para malaman ang bansa ng mga bisita, kung saan sila galing at anong pinapanood nila?','Allow Google Analytics cookies to measure visitors’ countries, referral sources and video plays?','¿Permites cookies de Google Analytics para medir el país de las visitas, su procedencia y los vídeos vistos?','Autoriser les cookies Google Analytics pour mesurer le pays, la provenance des visites et les vidéos regardées ?')+' <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">'+t('Privacy','Privacy','Privacidad','Confidentialité')+'</a></div><div><button>'+t('Hindi','Decline','Rechazar','Refuser')+'</button> <button>'+t('Payagan','Allow','Permitir','Accepter')+'</button></div>'
document.body.append(prompt)
prompt.hidden=!!choice||navigator.globalPrivacyControl===true
manage.onclick=()=>{prompt.hidden=false;prompt.querySelector('button').focus()}
const send=(...a)=>{(function(){window.dataLayer.push(arguments)})(...a)}
function enable(){
 if(active)return
 window['ga-disable-'+id]=false;active=true
 window.dataLayer=window.dataLayer||[]
 send('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
 send('js',new Date())
 const clean=new URL(location.origin+location.pathname)
 for(let k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
  let val=new URLSearchParams(location.search).get(k)
  if(val&&/^[\w .-]{1,90}$/.test(val))clean.searchParams.set(k,val)
 }
 send('config',id,{page_location:clean.href,page_referrer:document.referrer?new URL(document.referrer).origin:'',allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'www.gatofiero.com'})
 const js=document.createElement('script');js.async=true;js.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(js)
}
prompt.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 prompt.hidden=true
 try{localStorage.setItem(key,i?'yes':'no')}catch{}
 if(i)enable()
 else{
 window['ga-disable-'+id]=true
 for(let part of document.cookie.split(';')){const n=part.trim().split('=')[0];if(n==='_ga'||n==='_ga_R1F8PZ9Z5N')for(let d of ['','; Domain=www.gatofiero.com'])document.cookie=n+'=; Max-Age=0; Path=/'+d}
 if(active)location.reload()
 }
})
if(choice==='yes'&&!navigator.globalPrivacyControl)enable()
document.addEventListener('gf_vote',e=>{if(active)send('event','inheritance_'+e.detail,{site_language:lang})})
const seen=new WeakMap()
function record(v,event){
 if(!active)return
 const sent=seen.get(v)||new Set()
 if(sent.has(event))return
 sent.add(event);seen.set(v,sent)
 send('event',event,{video_title:v.dataset.ep?'Ang Tagapagmana '+v.dataset.ep:v.closest('dialog')?'Ang Tagapagmana trailer':document.title,video_url:v.currentSrc,video_provider:'Gato Fiero TV',site_language:lang})
}
document.addEventListener('playing',e=>{if(e.target.tagName==='VIDEO')record(e.target,'video_start')},true)
document.addEventListener('ended',e=>{if(e.target.tagName==='VIDEO')record(e.target,'video_complete')},true)
document.addEventListener('timeupdate',e=>{const v=e.target;if(active&&v.tagName==='VIDEO'&&v.duration&&seen.get(v)?.has('video_start')){let n=0;for(let j=0;j<v.played.length;j++)n+=v.played.end(j)-v.played.start(j);if(n>=v.duration*.5)record(v,'video_halfway')}},true)
})()

;(()=>{
const picks=all('[data-pick]'),key='gf-inheritance-1'
if(!picks.length)return
function show(b){picks.forEach(p=>p.setAttribute('aria-pressed',String(b===p)));q('.vote [role=status]').textContent=['Pinili mo ang ','Your choice · ','Tu elección · ','Votre choix · '][idx]+b.textContent}
try{const saved=localStorage.getItem(key);if(saved&&picks[saved])show(picks[saved])}catch{}
picks.forEach((b,j)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;show(b);try{localStorage.setItem(key,String(j))}catch{}document.dispatchEvent(new CustomEvent('gf_vote',{detail:['ben','marco','both','neither'][j]}))})
})()
