import './build.js'
import http from 'node:http'
const worker=(await import('./dist/server/index.js')).default
http.createServer(async(req,res)=>{
 const body=[]
 for await(const b of req)body.push(b)
 const r=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,body:body.length?Buffer.concat(body):undefined}))
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
}).listen(process.argv.includes('--port')?Number(process.argv[process.argv.indexOf('--port')+1]):5173,'127.0.0.1')
