// Immutable base and sparse patch. Routes identify the next operation for each outcome.
export const base={
 ui:['Checkout','Place order','order'],
 order:['Order API','POST /api/order','pay'],
 pay:['Payment','Sandbox charge','db'],
 db:['Orders','INSERT order','done'],
 done:['Receipt','Order confirmed']
}
export const patch={
 order:['Order API','POST /api/order','coupon'],
 coupon:['Coupon service','Apply SAVE20','pay','error'],
 error:['Checkout error','Discount unavailable']
}
export const graph=pr=>pr?{...base,...patch}:base
export const edges=g=>Object.entries(g).flatMap(([id,n])=>n.slice(2).map(to=>id+'-'+to))
export function execute(pr,fault){
 const g=graph(pr), trace=[], rows=[]
 let id='ui',total=1500
 while(id){
  const before=total
  const fail=id==='coupon'&&fault
  if(id==='coupon'&&!fail)total-=300
  if(id==='db')rows.push({total})
  trace.push({id,before,total,status:fail?'Unavailable':'OK'})
  id=g[id][fail?3:2]
 }
 return {trace,rows,charged:trace.some(e=>e.id==='pay')?total:0}
}
export async function api(req){
 if(req.method!=='POST')return new Response(null,{status:405})
 const {fault}=await req.json()
 return Response.json([execute(false,fault===true),execute(true,fault===true)])
}
