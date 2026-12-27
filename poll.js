;(()=>{
const el=s=>document.querySelector(s),lang=document.documentElement.lang,i=['fil','en','es','fr'].indexOf(lang),t=s=>s.split('|')[i]
const select=el('#round'),cast=el('#castvote .primary'),undo=el('#castvote .undo'),note=el('#castvote p')
const picks=[...document.querySelectorAll('[data-team]')].sort((a,b)=>a.dataset.team-b.dataset.team),names=picks.map(b=>b.textContent)
let rounds=[],busy=false,index=0,view=0
const requested=Number(new URLSearchParams(location.search).get('ep'))
if(requested>=1&&requested<=select.length&&Number.isInteger(requested))index=requested-1
view=index;select.selectedIndex=index
const chosen=()=>picks.findIndex(b=>b.getAttribute('aria-pressed')==='true')
const sum=r=>r.votes.reduce((a,b)=>a+b,0),pct=(r,j)=>100*r.votes[j]/sum(r)
const fmt=n=>n.toLocaleString(lang,{maximumFractionDigits:1})
const votes=t('boto|votes|votos|votes'),none=t('Wala pang boto|No votes yet|Sin votos todavía|Aucun vote pour le moment')
function controls(){
 const j=chosen(),mine=rounds[index]?.mine
 cast.disabled=busy||!rounds.length||j<0||mine===j
 cast.textContent=mine===j?t('Naiboto na|Vote recorded|Voto registrado|Vote enregistré'):mine!=null?t('Baguhin ang boto|Change vote|Cambiar voto|Modifier mon vote'):t('Bumoto|Cast vote|Votar|Voter')
 if(j>=0)cast.textContent+=' · '+names[j]
 undo.hidden=mine==null;undo.disabled=busy;select.disabled=busy
 if(rounds.length)note.textContent='EP 0'+(index+1)+' · '+(mine==null?t('Wala ka pang boto|You haven’t voted yet|Aún no has votado|Tu n’as pas encore voté'):t('Boto mo|Your vote|Tu voto|Ton vote')+' — '+names[mine])
}
function render(){
 const r=rounds[view],prev=rounds[view-1],n=sum(r),compare=!!(n&&prev&&sum(prev))
 el('#rounds').innerHTML=rounds.map((a,k)=>'<button aria-pressed="'+(k===view)+'" data-view="'+k+'">EP 0'+(k+1)+'<small>'+sum(a)+' '+votes+'</small></button>').join('')
 el('#total').textContent=select.options[view].text+' · '+(n?n+' '+votes:none)
 let rank=0,last=-1
 el('#ranks').innerHTML=names.map((name,j)=>({name,j,num:r.votes[j]})).sort((a,b)=>b.num-a.num).map(({name,j,num},k)=>{
 if(last!==num)rank=k+1
 last=num
 const share=n?pct(r,j):0,delta=compare?Math.round((share-pct(prev,j))*10)/10:null
 const img=picks[j].querySelector('img')
 return '<div class="score"><b>'+(num?rank:'–')+'</b>'+(img?'<img alt="" src="'+img.getAttribute('src')+'">':'<span class="seal">'+['?','B+M','∅'][j-4]+'</span>')+'<div><div class="pair"><strong>'+name+(r.mine===j?' ✓':'')+'</strong><strong>'+(n?fmt(share)+'%':'—')+'</strong></div><div class="track"><div style="width:'+share+'%"></div></div><div class="pair"><span>'+num+' / '+n+'</span><span class="'+(delta>0?'gain':delta<0?'loss':'')+'">'+(compare?(delta>0?'+':'')+fmt(delta)+' pp':'')+'</span></div></div></div>'
 }).join('')
 el('#basis').textContent=t('Bahagi ng mga boto sa bawat episode. Ang pp ay pagbabago sa puntos ng porsiyento mula sa nakaraang episode.|Share of votes in each episode poll. Changes are in percentage points (pp) versus the previous episode.|Porcentaje de votos por episodio. Cambios en puntos porcentuales (pp) frente al episodio anterior.|Part des votes par épisode. Écart en points de pourcentage (pp) par rapport à l’épisode précédent.')+' '+t('Walang paghahambing kung kulang ang boto.|Both polls need votes for a comparison.|Se necesitan votos en ambas encuestas.|Il faut des votes dans les deux sondages.')
 el('#history').innerHTML='<table><caption>'+t('Bawat episode|Episode by episode|Por episodio|Par épisode')+'</caption><thead><tr><th>'+t('Kampo|Side|Bando|Camp')+'</th>'+rounds.map((_,j)=>'<th>0'+(j+1)+'</th>').join('')+'</tr></thead><tbody>'+names.map((name,j)=>'<tr><th>'+name+'</th>'+rounds.map(a=>'<td>'+(sum(a)?fmt(pct(a,j))+'%':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
async function sync(team){
 if(busy)return
 busy=true;controls()
 const write=team!==undefined
 try{
 const r=await fetch('/.netlify/functions/ballot',{method:write?'POST':'GET',headers:{'X-GF-Poll':'1','Content-Type':'application/json'},body:write?JSON.stringify({episode:index+1,team}):undefined,signal:AbortSignal.timeout(8000)})
 const warning=el('#poll-warning')
 if(write)warning.hidden=true
 if(r.status===429||r.status===403){
  warning.hidden=false
  warning.textContent=r.status===429?t('Limitado ang pagboto. Subukan ulit matapos ang|Voting limit reached. Try again in|Límite de votos. Inténtalo en|Limite de votes. Réessaie dans')+' '+Math.ceil(Number(r.headers.get('Retry-After')||60)/60)+' min.':t('I-enable ang cookies at i-refresh.|Allow cookies and refresh to vote.|Permite las cookies y actualiza.|Active les cookies et actualise.')
  if(r.status===429&&Number(r.headers.get('Retry-After'))<=5)warning.textContent=t('Maghintay ng 5 segundo.|Wait 5 seconds before changing your vote.|Espera 5 segundos.|Attends 5 secondes.')
  return
 }
 if(!r.ok)throw Error()
 const focus=document.activeElement.dataset.view;rounds=(await r.json()).rounds
 if(write)view=index
 render();if(focus!=null)el('[data-view="'+focus+'"]').focus({preventScroll:true})
 }catch{
 rounds=[];for(const id of ['rounds','ranks','total','history','basis'])el('#'+id).replaceChildren()
 note.textContent=el('#total').textContent=t('Hindi makumpirma ang resulta. I-refresh.|Couldn’t confirm results. Refresh to retry.|No se pudo confirmar. Actualiza.|Résultats indisponibles. Actualise.')
 }finally{busy=false;controls()}
}
select.onchange=()=>{index=view=select.selectedIndex;controls();if(rounds.length)render();for(const opt of el('#lang').options)opt.value=opt.value.split(/[?#]/)[0]+'?ep='+(index+1)+'#team'}
select.onchange()
el('#rounds').onclick=e=>{const b=e.target.closest('button');if(b){select.selectedIndex=+b.dataset.view;select.onchange();el('[data-view="'+view+'"]').focus({preventScroll:true})}}
el('.heir-picks').addEventListener('click',controls)
el('[data-card="3"]').addEventListener('click',controls)
cast.onclick=()=>{if(chosen()>=0)sync(chosen())}
undo.onclick=()=>sync(null)
el('#refresh').onclick=()=>sync()
sync()
setInterval(()=>{if(!document.hidden&&el('#standings').getBoundingClientRect().top<innerHeight&&el('#standings').getBoundingClientRect().bottom>0)sync()},30000)
})()
