import test from 'node:test'
import assert from 'node:assert/strict'
import {execute,graph,edges,api} from './flow.js'
test('delta preserves baseline',()=>{
 assert.equal(graph(false).order[2],'pay')
 assert.deepEqual(edges(graph(true)).filter(e=>!edges(graph(false)).includes(e)),['order-coupon','coupon-pay','coupon-error'])
})
test('sandbox totals and failure isolation',async()=>{
 for(const fault of [true,false]){
 const [main,pr]=await (await api(new Request('http://localhost/api/order',{method:'POST',body:JSON.stringify({fault})}))).json()
 assert.equal(main.charged,1500)
 assert.equal(pr.charged,fault?0:1200)
 assert.equal(pr.rows.length,fault?0:1)
 assert.equal(pr.trace.at(-1).id,fault?'error':'done')
 }
})

test('each trace follows the graph and preserves the expected amounts', () => {
  for (const isPR of [false, true]) {
    for (const outage of [false, true]) {
      const { trace, charged, rows } = execute(isPR, outage)
      const route = trace.map(event => event.id)
      const expected = !isPR
        ? ['ui', 'order', 'pay', 'db', 'done']
        : outage
          ? ['ui', 'order', 'coupon', 'error']
          : ['ui', 'order', 'coupon', 'pay', 'db', 'done']
      assert.deepEqual(route, expected)
      assert.equal(trace[0].before, 1500)
      for (let i = 1; i < trace.length; i++) {
        assert.equal(trace[i].before, trace[i - 1].total)
        assert.ok(edges(graph(isPR)).includes(route[i - 1] + '-' + route[i]))
      }
      assert.deepEqual(rows, charged ? [{ total: charged }] : [])
      if (isPR) assert.equal(trace[2].status, outage ? 'Unavailable' : 'OK')
    }
  }
})

test('rejects GET and requires a boolean to inject failure', async () => {
  const url = 'http://localhost/api/order'
  assert.equal((await api(new Request(url))).status, 405)
  const request = new Request(url, { method: 'POST', body: '{"fault":"true"}' })
  const [, pr] = await (await api(request)).json()
  assert.equal(pr.charged, 1200)
})
