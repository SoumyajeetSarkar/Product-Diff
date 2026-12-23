// The report is self-contained. Repository strings are data, never HTML.
export function report(model) {
  const data=JSON.stringify(model).replaceAll('<','\\u003c')
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Product Diff · Local review</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f7fb;color:#202637;font:14px system-ui,sans-serif}
header,nav,.line,.stats{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header{padding:16px 4%;background:white;border-bottom:1px solid #dde1eb}header b{font-size:19px;letter-spacing:-.8px}header b:before{content:'⑂';background:#593ee8;color:white;padding:3px 8px;border-radius:8px;margin-right:10px}
small,.sub{color:#647089;font-size:12px}.push{margin-left:auto}main{max-width:1560px;padding:22px 4%;margin:auto}
h1{font-size:25px;letter-spacing:-.8px;margin:0 0 8px}h2{font-size:17px;margin:0;overflow-wrap:anywhere}h3{font-size:12px;color:#646e83;text-transform:uppercase;letter-spacing:1px}
button,input,select{font:inherit;border:1px solid #dce1eb;background:white;border-radius:8px;padding:9px 12px;color:inherit;min-width:0}button{cursor:pointer;text-align:left;overflow-wrap:anywhere}button:hover{border-color:#8067ff;background:#f3f0ff}
button[aria-pressed=true]{background:#5b3de5;color:white;border-color:#5b3de5}
.stats{margin:18px 0}.stats button{flex:1;min-width:90px}.stats b{font-size:19px;margin-right:7px}
.grid{display:grid;grid-template-columns:minmax(225px,27%) 1fr;gap:16px;align-items:start}
aside,article{border:1px solid #dde2ec;border-radius:14px;background:white;overflow:hidden;min-width:0}
aside input{width:100%;margin-bottom:7px}aside>div:first-child,article>div:first-child{padding:16px;border-bottom:1px solid #e0e4ed}
#files{max-height:62vh;overflow:auto}#files button{width:100%;border:0;border-radius:0;border-bottom:1px solid #eef0f5;padding:12px 14px}#files button.chosen{background:#f0edff;box-shadow:3px 0 #6546ed inset}
#files small{display:block;overflow-wrap:anywhere;margin-top:5px}
em{display:inline-block;font-style:normal;font-size:11px;font-weight:650;border-radius:5px;padding:3px 6px;background:#edf0f7;color:#596575}
.Added{color:#087557;background:#daf8eb}.Removed{color:#bc334d;background:#ffe7eb}.Modified{color:#6542c9;background:#eee9fe}.Impacted{color:#945808;background:#fff0cf}
#canvas{background:radial-gradient(#dce1eb .9px,transparent 1px) 0 0/15px 15px,#f9fafc;padding:18px}
.lane{display:grid;grid-template-columns:1fr 22px 1fr 22px 1fr;align-items:center;gap:3px;padding:12px 0 22px}
.lane>div{min-width:0;max-height:245px;overflow:auto}.lane button,.box{display:block;width:100%;padding:12px;margin:5px 0;border:1px solid #d8dfea;box-shadow:0 3px 6px #18295108;border-radius:10px;font-size:13px;background:white;overflow-wrap:anywhere}
.box{border-color:#967af1;background:#f5f2ff;font-weight:650}.lane i{font-size:19px;color:#8372ca;text-align:center}
.lane small{display:block;margin:4px 0}.lane button:hover{border-color:#6445e9}
#signals{padding:16px}#signals div{border-bottom:1px solid #edf0f5;padding:8px 0;overflow-wrap:anywhere}#signals em{margin-right:8px}
.trail{display:flex;align-items:center;flex-wrap:wrap;gap:7px;margin:8px 0}.trail button,.trail b{padding:7px;background:white;color:#4933a6;font-size:12px;border:1px solid #ccc6fb;border-radius:7px;overflow-wrap:anywhere}
p{color:#626f85;line-height:1.55}.empty{padding:12px;color:#66758a}#path{font:13px monospace;overflow-wrap:anywhere}
@media(max-width:800px){.grid{display:flex;flex-direction:column}article,aside{width:100%}#files{max-height:185px}.lane{display:flex;flex-direction:column}.lane>div{width:100%;max-height:180px}.lane i{transform:rotate(90deg)}main{padding:16px}header small{display:none}.stats button{min-width:100px}}
</style>
<header><b>Product Diff</b><span id="project"></span><small class="push">Local report · Static analysis</small></header>
<main><h1 id="title"></h1><div id="path"></div><nav class="stats" id="stats"></nav>
<div class="grid"><aside><div><input type="search" id="query" placeholder="Find a file, action or API" aria-label="Search files and signals"><small id="count"></small></div><div id="files"></div></aside>
<article><div><div class="line"><h2 id="focusName"></h2><em id="status"></em></div><nav id="tabs" style="margin-top:12px"></nav></div>
<div id="canvas"></div><div id="signals"></div></article></div>
<p id="coverage"></p><p>Arrows represent possible dependencies found in source. Select a connected file to follow it. Impact includes transitive dependents across either revision. Runtime behavior, screenshots and latency were not measured.</p>
</main>
<script type="application/json" id="data">${data}</script>
<script>
const model=JSON.parse(document.getElementById('data').textContent)
const {rows,project,base,head,start,diff}=model
const $=id=>document.getElementById(id)
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function btn(text,click,pressed){
 const n=el('button',text);n.onclick=click
 if(pressed!==undefined)n.setAttribute('aria-pressed',String(pressed))
 return n
}
const label=x=>x.name+' · '+x.sha.slice(0,9)
$('project').textContent=project
$('title').textContent=diff?'Product comparison':'Product map'
$('path').textContent=label(base)+(diff?' → '+label(head):'')+(start!==base.sha?' (from merge base '+start.slice(0,9)+')':'')
const byName=new Map(rows.map(r=>[r.name,r]))
const changed=r=>['Modified','Added','Removed'].includes(r.status)
const matches=(r,f)=>f==='All'||(f==='Changes'?changed(r):r.status===f)
const filters=diff?['Changes','Added','Modified','Removed','Impacted','All']:['All']
const total=rows.filter(changed).length
let filter=total?'Changes':'All',selected=rows.find(changed)||rows.find(r=>r.now?.observations.length)||rows[0],mode=diff?'Compare':'After',limit=100
$('coverage').textContent=(diff&&!total?'No file content differences. ':'')+rows.filter(r=>r.now?.scanned).length+' of '+rows.filter(r=>r.now).length+' target files scanned for JS/TS, markup and route hints. Other files are compared by Git object ID.'
function list(){
 $('stats').replaceChildren()
 for(const f of filters){
  const b=btn(f,()=>{filter=f;limit=100;$('files').scrollTop=0;list()},f===filter)
  b.prepend(el('b',String(rows.filter(r=>matches(r,f)).length)))
  $('stats').append(b)
 }
 const q=$('query').value.trim().toLowerCase()
 const found=rows.filter(r=>matches(r,filter)&&(!q||[r.name,...r.old?.observations||[],...r.now?.observations||[]].join(' ').toLowerCase().includes(q)))
 $('count').textContent=found.length+' matching files'
 const files=$('files');files.replaceChildren()
 for(const r of found.slice(0,limit)){
  const b=btn('',()=>{selected=r;mode=diff?'Compare':'After';list();draw()})
  if(r===selected)b.className='chosen'
  if(diff)b.append(el('em',r.status,r.status))
  b.append(el('small',r.name))
  files.append(b)
 }
 if(found.length>limit)files.append(btn('Show more',()=>{limit+=100;list()}))
 if(!found.length)files.append(el('div','No files match this view.','empty'))
}
function jump(name){
 selected=byName.get(name);filter='All';$('query').value='';mode=diff?'Compare':'After';list();draw()
}
function draw(){
 const r=selected
 if(!r){$('canvas').textContent='This revision contains no files.';return}
 $('focusName').textContent=r.name
 $('status').textContent=diff?r.status:'Indexed';$('status').className=diff?r.status:''
 const tabs=$('tabs');tabs.replaceChildren()
 if(diff)for(const key of ['Before','Compare','After'])tabs.append(btn(key,()=>{mode=key;draw()},mode===key))
 else tabs.hidden=true
 const canvas=$('canvas');canvas.replaceChildren()
 for(const key of mode==='Compare'?['Before','After']:[mode]){
  const before=key==='Before',side=before?'old':'now',v=r[side]
  canvas.append(el('h3',diff?key+' · '+(before?start:head.sha).slice(0,9):'Dependencies'))
  if(!v){canvas.append(el('p','File absent in this revision.'));continue}
  // Find one shortest candidate path on each side. Imports are not execution order.
  function nearest(up){
    const queue=[r],seen=new Set([r.name]),via=new Map()
    for(let i=0;i<queue.length&&i<1200;i++){
      const item=queue[i],file=item[side]
      if(file.observations.some(x=>(up?/^(UI|Handler) ·/:/^(Request|Table|Route) ·/).test(x))){
        const path=[item.name]
        while(via.has(path.at(-1)))path.push(via.get(path.at(-1)))
        return up?path:path.reverse()
      }
      const neighbors=up?item.parents.filter(n=>byName.get(n)[side]?.refs.includes(item.name)):file.refs
      for(const n of neighbors)if(!seen.has(n)){
        via.set(n,item.name);seen.add(n);queue.push(byName.get(n))
      }
    }
    return [r.name]
  }
  const route=[...nearest(true),...nearest(false).slice(1)]
  const first=byName.get(route[0])[side].observations.find(x=>/^(UI|Handler) ·/.test(x))
  const last=byName.get(route.at(-1))[side].observations.find(x=>/^(Request|Table|Route) ·/.test(x))
  if(first||last){
    const trail=el('div',undefined,'trail')
    const sequence=[...(first?[first]:[]),...route,...(last?[last]:[])]
    const controls=[]
    for(const item of sequence){
      if(controls.length)trail.append(el('span','→'))
      const part=byName.has(item)?btn(item,()=>jump(item)):el('b',item)
      controls.push(part);trail.append(part)
    }
    const play=btn('▶ Follow path',()=>{
      controls.forEach((c,i)=>c.animate([{background:'#ddd5ff',color:'#40209c'},{background:'#ffffff',color:'#202637'}],{duration:850,delay:i*450}))
    })
    canvas.append(el('small','Possible product path · inferred from files'),trail,play)
  }
  const lane=el('section',undefined,'lane')
  function group(title,names,other){
   const col=el('div');col.append(el('small',title+' · '+names.length))
   if(!names.length)col.append(el('small','None detected'))
   for(const name of names){
    const b=btn(name,()=>jump(name))
    if(diff&&!other.includes(name)){
      const tag=before?'Removed':'Added'
      b.append(el('small',tag+' link',tag))
    }
    col.append(b)
   }
   return col
  }
  const parents=side=>r.parents.filter(n=>byName.get(n)[side]?.refs.includes(r.name))
  const other=before?'now':'old'
  const box=el('div',r.name,'box')
  box.append(el('small','Blob '+v.oid.slice(0,9)),el('small',v.scanned?'Source scanned':'Content ID only'))
  lane.append(group('Used by',parents(side),parents(other)),el('i','→'),box,el('i','→'),group('Depends on',v.refs,r[other]?.refs||[]))
  canvas.append(lane)
 }
 const panel=$('signals');panel.replaceChildren(el('h3','Product signals'))
 const a=r.old?.observations||[],b=r.now?.observations||[]
 const values=new Set(mode==='Before'?a:mode==='After'?b:[...a,...b])
 for(const value of values){
  const row=el('div'),tag=!a.includes(value)?'Added':!b.includes(value)?'Removed':'Unchanged'
  if(diff)row.append(el('em',tag,tag))
  row.append(document.createTextNode(value));panel.append(row)
 }
 if(!values.size)panel.append(el('p','No supported UI labels, handlers, API paths or table references detected.'))
}
$('query').oninput=()=>{limit=100;list()}
list();draw()
</script></html>`
}
