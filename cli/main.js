import {createInterface} from 'node:readline'
import {parseArgs} from 'node:util'
import {homedir} from 'node:os'
import {resolve,basename,join} from 'node:path'
import {mkdirSync,existsSync,readFileSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {git,index,save,compare} from './indexer.js'
import {report} from './report.js'

const action=process.argv[2]
const diff=action==='diff'
const home=process.env.PRODUCT_DIFF_HOME||join(homedir(),'.product-diff')
const read=file=>existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{}
let terminal,lines
async function ask(label,fallback='') {
  if (!terminal) {
    terminal=createInterface({input:process.stdin,output:process.stdout})
    lines=terminal[Symbol.asyncIterator]()
    terminal.once('SIGINT',()=>terminal.close())
  }
  process.stdout.write(label+(fallback?' ['+fallback+']':'')+' › ')
  const next=await lines.next()
  if(next.done) throw new Error('Input closed. Use --help for non-interactive flags.')
  return next.value.trim()||fallback
}
async function main(){
 const {values:o}=parseArgs({args:process.argv.slice(3),options:{
   repo:{type:'string'},base:{type:'string'},head:{type:'string'},out:{type:'string'},
   remote:{type:'string'},'merge-base':{type:'boolean'},help:{type:'boolean',short:'h'}
 }})
 console.log('\nProduct Diff  /  '+(diff?'Compare revisions':'Index a project'))
 if(o.help) {
   console.log('npm run '+action+' -- --repo PATH --base main '+(diff?'--head feature [--merge-base] [--remote origin] ':'')+'[--out DIRECTORY]')
   console.log('Omit inputs to get prompts. Local refs use committed files only.')
   if(diff)console.log('HEAD can be a branch, commit, #123 or GitHub pull URL. PR lookup contacts the configured remote.')
   return
 }
 if(!diff&&(o.head||o.remote||o['merge-base']))throw new Error('Use npm run diff for comparison options.')
 const last=join(home,'last.json')
 let dir,branches,current
 while(!dir){
   const input=o.repo??await ask('Git project folder',read(last).dir||process.cwd())
   try{
     const folder=resolve(input.replace(/^~(?=\/|$)/,homedir()))
     dir=realpathSync(git(folder,'rev-parse','--show-toplevel'))
   }catch{
     if(o.repo!==undefined)throw new Error('No Git working tree at '+input)
     console.log('Enter a local folder containing a Git checkout, for example ../my-app.')
   }
 }
 const project=basename(dir)
 const cache=join(home,createHash('sha256').update(dir).digest('hex').slice(0,16))
 const config=join(cache,'settings.json')
 const prefs=read(config)
 const output=resolve(o.out||prefs.output||join(cache,'reports'))
 branches=git(dir,'for-each-ref','--sort=-committerdate','--format=%(refname:short)','refs/heads','refs/remotes').split('\n').filter(x=>x&&!x.endsWith('/HEAD'))
 current=git(dir,'branch','--show-current')||'HEAD'
 const commit=ref=>git(dir,'rev-parse','--verify','--quiet','--end-of-options',ref+'^{commit}')
 try{commit('HEAD')}catch{throw new Error('Make a first commit before indexing this project.')}
 const preferred=[prefs.base,'main','master','origin/main','origin/master'].find(x=>branches.includes(x))||current
 const list=[...new Set([preferred,current,...branches])]
 console.log('Project · '+dir+'\nCommitted files only. Your working tree stays untouched.')
 if(o.base===undefined||(diff&&o.head===undefined)){
   list.slice(0,15).forEach((name,i)=>console.log('  '+(i+1)+'. '+name+(name===current?'  (checked out)':'')+(name===prefs.base?'  (last index)':'')))
   console.log('Choose a number, or enter any local branch, remote-tracking branch, tag or commit.')
 }
 async function choose(head,defaultName){
   const supplied=head?o.head:o.base
   while(true){
     const raw=supplied??await ask(head?'Compare with branch or PR (#42 or URL)':'Parent / base branch',defaultName)
     const name=supplied===undefined&&/^\d+$/.test(raw)&&list[+raw-1]?list[+raw-1]:raw
     if(head&&supplied===undefined&&suggestedHead&&name===suggestedHead){
       base={name:current+'^',sha:commit(current+'^')}
       return {name:current,sha:commit(current)}
     }
     const pr=head&&name.match(/^(?:#|https:\/\/github\.com\/([^/]+\/[^/]+)\/pull\/)(\d+)\/?$/)
     try{
       if(pr){
         const remote=o.remote||'origin'
         if(!/^[\w][\w.-]*$/.test(remote))throw new Error('Choose a configured Git remote.')
         const url=git(dir,'remote','get-url',remote)
         if(pr[1]&&!url.toLowerCase().replace(/\.git$/,'').endsWith('/'+pr[1].toLowerCase())&&!url.toLowerCase().replace(/\.git$/,'').endsWith(':'+pr[1].toLowerCase()))throw new Error('PR URL does not match '+remote+'. Check the repository and remote.')
         if(supplied===undefined&&!/^y(es)?$/i.test(await ask('Fetch PR #'+pr[2]+' from '+remote+' over the network? y/N','N')))continue
         const ref='refs/pull/'+pr[2]+'/head'
         const sha=git(dir,'ls-remote','--exit-code',remote,ref).split(/\s/)[0]
         git(dir,'fetch','--no-tags','--no-write-fetch-head','--no-recurse-submodules',remote,sha)
         return {name:'#'+pr[2],sha:commit(sha)}
       }
       return {name,sha:commit(name)}
     }catch(e){
       const message=pr?'Could not load PR. Check the URL, remote and credentials or use a local branch.':'Unknown revision "'+name+'". Choose a listed branch or fetch it first.'
       if(supplied!==undefined)throw new Error(message)
       console.log(message)
     }
   }
 }
 let suggestedHead=''
 if(diff&&o.base===undefined&&o.head===undefined&&list.length<=15&&list.every(x=>commit(x)===commit(current))){
   try{
     commit(current+'^')
     suggestedHead=current+'^..'+current
     console.log('Only one branch tip found. Press Enter to compare the previous commit with the current one.')
   }catch{}
 }
 let base=await choose(false,preferred)
 let head=base
 if(diff){
   let suggestion=current!==base.name&&commit(current)!==base.sha?current:''
   if(!suggestion)suggestion=list.slice(0,15).find(x=>commit(x)!==base.sha)||''
   if(!suggestion&&suggestedHead&&base.name===preferred)suggestion=suggestedHead
   if(!suggestion&&o.head===undefined)console.log('Enter a PR, commit or branch. Press Enter for the current checkout.')
   head=await choose(true,suggestion||current)
 }
 let start=base.sha
 if(diff&&base.sha!==head.sha){
   let ancestor
   try{ancestor=git(dir,'merge-base',base.sha,head.sha)}catch{}
   if(o['merge-base']&&!ancestor)throw new Error('No common ancestor available. Check for a shallow clone or compare the tips directly.')
   if(o['merge-base'])start=ancestor
   else if(ancestor&&ancestor!==base.sha&&ancestor!==head.sha&&(o.head===undefined||o.base===undefined)){
     console.log('Branches diverged. PR view includes only work since they split. Tip view compares both current snapshots.')
     if(!/^t(ip)?$/i.test(await ask('Comparison mode · PR or tip','PR')))start=ancestor
   }
 }
 console.log('Base · '+base.name+' @ '+base.sha.slice(0,9))
 if(diff)console.log('Head · '+head.name+' @ '+head.sha.slice(0,9)+(start!==base.sha?' · starting at common ancestor '+start.slice(0,9):''))
 mkdirSync(cache,{recursive:true,mode:0o700})
 mkdirSync(output,{recursive:true,mode:0o700})
 const seedPath=join(cache,'index-v1-'+prefs.sha+'.json')
 const seed=existsSync(seedPath)&&!existsSync(join(cache,'index-v1-'+start+'.json'))?read(seedPath):undefined
 const baseline=index(dir,base.sha,cache,seed)
 const before=start===base.sha?baseline:index(dir,start,cache,baseline)
 const after=start===head.sha?before:index(dir,head.sha,cache,before)
 const rows=compare(before,after)
 const file=join(output,(diff?'product-diff-'+start.slice(0,10)+'-':'product-map-')+head.sha.slice(0,10)+'.html')
 save(file,report({project,base,head,start,diff,rows}))
 save(config,JSON.stringify({base:base.name,sha:base.sha,output}))
 save(last,JSON.stringify({dir}))
 if(diff)console.log(rows.filter(x=>['Added','Modified','Removed'].includes(x.status)).length+' changes · '+rows.filter(x=>x.status==='Impacted').length+' potentially affected files')
 else console.log('Local index · '+join(cache,'index-v1-'+start+'.json'))
 console.log('\nOpen in your browser · '+pathToFileURL(file).href)
 console.log('File · '+file)
 if(!diff)console.log('Next · npm run diff')
}
try{await main()}catch(e){console.error('Product Diff · '+e.message);process.exitCode=1}finally{terminal?.close()}
