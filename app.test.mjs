import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script,runInNewContext} from 'node:vm'
import {once} from 'node:events'
import {localServer} from './server.mjs'

const html=readFileSync(new URL('./public/index.html',import.meta.url),'utf8')
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1])
const {fresh,check,amount,report,installment}=runInNewContext(
  scripts[0]+';({fresh,check,amount,report,installment})'
)
test('script syntax and offline defaults',()=>{
  for(const body of scripts)new Script(body)
  new Script(readFileSync('public/sw.js','utf8'))
  assert.ok(html.includes('d={manualFX:true'))
  const d=check(fresh())
  for(const key of ['moves','loans','x','g','b'])assert.equal(d[key].length,0)
  assert.ok(d.w.every(w=>w.a===0))
})
test('minor units and invalid precision',()=>{
  assert.equal(amount('12,34'),1234)
  assert.equal(amount('-0.01'),-1)
  for(const bad of ['1.999','1e8','NaN',''])assert.throws(()=>amount(bad))
})
test('month boundary, independent currencies and round trip',()=>{
  const d=fresh()
  d.x=[[1,18,500,'01'],[1,10,122,'02'],[2,18,999,'02'],[1,18,100,'03']]
    .map(([w,k,a,m],i)=>({id:50+i,w,k,a,date:'2026-'+m+'-01',note:''}))
  const r=report(check(JSON.parse(JSON.stringify(d))),'TJS','2026-02')
  assert.deepEqual([r.start,r.inc,r.out,r.end,r.total],[500,0,122,378,478])
})
test('invalid references and duplicate IDs',()=>{
  const d=fresh()
  d.x.push({id:70,w:999,k:10,date:'2026-01-01',note:'',a:1})
  assert.throws(()=>check(d))
  d.x[0].w=1
  d.x[0].id=1
  assert.throws(()=>check(d))
})
test('loan remainder distribution',()=>{
  const l={months:3,step:33,a:100,left:100}
  for(const n of [34,33,33]){assert.equal(installment(l),n);l.left-=n}
})
test('HTTP entry, manifest, icons and file boundary',async t=>{
  const server=localServer().listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const get=(path,opts)=>fetch('http://127.0.0.1:'+server.address().port+'/'+path,opts)
  assert.equal(await (await get('')).text(),html)
  const manifest=await (await get('manifest.webmanifest')).json()
  assert.equal(manifest.start_url,'./')
  for(const icon of manifest.icons){
    const bytes=Buffer.from(await (await get(icon.src)).arrayBuffer())
    assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),icon.sizes)
  }
  for(const path of ['sw.js','apple-touch-icon.png'])assert.equal((await get(path)).status,200)
  for(const path of ['.env','server.mjs','.git/config','package.json'])assert.equal((await get(path)).status,404)
  assert.equal((await get('',{method:'POST'})).status,404)
})
test('startup, save and reload with simulated DOM and storage',()=>{
  const localStorage={}
  const boot=()=>{
    const elements=new Map()
    const document={
      addEventListener(){},querySelectorAll(){return []},
      querySelector(key){
        if(!elements.has(key))elements.set(key,{hidden:true,style:{},addEventListener(){},querySelectorAll(){return []},classList:{toggle(){}}})
        return elements.get(key)
      }
    }
    document.documentElement=document.querySelector('html')
    const context={document,localStorage,location:{protocol:'file:'},navigator:{language:'ru'},Blob,
      setInterval(){},setTimeout(){},addEventListener(){},alert(m){throw Error(m)}}
    context.window=context
    const api=runInNewContext(scripts.join('\n;\n')+';({commit,d})',context)
    assert.match(document.querySelector('main').innerHTML,/id="accounts"/)
    return api
  }
  const {commit,d}=boot()
  assert.equal(commit({...d,w:d.w.map(w=>({...w,a:321}))}),true)
  assert.equal(boot().d.w[0].a,321)
})
