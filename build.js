import fs from 'node:fs'
import {base,patch} from './flow.js'
const html=fs.readFileSync('index.html','utf8').replace('/*GRAPH*/',JSON.stringify({base,patch}))
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js',fs.readFileSync('flow.js','utf8').replaceAll('export ','')+
 '\nconst html='+JSON.stringify(html)+';\nexport default {fetch(req){return new URL(req.url).pathname==="/api/order"?api(req):new Response(html,{headers:{"Content-Type":"text/html;charset=utf-8"}})}}')
