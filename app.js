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
q('#share').onclick=async()=>{let url=location.href;try{if(navigator.share)await navigator.share({url,title:document.title});else{await navigator.clipboard.writeText(url);q('#status').innerText=labels[idx]}}catch{q('#status').innerText=url}}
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
