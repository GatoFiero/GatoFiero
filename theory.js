;(()=>{
 const box=document.querySelector('#team'),find=s=>box.querySelector(s),buttons=[...box.querySelectorAll('[data-team]')]
 const lang=document.documentElement.lang,i=['fil','en','es','fr'].indexOf(lang),t=s=>s.split('|')[i]
 const key='gf-theory-v1',draft=key+'-'+lang,area=find('#theory'),canvas=find('canvas'),ctx=canvas.getContext('2d'),status=find('[role=status]'),copy=find('.heir-copy')
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 const save=(k,s)=>{try{s===null?localStorage.removeItem(k):localStorage.setItem(k,s)}catch{status.textContent=t('Hindi ma-save.|Storage unavailable.|No se pudo guardar.|Enregistrement impossible.')}}
 let active=null
 const question=find('h2').textContent
 const invite=t('Ikaw, sino ang pili mo?|Whose side are you on?|¿Y tú, a quién eliges?|Et toi, tu choisis qui ?')
 function wrap(text,size){
  ctx.font=size+'px Georgia'
  const lines=[]
  let line=''
  for(let word of text.split(/\s+/)){
   if(line&&ctx.measureText(line+' '+word).width>890){lines.push(line);line=''}
   if(ctx.measureText(word).width>890){
    for(const ch of word){
     if(ctx.measureText(line+ch).width>890){lines.push(line);line=''}
     line+=ch
    }
   }else line+=(line?' ':'')+word
  }
  if(line)lines.push(line)
  return lines
 }
 function draw(){
  if(!active)return
  const label=active.dataset.teamName,img=active.querySelector('img')
  const bg=ctx.createLinearGradient(0,0,1080,1350)
  bg.addColorStop(0,'#581c26');bg.addColorStop(.55,'#231215');bg.addColorStop(1,'#100f13')
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350)
  ctx.strokeStyle='#c99555';ctx.lineWidth=3;ctx.strokeRect(38,38,1004,1274)
  ctx.textAlign='center'
  function line(text,y,font,color='#f5ca83'){
   ctx.fillStyle=color;ctx.font=font;ctx.fillText(text,540,y,900)
  }
  line('ANG TAGAPAGMANA',132,'bold 62px Georgia')
  line(question,205,'italic 44px Georgia','#fff2dc')
  ctx.save();ctx.beginPath();ctx.arc(540,430,175,0,Math.PI*2);ctx.stroke();ctx.clip()
  if(img&&img.naturalWidth){
   const side=Math.min(img.naturalWidth,img.naturalHeight)
   ctx.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)*.26,side,side,365,255,350,350)
  }else line(['','','','','?','B + M','∅'][Number(active.dataset.team)]||'◆',473,'bold 107px Georgia')
  ctx.restore()
  line(label,720,'bold 88px Georgia')
  let size=50,lines
  do{lines=wrap(area.value.trim()||invite,size);if(lines.length*size*1.23<=355)break;size-=2}while(size>=16)
  lines.forEach((s,j)=>line(s,946+(j-(lines.length-1)/2)*size*1.23,size+'px Georgia','#fff7ec'))
  line('#AngTagapagmana',1200,'bold 38px Arial')
  line('G A T O F I E R O . C O M',1260,'28px Arial')
  canvas.setAttribute('aria-label',[question,label,area.value||invite].join(' · '))
 }
 function edit(){
  copy.hidden=true;status.textContent=''
  find('output').textContent=area.value.length+' / 220'
  draw()
 }
 function choose(b){
  active=b
  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
  find('.heir-edit').hidden=!b
  edit()
 }
 area.value=(read(draft)||'').slice(0,220)
 const saved=read(key)??['0','1','5','6'][read('gf-inheritance-1')]
 if(/^[0-7]$/.test(saved))choose(buttons.find(b=>b.dataset.team===saved))
 for(const b of buttons){
  b.querySelector('img')?.addEventListener('load',draw)
  b.onclick=()=>{choose(b);save(key,b.dataset.team)}
 }
 area.oninput=()=>{edit();save(draft,area.value)}
 const text=()=>[question,active.dataset.teamName,area.value.trim(),invite,'#AngTagapagmana','https://www.gatofiero.com'+location.pathname].filter(Boolean).join('\n')
 const png=()=>new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 function fallback(s){copy.hidden=false;copy.value=s;copy.focus();copy.select();status.textContent=t('Kopyahin ang teksto sa ibaba.|Copy the text below.|Copia el texto de abajo.|Copie le texte ci-dessous.')}
 async function clipboard(s){
  try{await navigator.clipboard.writeText(s);status.textContent=t('Nakopya na.|Copied.|Texto copiado.|Texte copié.')}catch{fallback(s)}
 }
 find('[data-card="0"]').onclick=async()=>{
  const s=text()
  if(!navigator.share){fallback(s);return}
  try{
   const file=new File([await png()],'Ang-Tagapagmana.png',{type:'image/png'})
   const data={title:question,text:s}
   if(navigator.canShare?.({files:[file]}))data.files=[file]
   await navigator.share(data)
  }catch(e){if(e.name!=='AbortError')fallback(s)}
 }
 find('[data-card="1"]').onclick=()=>clipboard(text())
 find('[data-card="2"]').onclick=async()=>{
  const blob=await png(),a=document.createElement('a')
  if(!blob)return fallback(text())
  a.download='Ang-Tagapagmana-'+lang+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 find('[data-card="3"]').onclick=()=>{
  area.value='';choose(null);save(key,null);save(draft,null);save('gf-inheritance-1',null);copy.value=''
  ctx.clearRect(0,0,1080,1350);buttons[0].focus()
 }
})()
