const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],v=q('video[data-ep]'),dialog=q('dialog'),content=q('dialog div'),labels=['Nakopya','Copied','Copiado','Copié'],idx=['fil','en','es','fr'].indexOf(document.documentElement.lang)
q('#menu').onclick=e=>e.target.setAttribute('aria-expanded',q('.links').classList.toggle('open'))
q('#lang').onchange=e=>{if(v)sessionStorage.setItem('switch',JSON.stringify([v.dataset.ep,v.currentTime,!v.paused]));location.assign(e.target.value)}
const stored=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
const keep=(k,value)=>{try{localStorage.setItem(k,JSON.stringify(value))}catch{}}
function refresh(){
 for(const p of all('[data-progress]')){
  const value=Number(stored('gf-pos-'+p.dataset.progress))
  p.hidden=!(value>0);p.value=value||0
 }
 let r=q('#resume'),[last,time]=stored('ang')||[]
 if(r){
  r.hidden=!(Number(last)>=1&&Number(last)<=4)
  if(!r.hidden){
   r.href=r.dataset.prefix+last+'/'
   r.textContent='▶ '+r.dataset.label+' · 0'+last+(time?' · '+Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0'):'')
  }
 }
}
addEventListener('pageshow',refresh)
if(v){
 const n=Number(v.dataset.ep),key='gf-pos-'+n,finish=q('.gf-end')
 let state=stored('ang')
 try{state=JSON.parse(sessionStorage.getItem('switch'))||state;sessionStorage.removeItem('switch')}catch{}
 if(Array.isArray(state)&&Number(state[0])===n){
  if(state[1]>0)v.currentTime=state[1]
  if(state[2])v.play().catch(()=>{})
 }
 let tick=-1
 function remember(){
  if(v.ended||!v.currentTime||!v.duration)return
  if(!v.paused&&tick===Math.floor(v.currentTime))return
  tick=Math.floor(v.currentTime)
  keep('ang',[v.dataset.ep,v.currentTime]);keep(key,100*v.currentTime/v.duration);refresh()
 }
 v.ontimeupdate=v.onpause=remember
 v.onplaying=()=>finish.hidden=true
 v.onended=()=>{
  keep(key,100);keep('ang',n<4?[String(n+1),0]:null);refresh()
  finish.hidden=false
  finish.querySelector('a').focus({preventScroll:true})
 }
 const share=async messenger=>{
  let url=messenger?q('#gf-msg').dataset.url:'https://www.gatofiero.com'+location.pathname+'?utm_source=viewer&utm_medium=referral&utm_campaign=ang_tagapagmana&utm_content=episode_'+n
  const note=q('#status')
  try{
   if(navigator.share)await navigator.share({url,title:document.title,text:q('#share').dataset.message})
   else{
    await navigator.clipboard.writeText(url)
    note.textContent=messenger?['Nakopya ang link. I-paste sa Messenger.','Link copied. Paste it in Messenger.','Enlace copiado. Pégalo en Messenger.','Lien copié. Collez-le dans Messenger.'][idx]:labels[idx]
   }
  }catch(err){if(err.name!=='AbortError')note.textContent=url}
 }
 q('#share').onclick=()=>share(false)
 q('#gf-msg').onclick=()=>share(true)
}
refresh()
const clock=q('[data-release]')
if(clock){
 const target=Date.parse(clock.dataset.release)
 const date=new Intl.DateTimeFormat(document.documentElement.lang,{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Manila'}).format(target)
 function updateClock(){
  const m=Math.ceil((target-Date.now())/60000)
  clock.hidden=m<=0
  if(m>0)clock.querySelector('time').textContent=date+' · '+Math.floor(m/60)+' h '+m%60+' min'
 }
 updateClock();setInterval(updateClock,30000)
}
if(q('.gf-end button'))q('.gf-end button').onclick=()=>{q('.gf-end').hidden=true;v.focus()}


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
 const source=document.referrer && new URL(document.referrer).hostname.toLowerCase()
 const provider=['chatgpt.com','chat.openai.com','perplexity.ai','claude.ai','gemini.google.com','copilot.microsoft.com','meta.ai','grok.com'].find(h=>source===h||source.endsWith('.'+h))
 if(provider)send('event','ai_referral',{referral_provider:provider,site_language:lang})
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
const seen=new WeakMap()
function record(v,event){
 if(!active)return
 const sent=seen.get(v)||new Set()
 if(sent.has(event))return
 sent.add(event);seen.set(v,sent)
 send('event',event,{video_title:v.dataset.ep?'Ang Tagapagmana '+v.dataset.ep:v.closest('dialog')?'Ang Tagapagmana trailer':document.title,video_url:v.currentSrc,video_provider:'Gato Fiero TV',site_language:lang})
}
document.addEventListener('playing',e=>{if(e.target.tagName==='VIDEO')record(e.target,'video_start')},true)
function measurePlayback(e){
 const v=e.target
 if(!active||v.tagName!=='VIDEO'||!seen.get(v)?.has('video_start'))return
 const ranges=v.played
 let seconds=0
 for(let i=0;i<ranges.length;i++)seconds+=ranges.end(i)-ranges.start(i)
 if(Number.isFinite(v.duration)&&v.duration>0){
  const fraction=seconds/v.duration
  if(fraction>=.5)record(v,'video_halfway')
  if(fraction>=.9)record(v,'video_played_90')
 }
 if(e.type==='ended')record(v,'video_complete')
}
document.addEventListener('timeupdate',measurePlayback,true)
document.addEventListener('ended',measurePlayback,true)
})()
