import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {fileURLToPath,pathToFileURL} from 'node:url'

const cli=fileURLToPath(new URL('./cli/main.js',import.meta.url))
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'product diff '))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const dir=join(root,'store')
  mkdirSync(dir)
  const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8'}).trim()
  const put=(name,s)=>writeFileSync(join(dir,name),s)
  git('init','-q','-b','main')
  git('config','user.name','Example')
  git('config','user.email','dev@example.test')
  const commit=message=>{
    git('add','.')
    git('commit','-qm',message)
    return git('rev-parse','HEAD')
  }
  mkdirSync(join(dir,'app/api/order'),{recursive:true})
  put('cart.tsx',`import { pay } from './service'
    export const Cart=()=> <button onClick={pay}>Order</button>`)
  put('service.ts',"export const pay=()=>fetch('/api/order')")
  put('app/api/order/route.ts',"export function POST(){return db.from('orders')}")
  put('old.txt','Old')
  const base=commit('checkout')
  git('switch','-qc','coupon')
  put('service.ts',"import './coupon'; export const pay=()=>fetch('/api/order?key=SECRET')")
  put('coupon.ts',"export const coupon=true")
  rmSync(join(dir,'old.txt'))
  put('escape.ts', "const data=fetch('/api/</script><script>bad()')")
  const head=commit('coupon')
  git('switch','-q','main')
  put('unrelated.md','Newer upstream')
  commit('advance')
  git('switch','-q','coupon')
  put('cart.tsx','uncommitted')
  const run=(args,input='')=>{
    const output=execFileSync(process.execPath,[cli,...args],{
      encoding:'utf8',cwd:dir,input,env:{...process.env,PRODUCT_DIFF_HOME:join(root,'cache')}
    })
    const html=readFileSync(output.match(/^File · (.*)$/m)[1],'utf8')
    assert.ok(!html.includes('SECRET'))
    assert.ok(!html.includes('</script><script>bad()'))
    const model=JSON.parse(html.match(/id="data">([\s\S]*?)<\/script>/)[1])
    new Script(html.split('<script>')[1].split('</script>')[0])
    return {model,output}
  }
  return {base,head,dir,run,git}
}

test('interactive comparison remembers paths and selects merge base on divergence',t=>{
  const {base,head,dir,run,git}=fixture(t)
  run(['index'],dir+'\nmain\n')
  const {model}=run(['diff'],'\n\n\n\n')
  assert.equal(model.start,base)
  assert.equal(model.head.sha,head)
  const get=name=>model.rows.find(r=>r.name===name)
  assert.equal(get('unrelated.md'),undefined)
  assert.equal(get('old.txt').status,'Removed')
  assert.equal(get('coupon.ts').status,'Added')
  assert.equal(get('service.ts').status,'Modified')
  assert.deepEqual(get('service.ts').now.refs,['coupon.ts','app/api/order/route.ts'])
  assert.equal(get('cart.tsx').status,'Impacted')
  assert.ok(get('cart.tsx').now.observations.includes('UI · Order'))
  assert.equal(git('branch','--show-current'),'coupon')
  assert.equal(readFileSync(join(dir,'cart.tsx'),'utf8'),'uncommitted')
})

test('tip comparison, cached reruns and an empty diff work without prompts',t=>{
  const {dir,run}=fixture(t)
  const args=['diff','--repo',dir,'--base','main','--head','coupon']
  const first=run(args)
  assert.ok(first.model.rows.some(r=>r.name==='unrelated.md'&&r.status==='Removed'))
  const again=run(args)
  assert.deepEqual(again.model,first.model)
  assert.equal(again.output.match(/Cached index/g).length,2)
  assert.ok(run([...args.slice(0,-1),'main']).model.rows.every(r=>r.status==='Unchanged'))
})

test('PR numbers use a configured Git remote without a GitHub token or checkout',t=>{
  const {dir,head,git,run}=fixture(t)
  git('remote','add','origin',dir)
  git('update-ref','refs/pull/42/head',head)
  const {model}=run(['diff','--repo',dir,'--base','main','--head','#42'])
  assert.equal(model.head.sha,head)
})

test('Chrome renders the standalone file and switches report views', {
  skip: !process.env.PRODUCT_DIFF_CHROME
}, t => {
  const {dir, run}=fixture(t)
  const {output}=run(['diff','--repo',dir,'--base','main','--head','coupon'])
  const file=output.match(/^File · (.*)$/m)[1]
  const script=`<script>
    const check=(ok)=>{if(!ok)throw Error("UI check failed")}
    const find=text=>[...document.querySelectorAll('#tabs button')].find(b=>b.textContent===text)
    ;[...document.querySelectorAll('#files button')].find(b=>b.textContent.endsWith('service.ts')).click()
    check(document.querySelector('#focusName').textContent==='service.ts')
    find('Before').click()
    check(document.querySelectorAll('.lane').length===1)
    find('Compare').click()
    check(document.querySelectorAll('.lane').length===2)
    find('After').click()
    document.querySelector('.trail button').click()
    check(document.querySelector('#focusName').textContent==='cart.tsx')
    document.body.dataset.qa='passed'
  </script>`
  writeFileSync(file,readFileSync(file,'utf8').replace('</html>',script+'</html>'))
  const dom=execFileSync(process.env.PRODUCT_DIFF_CHROME,[
    '--headless','--disable-gpu','--disable-dev-shm-usage','--no-sandbox',
    '--user-data-dir='+join(dir,'chrome-profile'),'--dump-dom',pathToFileURL(file).href
  ],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']})
  assert.ok(dom.includes('data-qa="passed"'))
})
