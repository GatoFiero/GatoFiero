import {getStore} from '@netlify/blobs'
import {randomBytes,createHmac} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
const origin='https://www.gatofiero.com', cookie='__Host-gfBallot',day=86400000
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex',...headers}})
const limit=seconds=>reply({retry:seconds},429,{'Retry-After':String(seconds)})
const nonce=()=>randomBytes(32).toString('hex')
const mac=(secret,value)=>createHmac('sha256',secret).update(value).digest('hex')
function results(state,id,headers){
 const rounds=state.rounds.map(entries=>{
  const votes=Array(8).fill(0)
  for(const [team] of Object.values(entries))if(team!==null)votes[team]++
  return {votes,mine:entries[id]?.[0]??null}
 })
 return reply({rounds},200,headers)
}
export async function handle(req,context,store,now=Date.now()){
 if(new URL(req.url).origin!==origin||req.headers.get('x-gf-poll')!=='1')return reply({},403)
 const write=req.method==='POST'
 if(!write&&req.method!=='GET')return reply({},405)
 let team,episode
 if(write){
  if(req.headers.get('origin')!==origin||req.headers.get('content-type')!=='application/json'||!context.ip)return reply({},403)
  if(+req.headers.get('content-length')>128)return reply({},413)
  const body=await req.json().catch(()=>null)
  if(!body||Object.keys(body).sort().join()!=='episode,team')return reply({},400)
  ;({episode,team}=body)
  if(!Number.isInteger(episode)||episode<1||episode>4||!(team===null||Number.isInteger(team)&&team>=0&&team<8))return reply({},400)
 }
 const key='poll-v1'
 for(let attempt=0;attempt<6;attempt++){
  const snapshot=await store.getWithMetadata(key,{type:'json'})
  if(!snapshot){
   if(write)return reply({},403)
   await store.setJSON(key,{secret:nonce(),rounds:[{},{},{},{}],limits:{}},{onlyIfNew:true})
   continue
  }
  const {data,etag}=snapshot
  const hash=s=>mac(data.secret,s)
  let [token,sig]=(req.headers.get('cookie')||'').split(/;\s*/).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1).split('.')||[]
  const headers={}
  if(!/^[a-f0-9]{64}$/.test(token)||hash('cookie:'+token)!==sig){
   if(write)return reply({},403)
   token=nonce()
   headers['Set-Cookie']=cookie+'='+token+'.'+hash('cookie:'+token)+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000'
  }
  const id=hash('voter:'+token)
  if(!write)return results(data,id,headers)
  const round=data.rounds[episode-1],old=round[id]
  if((old?.[0]??null)===team)return results(data,id)
  if(old&&now-old[1]<5000)return limit(Math.ceil((5000-now+old[1])/1000))
  for(const [k,v] of Object.entries(data.limits))if(now-v.last>=day)delete data.limits[k]
  for(const [k,v] of Object.entries(round))if(v[0]===null&&now-v[1]>=day)delete round[k]
  const network=hash('network:'+context.ip)
  const bucket=data.limits[network]??={last:now,writes:[],fresh:[[],[],[],[]]}
  bucket.last=now
  bucket.writes=bucket.writes.filter(t=>now-t<60000)
  if(bucket.writes.length>=20)return limit(60)
  const fresh=bucket.fresh[episode-1]=bucket.fresh[episode-1].filter(t=>now-t<day)
  if(!old&&fresh.length>=8)return limit(Math.max(1,Math.ceil((day+fresh[0]-now)/1000)))
  if(!old)fresh.push(now)
  bucket.writes.push(now)
  round[id]=[team,now]
  const {modified}=await store.setJSON(key,data,{onlyIfMatch:etag})
  if(modified)return results(data,id)
  await delay(20+Math.random()*80)
 }
 return reply({},503)
}
export default async function ballot(req,context){
 try{return await handle(req,context,getStore({name:'ang-public-votes',consistency:'strong'}))}
 catch{return reply({},503)}
}
