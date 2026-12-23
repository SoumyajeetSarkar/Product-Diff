import { execFileSync } from 'node:child_process'
import { posix as path } from 'node:path'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'

export function git(dir, ...args) {
  try {
    return execFileSync('git', ['-C',dir,...args], {
      encoding:'utf8', maxBuffer:128*1024*1024, stdio:['pipe','pipe','pipe'],
      env:{...process.env, GIT_NO_LAZY_FETCH:'1', GIT_TERMINAL_PROMPT:'0'}
    }).trimEnd()
  } catch (error) {
    throw new Error(error.stderr?.trim() || error.message)
  }
}

export function save(file, value) {
  const temp = file+'.'+randomUUID()
  writeFileSync(temp,value,{mode:0o600,flag:'wx'})
  renameSync(temp,file)
}

const extensions = ['.ts','.tsx','.js','.jsx','.mjs','.cjs','.html','.vue','.svelte']
const unique = values => [...new Set(values)]
const matches = (s,pattern) => unique([...s.matchAll(pattern)].map(m=>m[1].trim()).filter(Boolean))

// Only store structural hints, never raw source, request bodies or query strings.
function analyze(s) {
  const requests = matches(s, /\b(?:fetch|axios(?:\.(?:get|post|patch|put|delete))?)\s*\(\s*["'`](\/[^"'\s`?$#]*)/g)
  const actions = matches(s, /<(?:button|a)\b[^>]*>\s*([^<>{}\n]{1,80})/gi)
  const handlers = matches(s, /\b(?:onClick|onPress|onSubmit)\s*=\s*[{'" ]+([\w.]+)/gi)
  const tables = matches(s,/\b(?:supabase|db|client)\s*\.from\(\s*['"]([\w.]+)['"]/g)
  const imports = matches(s,/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\(\s*)['"]((?:\.\.?\/|@\/)[^'"\n]+)['"]/g)
  const routes = matches(s,/\b(?:app|router)\.(?:get|post|put|patch|delete)\(\s*['"](\/[^'"\s]*)['"]/g)
  return {requests,actions,handlers,tables,imports,routes}
}

export function index(dir, sha, folder, seed) {
  const file = folder+'/index-v1-'+sha+'.json'
  if (existsSync(file)) {
    const old = JSON.parse(readFileSync(file,'utf8'))
    if (old.sha===sha) {
      console.log('Cached index · '+sha.slice(0,9))
      return old
    }
  }
  const entries = git(dir,'ls-tree','-r','-l','-z',sha).split('\0').filter(Boolean).map(row=>{
    const tab = row.indexOf('\t')
    const [mode,,oid,size] = row.slice(0,tab).split(/\s+/)
    return {name:row.slice(tab+1),oid,mode,size:Number(size)}
  })
  const reuse = new Map(seed?.files.filter(x=>x.data).map(x=>[x.oid,x.data]))
  const pending = new Set()
  const files = entries.map(({name,oid,mode,size})=>{
    const source = extensions.includes(path.extname(name)) && !/(^|\/)(?:node_modules|dist|build|vendor|coverage|\.next)\/|\.min\.js$/.test(name)
    if (!source || !mode.startsWith('100') || size>1024*1024) return {name,oid}
    if (!reuse.has(oid)) pending.add(oid)
    return {name,oid,data:null}
  })
  // Bound each git cat-file batch by bytes, including repositories with large files.
  const sizes = new Map(entries.map(x=>[x.oid,x.size]))
  let batch=[], bytes=0
  function flush() {
    if (!batch.length) return
    const buf = execFileSync('git',['-C',dir,'cat-file','--batch'],{
      input:batch.join('\n')+'\n', maxBuffer:32*1024*1024,
      env:{...process.env,GIT_NO_LAZY_FETCH:'1'}
    })
    let cursor=0
    for (const oid of batch) {
      const end=buf.indexOf(10,cursor)
      const header=buf.toString('ascii',cursor,end)
      if (header!==oid+' blob '+sizes.get(oid)) throw new Error('Missing blob. Use a complete local clone.')
      cursor=end+1
      reuse.set(oid,analyze(buf.toString('utf8',cursor,cursor+sizes.get(oid))))
      cursor+=sizes.get(oid)+1
    }
    batch=[]; bytes=0
  }
  for (const oid of pending) {
    if (bytes+sizes.get(oid)>12*1024*1024) flush()
    batch.push(oid); bytes+=sizes.get(oid)
  }
  flush()
  for (const f of files) if (f.data===null) f.data=reuse.get(f.oid)
  const snapshot={sha,files}
  save(file,JSON.stringify(snapshot))
  console.log(sha.slice(0,9)+' · '+files.length+' files · '+pending.size+' new source blobs analyzed')
  return snapshot
}

export function links(snapshot) {
  const names=new Set(snapshot.files.map(f=>f.name))
  const api=new Map()
  for (const {name,data} of snapshot.files) {
    if (!data) continue
    const route=name.match(/(?:^|\/)(?:app\/(api\/.+)\/route|pages\/(api\/.+))\.[jt]sx?$/)
    if (route) api.set('/'+(route[1]||route[2]).replace(/\/index$/,''),name)
    for(const url of data.routes) api.set(url,name)
  }
  return snapshot.files.map(({name,oid,data})=>{
    const refs=[]
    for(const imp of data?.imports||[]) {
      const paths=imp.startsWith('@/')?[imp.slice(2),'src/'+imp.slice(2)]:[path.join(path.dirname(name),imp)]
      const target=paths.flatMap(p=>[p,...extensions.flatMap(e=>[p+e,p+'/index'+e])]).find(p=>names.has(p))
      if(target) refs.push(target)
    }
    for(const url of data?.requests||[]) if(api.has(url)) refs.push(api.get(url))
    const observations=data?[
      ...data.actions.map(x=>'UI · '+x),...data.handlers.map(x=>'Handler · '+x),
      ...data.requests.map(x=>'Request · '+x),...data.routes.map(x=>'Route · '+x),
      ...data.tables.map(x=>'Table · '+x)
    ]:[]
    return {name,oid,refs:unique(refs),observations,scanned:!!data}
  })
}

export function compare(before,after) {
  const a=new Map(links(before).map(x=>[x.name,x]))
  const b=new Map(links(after).map(x=>[x.name,x]))
  const reverse=new Map()
  const rows=[...new Set([...a.keys(),...b.keys()])].sort().map(name=>{
    const old=a.get(name),now=b.get(name)
    for(const dep of new Set([...(old?.refs||[]),...(now?.refs||[])])){
      if (!reverse.has(dep)) reverse.set(dep,[])
      reverse.get(dep).push(name)
    }
    const status=!old?'Added':!now?'Removed':old.oid!==now.oid?'Modified':'Unchanged'
    return {name,status,old,now}
  })
  const reached=new Set(rows.filter(x=>x.status!=='Unchanged').map(x=>x.name))
  for(const name of reached) for(const parent of reverse.get(name)||[]) reached.add(parent)
  for(const row of rows) {
    if(row.status==='Unchanged' && reached.has(row.name)) row.status='Impacted'
    row.parents=reverse.get(row.name)||[]
  }
  return rows
}
